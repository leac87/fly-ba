"""Connect surveyed commercial doors to corroborating public listings.

Do not assume that the parcel's first number is the shop's number. A frontage
can contain a house, several doors and multiple businesses. Use only the
trade on the matching street and keep the original town survey intact.
"""
from geo import cache,output,packed,project
from directory import streetname,norm,grid,near
from collections import defaultdict,Counter
import json,gzip,csv,pickle,re,math,unicodedata
from functools import lru_cache
key=lru_cache(None)(streetname)

def get(id):
    return json.load(gzip.open(output/(id+'.bin')))

def active():
    """Source names, spelling and states come from the matching survey edition."""
    records=defaultdict(set)
    for file in sorted((cache/'survey').glob('*.f')):
        for smp,*_,uses in pickle.loads(file.read_bytes()):
            for st,n,kind,trade,status in uses:
                if not st or not trade or kind not in ('UNICOMERCIAL','MULTICOMERCIAL') or status!='ACTIVO':continue
                num=int(n) if n.isdigit() and 0<int(n)<25000 else 0
                records[smp,key(st),trade].add(num)
    return records

def address(text):
    m=re.fullmatch(r'(.+?)\s+(\d{1,5})',text.strip())
    if not m:return '',0
    return key(m[1]),int(m[2])

def read_csv(file,separator=',',encoding='utf-8-sig'):
    with (cache/file).open(encoding=encoding) as f:
        yield from csv.DictReader(f,delimiter=separator)

def listings():
    for path in ('overture.bin','overture-candidates.bin'):
        for u,v,name,kind,sub,addr,confidence,status,lic in json.load(gzip.open(cache/path)):
            if status in ('temporarily_closed','permanently_closed') or not addr:continue
            road,n=address(addr)
            if road and n:yield u,v,name,kind,sub or kind,road,n,confidence,'places'
    for row in read_csv('farmacias.csv'):
        if row['altura'].isdigit() and row['objeto']:
            x,z=project(float(row['long']),float(row['lat']))
            yield round(x),round(z),row['objeto'],'pharmacy','pharmacy',key(row['calle_nomb']),int(row['altura']),1,'pharmacies'
    for row in read_csv('oferta_gastronomica.csv',';','latin1'):
        if row['calle_altura'].isdigit() and row['nombre'] and row['long'] and row['lat']:
            x,z=project(float(row['long'].replace(',','.')),float(row['lat'].replace(',','.')))
            yield round(x),round(z),row['nombre'],'restaurant',row['categoria'],key(row['calle_nombre']),int(row['calle_altura']),1,'restaurants'
    for row in read_csv('espacios-culturales.csv'):
        if row['ALTURA'].isdigit() and row['ESTABLECIMIENTO'] and row['LONGITUD'] and row['LATITUD']:
            x,z=project(float(row['LONGITUD']),float(row['LATITUD']))
            yield round(x),round(z),row['ESTABLECIMIENTO'],'culture',row['FUNCION_PRINCIPAL'],key(row['CALLE']),int(row['ALTURA']),1,'arts'

def study():
    atlas=get('index')
    names=list(map(key,atlas['names']))
    if 'retailStart' in atlas:del atlas['places'][atlas['retailStart']:]
    uses=active()
    print('active trade doors',len(uses))
    by_number=defaultdict(list)
    for q in listings():by_number[q[5],q[6]].append(q)
    print('addresses',len(by_number))
    nearby=defaultdict(list)
    named=defaultdict(list)
    for j,(x,z,category,name,addr,*_) in enumerate(atlas['places']):
        nearby[grid(x,z)].append((j,x,z,norm(name)))
        if addr:named[address(addr)].append(j)
    fronts=[]
    for i,j,*_ in atlas['tiles']:
        cell=f'{i}_{j}'
        for idx,r in enumerate(get(cell)[1]):
            x,z,t,w,k,n,id,road,h,corner,smp=r[:11]
            if id>=len(atlas['places']):r[6]=id=-1
            trade=atlas['kinds'][k]
            if k<7 or id!=-1 or h<12 or w<10 or not smp:continue
            roadname=names[road]
            ns=uses.get((smp,roadname,trade))
            if not ns:continue
            match=[]
            for num in ns:
                if not num or named.get((roadname,num)):continue
                for q in by_number.get((roadname,num),[]):
                    u,v,label=q[:3]
                    dist=math.hypot(x/4-u,z/4-v)
                    if dist>33:continue
                    token=norm(label)
                    if len(token)<3:continue
                    if any(math.hypot(a-u,b-v)<110 and (vname==token or min(len(vname),len(token))>=5 and (vname in token or token in vname)) for _,a,b,vname in near(nearby,u,v,3)):continue
                    match.append((round(dist,2),q))
            fronts.append((cell,idx,r,trade,ns,match))
    print('active fronts',len(fronts),'listing candidates',sum(bool(r[-1]) for r in fronts))
    return fronts

# A category is evidence only for a compatible trade. For example, general
# retail on Av. Avellaneda is not sufficient to identify a clothing store.
crosswalk={
    'INDUMENTARIA':'clothing_store womens_clothing_store mens_clothing_store childrens_clothing_store clothing_brand fashion_and_apparel_store boutique_store formal_wear_store bridal_shop swimwear_store sportswear_store',
    'INMOBILIARIA':'real_estate_service real_estate_agent real_estate_agency',
    'PELUQUERIA':'hair_salon barber beauty_salon',
    'BARBERIA':'barber hair_salon',
    'CENTRO DE ESTETICA CORPORAL':'beauty_salon spa skin_care_service',
    'MANICURIA Y PEDICURIA':'nail_salon',
    'DEPILACION':'waxing_service laser_hair_removal_service',
    'CAFÉ':'cafe coffee_shop cafeteria CAFÉ CAFE',
    'BAR':'bar pub cocktail_bar BAR beer_bar',
    'CERVECERIA':'brewery beer_bar beer_garden brewpub',
    'COMIDAS PARA LLEVAR':'deli food_takeout takeaway_restaurant food_delivery_service',
    'PIZZERIA':'pizza_restaurant pizza_place PIZZERIA',
    'ROTISERIA':'deli delicatessen',
    'EMPANADAS':'empanada_restaurant',
    'COMIDA RAPIDA':'fast_food_restaurant burger_restaurant sandwich_shop',
    'PARRILLA':'argentinian_restaurant steakhouse barbecue_restaurant PARRILLA',
    'RESTAURANTE':'RESTAURANTE restaurant',
    'TELAS (VENTA)':'fabric_store textile_store',
    'LIBRERÍA':'bookstore office_supply_store stationery_store LIBRERIA',
    'LIBROS (VENTA)':'bookstore used_bookstore LIBRERIA',
    'PAPELERIA':'office_supply_store stationery_store',
    'MUEBLES (VENTA)':'furniture_store furniture_repair office_furniture_store',
    'DIETETICA':'health_food_store organic_store natural_food_store',
    'JOYERIA':'jewelry_store jewelry_and_watches_store',
    'BIJOUTERIE':'jewelry_store fashion_accessories_store',
    'RELOJERIA':'watch_store watch_repair',
    'FARMACIA Y PERFUMERIA':'pharmacy pharmacy_and_drug_store',
    'PERFUMERIA':'beauty_supply_store cosmetics_store perfume_store',
    'PANADERIA':'bakery pastry_shop PANADERIA',
    'CONFITERIA':'bakery confectionery pastry_shop dessert_shop CONFITERIA',
    'CALZADO':'shoe_store footwear_store',
    'TALLER MECANICO DE AUTOMOTORES':'automotive_repair auto_repair_shop',
    'ARTICULOS ELECTRONICOS':'electronics_store mobile_phone_store home_appliance_store',
    'ELECTRODOMESTICOS':'appliance_store home_appliance_store electronics_store',
    'LENCERIA':'lingerie_store',
    'FIAMBRERIA Y QUESERIA':'delicatessen cheese_shop charcuterie',
    'FERRETERIA':'hardware_store',
    'PRODUCTOS VETERINARIOS':'pet_store pet_supply_store',
    'ALIMENTOS PARA MASCOTAS':'pet_store pet_supply_store',
    'VETERINARIA (ATENCION)':'veterinarian animal_hospital',
    'JUGUETERIA':'toy_store',
    'ACCESORIOS PARA CELULARES':'mobile_phone_store mobile_phone_accessories',
    'REPARACION CELULARES':'mobile_phone_repair',
    'CARNICERIA':'butcher_shop meat_shop',
    'VERDULERIA':'produce_store fruit_and_vegetable_store greengrocer',
    'LAVADERO DE ROPA':'laundromat laundry laundry_service dry_cleaning',
    'TINTORERIA':'dry_cleaning',
    'OPTICA':'eyewear_store optician',
    'REPUESTOS AUTOMOTOR':'auto_parts_store',
    'COTILLON':'party_supply_store',
    'AGENCIA DE VIAJES Y TURISMO':'travel_service travel_agency tour_operator',
    'GIMNASIO':'gym fitness_center',
    'PILATES':'pilates_studio',
    'GALERIA DE ARTE':'art_gallery GALERIA_DE_ARTE',
    'SUPERMERCADO':'grocery_store supermarket',
    'MINIMERCADO':'grocery_store supermarket convenience_store',
    'KIOSCO':'kiosk candy_store',
    'MAXIKIOSCO':'kiosk convenience_store candy_store',
    'ALMACEN':'grocery_store convenience_store',
    'CERRAJERIA':'key_and_locksmith locksmith',
    'HELADERIA':'ice_cream_shop frozen_yogurt_shop HELADERIA',
    'PINTURERIA':'paint_store',
    'BICICLETAS':'bicycle_store bicycle_shop bicycle_repair',
    'ACCESORIOS DE VESTIR':'fashion_accessories_store',
    'IMPRENTA':'printing_service print_shop',
    'FOTOCOPIAS, COPIADO, IMPRESIONES':'printing_service copy_shop print_shop',
    'BLANCO':'bedding_store linens_store',
    'COLCHONES':'mattress_store',
    'ESCUELA DE DANZAS':'dance_studio dance_school',
    'CONCESIONARIA AUTOMOTORES':'auto_dealer car_dealer',
    'VINOS (VENTA)':'wine_store liquor_store',
    'BEBIDAS ALCOHOLICAS':'liquor_store wine_store beer_store',
    'ANTIGUEDADES':'antique_store',
    'FLORERIA':'florist',
    'REGALOS':'gift_shop',
    'MARROQUINERIA':'leather_goods_store',
    'MERCERIA':'fabric_store sewing_and_alterations',
    'ILUMINACION':'lighting_store',
    'ARTICULOS DE DECORACION':'home_decor_store',
    'MATERIALES PARA LA CONSTRUCCION':'building_supply_store',
    'SERVICIOS GRAFICOS':'printing_service',
    'GOLOSINAS':'candy_store',
    'PESCADERIA':'seafood_market fishmonger',
    'INSTRUMENTOS MUSICALES':'musical_instrument_store',
    'ARTICULOS DEPORTIVOS':'sporting_goods_store',
    'FABRICA DE PASTAS':'pasta_shop',
    'LAVADERO DE AUTOS':'car_wash',
    'VIVERO':'garden_center plant_nursery',
}
def compatible(trade,kind):
    if not kind:return False
    return kind.replace(' ','_') in crosswalk.get(trade,'').split() or trade=='RESTAURANTE' and kind.endswith('_restaurant')

def commercial(name,trade):
    token=norm(name)
    if len(token)<3 or len(name)>52 or token in ('sinidentificar','sinnombre','cerrado','local',norm(trade)):return False
    if re.search(r'http|www\.|@|\.com\b|\.ar\b|cerrad[oa]\b|[0-9][0-9 -]{6,}[0-9]|^dr[a]?\.? |\b(srl|s\.a\.|propietario|persona fisica|abogado|consultorio)\b|^av(enida)?\.? ',name,re.I):return False
    return all(c.isprintable() for c in name)

# Manual review against pre-existing nearby listings, including shortened
# names, spelling differences and businesses represented on the other street.
ambiguous={
    ('DIA Argentina',4058),('Rey Inmobiliaria',3098),
    ("Ricardo Colucci Coiffeur's Damas",3131),('Humms',4839),
    ('La Nueva esquina',3799),('Pizza Alla Pala',3999),('Belén Pizza e Pasta',2901),
    ('Tul Strass',2639),('Glam Por Mayor',2601),('LA FAMILIA',2802),
    ('Pizzeria Huracan',2807),('Mueblería Gaby',2031),('Farmacia Lima',541),
    ('Supermercado DIA',0),('Pizzería caballito',0),('Venta De Ropa Interior',0),
}
def proposals(fronts):
    """Reject conflicting names at one number and rank the remaining
    alternatives by distance to their own numbered wall, then confidence."""
    links=[]
    brands=defaultdict(set)
    for cell,i,r,trade,nums,items in fronts:
        x,z,t,w,_,door,_,road,h,corner,smp=r[:11]
        if corner:continue
        for d,(u,v,label,kind,sub,street,n,quality,source) in items:
            if not compatible(trade,sub) or not commercial(label,trade):continue
            if (label,n) in ambiguous or (label,0) in ambiguous or re.search(r'[¿?_]',label):continue
            if source=='places' and quality<.4:continue
            maxdist=10 if quality<.52 else 15.5 if quality<.65 else 20
            if d>maxdist:continue
            # Exclude a point across the street even when its address matches.
            if (u-x/4)*math.sin(t*.001)+(v-z/4)*math.cos(t*.001)>4.5:continue
            label=' '.join(label.split())
            for suffix in [' S.C.S.',' Sa',' SUCURSAL JUNIN.',' Talles Especiales Mujer 42 al 80',' - Estetica, Masaje,Depilacion.']:
                label=label.removesuffix(suffix)
            label=label.rstrip('.')
            token=norm(label)
            brands[street,n].add(token)
            score=d+(1-quality)*6+(.5 if n!=door else 0)
            links.append((round(score,3),cell,i,street,n,token,u,v,label,sub,source,round(quality,4),d))
    found={}
    numbers=set()
    neighbors=defaultdict(list)
    for rank,cell,i,street,n,token,u,v,label,sub,source,confidence,d in sorted(links):
        if len(brands[street,n])!=1 or (cell,i) in found or (street,n) in numbers:continue
        if any(math.hypot(a-u,b-v)<85 for a,b in neighbors[token]):continue
        numbers.add((street,n));neighbors[token].append((u,v))
        found[cell,i]=[u,v,label,sub,n,source,confidence,d]
    return found

def plan(fs):
    found=proposals(fs)
    print('names',len(found),Counter(m[5] for m in found.values()))
    cells=defaultdict(list)
    # Record the original parcel and the position in the static survey.
    # A zero indicates no unique public door number for this trade.
    for cell,i,r,t,nums,_ in fs:
        name=found.get((cell,i))
        door=name[4] if name else next(iter(nums)) if len(nums)==1 else 0
        cells[cell].append([i,r[0],r[1],r[4],r[10],door,name])
    (cache/'retail-proposals.json').write_text(json.dumps(cells,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
if __name__=='__main__':
    plan(study())

