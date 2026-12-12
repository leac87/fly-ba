"""Join building IDs to the GCBA school register. Store public sign data only."""
import csv, collections, re, difflib
from directory import norm
from geo import cache, output, json, gzip, packed, project, math, urllib

def read():
    path=cache/'padron-establecimientos.csv'
    if not path.exists():
        urllib.request.urlretrieve('https://cdn.buenosaires.gob.ar/datosabiertos/datasets/ministerio-de-educacion/establecimientos-educativos/'+path.name,path)
    register=collections.defaultdict(list)
    with path.open(encoding='utf-8-sig') as f:
        for r in csv.DictReader(f,delimiter=';'):
            if r['estado_est_desc']=='activo' and r['estado_loc_desc']=='activo':
                register[int(r['cui'])].append(r)
    groups=collections.defaultdict(list)
    for f in json.loads((cache/'establecimientos_educativos.geojson').read_bytes())['features']:
        if not f.get('geometry'):continue
        row=f['properties']
        x,z=project(*f['geometry']['coordinates'][:2])
        groups[row['cui'] or row['id']].append((round(x),round(z),row))
    campuses={}
    for key,rows in groups.items():
        rows.sort(key=lambda r:('inicial' in r[2]['nivel_moda'].lower(),len(r[2]['nombre'])))
        x,z,first=rows[0]
        campuses[x,z,first['dirreccion'] or '']=([r for a,b,r in rows],register[key])
    return campuses

def primary_numbers():
    # A building's district comes exclusively from the local register.
    # OSM can supply a school number if both position and namesake agree.
    out=[]
    for x,z,kind,name,_ in json.load(gzip.open(cache/'osm.bin'))['places']:
        if kind!='school':continue
        m=re.match(r'Escuela Primaria Com.n (?:[nN][.°º ]*)?(\d{1,2}) (.+)',name)
        if m:out.append((x,z,int(m[1]),m[2]))
    return out

def similar(a,b):
    clean=lambda s:re.sub('^(doctor|dr|gral|general|profesor|prof|presidente|pte|ingeniero|ing)','',norm(s))
    return difflib.SequenceMatcher(None,clean(a),clean(b)).ratio()

def compile_schools(data):
    campuses=read()
    osm=primary_numbers()
    details={}
    sourced=collections.Counter()
    numbers=collections.defaultdict(list)
    for i,(x,z,kind,names,address,provider,*_) in enumerate(data['places']):
        if provider!=1:continue
        rows,register=campuses[x,z,address]
        public=rows[0]['gestion']=='Estatal'
        primary=[r for r in rows if r['tipo'].startswith('Escuelas de Jornada')]
        early=all('inicial' in r['nivel_moda'].lower() and 'primario' not in r['nivel_moda'].lower() for r in rows)
        style='infant' if early else 'state' if public else 'private'
        dist={int(r['de']) for r in register if r['de'].isdigit()}
        district=dist.pop() if len(dist)==1 else 0
        # Never infer the district from a barrio or copy a neighbouring number.
        principal=''
        original=-1
        no=0
        aliases=[]
        if len(primary)==1:
            principal=' '.join(primary[0]['nombre'].split())
            original=names.split(' / ').index(principal)
            matching={num:title for a,b,num,title in osm if math.hypot(x-a,z-b)<85 and similar(title,principal)>=.79}
            records=set()
            for r in register:
                m=re.search(r'ESC\.? *PRIM(?:ARIA)?\.? *N[°º] *(\d{1,2}) +DE +(\d{1,2})',r['nombre_loc'])
                if m and int(m[2])==district:records.add(int(m[1]))
            if len(matching.keys()|records)==1 and district:
                no=next(iter(matching.keys()|records))
                source='both' if matching and records else 'map' if matching else 'register'
                sourced[source]+=1
                numbers[no,district].append(i)
                if matching and similar(matching[no],principal)>.96 and len(matching[no])<60:
                    principal=matching[no].upper()
                if matching:aliases.append(matching[no])
            elif records or matching:sourced['withheld']+=1
        for r in register:
            if any(str(t['cue'])==r['cue'] and str(t['anx'])==r['anexo'] for t in rows):
                for alt in (r['nombre_est'],r['nombre_loc']):
                    if alt and norm(alt) not in norm(names) and alt not in aliases:aliases.append(alt)
        details[i]=[style,principal,no,district,' '.join(aliases),original]
    for pair,ids in numbers.items():
        if len(ids)>1:
            for i in ids:details[i][2]=0
            print('Withheld ambiguous school numbers',pair,ids)
    print('school profiles',len(details),collections.Counter(r[0] for r in details.values()))
    print('primary',sum(bool(r[1]) for r in details.values()),'numbered',sum(bool(r[2]) for r in details.values()),sourced)
    data['schools']=details

if __name__=='__main__':
    path=output/'index.bin'
    data=json.load(gzip.open(path))
    compile_schools(data)
    packed(path,data)

