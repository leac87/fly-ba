"""Build walkable sidewalk ribbons, curb measurements and street finishes."""
from collections import Counter,defaultdict
from pathlib import Path
import pickle
import numpy as np
import osmium
from geo import cache,output,packed,survey,json,gzip,project,math,key,sh,urllib,districts
from directory import streetname

def cached(name,build):
    target=cache/(name+'.pkl')
    if not target.exists():
        data=build()
        part=target.with_suffix('.part')
        part.write_bytes(pickle.dumps(data,5))
        part.replace(target)
        return data
    return pickle.loads(target.read_bytes())

def mapping():
    streets=[]
    boundary=sh.union_all([p for name,p in districts()]).buffer(70)
    sh.prepare(boundary)
    codes={'asphalt':1,'sett':2,'unhewn_cobblestone':2,'cobblestone':2,'cobblestone:flattened':2,
           'concrete':3,'concrete:plates':3,'paving_stones':4,'bricks':4}
    classes=('residential','tertiary','secondary','primary','living_street','pedestrian','trunk','motorway','unclassified')
    lines=osmium.FileProcessor(str(cache/'ba.osm.pbf')).with_locations().with_filter(osmium.filter.KeyFilter('highway'))
    for w in lines:
        if not w.is_way():continue
        tags=w.tags
        if tags.get('highway') not in classes or tags.get('tunnel')=='yes':continue
        surface=codes.get(tags.get('surface'),0)
        lanes=tags.get('lanes','')
        lanes=int(lanes) if lanes.isdigit() and 0<int(lanes)<=12 else 0
        if not surface and not lanes:continue
        path=[project(n.lon,n.lat) for n in w.nodes if n.location.valid()]
        if len(path)<2 or not sh.intersects_xy(boundary,*path[len(path)//2]):continue
        streets.append((surface,lanes,streetname(tags.get('name','')),path))
    print('Road surveys',len(streets),Counter(p[0] for p in streets),flush=True)
    return streets

def paving():
    f=cache/'veredas-2019.zip'
    if not f.exists():
        urllib.request.urlretrieve('https://cdn.buenosaires.gob.ar/datosabiertos/datasets/ministerio-de-espacio-publico-e-higiene-urbana/veredas/veredas-2019.zip',f)
    # Register each part of the city against coincident parcel endpoints.
    # The official datasets use different releases of the cadastral network.
    refs={}
    for path in sorted((cache/'survey').glob('*.f')):
        for smp,x,z,a,b,corner,*_ in pickle.loads(path.read_bytes()):
            if not corner and math.hypot(x-a,z-b)>22:
                refs[smp]=[(x/4-52.75,z/4-51.75),(a/4-52.75,b/4-51.75)]
    offsets=defaultdict(list)
    raw=[]
    for (smp,corner),ring in survey('veredas-2019',['SMP','ESQUINA']):
        if len(ring)<4:continue
        x,z=ring[0]
        grid=math.floor(x/768),math.floor(z/768)
        if corner=='N':
            for u,v in refs.get(smp.lstrip('0'),[]):
                a,b=min(((a-u,b-v) for a,b in ring),key=lambda d:d[0]**2+d[1]**2)
                if math.hypot(a-.28,b+.5)<.9:offsets[grid].append((a,b))
        raw.append((grid,ring))
    corrections={k:np.median(p,axis=0) for k,p in offsets.items() if len(p)>26}
    print('Survey matches',sum(map(len,offsets.values())),'grids',len(corrections),flush=True)
    del refs,offsets
    out=[]
    for grid,ring in raw:
        dx,dz=corrections.get(grid,(.28,-.505))
        poly=sh.Polygon(ring)
        if poly.area<.65 or poly.area>3600:continue
        if not poly.is_valid:poly=poly.buffer(0)
        for g in sh.get_parts(poly.simplify(.105)):
            if g.geom_type!='Polygon' or g.area<.65 or len(g.interiors):continue
            # Use decimetres. Preserve shared corners after simplification.
            coords=np.rint((sh.get_coordinates(g.exterior)[:-1]-[dx,dz])*10).astype('int32')
            coords=coords[np.any(coords!=np.roll(coords,1,axis=0),axis=1)]
            if len(coords)<3:continue
            out.append(coords.reshape(-1).tolist())
    print('Sidewalks',len(out),flush=True)
    return out

def measure(data,paths,mapped):
    # Intersect five cross sections on each centerline with surveyed edges.
    # Keep measurements separate for each side of an asymmetric carriageway.
    lines=[];names=[];addr=[];kinds=[];profiles=[]
    for i,(road,t,low,high,direct,bike,*pts) in enumerate(data['roads']):
        profiles.append([0]*(len(pts)//2-1)*4)
        if t>2:continue
        for j,(x,z,a,b) in enumerate(zip(pts[::2],pts[1::2],pts[2::2],pts[3::2])):
            if math.hypot(a-x,b-z)<1:continue
            lines.append(((x*.5,z*.5),(a*.5,b*.5)))
            names.append(streetname(data['names'][road]))
            addr.append((i,j));kinds.append(t)
    lines=np.array(lines)
    tangent=lines[:,1]-lines[:,0]
    length=np.linalg.norm(tangent,axis=1)
    tangent/=length[:,None]
    normal=tangent[:,::-1]*np.array([-1,1])
    mid=np.mean(lines,axis=1)
    borders=np.concatenate([np.asarray(p+[p[0],p[1]],dtype=float).reshape(-1,2)/10 for p in paths])
    ix0=np.cumsum([0]+[len(p)//2+1 for p in paths])
    mask=np.ones(len(borders),bool)
    mask[ix0[1:]-1]=False
    edges=np.stack([borders[mask],borders[np.roll(mask,1)]],axis=1)
    print('Sampling',len(edges),'edges along',len(lines),'segments',flush=True)
    tree=sh.STRtree(sh.linestrings(edges))
    samples=np.array([-.285,-.139,0,.139,.285])
    points=mid[:,None,:]+samples[None,:,None]*(lines[:,1]-lines[:,0])[:,None,:]
    p=points.reshape(-1,2)
    n=np.repeat(normal,len(samples),axis=0)
    extent=np.repeat(np.where(np.array(kinds)==2,17,9),len(samples))
    rays=sh.linestrings(np.stack([p-n*extent[:,None],p+n*extent[:,None]],axis=1))
    si,ei=tree.query(rays,predicate='intersects')
    def cross(a,b):return a[:,0]*b[:,1]-a[:,1]*b[:,0]
    vector=edges[ei,1]-edges[ei,0]
    det=cross(n[si],vector)
    delta=cross(edges[ei,0]-p[si],vector)/np.where(np.abs(det)<1e-9,1e-9,det)
    valid=np.abs(det)>.72*np.linalg.norm(vector,axis=1)
    for side,sign in enumerate([1,-1]):
        dist=np.full(len(n),np.inf)
        np.minimum.at(dist,si[valid],np.where(delta[valid]*sign>0,delta[valid]*sign,np.inf))
        rows=dist.reshape(-1,len(samples))
        med=np.median(rows,axis=1)
        for i,d in enumerate(med):
            if not 1.58<=d<=16.5 or length[i]<7:continue
            if np.count_nonzero(np.abs(rows[i]-d)<1.12)<3:continue
            ri,rj=addr[i]
            profiles[ri][4*rj+side]=round(d*10)
    del tree,borders,edges,rays,si,ei
    # Match the local direction and position. A parallel side street must
    # not inherit the finish of a main avenue one block away.
    pairs=[];attrs=[]
    for surface,lanes,name,path in mapped:
        for a,b in zip(path,path[1:]):
            if math.dist(a,b)<1:continue
            pairs.append((a,b));attrs.append((surface,lanes,name))
    pairs=np.array(pairs);cost=np.full(len(lines),1000.)
    index=sh.STRtree(sh.linestrings(pairs))
    i,j=index.query(sh.points(mid),predicate='dwithin',distance=11)
    vec=pairs[j,1]-pairs[j,0]
    mag=np.linalg.norm(vec,axis=1)
    vec/=mag[:,None]
    alignment=np.abs((vec*tangent[i]).sum(axis=1))
    from_start=mid[i]-pairs[j,0]
    along=(vec*from_start).sum(axis=1)
    d=np.linalg.norm(from_start-np.clip(along,0,mag)[:,None]*vec,axis=1)
    for k in np.flatnonzero((alignment>.93)&(length[i]>=4)):
        row=i[k];surface,lanes,road=attrs[j[k]]
        match=road==names[row]
        if d[k]>(11 if match else 3.55):continue
        score=d[k]+(0 if match else 6)+20*(1-alignment[k])
        if score>=cost[row]:continue
        cost[row]=score
        ri,rj=addr[row]
        profiles[ri][4*rj+2:4*rj+4]=surface,lanes
    return profiles

def main():
    path=output/'index.bin'
    data=json.load(gzip.open(path))
    ways=cached('road-material',mapping)
    paths=cached('vereda-mesh',paving)
    profiles=measure(data,paths,ways)
    data['profiles']=profiles
    counts=Counter()
    for row,road in zip(profiles,data['roads']):
        for j in range(0,len(row),4):
            right,left,surface,lanes=row[j:j+4]
            if right or left:counts['width']+=1
            if right and left:counts['both sides']+=1
            counts[surface]+=1
            if lanes:counts['lanes']+=1
        if data['names'][road[0]] in ['AV. SANTA FE','DEFENSA','AYACUCHO','AV. JURAMENTO','PERU'] and road[2] in (1601,1201,4101,2301):print(data['names'][road[0]],road[2],row)
    print(counts,flush=True)
    cells=defaultdict(list)
    for p in paths:
        x=(max(p[::2])+min(p[::2]))/20
        z=(max(p[1::2])+min(p[1::2]))/20
        if abs(x)<64 and abs(z)<1150:continue
        cells[key(x,z)].append(p)
    total=0
    for row in data['tiles']:
        i,j=row[:2]
        lot=output/f'{i}_{j}.bin'
        old=json.load(gzip.open(lot))
        sidewalks=cells[i,j]
        total+=len(sidewalks)
        row[5:]=[len(sidewalks)]
        if len(old)<4 or old[3]!=sidewalks:packed(lot,old[:3]+[sidewalks])
    packed(path,data)
    print('Included',total,'pavement polygons',flush=True)
if __name__=='__main__':main()
