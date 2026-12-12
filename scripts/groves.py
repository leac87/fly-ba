"""Attach measured trunk diameters, growth forms and pit levels to census trees.
Run after the final sector survey. Never reorder two trees at one address.
"""
from geo import cache, output, packed, survey, json, gzip, project, key
from collections import Counter,defaultdict
import base64,csv,sys,unicodedata

# Indices match the visual families in src/tree-forms.ts. Groups are for
# rendering, not taxonomic determinations. Keep the old raw class intact.
genera={
    'jacaranda':1,'tipuana':2,'platanus':3,
    'washingtonia':4,'livistona':4,'trachycarpus':4,'sabal':4,'chamaerops':4,
    'fraxinus':5,'ficus':6,'tilia':7,'melia':8,'lagerstroemia':9,
    'ligustrum':10,'ceiba':12,'chorisia':12,'liquidambar':13,'eucalyptus':14,
    'casuarina':15,'araucaria':16,'cedrus':16,'pinus':16,
    'populus':17,'phytolacca':18,'erythrina':19,
    'syagrus':20,'phoenix':20,'butia':20,'arecastrum':20,
    'cupressus':21,'thuja':21,'juniperus':21,'peltophorum':22,'salix':23,
    'citrus':24,'acer':25,'quercus':26,'robinia':27,'styphnolobium':27,
    'sophora':27,'persea':28,'bauhinia':29,'broussonetia':30,'morus':30,
    'tabebuia':31,'handroanthus':31,
}
def family(raw):
    name=unicodedata.normalize('NFKD',raw).encode('ascii','ignore').decode().lower().strip()
    genus=name.partition(' ')[0]
    if genus=='ligustrum' and ('aureo' in name or 'varieg' in name):return 11
    if genus=='populus' and 'italica' in name:return 21
    if genus=='ficus' and any(t in name for t in ['macrophylla','elastica']):return 18
    return genera.get(genus,0)

def measurements():
    for (h,d,name,grade),points in survey('trees',['altura_arb','diametro_a','nombre_cie','nivel_plan']):
        if '*' in h or float(h or 0)<=0:continue
        level={'a nivel':1,'elevada':2,'bajo nivel':3}.get(grade.strip().lower(),0)
        yield *points[0],float(h),name,d,level,False
    with (cache/'parktrees.csv').open(encoding='utf-8-sig') as f:
        for r in csv.DictReader(f):
            if not r['long'] or not r['lat']:continue
            x,z=project(float(r['long']),float(r['lat']))
            yield x,z,float(r['altura_tot'] or 0),r['nombre_cie'],r['diametro'],0,True

def main():
    totals=Counter()
    families=Counter()
    groups=defaultdict(list)
    for x,z,h,name,d,level,park in measurements():
        # Cross-check the survey's older, accent-sensitive class solely as
        # part of the join key. Override it at draw time using the new family.
        raw=name.lower()
        old=1 if 'jacaranda' in raw else 2 if 'tipuana' in raw else 3 if 'platanus' in raw else 4 if any(n in raw for n in ['phoenix','washingtonia','syagrus','palmera']) else 0
        t=family(name)
        cm=round(float(d or 0)) if '*' not in d else 0
        # Only the street register includes bed levels. Use the two free
        # park bits for the diameters of mature, often multi-stemmed trees.
        if not 1<=cm<=(1023 if park else 255):cm=0
        totals['diameter']+=int(cm>0)
        totals['park' if park else 'street']+=1
        totals['corrected jacarandas']+=int(old!=1 and t==1)
        totals['classified']+=int(t>0)
        if level:totals[['','level','raised','lowered'][level]]+=1
        families[t]+=1
        meta=t|(((cm>>8) if park else level)<<5)|(128 if park else 0)
        code='%d_%d'%key(x,z)
        groups[code].append(([round(2*x),round(2*z),round(min(35,max(2,h))),old],cm&255,meta))

    index=output/'index.bin'
    data=json.load(gzip.open(index))
    layers={}
    for i,j,_,__,nt,*_ in data['tiles']:
        code=f'{i}_{j}'
        source=groups.pop(code,[])
        if len(source)!=nt:raise ValueError(f'Unexpected census count at {code}')
        if not nt:continue
        trees=json.load(gzip.open(output/(code+'.bin')))[2]
        buf=bytearray()
        for tree,(reference,cm,meta) in zip(trees,source,strict=True):
            if tree!=reference:raise ValueError(f'Stale tree at {code}: {tree} != {reference}')
            buf.extend((cm,meta))
        layers[code]=base64.b64encode(buf).decode()
    if groups:raise ValueError('Unlinked tiles '+str(list(groups)[:10]))
    print('Matched sectors',len(layers),dict(totals))
    print('Visual families',sorted(families.items()))
    if '--apply' in sys.argv:
        data['groves']=layers
        temp=index.with_suffix('.groves')
        packed(temp,data)
        temp.replace(index)

if __name__=='__main__':main()
