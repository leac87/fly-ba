"""Locate public-facing places on real parcel frontages and resolve street ranges."""
from geo import *
import pickle, csv, re, collections, unicodedata, difflib

def norm(s):
    return ''.join(c for c in unicodedata.normalize('NFKD',s.lower()) if c.isalnum())
def streetname(s):
    s=re.sub(r'^(AV|PJE|GRAL)\.(?=\S)',r'\1. ',s,flags=re.I)
    return norm(re.sub(r'^(av(enida)?\.?|calle|pje\.?|gral\.?)\s+','',s,flags=re.I))
def dist(x,z,a,b):
    return (x-a)**2+(z-b)**2
def grid(x,z):return math.floor(x/45),math.floor(z/45)
def near(table,x,z,span=1):
    cx,cz=grid(x,z)
    for i in range(cx-span,cx+span+1):
        for j in range(cz-span,cz+span+1):
            yield from table.get((i,j),())
def signed(c):return round(c*1000)
def roadInfo():
    roads=[];table=collections.defaultdict(list)
    names=[];lookup={}
    fields=['nom_mapa','tipo_c','alt_izqini','alt_izqfin','alt_derini','alt_derfin','sentido','bicisenda']
    for (name,kind,l0,l1,r0,r1,direction,cycle),pts in survey('streets',fields):
        if not name or kind=='TÚNEL':continue
        line=sh.LineString(pts).simplify(.45)
        if line.length<1:continue
        if name not in lookup:lookup[name]=len(names);names.append(name)
        idx=lookup[name]
        w=3 if kind=='AUTOPISTA' else 4 if 'AUTOPISTA' in kind or kind=='PUENTE' else 2 if kind in ('AVENIDA','BOULEVARD') else 0 if 'PEATON' in kind or kind=='SENDERO' else 1
        d=0 if direction=='DOBLE' else -1 if direction=='DECRECIENTE' else 1
        nums=[int(n) for n in (l0,r0,l1,r1) if n.isdigit() and int(n)>0]
        road=[idx,w,min(nums,default=0),max(nums,default=0),d,int(bool(cycle)),*[round(v*2) for p in line.coords for v in p]]
        roads.append(road)
        if w>=3:continue
        for (x,z),(a,b) in zip(pts,pts[1:]):
            length=math.hypot(a-x,b-z)
            if length<1:continue
            n=math.ceil(length/35)
            seg=(x,z,(a-x)/length,(b-z)/length,length,idx)
            for cell in set(grid(x+(a-x)*j/n,z+(b-z)*j/n) for j in range(n+1)):
                table[cell].append(seg)
    return roads,table,names

def candidates():
    schools=collections.defaultdict(list)
    for f in json.loads((cache/'establecimientos_educativos.geojson').read_bytes())['features']:
        r=f['properties']
        if not f.get('geometry'):continue
        x,z=project(*f['geometry']['coordinates'][:2])
        schools[r['cui'] or r['id']].append((x,z,r['nombre'],r['dirreccion'] or '',r['nivel_moda'] or ''))
    for campus in schools.values():
        campus.sort(key=lambda r:('inicial' in r[4].lower(),len(r[2])))
        x,z,name,address,level=campus[0]
        names=list(dict.fromkeys(c[2].strip() for c in campus if c[2]))
        yield round(x),round(z),'school',' / '.join(names),address,1
    for x,z,kind,name,address in json.load(gzip.open(cache/'osm.bin'))['places']:
        if kind in ('park','garden'):continue
        yield x,z,kind,name,address,2
    overture=json.load(gzip.open(cache/'overture.bin'))
    accepted={'restaurant','casual_eatery','automotive_service','cafe','bar','bank_or_credit_union','auto_dealer','hotel','pharmacy_and_drug_store','gym','coffee_shop','shopping','arts_crafts_and_hobby_store','fast_food_restaurant','animal_or_pet_service','museum','cultural_center','cinema','theater','personal_or_beauty_service','grocery_store','convenience_store','food_and_beverage_service','hospital','tourist_attraction','retail','fuel_station','market','university','place_of_learning','real_estate_service','sports_and_recreation','shopping_mall','florist','bakery'}
    for x,z,name,kind,sub,address,confidence,status,license in sorted(overture,key=lambda r:-r[6]):
        if status=='temporarily_closed' or not name or not kind or confidence<.74:continue
        if kind not in accepted and not kind.endswith('_store'):continue
        if len(name)>79 or '@' in name or '.com' in name or len(name)<2:continue
        yield x,z,sub or kind,name,address or '',3

def make():
    roads,table,names=roadInfo()
    roadkeys=[streetname(n) for n in names]
    print('streets',len(roads))
    fronts=[];spatial=collections.defaultdict(list)
    kinds=['','VIVIENDA','GARAGE','PERSIANA','LOCAL','FÁBRICA','OFICINAS']
    addresses=collections.defaultdict(list)
    for file in sorted((cache/'survey').glob('*.f')):
        for smp,x1,z1,x2,z2,corner,street,uses in pickle.loads(file.read_bytes()):
            # This release declares WGS84 but shared parcel corners differ from
            # tejido by +52.75 m east and +51.75 m south in game coordinates.
            # Remove the measured translation before street matching.
            x1-=211;x2-=211;z1-=207;z2-=207
            x,z=(x1+x2)/8,(z1+z2)/8
            w=math.hypot(x1-x2,z1-z2)/4
            if w<1.75:continue
            dx,dz=(z2-z1)/4/w,(x1-x2)/4/w
            best=1e7;sign=0;streetid=-1
            st=streetname(street)
            for u,v,tx,tz,length,idx in near(table,x,z):
                delta=max(0,min(length,(x-u)*tx+(z-v)*tz))
                vx,vz=u+delta*tx-x,v+delta*tz-z
                cost=vx*vx+vz*vz+60*abs(dx*tx+dz*tz)+(110 if roadkeys[idx]!=st else 0)
                if cost<best:best=cost;sign=1 if vx*dx+vz*dz>0 else -1;streetid=idx
            if best>4900:continue
            dx*=sign;dz*=sign
            matches=[r for r in uses if streetname(r[0])==st] or (uses if not corner else [])
            doors=[int(r[1]) for r in matches if streetname(r[0])==st if r[1].isdigit() and 0<int(r[1])<25000]
            door=doors[0] if doors else 0
            if not corner and st:
                for num in set(doors):addresses[st,num].append(len(fronts))
            active=[r for r in matches if r[4]=='ACTIVO']
            codes=[]
            for _,num,typ,item,state in active:
                if typ in ('MULTICOMERCIAL','UNICOMERCIAL','ESTACION DE SERVICIO','EQUIPAMIENTO'):
                    label=item if item and item!='SIN IDENTIFICAR' else 'LOCAL'
                    if label not in kinds:kinds.append(label)
                    codes.append(kinds.index(label))
            if not codes:
                typ=active[0][2] if active else ''
                codes=[2 if 'GARAGE' in typ else 5 if typ=='INDUSTRIAL' else 6 if typ=='OFICINAS' else 3 if not active and matches else 1]
            row=(x,z,dx,dz,w,door,codes,streetid,corner,smp)
            for j in range(1+int(w//32)):
                offset=w*((j+.5)/(1+int(w//32))-.5)
                spatial[grid(x+dz*offset,z-dx*offset)].append(len(fronts))
            fronts.append(row)
    print('frontages',len(fronts),'mapped doors',len(addresses))
    sites=[];seen=collections.defaultdict(list);assigned=collections.defaultdict(list)
    locations={'stadium','train','subway','subte','historic','airport','zoo','theme_park'}
    for x,z,kind,name,address,provider in candidates():
        if not name or not name.strip():continue
        name=' '.join(name.split());txt=norm(name)
        school=kind in ('school','college','kindergarten','university')
        if not txt:continue
        nearby=list(near(seen,x,z,2))
        if provider!=1 and any((dist(x,z,u,v)<(35 if provider==2 else 65)**2 and
            (txt==other or (school and sc and dist(x,z,u,v)<28**2) or
             (provider==3 and ((min(len(txt),len(other))>=5 and (other in txt or txt in other)) or difflib.SequenceMatcher(None,txt,other).ratio()>.77))))
             for u,v,other,sc in nearby):continue
        seen[grid(x,z)].append((x,z,txt,school))
        index=len(sites);sites.append([x,z,kind,name,address,provider])
        if kind in locations:continue
        position=re.match(r'^(.+?)\s+(\d{1,5})\b',address)
        exact=addresses.get((streetname(position[1]),int(position[2])),[]) if position else []
        best=1e8;match=None
        for k in set(near(spatial,x,z,2)).union(exact):
            a,b,dx,dz,w,num,codes,idx,corner,smp=fronts[k]
            if w<2.75:continue
            along=(x-a)*dz-(z-b)*dx
            lateral=max(0,abs(along)-w*.5)
            depth=(x-a)*dx+(z-b)*dz
            d=math.hypot(lateral,depth)
            if d>(85 if k in exact else 52 if school else 26 if provider==2 else 18):continue
            if k not in exact and depth>15:continue
            score=d+abs(along)*.13+max(0,depth-1)*1.4+(0 if codes[0]>=4 else 5)+len(assigned.get(k,()))*5
            if k in exact:score-=90
            if provider==3 and k not in exact and codes[0]<4 and d>6:continue
            if score<best:best=score;match=(k,along)
        if match:
            k,along=match
            assigned[k].append((index,along))
    cachefronts=collections.defaultdict(list)
    for i,(x,z,dx,dz,w,num,codes,idx,corner,smp) in enumerate(fronts):
        rows=assigned.get(i,[])
        cap=max(1,int(w//3.1))
        # Give schools and a matching street address precedence. Multiple
        # shops at different offsets share the frontage in geographic order.
        rows.sort(key=lambda kv:(sites[kv[0]][5]!=1,not sites[kv[0]][4],sites[kv[0]][5]))
        chosen=sorted(rows[:cap],key=lambda kv:kv[1])
        count=min(cap,max(len(chosen),len(codes),1))
        width=w/count
        for j in range(count):
            site=chosen[j][0] if j<len(chosen) else -1
            off=width*(j+.5)-w/2
            if count==1 and site!=-1 and w>14:off=min(w/2-5,max(5-w/2,chosen[j][1]))
            a,b=x+dz*off,z-dx*off
            if site!=-1:
                sites[site].extend([round(a*4),round(b*4),signed(math.atan2(dx,dz)),round(min(16,width)*4)])
            cachefronts[key(a,b)].append([round(a*4),round(b*4),signed(math.atan2(dx,dz)),round(width*4),codes[j%len(codes)],num,site,idx,corner,smp])
    print('places',len(sites),'on fronts',collections.Counter(r[5] for r in sites if len(r)>6),'total',collections.Counter(r[5] for r in sites))
    for (i,j),v in cachefronts.items():
        (cache/'survey'/f'{i}_{j}.front').write_bytes(pickle.dumps(v,5))
    packed(cache/'directory.bin',dict(roads=roads,names=names,kinds=kinds,places=sites))
if __name__=='__main__':make()

