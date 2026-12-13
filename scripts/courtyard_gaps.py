"""Fit remaining pockets in residential parcels. Use the GCBA cadastral
cache from scripts/patios.py --register and the same 2017 raster cache as
courtyard_plans.py. Only evidence-backed inner gardens are considered.
"""
from courtyard_plans import (np,sh,tiles,work,atlas,courts,read,decode,local,matrix,registered,
    cKDTree,fit,corners,pack,struct,base64,Counter,Path,json,sys)
from functools import lru_cache
import pickle

class PlainRows(pickle.Unpickler):
    def find_class(self,module,name):
        raise ValueError('Residential cache must contain plain coordinates')

# Road borders are cut back on every side of the block, including corners
# where the entrance register only mentions one of the two streets.
blocks=[]
for data in atlas['blocks']:
    ring=sh.Polygon(np.asarray(data).reshape(-1,2)*.5)
    if not ring.is_valid or not 1540<ring.area<44000:continue
    solid=ring.buffer(-9.5,quad_segs=2,join_style='mitre')
    if not solid.is_empty:blocks.append(solid)
inside=sh.STRtree(blocks)

@lru_cache(40)
def used(cell):
    if cell not in courts:return []
    return [sh.Polygon(q) if k else sh.LineString(q).buffer(.11) for k,q in decode(cell) if k<8]

def extra(cell):
    i,j=map(int,cell.split('_'))
    origin,uv,basis=trans=matrix(cell)
    with open(Path('.geo/courts')/(cell+'.pkl'),'rb') as f:
        raw=PlainRows(f).load()
    if not raw:return []
    growth=[]
    built=[]
    taken=[]
    for a in range(i-1,i+2):
        for b in range(j-1,j+2):
            other=f'{a}_{b}'
            pts,walls=local(other)
            growth.extend(pts)
            built.extend(walls)
            taken.extend(used(other))
    if not growth or not built:return []
    near=cKDTree(growth)
    structures=sh.STRtree(built)
    saved=sh.STRtree(taken+registered)
    barriers=sh.STRtree(registered+built+taken)
    result=[]
    for code,path,streets in raw:
        lot=sh.Polygon(path)
        if not lot.is_valid or lot.area<80:continue
        ids=inside.query(lot,predicate='intersects')
        if len(ids)!=1:continue
        # Limit candidates to lots already supporting a street building.
        # A gap completely open to the street is not a back garden.
        hits=structures.query(lot,predicate='intersects')
        if not 1<=len(hits)<=55:continue
        free=lot.intersection(inside.geometries[ids[0]])
        if free.area<13:continue
        overlaps=saved.query(free,predicate='intersects')
        if len(overlaps) and sh.area(sh.intersection(free,saved.geometries[overlaps])).sum()>free.area*.75:continue
        if not np.all(sh.is_valid(structures.geometries[hits])):continue
        walls=sh.union_all(structures.geometries[hits])
        if lot.intersection(walls).area<lot.area*.14:continue
        roads=sh.MultiLineString([[((x-211)*.25,(z-207)*.25),((u-211)*.25,(v-207)*.25)] for x,z,u,v in streets])
        if not roads.intersects(walls.buffer(3.5)):continue
        space=free.difference(walls)
        if space.area<13:continue
        if len(overlaps):space=space.difference(sh.union_all(saved.geometries[overlaps]))
        if space.area<13:continue
        for shape in sh.get_parts(space):
            if shape.geom_type!='Polygon' or shape.area<13 or shape.area>625:continue
            # Remove hairline slivers, protect the shared wall, and keep
            # no interior holes. Never stretch the resulting hull.
            cleaned=shape.buffer(-.53,join_style='mitre').buffer(.32,join_style='mitre')
            for part in sh.get_parts(cleaned):
                if part.geom_type!='Polygon' or part.interiors or part.area<10.2 or part.area<part.length*.68:continue
                q=np.rint(np.asarray(part.simplify(.1).exterior.coords)[:-1]*20)*.05
                if not 3<=len(q)<=42:continue
                poly=sh.Polygon(q)
                if not poly.is_valid or not shape.contains(poly):continue
                if poly.distance(roads)<6.75 or len(barriers.query(poly,predicate='intersects')):continue
                try:tone,pieces=fit(q,trans,near,barriers)
                except FileNotFoundError:continue
                if not tone or not any(r[0]<4 or r[0]>=14 for r in pieces):continue
                if any(near.query(p,distance_upper_bound=1.37)[0]<1.37 for r in pieces if r[0]<4 for p in corners(r).exterior.coords):continue
                if any(poly.intersects(other) for other,*_ in result):continue
                result.append((poly,q,tone,pieces))
    return result

def bake():
    out={}
    totals=Counter()
    for n,cell in enumerate(sorted(courts)):
        rows=extra(cell)
        if rows:
            i,j=map(int,cell.split('_'))
            paths=bytearray()
            for _,q,tone,items in rows:
                paths.extend(struct.pack('<H',256+len(q)))
                paths.extend(np.rint((q-[384*i,384*j])*20).astype('<i2').tobytes())
            sig,plans=pack(cell,[(t,parts) for _,_,t,parts in rows],totals)
            out[cell]=[sig,base64.b64encode(paths).decode('ascii'),plans]
        if n%100==99:print(n+1,dict(totals),flush=True)
    text=',\n'.join('  '+json.dumps(k)+':'+json.dumps(v,separators=(',',':')) for k,v in out.items())
    data=('{\n'+text+'\n}\n').encode('ascii')
    target=Path('src/courtyard-infill.json')
    if '--write' in sys.argv:target.write_bytes(data)
    elif target.read_bytes().replace(b'\r\n',b'\n')!=data:raise ValueError('Rebuild the infill with --write')
    print(dict(totals),len(data))


if __name__=='__main__':bake()
