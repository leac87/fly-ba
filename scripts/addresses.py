"""Resolve surveyed house numbers to doors on the corresponding block face."""
from directory import streetname
from geo import cache,output,packed
import pickle, gzip, json, collections, re, math
from functools import lru_cache
key=lru_cache(None)(streetname)

def main():
    data=json.load(gzip.open(output/'index.bin'))
    street=[key(s.replace('AV.', 'AV. ')) for s in data['names']]
    uses=collections.defaultdict(set)
    for path in sorted((cache/'survey').glob('*.f')):
        for smp,*_,entries in pickle.loads(path.read_bytes()):
            for name,num,*rest in entries:
                if num.isdigit() and 0<int(num)<25000 and name:
                    uses[smp,key(name)].add(int(num))
    result=collections.defaultdict(dict)
    corrected=0
    for i,j,*_ in data['tiles']:
        path=output/f'{i}_{j}.bin'
        batch=json.load(gzip.open(path))
        changed=False
        for row in batch[1]:
            x,z,a,w,kind,num,index,road,h,corner,smp=row[:11]
            if not smp:continue
            numbers=uses.get((smp,street[road]),set())
            # A parcel can have street numbers on several sides. Avoid
            # projecting a number from a perpendicular street onto this one.
            address=''
            if index>=0:
                site=data['places'][index]
                address=site[4]
                # Many official school records use surname-first street names.
                if site[5]==1:
                    name=re.match(r'^(.*?),\s*([^,\d]+?)\s+(\d+)\b',address)
                    if name:address=name[2]+' '+name[1]+' '+name[3]
            exact=re.fullmatch(r'(.+?)\s+(\d{1,5})',address.strip())
            correct=int(exact[2]) if exact and key(exact[1])==street[road] else -1
            # Never show a house number on the other street at a corner.
            # Preserve a known public address when the parcel has several doors.
            selected=correct if correct in numbers else num if num in numbers else next(iter(numbers)) if len(numbers)==1 else 0
            if num!=selected:
                row[5]=selected
                changed=True
                corrected+=1
            for n in numbers:
                score=(n==correct,not corner,h>0,index>=0 and len(numbers)==1,n==selected,min(w,65))
                current=result[road].get(n)
                if current is None or current[0]<score:
                    result[road][n]=(score,[n,x,z,a,min(w,72)])
        if changed:packed(path,batch)
    print('Reassigned or omitted corner numbers',corrected)
    rows={k:[v for _,(_,entry) in sorted(d.items()) for v in entry] for k,d in sorted(result.items())}
    packed(output/'doors.bin',rows)
    print('Survey street numbers',sum(len(v)//5 for v in rows.values()),'on',len(rows),'streets')
if __name__=='__main__':main()
