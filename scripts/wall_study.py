"""Relate each building edge to its parcel, street frontage and land use."""
from geo import *
from survey import parcel
from collections import defaultdict,Counter
import csv,pickle,re,base64

def canonical(k):
    v=k.replace(' ','').strip().upper().split('-')
    if len(v)!=3:return ''
    return '-'.join(re.sub(r'^0+(?=\d)','',s) for s in v)
def index_sources():
    # Use the original rings in projected metres. Don't round cadastral
    # boundaries a second time after quarter-metre footprint quantisation.
    par=defaultdict(list)
    for (smp,),ring in survey('parcelas_catastrales',['smp']):
        k=canonical(smp)
        if not k:continue
        for (x,z),(u,v) in zip(ring,ring[1:]):
            dx=u-x;dz=v-z;d=math.hypot(dx,dz)
            if d>1.4:par[k].append((x,z,dx/d,dz/d,d))
    print('Parcels',len(par),flush=True)
    fronts=defaultdict(list)
    for f in sorted((cache/'survey').glob('*.f')):
        for smp,x,z,u,v,*_ in pickle.loads(f.read_bytes()):
            dx=(u-x)/4;dz=(v-z)/4;d=math.hypot(dx,dz)
            if d>1.3:fronts[canonical(smp)].append((x/4,z/4,dx/d,dz/d,d))
    uses={}
    for r in csv.DictReader((cache/'relevamiento-usos-del-suelo-2022-2024.csv').open(encoding='utf-8-sig')):
        k=canonical(r['SMP'])
        if not k:continue
        ty,sub=r['TIPO1'],r['TIPO2']
        if ty=='RESIDENCIAL':use=2 if 'MULTIFAMILIAR' in sub else 1
        elif ty=='INDUSTRIAL':use=3
        elif ty=='OFICINAS':use=4
        elif ty=='EQUIPAMIENTO':use=5
        elif ty=='GARAGE COMERCIAL':use=6
        else:continue
        try:levels=min(63,int(r['PISOS']))
        except ValueError:levels=0
        rank=(levels,int(use<3),use)
        if rank>uses.get(k,(-1,0,0)):uses[k]=rank
    print('Street frontage',len(fronts),'land use',len(uses),flush=True)
    with (cache/'wall-register.pkl').open('wb') as target:pickle.dump((dict(par),dict(fronts),uses),target,5)

def catalog():
    # Annex I changed its column layout twice. Extract only complete
    # section/block/lot triplets aligned on a listed protection row.
    if not (cache/'catalog-words.bin').exists():
        import pdfplumber
        words=[]
        with pdfplumber.open(cache/'inmuebles-catalogados.pdf') as doc:
            for p in doc.pages:
                words.append([(w['text'],round(w['x0']),round(w['top'])) for w in p.extract_words()])
                p.close()
        packed(cache/'catalog-words.bin',words)
    words=json.load(gzip.open(cache/'catalog-words.bin'))
    found={}
    sections=Counter()
    for n,page in enumerate(words,1):
        if n<5:continue
        for code,x,y in page:
            if code not in ['I','E','C','A']:continue
            if n<71:
                if x<430:continue
                row=sorted((u,t) for t,u,v in page if 70<=u<211 and abs(y-v)<=3)
                if len(row)<3 or row[0][0]>82 or row[1][0]<100 or row[2][0]<143:continue
                values=[w[1] for w in row[:3]]
            else:
                cols=(209,252,299,344) if n<=77 else (283,330,376,419)
                if abs(x-cols[3])>3:continue
                values=[next((t for t,u,v in page if abs(u-col)<=3 and abs(v-y)<=4),'') for col in cols[:3]]
            if not re.fullmatch(r'[0-9]{1,3}',values[0]):continue
            if not all(re.fullmatch(r'[0-9]{1,4}[a-zA-Z]?',s) for s in values[1:]):continue
            smp=canonical('-'.join(values))
            sections['aph' if n<71 else 'listed']+=1
            found[smp]=n
    print('Complete rows',dict(sections),'parcels',len(found),flush=True)
    (cache/'catalog-sites.json').write_text(json.dumps(found))
    return found

def orientation(x,z,ex,ez,lot,street):
    # Survey polygons are clockwise in X/Z. Their street normal is (-dz,dx).
    dx,dz=ex-x,ez-z
    length=math.hypot(dx,dz)
    if length<1.25:return 0
    dx/=length;dz/=length
    cx,cz=(x+ex)*.5,(z+ez)*.5
    setback=False
    for bx,bz,a,b,d in street:
        # Apply the same datum correction as directory.py to the
        # frontage release only. Parcels and building rings already agree.
        bx-=52.75;bz-=51.75
        if abs(a*dx+b*dz)<.973:continue
        v=(bz-cz)*dx-(bx-cx)*dz
        if v< -1.3 or v>10:continue
        along=(cx-bx)*a+(cz-bz)*b
        if min(along,d-along)<-min(1.1,length*.1):continue
        if v<1.26:return 2
        setback=True
    # Reject glazed frontage on long, nearly coincident parcel edges.
    # Check both ends so a wall which crosses a boundary isn't classified.
    for bx,bz,a,b,d in lot:
        if abs(dx*a+dz*b)<.985:continue
        gap=abs((cx-bx)*b-(cz-bz)*a)
        if gap>.46 or gap+length*.45*abs(dx*b-dz*a)>.66:continue
        u=(cx-bx)*a+(cz-bz)*b
        if min(d,u+length*.5)-max(0,u-length*.5)>length*.61:return 1
    return 3 if setback else 0

def pack_tile(key,register,historic,count,unique,probe):
    land,streets,uses=register
    source=cache/f'survey/{key}.b2'
    rows=json.load(gzip.open(output/f'{key}.bin'))[0]
    if not rows:return ''
    records=pickle.loads(source.read_bytes()) if source.exists() else []
    ids={(h,tuple(p)):canonical(smp) for smp,h,p in records}
    encoded=bytearray()
    for h,_,_,*poly in rows:
        smp=ids.get((h,tuple(poly)))
        kind=levels=0
        if smp:
            count['linked']+=1
            levels,_,kind=uses.get(smp,(0,0,0))
            if smp in historic:kind=7
        if levels<1 or levels>31 or not (2.59<=h/(4*levels)<=4.65):levels=0
        if levels:count['floors']+=1
        count['buildings']+=1
        encoded.append(kind*32+levels)
        mask=0
        if smp and h>=11:
            lot=land.get(smp,());front=streets.get(smp,())
            for j in range(0,len(poly),2):
                n=(j+2)%len(poly)
                edge=orientation(poly[j]/4,poly[j+1]/4,poly[n]/4,poly[n+1]/4,lot,front)
                mask|=edge<<j
                if edge==1:count['sides']+=1
                if edge==2:count['front']+=1
                if edge==3:count['setback']+=1
                if edge==2 or edge==3:
                    if kind:
                        unique[kind].add(smp)
                        if kind==7 and h>=21:
                            probe[smp].append([key,h,poly[j],poly[j+1],poly[n],poly[n+1]])
        encoded.extend(mask.to_bytes((len(poly)+7)//8,'little'))
    return base64.b64encode(encoded).decode('ascii')

def bake():
    layers={}
    count=Counter();unique=defaultdict(set);probe=defaultdict(list)
    hist=json.loads((cache/'catalog-sites.json').read_text())
    register=pickle.load((cache/'wall-register.pkl').open('rb'))
    atlas=json.load(gzip.open(output/'index.bin'))
    for n,(i,j,*_) in enumerate(atlas['tiles']):
        k=f'{i}_{j}'
        layers[k]=pack_tile(k,register,hist,count,unique,probe)
        if n%250==99:print(n,dict(count),flush=True)
    packed(output/'walls.bin',layers)
    print('Counts',dict(count),{kind:len(sites) for kind,sites in unique.items()},flush=True)
    (cache/'historic-walls.json').write_text(json.dumps(probe,separators=(',',':')))
    print('MB',(output/'walls.bin').stat().st_size/1e6)

if __name__=='__main__':
    if not (cache/'wall-register.pkl').exists():index_sources()
    catalog()
    bake()
