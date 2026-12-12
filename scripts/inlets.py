"""Place municipal sumideros along the exposed edges of the rendered pavement."""
from corners import plan
from geo import *
import numpy as np
from collections import Counter,defaultdict
import csv, re

def survey_inlets():
    rows=[]
    for n in range(1,6):
        file=cache/f'sumideros-zona-{n}.csv'
        if not file.exists():
            base='https://cdn.buenosaires.gob.ar/datosabiertos/datasets/ministerio-de-espacio-publico-e-higiene-urbana/sumideros/'
            urllib.request.urlretrieve(base+file.name,file)
        with file.open(encoding='latin-1',newline='') as f:
            rows.extend((n,r['tipo_sumi'].strip().upper(),r['WKT']) for r in csv.DictReader(f))
    polygons=sh.from_wkt([r[2] for r in rows])
    polygons=sh.transform(polygons,lambda a:a@np.array(xf[:4]).reshape(2,2).T+xf[4:])
    corners=sh.get_coordinates(sh.oriented_envelope(polygons)).reshape(-1,5,2)
    center=(corners[:,0]+corners[:,2])/2
    sides=np.diff(corners[:,:3],axis=1)
    widths=np.linalg.norm(sides,axis=2)
    tangent=sides[np.arange(len(rows)),widths.argmax(axis=1)]
    axis=tangent/widths.max(axis=1)[:,None]
    return rows,center,axis,widths.max(axis=1),widths.min(axis=1)

def curb_edges(data):
    n=data['count2']
    p=data['walks'].reshape(-1,2)*.1
    idx=np.arange(len(p))+1
    idx[n.cumsum()-1]-=n
    seg=p[idx]-p
    strip=np.repeat(np.arange(len(n)),n)
    # Polygon winding selects the side facing the carriageway.
    area=np.bincount(strip,p[:,0]*seg[:,1]-p[:,1]*seg[:,0])
    distance=np.linalg.norm(seg,axis=1)
    use=distance>.74
    direction=seg[use]/distance[use,None]
    normal=np.stack([direction[:,1],-direction[:,0]],axis=1)*np.sign(area[strip[use],None])
    return p[use],direction,normal,distance[use]

def encode(rows,center,axis,width,depth,atlas):
    zone=np.array([r[0] for r in rows])
    data=plan(atlas)
    n=data['count2']
    p=data['walks'].reshape(-1,2)*.1
    sidewalk=sh.STRtree(sh.polygons(sh.linearrings(p,indices=np.repeat(np.arange(len(n)),n))))
    start,along,normal,length=curb_edges(data)
    lines=sh.linestrings(np.stack([start,start+length[:,None]*along],axis=1))
    tree=sh.STRtree(lines)
    def matches(xy,radius=1.86):
        ii,jj=tree.query(sh.points(xy),predicate='dwithin',distance=radius)
        cos=np.abs((axis[ii]*along[jj]).sum(axis=1))
        p=xy[ii]-start[jj]
        off=(p*normal[jj]).sum(axis=1)
        u=(p*along[jj]).sum(axis=1)
        valid=np.where((cos>.945)&(u>-.2)&(u<length[jj]+.2)&(off>-.94))[0]
        score=np.abs(off-.5)+(1-cos)*11+np.maximum(0,1-np.minimum(u,length[jj]-u))*.24
        order=valid[np.argsort(score[valid],kind='stable')]
        best=order[np.unique(ii[order],return_index=True)[1]]
        return ii[best],jj[best],off[best],u[best],cos[best]

    def calibrate(zone):
        i,j,off,u,cos=matches(center)
        shifts=np.zeros((6,2))
        for k in range(1,6):
            subset=(zone[i]==k)&(cos>.996)
            for _ in range(3):
                shifts[k]=np.linalg.lstsq(normal[j[subset]],.5-off[subset],rcond=None)[0]
                residual=off+normal[j]@shifts[k]-.5
                subset &= abs(residual)<.48
        return shifts

    shifts=calibrate(zone)
    print('Offset from supply coordinates in metres',np.round(shifts[1:],3).tolist())
    i,j,off,u,cos=matches(center+shifts[zone])
    # A nominal three-by-one metre footprint is used even for half grates.
    # Match a parallel edge rather than treating the envelope as a cover.
    keep=(np.abs(off-depth[i]/2)<.46)&(cos>.979)&(np.minimum(u,length[j]-u)>.1)&(width[i]>=1.0)
    i,j,u=i[keep],j[keep],u[keep]
    mid=start[j]+u[:,None]*along[j]
    facing=normal[j]
    def paved(query):
        hits=sidewalk.query(sh.points(query),predicate='within')[0]
        return np.bincount(hits,minlength=len(i))>0
    # A seam between neighbouring parcels can run parallel to a junction.
    # Both ends of the cover must have a sidewalk inland and space outside.
    valid=np.ones(len(i),dtype=bool)
    for d in [-.69,0,.69]:
        pos=mid+d*along[j]
        valid &= paved(pos-.33*facing)&~paved(pos+.35*facing)&~paved(pos+.64*facing)
    count=Counter()
    active={tuple(t[:2]) for t in atlas['tiles']}
    built=defaultdict(list)
    near=defaultdict(list)
    zones=Counter()
    for k in np.argsort(np.linalg.norm(mid+.5*facing-center[i]-shifts[zone[i]],axis=1),kind='stable'):
        if not valid[k]:continue
        x,z=mid[k]
        if abs(x)<72 and abs(z)<1150 or key(x,z) not in active:continue
        area,kind,_=rows[i[k]]
        match=re.fullmatch(r'(?:(\d+)V)?(?:(\d+(?:\.5)?)RR?)?',kind)
        if not match or not kind:continue
        windows=int(match[1] or 0)
        grates=round(2*float(match[2] or 0))
        if not windows+grates:continue
        # The template limits the width to a short central bay even if
        # a large compound unit has many more slots in the register.
        a,b=math.floor(x/2),math.floor(z/2)
        if any(math.hypot(x-r,z-s)<1.83 for m in range(a-1,a+2) for n in range(b-1,b+2) for r,s in near[m,n]):continue
        near[a,b].append((x,z))
        nx,nz=facing[k]
        row=[round(x*100),round(z*100),round(math.atan2(nx,nz)*1000),windows,grates]
        cell=key(row[0]*.01,row[1]*.01)
        if cell not in active:continue
        built['%s_%s'%cell].append(row)
        zones[area]+=1
        count[bool(windows),bool(grates)]+=1
    print('Rows',len(rows),'parallel',len(i),'at kerb',int(valid.sum()),'retained',sum(zones.values()),len(built),'sectors')
    print('Zones',zones,'window/grate',count)
    return {name:sorted(v) for name,v in sorted(built.items())}

def main():
    atlas=json.load(gzip.open(output/'index.bin'))
    register=output/'corners.bin'
    corners=json.load(gzip.open(register))
    fitted=encode(*survey_inlets(),atlas)
    if len(fitted)<900:raise ValueError('Check inlet projection and pavement alignment')
    corners['inlets']=fitted
    packed(register,corners)

if __name__=='__main__':main()
