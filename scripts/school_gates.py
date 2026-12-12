"""Reconcile reviewed school streets with public frontages after tenant_review.
Input fields are school index, registry address, old sector and old doorway,
wall flag, new doorway x4/z4, milliradians, width x4, road ID, height x4 and
the parcel's documented street number (zero when not present in the survey).
"""
from geo import output,json,gzip,key,packed,Path

def revise():
    changes=json.loads(Path(__file__).with_name('school-gates.json').read_bytes())
    index=output/'index.bin'
    data=json.loads(gzip.decompress(index.read_bytes()))
    manifest={tuple(entry[:2]):entry for entry in data['tiles']}
    cells={}
    def tile(cell):
        if cell not in cells:cells[cell]=json.loads(gzip.decompress((output/('%d_%d.bin'%cell)).read_bytes()))
        return cells[cell]
    changed=0
    for site,addr,i,j,u,v,wall,x,z,theta,w,street,h,n in changes:
        place=data['places'][site]
        assert place[4]==addr and place[5]==1,site
        if place[6:9]==[x,z,theta]:continue
        assert place[6:8]==[u,v],site
        original=next(r for r in tile((i,j))[1] if r[6]==site)
        original[6]=-1
        destination=key(x/4,z/4)
        rows=tile(destination)[1]
        if wall:
            # No frontage on the reported street. Anchor to a measured,
            # street-facing wall of the building that contains the school pin.
            assert not n and h>0
            rows.append([x,z,theta,w,4,0,site,street,h,0,''])
        else:
            candidate=next(r for r in rows if r[:4]==[x,z,theta,w] and r[5]==n and r[7]==street and r[8]==h and r[6]<0)
            assert n or (candidate[10] and candidate[10]==original[10]),site
            candidate[6]=site
        place[6:]=[x,z,theta,min(72,w)]
        if not n:place.extend([0,1])
        changed+=1
    for cell,datafile in cells.items():
        manifest[cell][3]=len(datafile[1])
        packed(output/('%d_%d.bin'%cell),datafile)
    if changed:packed(index,data)
    print(changed,'reassigned signs in',len(cells),'tiles')
if __name__=='__main__':revise()
