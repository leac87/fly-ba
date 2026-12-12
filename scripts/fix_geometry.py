"""Recover degenerate quarter-metre outlines from the source or drop sub-pixel slivers."""
from geo import *
def winding(p):
    return sum(p[k-2]*p[k+1]-p[k-1]*p[k] for k in range(0,len(p),2))
def repair(p):
    if winding(p)<0:return p
    polygon=sh.Polygon(list(zip(p[::2],p[1::2])))
    if not polygon.is_valid:polygon=sh.make_valid(polygon)
    parts=[g for g in sh.get_parts(polygon) if g.geom_type=='Polygon' and g.area>4]
    if parts:
        ring=sh.orient_polygons(max(parts,key=lambda g:g.area),exterior_cw=True).exterior
        result=[round(v) for pair in ring.coords[:-1] for v in pair]
        if winding(result)<0:return result
    return None
def main():
    data=json.load(gzip.open(output/'index.bin'))
    fixed=dropped=0
    for row in data['tiles']:
        i,j=row[:2]
        path=output/f'{i}_{j}.bin'
        batch=json.load(gzip.open(path))
        count=fixed+dropped
        recovered=[]
        for b in batch[0]:
            p=b[3:]
            new=repair(p)
            if new is None:dropped+=1
            elif new!=p:recovered.append([*b[:3],*new]);fixed+=1
            else:recovered.append(b)
        if fixed+dropped>count:
            batch[0]=recovered
            packed(path,batch)
            row[2]=len(recovered)
    packed(output/'index.bin',data)
    print('Reoriented',fixed,'removed',dropped)
if __name__=='__main__':main()
