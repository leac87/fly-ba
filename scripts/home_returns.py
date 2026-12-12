"""Share a residential address and the recorded garage count across a parcel.
Run after home_profiles, home_alignment and the last retail fit. Preserve
different numbers on a street and different streets on the same parcel.
"""
from geo import json, gzip, output, packed
from collections import defaultdict, Counter

alphabet = '0123456789abcdefghijklmnopqrstuvw'
def main():
    data=json.load(gzip.open(output/'index.bin'))
    doors=json.load(gzip.open(output/'doors.bin'))
    locations={(int(road),r[k]):(r[k+1],r[k+2]) for road,r in doors.items() for k in range(0,len(r),5)}
    layers=data['homeHints']
    grouped=defaultdict(list)
    for i,j,*_ in data['tiles']:
        cell=f'{i}_{j}'
        rows=json.load(gzip.open(output/(cell+'.bin')))[1]
        layers[cell]=bytearray(int(c,36)&7 for c in layers.get(cell,'0'*len(rows)))
        for k,r in enumerate(rows):
            if r[4]!=1 or r[6]>=0 or not r[10]:
                continue
            grouped[r[10]].append((cell,k,r))
    counts=Counter()
    for entries in grouped.values():
        if len(entries)<2:
            continue
        chosen=set()
        primary=set()
        # Prefer the existing address launch coordinate for tied segments.
        # The ranking also covers older parcels without a matched door.
        def rank(entry):
            _,_,r=entry
            return (not r[9],bool(r[5]),(r[0],r[1])==locations.get((r[7],r[5])),bool(r[8]),r[3])
        entries.sort(key=rank,reverse=True)
        for cell,k,r in entries:
            if not r[5] or r[9] or (r[7],r[5]) in chosen:
                continue
            primary.add((cell,k))
            chosen.add((r[7],r[5]))
        if not primary:
            primary.add(entries[0][:2])
        # GP_Q belongs to the whole parcel. If the numbered wall is too
        # narrow, use a wider return for the vehicle opening alone.
        options=[(c,k) for c,k,r in entries if not r[9] and len(r)>11 and r[11]&28 and r[3]>=18]
        gate=next((key for key in options if key in primary),options[0] if options else None)
        for cell,k,r in entries:
            if (cell,k) not in primary:
                flag=16 if gate==(cell,k) else 8
                counts['garage only' if flag==16 else 'secondary wall']+=1
                layers[cell][k]|=flag
            elif (cell,k) in options and gate!=(cell,k):
                counts['extra gate']+=1
                layers[cell][k]|=24
    data['homeHints']={k:''.join(alphabet[n] for n in bits) for k,bits in layers.items() if any(bits)}
    path=output/'index.bin'
    packed(path.with_suffix('.part'),data)
    path.with_suffix('.part').replace(path)
    print('Residential parcels',len(grouped),dict(counts))

if __name__=='__main__':
    main()
