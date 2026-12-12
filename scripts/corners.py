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
    abbreviations={'av':'avenida','pje':'pasaje','gral':'general','pres':'presidente','dr':'doctor','int':'intendente','pte':'presidente','cn el':'coronel','cnel':'coronel','tte':'teniente','ing':'ingeniero'}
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
    return result

def geometry(atlas):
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
    src=np.load(path)
    def tree(key,length,unit):
        count=src[length]
        xy=src[key].reshape(-1,2)*unit
        shapes=sh.polygons(sh.linearrings(xy,indices=np.repeat(np.arange(len(count)),count)))
        return sh.STRtree(shapes)
    return tree('buildings','count1',.25),tree('walks','count2',.1),cKDTree(src['trees']*.5)

