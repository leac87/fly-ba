"""Exposed survey walls for the historic and cultural collection."""
from envelopes import sites,parts,former,sh,root,math,json,tile,key
from catalog import rect
from shapely.affinity import rotate,translate
# Street frontage centers where the map marker is an internal point.
fronts={23:(-142.6,-531,0,35,39),24:(-639.75,27.5,-3.096,38.5,59),25:(-237.25,612.5,-3.106,21,54),
        48:(-366,-1612,-.728,36,32),49:(-567,-1796,-.727,66,51)}
def footprint(x,z,a,w,d):
    return translate(rotate(sh.box(-w/2,-d,w/2,0),-a,origin=(0,0),use_radians=True),x,z)
def pack(g):
    return [round(n*4) for v in sh.orient_polygons(g,exterior_cw=True).exterior.coords[:-1] for n in v]
def main():
    result={}
    for i,s in enumerate(sites[:50],1):
        if i in (1,2,3,4,5,8,13,18,19):continue
        if i in fronts:s=dict(s,ring=pack(footprint(*fronts[i])))
        area,raw=parts(s)
        good=[(p,r) for p,r in raw if area.intersection(p).area>=p.area*.55]
        visible=[];suppress=[];wings=[]
        # Keep the variable height survey and add details to its visible
        # faces. Only replace masses that need their own footprint.
        if i in (9,15,26,34):
            for g,r in good:
                a,b,c,d=g.bounds
                suppress.append([int((a+c)*4),int((b+d)*4),r[0]])
        else:
            if i==27:
                # The survey represents the entire stepped approach as a solid parapet.
                # Replace these blocks, including the steps outside the building ring.
                x,z=-845.625,-2363.625
                centre=sh.LineString([(x+math.sin(-.55483)*d,z+math.cos(-.55483)*d) for d in (1,17)])
                ix,iz=key(x,z)
                for m in range(ix-1,ix+2):
                    for n in range(iz-1,iz+2):
                        for g,r in tile(m,n):
                            if r[0]>22 or not centre.intersects(g):continue
                            a,b,c,d=g.bounds
                            suppress.append([int((a+c)*4),int((b+d)*4),r[0]])
                            if not any(q is g for q,row in good):good.append((g,r))
            entries=[(g,r[0]/4) for g,r in good if g.area>4.5 and not (i==27 and r[0]<=22 and centre.intersects(g))]
            if i==41:
                # The three broad slabs over Corrientes include the peaks of
                # the vaults. Keep the survey outlines of the two flat roof
                # returns but replace their residential window textures.
                for g,h in entries:
                    if h in (17,17.25) and g.area>500:
                        wings.append([h,*pack(g)])
                    elif h not in (26.25,26.5,34.25) or g.area<=2000:
                        continue
                    if g.area>500:
                        a,b,c,d=g.bounds
                        suppress.append([int((a+c)*4),int((b+d)*4),int(h*4)])
                assert len(suppress)==5 and len(wings)==2
            search=sh.STRtree([g for g,h in entries])
            for ordinal,(poly,h) in enumerate(entries):
                if h<4:continue
                if i==41 and h in (17,17.25,26.25,26.5,34.25) and poly.area>500:continue
                pts=list(sh.orient_polygons(poly,exterior_cw=True).simplify(.34).exterior.coords)
                for a,b in zip(pts,pts[1:]):
                    L=math.dist(a,b)
                    if L<3.11:continue
                    x,z=(a[0]+b[0])/2,(a[1]+b[1])/2
                    cs=(b[0]-a[0])/L;sn=(a[1]-b[1])/L
                    # Reject walls hidden by an adjacent or overlapping volume.
                    probe=sh.LineString([(x+q*cs*L+sn*.52,z-q*sn*L+cs*.52) for q in (-.36,.36)])
                    low=max([entries[o][1] for o in search.query(probe,predicate='intersects') if o!=ordinal and entries[o][0].intersection(probe).length>L*.31] or [0])
                    if h-low<3.11:continue
                    if i in (23,24,25,48,49):
                        u,v,angle,w,d=fronts[i]
                        if abs((x-u)*math.sin(angle)+(z-v)*math.cos(angle))<3:continue
                    if i==17 and x>689:continue
                    if i==7 and h>40:continue
                    if i==6 and h>39:continue
                    visible.append([round(x,3),round(z,3),round(math.atan2(sn,cs),5),round(L,2),low,h])
        record=dict(suppress=suppress,edges=visible,previous=former(good),box=rect(area),ring=pack(area))
        if wings:record['wings']=wings
        if i in fronts:record['front']=fronts[i]
        result[s['id']]=record
        print(s['id'],len(visible),int(sum(l*(h-lo) for x,z,a,l,lo,h in visible)),record['previous'])
    (root/'src/classics.json').write_text(json.dumps(result,separators=(',',':')),encoding='utf8')
if __name__=='__main__':main()
