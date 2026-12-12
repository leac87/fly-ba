"""Place paired CABA nomencladores on the surveyed pavement of each junction."""
from geo import *
from collections import Counter,defaultdict
import re,unicodedata,osmium
import numpy as np
from scipy.spatial import cKDTree

# Preserve the street registry name. Use the spelling from OSM only if all
# words agree, allowing for accents, common abbreviations and letter case.
def norm(s):
    words=re.findall(r'[a-z0-9ñ]+', ''.join(c for c in unicodedata.normalize('NFD',s.lower().replace('ñ','~')) if not unicodedata.combining(c)).replace('~','ñ'))
    abbreviations={'av':'avenida','pje':'pasaje','gral':'general','pres':'presidente','dr':'doctor','int':'intendente','pte':'presidente','cnel':'coronel','tte':'teniente','ing':'ingeniero'}
    return ' '.join(abbreviations.get(k,k) for k in words)
class Names(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.counts=defaultdict(Counter)
    def way(self,w):
        s=w.tags.get('name')
        if not s or not w.tags.get('highway') or len(s)>65 or s.upper()==s:return
        self.counts[norm(s)][s]+=1

def spelling(names):
    path=cache/'corner-spelling.json'
    pbf=cache/'ba.osm.pbf'
    if not path.exists() or pbf.stat().st_mtime>path.stat().st_mtime:
        db=Names()
        db.apply_file(str(pbf))
        mapping={k:v.most_common(1)[0][0] for k,v in db.counts.items()}
        path.write_text(json.dumps(mapping,ensure_ascii=False),encoding='utf8')
    mapped=json.loads(path.read_text(encoding='utf8'))
    result={}
    for i,s in enumerate(names):
        if norm(s) in mapped:
            t=mapped[norm(s)]
            if t.startswith('Avenida ') and len(t)>21:t='Av. '+t[8:]
            result[i]=t
    # Strip references to former names and alley entrance addresses.
    captions={'PASAJE VALLE(ARGERICH 500)':'Pasaje Valle','AV.LA RABIDA (S)':'Av. La Rábida Sur',
              'LAVAYSSE B (EX FRAG. BENITO CORREA)':'Lavaysse B','LUCHTER (SUR)':'Luchter Sur'}
    for i,s in enumerate(names):
        if s.upper() in captions:result[i]=captions[s.upper()]
    return result

def plan(atlas):
    path=cache/'corner-plan.npz'
    files=[output/f'{x}_{z}.bin' for x,z,*_ in atlas['tiles']]
    if not path.exists() or max(f.stat().st_mtime for f in files)>path.stat().st_mtime:
        print('Indexing built footprints and sidewalk shapes',flush=True)
        footprints=[];sidewalks=[];trees=[]
        for f in files:
            tiles=json.load(gzip.open(f))
            footprints.extend(p[3:] for p in tiles[0] if len(p)>=9 and p[0]>=6)
            if len(tiles)>3:sidewalks.extend(p for p in tiles[3] if len(p)>=6)
            trees.extend((p[0],p[1]) for p in tiles[2])
        np.savez(path,buildings=np.array([i for p in footprints for i in p],dtype='int32'),walks=np.array([i for p in sidewalks for i in p],dtype='int32'),
                 count1=np.array([len(p)//2 for p in footprints]),count2=np.array([len(p)//2 for p in sidewalks]),trees=np.array(trees,dtype='int32'))
        del footprints,sidewalks,trees
    return np.load(path)

def geometry(atlas):
    src=plan(atlas)
    def tree(key,length,unit):
        count=src[length]
        xy=src[key].reshape(-1,2)*unit
        shapes=sh.polygons(sh.linearrings(xy,indices=np.repeat(np.arange(len(count)),count)))
        return sh.STRtree(shapes)
    return tree('buildings','count1',.25),tree('walks','count2',.1),cKDTree(src['trees']*.5)
def registry(atlas):
    # Match the street list in directory.roadInfo, including its exclusions.
    fields=['nom_mapa','tipo_c','com_par','com_impar','sentido','alt_izqini','alt_izqfin','alt_derini','alt_derfin']
    result=[]
    for (name,kind,even,odd,traffic,*heights),coords in survey('streets',fields):
        if not name or kind=='TÚNEL' or sh.LineString(coords).length<1:continue
        r=atlas['roads'][len(result)]
        assert atlas['names'][r[0]]==name and r[6:8]==[round(x*2) for x in coords[0]],(name,len(result))
        e,o=[int(float(s)) if s and s[0].isdigit() else 0 for s in (even,odd)]
        result.append((e,o,traffic,kind))
    assert len(result)==len(atlas['roads'])
    return result

def arm(ri,r,start,profile):
    # Unit vector leading away from the junction. Estimate the tangent on a
    # short arc so a single half-metre digitising kink cannot swivel a sign.
    path=list(zip(r[6::2],r[7::2]))
    if not start:path.reverse()
    x,z=path[0]
    for p,(u,v) in enumerate(path[1:]):
        dist=math.hypot(u-x,v-z)
        if dist>=17:break
    if dist<8:return
    theta=math.atan2(v-z,u-x)
    j=4*p if start else (len(path)-2-p)*4
    right,left=profile[j:j+2] if len(profile)>j+1 else (0,0)
    if not start:right,left=left,right
    fixed=[1.9,3.625,7.1][r[1]]
    # A single missing edge is inferred from its opposite. The final point
    # is always checked against the actual polygon, even for measured curbs.
    a=(right or left)*.1 or fixed
    b=(left or right)*.1 or fixed
    return theta,ri,a,b,start

def junctions(data,info):
    edges=defaultdict(list)
    omit=set(json.load(gzip.open(output/'motor.bin'))['skip'])
    for i,r in enumerate(data['roads']):
        kind=info[i][3]
        if r[1]>=3 or not r[3] or i in omit or kind in ('PASAJE PARTICULAR','SENDERO','CALLE PASAJE PARTICULAR'):continue
        name=data['names'][r[0]].upper()
        # Directory locators for unnamed alleys and proposed names are
        # valuable for address search but are not public sign lettering.
        if re.search(r'SIN NOMBRE|\(NO OF|^PJE\.? *(?:PART\.|\()',name):continue
        if name.startswith(('SIN NOMBRE','BAJADA ','SUBIDA ','TUNEL ','ACCESO ')):continue
        for j in (6,-2):
            t=arm(i,r,j==6,data['profiles'][i])
            if t:edges[r[j],r[j+1]].append(t)
    pairs=[]
    for (x,z),items in edges.items():
        items.sort()
        if len(items)<2:continue
        for i,(t,idx,w,_,forward) in enumerate(items):
            t2,k,_,d,other=items[(i+1)%len(items)]
            a,b=data['roads'][idx],data['roads'][k]
            ang=(t2-t)%(2*math.pi)
            if a[0]==b[0] or ang<.675 or ang>2.427:continue
            # In local map coordinates (+Z south), the clockwise sector is
            # to the right of the first arm and to the left of the second.
            ca=info[idx][1 if forward else 0]
            cb=info[k][0 if other else 1]
            ref=(idx+1)*(1 if forward else -1)
            cross=(k+1)*(1 if other else -1)
            bonus=(a[1]==2)+(b[1]==2)
            pairs.append((x/2,z/2,ref,cross,ca,cb,t,t2,w,d,ang,bonus))
    return pairs

def obstacles(data):
    fixtures=[]
    for group in data['civic'].values():
        for kind,x,z,angle,*_ in group:
            half=[3.47,1.15,7.25,1.86,2,2.18,.26,.45,3.61][kind]
            for along in np.linspace(-half,half,int(2*half)+2):
                fixtures.append((x/4+math.cos(angle*.001)*along,z/4-math.sin(angle*.001)*along))
    return cKDTree(fixtures)

def placement(data,pairs,buildings,walks,trees,fixtures):
    # Vectorised samples along the two curb normals, including the rounded
    # corners of the ochavas and pavement insets on wider avenues.
    base=np.array([.76,1.42,2.24,3.5,-.24,-1.35])
    delta=np.array([(u,v) for u in base for v in base]+[(.95,w) for w in (4.8,6.4,8.6)]+[(w,.95) for w in (4.8,6.4,8.6)])
    results=[]
    for start in range(0,len(pairs),2400):
        chunk=pairs[start:start+2400]
        x,z,ref,cross,ca,cb,t,t2,w,d,ang,broad=np.array(chunk).T[:,:,None]
        u=w+delta[:,0]
        v=d+delta[:,1]
        # Express point as a positive linear combination of outgoing arms.
        a=v/np.sin(ang)
        b=u/np.sin(ang)
        px=np.round(x+a*np.cos(t)+b*np.cos(t2),1)
        pz=np.round(z+a*np.sin(t)+b*np.sin(t2),1)
        # The individually modelled 9 de Julio lanes reach x=63.85.
        # Sample their edge too, keeping the same geometry tests as elsewhere.
        avenue=(np.abs(px)<64.5)&(np.abs(pz)<1150)
        px[avenue]=np.sign(px[avenue])*64.5
        # Leave space between the signal mast and the station railings on
        # the corner opposite the Obelisco.
        obelisco=(ref[:,0]==-9718)&(cross[:,0]==-9797)
        px[obelisco,:]=64.7
        pz[obelisco,:]=8.7
        mask=(u>1.66)&(v>1.66)&((px-x)**2+(pz-z)**2<25**2)
        # A moved point cannot cross the junction into another block.
        mask&=((pz-z)*np.cos(t)-(px-x)*np.sin(t)>1.35)
        mask&=((px-x)*np.sin(t2)-(pz-z)*np.cos(t2)>1.35)
        row,col=np.where(mask)
        dots=sh.points(px[row,col],pz[row,col])
        inside,idx=walks.query(dots,predicate='within')
        if len(inside)==0:continue
        # Ignore duplicate curb rings. Require room for the post foot.
        gap=sh.distance(sh.boundary(walks.geometries[idx]),dots[inside])
        rank=np.full(len(row),-1.)
        np.maximum.at(rank,inside,gap)
        idx=np.where(rank>.18)[0]
        r,c=row[idx],col[idx]
        xy=np.column_stack([px[r,c],pz[r,c]])
        tree=trees.query(xy,k=1)[0]
        furniture=fixtures.query(xy,k=1)[0]
        safe=(tree>.76)&(furniture>1.56)
        idx=idx[safe];tree=tree[safe];furniture=furniture[safe]
        r,c=row[idx],col[idx]
        # Test the ends of both boards and the post for clearance from
        # mapped walls. Street furniture is adjusted separately in the game.
        clear=np.ones(len(r),dtype=bool)
        for angle,span,minD in ((t,0,1.27),(t,1.13,.68),(t2,1.13,.68),(t,2.2,.56),(t2,2.2,.56)):
            q=sh.points(px[r,c]+np.cos(angle[r,0])*span,pz[r,c]+np.sin(angle[r,0])*span)
            blocked=buildings.query(q,predicate='dwithin',distance=minD)[0]
            clear[blocked]=False
        scores=np.full(px.shape,np.inf)
        s=(.31*np.abs(delta[c]-.96).sum(axis=1)+.93*np.abs(rank[idx]-.81)+
           .38*np.maximum(3.1-tree,0)+.32*np.maximum(2.7-furniture,0))
        scores[r[clear],c[clear]]=s[clear]
        for i,j in enumerate(scores.argmin(axis=1)):
            if not np.isfinite(scores[i,j]):continue
            X,Z,F,G,A,B,T,S,W,D,H,R=chunk[i]
            priority=scores[i,j]+2.2*abs(math.cos(H))-.9*R-(10 if obelisco[i] else 0)
            results.append((priority,X,Z,F,G,A,B,px[i,j],pz[i,j],R))
    return results
def select(options):
    # Keep one legible pair per junction. Split junctions less than a few
    # metres apart must not stack poles on the same curb.
    chosen={};near=defaultdict(list)
    for score,x,z,a,b,c,d,u,v,k in sorted(options):
        if (x,z) in chosen:continue
        i,j=math.floor(u/16),math.floor(v/16)
        if any((u-m)**2+(v-n)**2<7**2 for h in range(i-1,i+2)for l in range(j-1,j+2) for m,n in near[h,l]):continue
        near[i,j].append((u,v))
        chosen[x,z]=[a,b,round(u*10),round(v*10),c or d,d or c]
    return chosen

def main():
    data=json.load(gzip.open(output/'index.bin'))
    info=registry(data)
    pairs=junctions(data,info)
    print('Junctions',len(set(p[:2] for p in pairs)),'sectors',len(pairs),flush=True)
    buildings,walks,trees=geometry(data)
    options=placement(data,pairs,buildings,walks,trees,obstacles(data))
    print('Viable quadrants',len(options),flush=True)
    chosen=select(options)
    print('Final pairs',len(chosen),'across',Counter(r[4] for r in chosen.values()),flush=True)
    print('Comuna splits',sum(r[4]!=r[5] for r in chosen.values()),flush=True)
    print('Central',[(p,v) for p,v in chosen.items()if abs(p[0])<82 and abs(p[1])<55])
    print('Cabildo',chosen.get((-6651,-4964)),'Callao',chosen.get((-984,163)))
    json.dump(options,open(cache/'corner-options.json','w'))
    rows=[r for _,r in sorted(chosen.items())]
    ped=[i for i,(_,_,d,_) in enumerate(info) if d=='PEATONAL']
    names=spelling(data['names'])
    packed(output/'corners.bin',dict(rows=rows,names=names,ped=ped))
if __name__=='__main__':main()
