from geo import *
import osmium,csv,collections,itertools,re
from scipy.spatial import cKDTree
def listings():
    with (cache/'espacios-culturales.csv').open(encoding='utf-8-sig') as file:
        for r in csv.DictReader(file):
            if r['FUNCION_PRINCIPAL']=='CALESITA':
                yield int(r['fid']),*project(float(r['LONGITUD']),float(r['LATITUD'])),r['ESTABLECIMIENTO'],r['BARRIO']
spots=list(listings())
district=sh.union_all([g for _,g in districts()])
osm=[p for p in json.loads((cache/'rides.json').read_bytes()) if p[6]=='carousel' and district.contains(sh.Point(p[1:3]))]
tree=cKDTree([(x,z) for i,x,z,*_ in osm])
def short(name):return re.sub('CALESITA |DE LA |LA |DE |DEL |LOS |PLAZA |PLAZOLETA ','',name).strip()
from functools import lru_cache
data=json.loads(gzip.decompress((output/'index.bin').read_bytes()))
parks=[p for p in data['places'] if p[2] in ('park','garden')];print('parks',len(parks))
nearpark=cKDTree([p[:2] for p in parks])
@lru_cache(100)
def block(i,j):
 path=output/f'{i}_{j}.bin'
 if not path.exists():return []
 return [(sh.Polygon([(a*.25,b*.25) for a,b in zip(row[3::2],row[4::2])]),row[0]/4) for row in json.loads(gzip.decompress(path.read_bytes()))[0] if len(row)>=9]
def roofs(x,z,r=25):
    pt=sh.Point(x,z)
    a,b=key(x-r-12,z-r-12);c,d=key(x+r+12,z+r+12)
    items=[]
    for i in range(a,c+1):
        for j in range(b,d+1):
            for g,h in block(i,j):
                dist=g.distance(pt)
                if dist<r:items.append((dist,g,h))
    return sorted(items,key=lambda x:x[0])
def summarize(x,z):
    d,k=nearpark.query((x,z))
    closest=roofs(x,z,14)[:2]
    return str(round(d))+' '+parks[k][3][:32]+' | '+' '.join([str((round(dist),round(g.area),round(h,1),len(g.exterior.coords))) for dist,g,h in closest])
def roadD(x,z):
    point=sh.Point(x*2,z*2)
    return min((sh.LineString(list(zip(p[6::2],p[7::2]))).distance(point)/2,data['names'][p[0]],p[1]) for p in data['roads'] if abs(p[6]/2-x)<475 and abs(p[7]/2-z)<475)

catalog="""Colegiales|3.15|quiet|5|Crámer Federico Lacroze
Stella Maris|4.6|classic|1|Barrio Savio Lugano I y II
Castañares|3.4|simple|3|
Pascualito|3.8|classic|1|Plaza Sáenz Peña Roque
del Bicentenario|5.15|pavilion|2|Parque General Paz Museo Saavedra
Palermo Viejo|3.7|classic|5|Plaza Inmigrantes de Armenia Campaña del Desierto
Tatín|4.1|classic|0|Parque Chacabuco
Barrancas de Belgrano|3.5|classic|1|Plaza Sucre
Plaza de los Periodistas|3.55|classic|4|
Plaza Vicente Solano Lima|3.45|classic|3|Parque Padre Mugica
Parque Avellaneda|4.75|classic|1|
Carlitos|4.8|classic|0|Parque Centenario
Plaza Arenales|5.15|classic|6|Devoto
Plaza Ricchieri|3.45|classic|2|
Plaza Federación de Rusia|4.3|classic|1|República de México
Plaza Almagro|4.1|classic|5|
Plazoleta Elías Alippi|3.8|classic|2|
Plaza Primero de Mayo|4.3|classic|3|1 de Mayo
Antonio|5.3|classic|6|Parque Pereyra
Don Pepe|3.7|classic|4|Plaza Virrey Vértiz
Plaza Noruega|3.8|classic|2|
Plazoleta Sara Vaamonde|3|simple|4|
Estación Caballito|3.25|classic|3|Plaza Giordano Bruno
José|4.45|classic|0|Plaza Irlanda
Parque Los Andes|3.7|classic|1|
Plaza Mafalda|3.55|classic|5|
Plaza Pueyrredón|4.55|classic|3|Plaza Flores
Plaza Matheu|3.9|classic|1|
Carrusel de Liniers|4.8|gallop|2|Santojanni
El Gato|5|classic|3|Polideportivo Nueva Chicago Parque Alberdi
Mi Sueño|3.85|gallop|5|Plaza Salaberry
Plaza Don Bosco|4.55|pavilion|3|
Plaza Monte Castro|4.3|classic|6|
Pedrito de Pompeya|4.75|classic|0|Plaza Pompeya
Plaza Balcarce|4.25|classic|1|
Carrousel Siglo XVIII|5.1|double|6|Arcos del Rosedal Paseo Marcela Iglesias Infanta
La Cale|5.5|gallop|4|Plaza Sicilia Parque Tres de Febrero 3 de febrero
Plaza Ciudad de Banff|4.25|classic|1|
Plaza Unidad Latinoamericana|4.35|classic|3|Unión Latinoamericana
Pedrito de Las Heras|5.3|pavilion|2|Parque Las Heras
Plaza 25 de Agosto|4.15|classic|5|
Plaza Zapiola|3.55|classic|1|Brigadier General Juan Manuel
Plaza Echeverría|4|classic|5|
Plaza Monseñor de Andrea|3.7|classic|0|Miguel
Plaza Martín Fierro|3.85|classic|5|Barcala
A los Sueños de los Niños|3.8|classic|1|Plaza Unidad Nacional
Oxidada|3.8|quiet|4|Plaza Saraza Piedrabuena
Plaza Martín Rodríguez|3.55|classic|6|
Plaza Mariano Boedo|3.45|classic|2|
Plaza Misericordia|4.05|classic|2|Plaza de la Misericordia
El Capricho|4.8|classic|5|Plaza Sudamérica
Elsa|4|classic|5|Estación Belgrano R Plaza Castelli
Ecoparque|4.8|gallop|6|Jardín Zoológico
Parque Patricios|4.6|classic|5|
Parque Lezama|4.65|classic|3|Defensa San Telmo
Juan Carlos|3.55|classic|1|Plaza República de Bolivia
Parque Saavedra|5.5|pavilion|0|
Parque Rivadavia|5.35|classic|2|Caballito
Estación Floresta|3.85|classic|1|
Daniel|3.8|classic|4|Plaza Teniente General Emilio Mitre
Plaza Alfonsina Storni|2.4|simple|5|
Parque de la Ciudad|5|classic|5|Interama
de la Alegría|3.8|classic|3|Plaza Aristóbulo del Valle
Carrusel de los Niños|3.8|gallop|0|Plaza del Congreso Plaza Mariano Moreno
Don Luis|3.85|classic|1|Plaza Ejército de los Andes""".splitlines()
sites= [(str(o),x,z) for o,x,z,*_ in osm]+[('11988893996',-6784,7473)]+[('gcba'+str(j),x,z) for j,x,z,*_ in spots if j in (904,936,943)]
names={k:v for k,v in districts()}
# Center on ride platform in the fenced lot. Account for service building, curb and nearby paths.
offset={4:(-11301.85,-4709.37),30:(-11727.35,5145.8),33:(-3382.25,5185.5),44:(-2531.3,2299.4),51:(-7452.6,-4483.1),58:(-9478.4,2776.1)}
def trees(x,z):
 for i in range(key(x-20,z)[0],key(x+20,z)[0]+1):
    for j in range(key(x,z-20)[1],key(x,z+20)[1]+1):
        path=output/f'{i}_{j}.bin'
        if not path.exists():continue
        sec=json.loads(gzip.decompress(path.read_bytes()))
        for u,v,*_ in sec[2]+(sec[4] if len(sec)>4 and sec[4] else []):
            if math.dist((u*.5,v*.5),(x,z))<16:yield sh.Point(u*.5,v*.5)
rows=[]
for i,((o,x,z),s) in enumerate(zip(sites,catalog,strict=True)):
    x,z=offset.get(i,(x,z))
    name,r,mode,scheme,alias=s.split('|')
    r=float(r)
    roofsNear=[g for dist,g,h in roofs(x,z,23) if not (i==4 and h==5.75)]
    t=[p for p in trees(x,z) if p.distance(sh.Point(x,z))>r+.45]
    def evaluate(n):
        yaw=math.radians(15*n)
        eyeDist=r*1.78+1.15+(1.65 if mode=='double' else 0)
        def at(a,d):return sh.Point(x-d*math.sin(a),z+d*math.cos(a))
        eye=at(yaw,eyeDist)
        cone=sh.Polygon([eye,at(yaw+math.pi/2,r*1.05),at(yaw-math.pi/2,r*1.05)])
        booth=at(yaw-1.18,r+2)
        score=0
        for p in t:
            score-=max(0,2.8-cone.distance(p))**2*1.8+max(0,4-eye.distance(p))**2
            score-=max(0,1.65-booth.distance(p))**2
        for g in roofsNear:
            score-=max(0,2.25-cone.distance(g))**2*20+max(0,1.6-booth.distance(g))**2*10
        score+=math.cos(yaw-2.4)*1.9
        return score,n
    _,n=max(evaluate(n) for n in range(-12,12))
    barrio=next(k for k,g in names.items() if g.contains(sh.Point(x,z)))
    rows.append([o,round(x,2),round(z,2),r,int(scheme),mode,name,alias,barrio,n*15])
    if any(g.distance(sh.Point(x,z))<r+.65 for g in roofsNear):
        print(i,'clear',min(g.distance(sh.Point(x,z)) for g in roofsNear))
print(len(rows),sorted(set(r[8] for r in rows)))
Path('src/calesitas.json').write_text('[\n'+',\n'.join('  '+json.dumps(row,ensure_ascii=False,separators=(',',':')) for row in rows)+'\n]\n',encoding='utf8')
