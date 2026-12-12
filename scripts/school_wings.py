"""Connect classroom wings to registered schools, using exact survey rings.

Run after campus_profiles.py and the last geometry pass. A school address in a
mixed-use building is evidence for a doorway only. Never expand it by radius.
"""
from collections import Counter,defaultdict
import pickle,sys,base64,math
from geo import cache,output,packed,json,gzip
from wall_study import canonical

def load(key):
    return json.load(gzip.open(output/(key+'.bin')))

def entrances(atlas,apply):
    # The address register is unmodified. Move the *display* pin and its
    # frontage link together to the observed wall on the same parcel.
    from campus_profiles import measure
    for id,cell,smp,x,z in [(356,'-17_-14','25-017-005',-25626,-20008),
                            (562,'-28_-5','71-059-012',-41790,-7010)]:
        tile=load(cell)
        src,=filter(lambda f:f[6]==id,tile[1])
        dst,=filter(lambda f:f[:2]==[x,z] and f[10]==smp,tile[1])
        assert src[10]==smp and dst[6] in (-1,id)
        p=atlas['places'][id]
        shape=measure(dst,[(h,r) for lot,h,r in pickle.loads((cache/f'survey/{cell}.b2').read_bytes()) if lot==smp])
        assert shape[2]==1 and shape[0]==dst[8]
        if not apply:
            assert p[6:10]==dst[:4] and src is dst
            assert atlas['schoolFacades'][str(id)][:3]==shape
        else:
            if src is not dst:
                src[6]=-1
                dst[6]=id
                packed(output/(cell+'.bin'),tile)
            p[6:10]=dst[:4]
            atlas['schoolFacades'][str(id)][:3]=shape

def build():
    atlas=load('index')
    entrances(atlas,'--apply' in sys.argv)
    cells=[f'{i}_{j}' for i,j,*_ in atlas['tiles']]
    profiles={int(i):p for i,p in atlas['schoolFacades'].items()}
    # These have independent structural models and painted elevations.
    bespoke={0,144,867,1232}
    education={i for i,s in enumerate(atlas['kinds']) if s.startswith(('COLEGIO ','JARDIN DE INFANTES','ENSEÑANZA'))}
    candidates=defaultdict(list)
    lots={}
    mixed=set()
    for cell in cells:
        for f in load(cell)[1]:
            site=f[6]
            if not f[10]:continue
            if f[6]<0 and f[4]<7 and f[4]!=1:continue
            smp=canonical(f[10])
            if site in profiles:
                if site in bespoke:mixed.add(smp)
                elif profiles[site][6] and f[4] in education:
                    candidates[smp].append(site)
                    lots[site]=f[10]
            elif site>=0 and str(site) not in atlas['redirects'] and site!=15614:
                mixed.add(smp)
            elif f[4] not in education and (f[4]>=7 or f[4]==1):mixed.add(smp)
    ids={k:max(group,key=lambda i:(profiles[i][2],profiles[i][1],-i))
         for k,group in candidates.items() if k not in mixed}
    walls=load('walls')
    coverage=Counter()
    layer={}
    for cell in cells:
        path=cache/f'survey/{cell}.b2'
        if not path.exists():continue
        matches={}
        for lot,h,ring in pickle.loads(path.read_bytes()):
            key=canonical(lot)
            if key in ids and 11<=h<=122:
                matches[h,tuple(ring)]=ids[key]
        if not matches:continue
        info=base64.b64decode(walls[cell])
        start=0
        nums=[]
        for i,row in enumerate(load(cell)[0]):
            kind=info[start]>>5
            start+=1+(len(row)+4)//8
            site=matches.get((row[0],tuple(row[3:])))
            if site is None or kind not in (5,7):continue
            x,z=atlas['places'][site][6:8]
            # A single lot can encompass a park or a university campus.
            if max(math.hypot(u-x,v-z) for u,v in zip(row[3::2],row[4::2]))>4*155:continue
            nums.extend((i,site))
            coverage[site]+=1
        assert start==len(info)
        if nums:layer[cell]=nums
    print('educational parcels',len(candidates),'mixed',len(candidates.keys()&mixed),
          'painted',len(coverage),'sections',sum(coverage.values()),'cells',len(layer))
    print('more than one section',sum(v>1 for v in coverage.values()),'largest',coverage.most_common(5))
    print('examples',{i:coverage[i] for i in [562,356,40,45,157,195,223,134,6]})
    parcels={lots[i]:i for i in sorted(coverage)}
    atlas['schoolWings']=layer
    atlas['schoolProperties']=parcels
    if '--apply' in sys.argv:packed(output/'index.bin',atlas)
    else:
        previous=load('index')
        if previous.get('schoolWings')!=layer or previous.get('schoolProperties')!=parcels:
            raise SystemExit('Rebuild the classroom wings with --apply')
if __name__=='__main__':build()
