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

def build():
    atlas=load('index')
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
            smp=f[10]
            if site in profiles:
                if site in bespoke:mixed.add(smp)
                elif profiles[site][6] and f[4] in education:
                    candidates[smp].append(site)
                    lots[site]=smp
            elif site>=0 and str(site) not in atlas['redirects'] and site!=15614:
                mixed.add(smp)
            elif f[4] not in education and (f[4]>=7 or f[4]==1):mixed.add(smp)
    ids={canonical(k):max(group,key=lambda i:(profiles[i][2],profiles[i][1],-i))
         for k,group in candidates.items() if k not in mixed}
    walls=load('walls')
    coverage=Counter()
    layer={}
    for cell in cells:
        path=cache/f'survey/{cell}.b2'
        if not path.exists():continue
        matches={}
        for lot,h,ring in pickle.loads(path.read_bytes()):
            if lot not in candidates and '-000' not in lot:continue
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
