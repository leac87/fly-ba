"""Estimate planting and paving on fitted front yards from GCBA's 2017 TMS.
Run node scripts/flight-houses.mjs --survey first. Use --download to fill
the local tile cache. The game only reads the compact per-front summaries.
"""
import math
import json
import sys
import time
import urllib.request
from collections import Counter, defaultdict
from functools import lru_cache
from pathlib import Path
from PIL import Image
import numpy as np
from aerial import pixel, wgs

work = Path('.geo/jardines')
tiles = work/'tms18'
records = json.loads((work/'gardens.json').read_text('utf-8'))
url = 'https://servicios.usig.buenosaires.gob.ar/mapcache/tms/1.0.0/fotografias_aereas_2017_caba_3857@GoogleMapsCompatible/18/{}/{}.png'


def project(p, along, outward):
    a = p['t']*.001
    c, s = math.cos(a), math.sin(a)
    x = p['x']+along*c+outward*s
    z = p['z']-along*s+outward*c
    u, v = pixel(*wgs(x, z))
    return u*1024, v*1024


def extent(p):
    uv = [project(p, side*p['w']*.5, k*p['depth']) for side in (-1, 1) for k in (0, 1)]
    us, vs = zip(*uv)
    return [(i, j) for i in range(int(min(us)//256), int(max(us)//256)+1)
            for j in range(int(min(vs)//256), int(max(vs)//256)+1)]


def acquire():
    tiles.mkdir(exist_ok=True)
    for i, j in sorted({t for p in records for t in extent(p)}):
        target = tiles/f'{i}_{j}.png'
        if target.exists():
            continue
        raw = urllib.request.urlopen(url.format(i, j), timeout=20).read()
        if not raw.startswith(b'\x89PNG'):
            raise ValueError(target)
        target.write_bytes(raw)
        time.sleep(.52)


@lru_cache(40)
def tile(i, j):
    with Image.open(tiles/f'{i}_{j}.png') as im:
        # TMS northings increase from the bottom of each 256-pixel tile.
        return np.asarray(im.convert('RGB'), dtype=np.int16)[::-1]


def sample(p):
    a, b = project(p, 0, 0)
    u, v = project(p, 1, 0)
    r, t = project(p, 0, 1)
    # Invert the local Jacobian so each source pixel contributes only once,
    # even where the front crosses a seam or runs diagonally across a pixel.
    det = (u-a)*(t-b)-(v-b)*(r-a)
    width, depth = p['w'], p['depth']
    rr = math.ceil((width+depth)*1.2+2)
    cy = b+(t-b)*depth*.5
    cx = a+(r-a)*depth*.5
    yy, xx = np.mgrid[int(cy)-rr:int(cy)+rr+1, int(cx)-rr:int(cx)+rr+1]
    x, y = xx+.5-a, yy+.5-b
    along = ((t-b)*x-(r-a)*y)/det
    out = ((u-a)*y-(v-b)*x)/det
    use = (abs(along)<width*.5-.19) & (out>.2) & (out<depth-.14)
    index = ((along[use]/width+.5)*6).astype(int)+6*(out[use]/depth*3).astype(int)
    tx, ty = xx[use], yy[use]
    values = np.zeros((len(tx), 3), dtype=np.int16)
    for i, j in extent(p):
        take = (tx//256==i) & (ty//256==j)
        if take.any():
            values[take] = tile(i, j)[ty[take]%256, tx[take]%256]
    return values, index


def measure(p):
    values, cells = sample(p)
    red, green, blue = values.T
    # Aerial canopy can shade a paved forecourt. Avoid vegetation inferences
    # from black shadows, roof glints, cyan pools and white street labels.
    ok = (green>=25) & (green<218) & (blue<green+27)
    leaf = ok & (green-red>=5) & (green-blue>=6) & (2*green-red-blue>=16)
    tile_red = ok & (red-green>20) & (green-blue>=3)
    bright = ok & (green>139)
    bits = 0
    for k in range(18):
        here = cells==k
        if np.count_nonzero(leaf & here) >= max(2, .37*np.count_nonzero(here)):
            bits |= 1<<k
    total = int(ok.sum())
    if total < max(6, len(green)*.28):
        return 0
    tone = 3 if tile_red.sum()>total*.36 else 2 if bright.sum()>total*.52 else 1
    # Bits 0-17 store six bins across the wall and three out to the footpath.
    # Bits 18-19 give a broad paving cue. No specific species is inferred.
    return bits | (tone<<18)


def bake():
    out, counts = defaultdict(list), Counter()
    for p in records:
        mask = measure(p)
        counts['yards'] += 1
        if not mask:
            counts['uncertain'] += 1
            continue
        out[p['cell']].extend([p['k'], mask])
        counts['samples'] += 1
        if mask & 0x3ffff:
            counts['green'] += 1
        if p['b']=='Villa Devoto':
            counts['devoto'] += 1
            counts['devoto green'] += bool(mask & 0x3ffff)
    data = ',\n'.join('  '+json.dumps(k)+':'+json.dumps(v,separators=(',', ':')) for k, v in out.items())
    encoded = '{\n'+data+'\n}\n'
    target = Path('src/garden-colours.json')
    if '--write' in sys.argv:
        target.write_bytes(encoded.encode('utf-8'))
    elif target.read_text('utf-8') != encoded:
        raise ValueError('Regenerate the front garden estimates with --write')
    print(dict(counts))


if __name__=='__main__':
    if '--download' in sys.argv:
        acquire()
    bake()
