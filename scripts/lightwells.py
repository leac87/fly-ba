"""Recover patios de aire y luz from the inner rings of the municipal building survey.
Run after horizon.py, before overview.mjs. The original section indices stay stable
for facade, school and rooftop surveys. Units are quarter metres throughout.
"""
import argparse, base64, collections, struct, zipfile
from geo import cache, output, gzip, json, project, sh, key, packed
from survey import simplify_ring

# Only 0.3% of records are multipart. Skip the rest before projecting.
def scan():
    with zipfile.ZipFile(cache/'tejido.zip') as z:
        with z.open(next(n for n in z.namelist() if n.endswith('.shp'))) as shp:
            shp.read(100)
            while header:=shp.read(8):
                rid,l=struct.unpack('>ii',header); data=shp.read(l*2)
                if len(data)<44:continue
                rings,n=struct.unpack_from('<II',data,36)
                if rings<2:continue
                offset=44+4*rings
                points=[project(x,y) for x,y in struct.iter_unpack('<dd',data[offset:offset+n*16])]
                idx=(*struct.unpack_from('<%di'%rings,data,44),n)
                shapes=[]
                for j in range(rings):
                    p=points[idx[j]:idx[j+1]]
                    area=sum(x*b-z*a for (x,z),(a,b) in zip(p,p[1:]))*.5
                    shapes.append((area,p))
                yield rid,shapes

def polygon(p):
    return sh.Polygon(list(zip(p[::2],p[1::2])))

def interior(g, available, min_area):
    # A rounded vertex can land on a neighbouring wall. Keep a grid
    # interval between rings: each must triangulate as a separate hole.
    if not g.is_valid:g=g.buffer(0)
    if g.is_empty:return
    if not sh.contains_properly(available,g):
        safe=available.buffer(-1.2,join_style='mitre')
        g=sh.intersection(g,safe,grid_size=1)
    for q in sh.get_parts(g):
        if q.geom_type!='Polygon' or q.area<min_area or q.interiors:continue
        if not q.is_valid or not sh.contains_properly(available,q):continue
        pts=list(q.exterior.coords)[:-1]
        if not sh.is_ccw(q.exterior):pts.reverse()
        yield [round(c) for pt in pts for c in pt]

def survey():
    bins=collections.defaultdict(dict)
    for rid,shapes in scan():
        outer=[p for area,p in shapes if area>0]
        if len(outer)!=1:raise ValueError(f'Unexpected survey ring order in record {rid}')
        xs,zs=zip(*outer[0])
        i,j=key((min(xs)+max(xs))/2,(min(zs)+max(zs))/2)
        coords=tuple(v for pt in simplify_ring(outer[0]) for v in pt)
        bins[f'{i}_{j}'][coords]=[p for area,p in shapes if area<0]
    return bins

def distant(cell, source, cuts, raw, low):
    # Match to a simplified tier only where the source has a surveyed
    # void at that height. Keep shorter structures in the opening intact.
    i,j=map(int,cell.split('_'))
    data=base64.b64decode(source[1])
    rows=struct.unpack('<%dh'%(len(data)//2),data)
    candidates=[]
    for idx,rings in cuts.items():
        if raw[idx][0]>=100:
            for p in rings:
                g=polygon(p)
                if g.area>=16*6:candidates.append((raw[idx][0],g))
    result={}
    t=0
    while candidates and t<len(rows):
        peak,h,base,style,roof,n=rows[t:t+6]
        p=rows[t+6:t+6+n*2]
        potential=[g for height,g in candidates if base<height<=peak and height>=h-8]
        if potential:
            shell=polygon([v+1536*(i if k%2==0 else j) for k,v in enumerate(p)])
            if shell.is_valid:
                for g in potential:
                    if not shell.contains(g.centroid) or g.area>=shell.area:continue
                    for ring in interior(g,shell,16*6):
                        result.setdefault(t,[]).append([v-1536*(i if k%2==0 else j) for k,v in enumerate(ring)])
                        shell=shell.difference(polygon(ring))
        t+=6+n*2
    # At medium range the sub-25 m layer normally uses oriented boxes.
    # Replace a matching instance with its actual perforated footprint.
    lookup={}
    for idx,rings in cuts.items():
        h,s,r,*p=raw[idx]
        if h>=100:continue
        x=round((min(p[::2])+max(p[::2]))/8)
        z=round((min(p[1::2])+max(p[1::2]))/8)
        lookup[h,x,z,s,r]=(p,rings)
    remove=[];extra=[]
    def local(p):
        return [v-1536*(i if k%2==0 else j) for k,v in enumerate(p)]
    for t in range(0,len(low),7):
        h,x,z,w,d,s,r=low[t:t+7]
        match=lookup.pop((h,x,z,s,r),None)
        if not match:continue
        p,rings=match
        result[len(rows)+len(extra)]=[local(ring) for ring in rings]
        remove.append(t)
        extra.extend([h,h,0,s,r,len(p)//2,*local(p)])
    return result,remove,extra

def build():
    bins=survey()
    stats=collections.Counter()
    wells={}; skyline={};courts={}
    atlas=json.load(gzip.open(output/'index.bin'))
    roofs=json.load(gzip.open(output/'rooftops.bin'))
    horizon=json.load(gzip.open(output/'horizon.bin'))
    low={f'{i}_{j}':row for i,j,row in json.load(gzip.open(output/'sky.bin'))}
    omit=json.loads((cache/'distant-exclude.json').read_bytes())
    for cell,plans in sorted(bins.items()):
        path=output/(cell+'.bin')
        if not path.exists():continue
        parts=json.load(gzip.open(path))[0]
        tones=base64.b64decode(roofs[cell][0])
        cuts={}
        for idx,row in enumerate(parts):
            holes=plans.pop(tuple(row[3:]),None)
            if not holes:continue
            if idx in omit.get(cell,[]):stats['custom']+=1;continue
            if tones[idx]>=32:stats['hip']+=1
            shell=polygon(row[3:])
            if not shell.is_valid:stats['invalid']+=1;continue
            for hole in holes:
                pts=simplify_ring(hole)
                if len(pts)<3:continue
                for p in interior(sh.Polygon(pts),shell,8):
                    g=polygon(p)
                    stats['area']+=g.area/16
                    stats['openings']+=1
                    cuts.setdefault(idx,[]).append(p)
                    shell=shell.difference(g)
            if idx in cuts:stats['sections']+=1
        stats['unmatched']+=len(plans)
        if not cuts:continue
        wells[cell]=cuts
        if cell in horizon:
            tiers,skip,extra=distant(cell,horizon[cell],cuts,parts,low[cell])
            if skip:
                courts[cell]=[skip,extra]
                stats['low']+=len(skip)
            if tiers:
                skyline[cell]=tiers
                stats['sky']+=sum(map(len,tiers.values()))
    atlas.update(lightwells=wells,skyCourts=skyline,courtRows=courts)
    print(len(wells),'sectors',stats)
    return atlas

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--apply',action='store_true')
    args=parser.parse_args()
    atlas=build()
    if args.apply:packed(output/'index.bin',atlas)
