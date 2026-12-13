"""Bake small sidewalk table groups for Fly BA, using a fixed map snapshot.
First run SIGN_REPORT=.geo/terrace-fronts.json pnpm run audit:signs.
Only numeric site IDs and local coordinates go into the offline game.
"""
from geo import output,cache,key,project,sh,json,math,gzip,Path
from directory import norm,streetname
from curbside import rect,sizes
import collections,csv,datetime,re,osmium
from functools import lru_cache

data=json.loads(gzip.decompress((output/'index.bin').read_bytes()))
P=data['places']
fronts={r[0]:r for r in json.loads((cache/'terrace-fronts.json').read_bytes())['out']}
shifted=json.loads((cache/'terrace-fronts.json.trees').read_bytes())
# Public street scenes used for the historic café artwork, including
# La Biela, Bar Británico, El Preferido, La Poesía and El Federal.
historic={1982,2736,14273,2574,3988,4717,15117,3971,20553,2575,3758}

def dining(p):
    return (re.search('restaurant|bar|coffee|cafe|diner|bakery|burger|fast.food|pizzeria|ice_cream|pub$|bistro|pizza|gastropub|tea_room|sandwich|parrilla|food_court|grill|steakhouse|brewery|bake.shop|food$|winery',p[2])
            and not re.search('barber|barberia|bars?hop|barbershop|barbecue_supply',p[2]) and p[5]!=1)

def mapped_seating():
    result={}
    locations={(p[0],p[1],norm(p[3])):i for i,p in enumerate(P) if i in fronts and dining(p)}
    features=osmium.FileProcessor(str(cache/'ba.osm.pbf')).with_locations().with_filter(osmium.filter.KeyFilter('outdoor_seating'))
    for f in features:
        if f.is_relation():continue
        t=f.tags
        name=t.get('name') or t.get('brand')
        if not name:continue
        if f.is_node():
            x,z=project(f.location.lon,f.location.lat)
        else:
            line=[project(p.lon,p.lat) for p in f.nodes if p.location.valid()]
            if len(line)<2:continue
            x,z=sh.LineString(line).centroid.coords[0]
        i=locations.get((round(x),round(z),norm(name)))
        if i is not None:result[i]=t['outdoor_seating']
    return result

def permit_sites():
    # Accept sidewalk grants only. Ignore the applicant details entirely.
    when=datetime.date(2026,12,12)
    def d(s):return datetime.datetime.strptime(s.strip(),'%d/%m/%Y').date()
    def road_key(street):
        stem=re.sub(r'\s+AV\.?$','',street.strip(),flags=re.I)
        words=stem.split(', ')
        return streetname(' '.join(words[1:]+words[:1]))
    approved=collections.defaultdict(set)
    with (cache/'areas_gastronomicas_decks.csv').open(encoding='utf-8-sig') as f:
        for r in csv.DictReader(f,delimiter=';'):
            if r['estado vereda']!='OTORGADO':continue
            try:
                if not d(r['Fecha de Inicio'])<=when<=d(r['Fecha de Vencimiento']):continue
            except ValueError:continue
            for n in re.findall(r'\d+',r['Altura']):
                if int(n):approved[road_key(r['Dirección']),int(n)].add(norm(r['Nombre fantasía']))
    for i in fronts:
        p=P[i]
        if not dining(p):continue
        match=re.match(r'^(.+?)\s+(\d{1,5})\b',p[4])
        if not match:continue
        aliases=approved.get((road_key(match[1]),int(match[2])))
        if not aliases:continue
        brand=norm(p[3])
        if any(not name or name==brand or min(len(name),len(brand))>=4 and (name in brand or brand in name) for name in aliases):
            yield i

valid={tuple(r[:2]) for r in data['tiles']}
@lru_cache(maxsize=56)
def tile(i,j):
    if (i,j) not in valid:return [],[],[]
    t=json.load(gzip.open(output/f'{i}_{j}.bin'))
    trees=[[x/50,z/50] for x,z in shifted[f'{i}_{j}']]
    return t[3],t[0],trees+(t[4] if len(t)>4 else [])

def local_geometry(x,z):
    frames={key(x+a,z+b) for a in (-16,16) for b in (-16,16)}
    walks=[];obstacles=[]
    for i,j in frames:
        pavement,walls,trees=tile(i,j)
        for f in pavement:
            if (min(f[::2])>10*x+135 or max(f[::2])<10*x-135 or
              min(f[1::2])>10*z+135 or max(f[1::2])<10*z-135):continue
            p=sh.Polygon([(u/10,v/10) for u,v in zip(f[::2],f[1::2])])
            walks.append(p if p.is_valid else p.buffer(0))
        for row in walls:
            if (row[0]<7 or min(row[3::2])>4*x+54 or max(row[3::2])<4*x-54 or
                min(row[4::2])>4*z+54 or max(row[4::2])<4*z-54):continue
            obstacles.append(sh.Polygon([(u/4,v/4) for u,v in zip(row[3::2],row[4::2])]))
        for u,v,*_ in trees:
            if abs(x-u*.5)<14 and abs(z-v*.5)<14:
                obstacles.append(sh.Point(u*.5,v*.5).buffer(.43))
        for k,u,v,a,*_ in data['civic'].get(f'{i}_{j}',[]):
            if abs(x-u*.25)<21 and abs(z-v*.25)<21:
                obstacles.append(rect(u/4,v/4,a/1000,*sizes[k]))
    return sh.union_all(walks),sh.STRtree(obstacles)

def bake():
    outdoor=mapped_seating()
    candidates={i:1 for i in permit_sites() if outdoor.get(i)!='no'}
    for i,value in outdoor.items():
        if value in ('yes','sidewalk','street','pavement'):candidates[i]=2
    for i in historic:
        if i in fronts and outdoor.get(i)!='no':candidates[i]=3
    # Retain illustrative furniture at broad café and ice-cream frontages.
    # Exclude mapped negatives, other trades and unsupported narrow streets.
    for i,r in fronts.items():
        if (r[7] in ('cafe','bar','pub','coffee_shop','ice_cream','ice_cream_shop') and
            r[12] in ('coffee','gelato') and i not in outdoor and r[6]==.91 and r[4]>5):
            candidates.setdefault(i,0)
    # UADE campus portal and the upper level inside Recoleta Mall.
    # Keep the shopping centre passage clear. The Lincoln café has a
    # separate table area along the fixed glazing, opposite its entrance.
    for site in (14933,32005,37391):candidates.pop(site,None)
    if 6271 in fronts and outdoor.get(6271)!='no':candidates.setdefault(6271,0)
    print('Records by source',collections.Counter(candidates.values()),flush=True)
    result={};recent=collections.defaultdict(list)
    # A saved position is in centimetres relative to the *fitted* wall,
    # not the business POI. Skip shared entrances.
    for i in sorted(candidates,key=lambda h:(key(*P[h][:2]),h)):
        _,sx,sz,a,width,_,h,*_=fronts[i]
        if h not in (.85,.91) or not fronts[i][-1]:continue
        width,door=fronts[i][-1]
        if width<3.75:continue
        c,s=math.cos(a),math.sin(a)
        depth=.551 if h==.85 else .56
        x,z=sx-depth*s,sz-depth*c
        sidewalk,obstacles=local_geometry(x,z)
        if sidewalk.is_empty:continue
        sh.prepare(sidewalk)
        tables=[candidates[i]]
        nearby={key(x+a,z+b) for a in (-15,15) for b in (-15,15)}
        for side in (-1,1):
            # Retain a door aisle. One row at the facade or at the outer
            # edge of a broad sidewalk, with a clear strip beside it.
            for slot in range(3):
                u=round(side*(width/2-.94-1.95*slot),2)
                if (u-door)*side<1.69:break
                def shape(v,w,d):
                    return rect(x+u*c+v*s,z-u*s+v*c,a,w,d)
                levels=[1.16,1.45] if not candidates[i] else [3.57,3.17,2.9,1.16,1.45]
                for v in levels:
                    pad=shape(v,1.85,.97)
                    if not sh.covers(sidewalk,pad):continue
                    if obstacles.query(pad,predicate='intersects').size:continue
                    aisle=shape(v+1.14 if v<2 else 1.65,1.85,1.22)
                    if not sh.covers(sidewalk,aisle) or obstacles.query(aisle,predicate='intersects').size:continue
                    if any(obj.intersects(pad) for cell in nearby for obj in recent[cell]):continue
                    recent[key(x,z)].append(pad)
                    tables.extend([round(u*100),round(v*100)])
                    break
        if len(tables)>1:result[i]=tables
    print('Rendered by source',collections.Counter(t[0] for t in result.values()))
    print(len(result),'venues,',sum(len(t)//2 for t in result.values()),'tables,',
        len({fronts[i][-2] for i in result}),'districts')
    print('Historic', {i:v for i,v in result.items() if fronts[i][6]==.85})
    Path('src/terraces.json').write_text(json.dumps(result,sort_keys=True,separators=(',',':'))+'\n')
if __name__=='__main__':bake()
