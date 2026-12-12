"""Keep listings with conflicting address evidence searchable at map precision."""
from geo import output,gzip,json,packed,key
import collections
flags={
    (925,-815):'Via Vaca Carnicería',
    (1158,-283):'Verduleria Karim',
    (788,0):'Vestidos para quince Penelope',
    (345,-4):'Av Corrientes 753',
    (1011,-743):'Ing Enrique Butty 240',
    (763,8):'Liceo 7 DE 1',
    (320,9):'Torre Corriente y Esmeralda',
}
def review():
    index=output/'index.bin'
    data=json.load(gzip.open(index))
    removed=collections.defaultdict(set)
    for i,p in enumerate(data['places']):
        if len(p)<10 or p[5]!=3 or flags.get(tuple(p[:2]))!=p[3]:continue
        removed[key(p[6]/4,p[7]/4)].add(i)
        del p[6:]
        for field in ('posted','hints'):data[field].pop(str(i),None)
    for (x,z),ids in removed.items():
        path=output/f'{x}_{z}.bin'
        tile=json.load(gzip.open(path))
        matches=[p for p in tile[1] if p[6] in ids]
        assert len(matches)==len(ids),(path,matches,ids)
        tile[1]=[p for p in tile[1] if p[6] not in ids]
        entry=next(t for t in data['tiles'] if t[:2]==[x,z])
        entry[3]=len(tile[1])
        packed(path,tile)
    packed(index,data)
    print('Listings without a confirmed facade',sum(map(len,removed.values())))
if __name__=='__main__':review()
