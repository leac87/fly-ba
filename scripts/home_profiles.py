"""Tie residential fronts to the municipal heritage review and roof palette.
Run after the final frontage fit. Keep the lookup aligned with the uncut
records in each sector. No photographs or descriptive attributes ship.
"""
from geo import cache, output, local, packed, json, gzip, math, sh
from wall_study import canonical
from collections import Counter
from aerial import pixel, tilecache
from geo import wgs
from functools import lru_cache
from PIL import Image
import numpy as np


def register():
    path = cache / 'areas-de-proteccion-historica.geojson'
    if not path.exists():
        import urllib.request
        records = json.loads((cache / 'areas-proteccion-historica.json').read_bytes())['resources']
        url = next(r['url'] for r in records if r['url'].endswith('/areas-de-proteccion-historica.geojson'))
        with urllib.request.urlopen(url, timeout=120) as r:
            raw = r.read()
            json.loads(raw)
            path.write_bytes(raw)
    history = json.loads((cache / 'catalog-sites.json').read_bytes())
    lookup = {}
    for f in json.loads(path.read_bytes())['features']:
        p = f['properties']
        code = canonical(p['SMP'] or '')
        if not code or not f['geometry']:
            continue
        # Review under 3056 includes many cases without protection.
        # Never promote them to listed buildings on this evidence.
        grade = 2 if code in history or p['CATALOGACI'] in ('APH','SINGULAR') else int(p['LEY_3056']=='SI')
        if grade:
            lookup[code] = (grade, local(f['geometry']))
    return history, lookup


@lru_cache(36)
def colour(i, j):
    path = tilecache / f'{i}_{j}.png'
    if not path.exists():
        return None
    with Image.open(path) as image:
        r,g,b = np.asarray(image.convert('RGB'), dtype=np.float32)[::-1].transpose(2,0,1)
    return (r>85) & (r>g*1.25) & (r>b*1.29)


def warm_cover(x,z,angle,width):
    # Test a majority of a small patch inside the property. A red sample is
    # only an artistic cue for tile accents, never proof of a roof type.
    nx,nz = math.sin(angle),math.cos(angle)
    span = min(2.6, width*.29)
    votes = 0
    for u in (-span,0,span):
        for v in (2.3,4.4,6.5):
            a,b = pixel(*wgs(x+u*nz-v*nx,z-u*nx-v*nz))
            tile = colour(int(a),int(b))
            if tile is not None and tile[int(b*256)%256,int(a*256)%256]:
                votes += 1
    return votes>=5


def main():
    history,lookup = register()
    data = json.load(gzip.open(output/'index.bin'))
    counts = Counter()
    layers = {}
    for i,j,*_ in data['tiles']:
        cell = f'{i}_{j}'
        rows = json.load(gzip.open(output/(cell+'.bin')))[1]
        hints = bytearray(b'0'*len(rows))
        for k,row in enumerate(rows):
            x,z,a,w,kind,_,site,_,h,corner,smp = row[:11]
            if kind!=1 or site>=0 or not smp:
                continue
            counts['housing rows'] += 1
            code = canonical(smp)
            levels = row[11]>>5 if len(row)>11 else 0
            angle = a*.001
            grade = 0
            if code in lookup:
                value,polygon = lookup[code]
                # This release uses the same shifted grid as frentes-parcelas.
                # Undo the correction from directory.py on the query only.
                point = sh.Point(x/4+52.75-math.sin(angle)*1.5,z/4+51.75-math.cos(angle)*1.5)
                if polygon.distance(point)<1.6:
                    grade = value
                else:
                    counts['spatial mismatch'] += 1
            elif code in history:
                grade = 2
            if grade:
                counts['review' if grade==1 else 'catalogue'] += 1
            if h and not corner and 0<levels<=3 and w>=19 and warm_cover(x/4,z/4,angle,w/4):
                counts['red cue'] += 1
                grade |= 4
            hints[k] += grade
        if hints.count(b'0')<len(rows):
            layers[cell] = hints.decode('ascii')
    data['homeHints'] = layers
    target = output/'index.bin'
    packed(target.with_suffix('.part'), data)
    target.with_suffix('.part').replace(target)
    print(dict(counts), 'sectors',len(layers), 'bytes',target.stat().st_size)


if __name__=='__main__':
    main()
