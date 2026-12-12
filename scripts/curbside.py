"""Move street objects out of intersecting roads onto the mapped pavement."""
from collections import Counter,defaultdict
from functools import lru_cache
from geo import sh,output,gzip,json,packed,key,math
import numpy as np

sizes=[(6.4,1.85),(2.18,1.94),(14,2.78),(3.51,1.7),(3.87,1.7),(4.22,1.54),(.56,.24),(.68,.28),(7.2,1.8)]
def rect(x,z,a,w,d):
    c,s=math.cos(a),math.sin(a)
    return sh.Polygon([(x+i*c+j*s,z-i*s+j*c) for i,j in ((-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2))])
def main():
    data=json.load(gzip.open(output/'index.bin'))
    valid={tuple(r[:2]) for r in data['tiles']}
    @lru_cache(maxsize=105)
    def nearby(i,j):
        if (i,j) not in valid:return [],[]
        parts,_,_,paving=json.load(gzip.open(output/f'{i}_{j}.bin'))
        return ([sh.Polygon(list(zip(p[3::2],p[4::2]))) for p in parts if p[0]>=7],
            [sh.Polygon(list(zip(p[::2],p[1::2]))) for p in paving])
    ways=[]
    for road,profile in zip(data['roads'],data['profiles']):
        if road[1] not in (1,2):continue
        for j in range(6,len(road)-2,2):
            x,z,u,v=(n/2 for n in road[j:j+4])
            d=math.hypot(x-u,z-v)
            if d<1:continue
            k=(j-6)*2
            a,b=profile[k]/10,profile[k+1]/10
            default=3.3 if road[1]==1 else 6.7
            a=a or default;b=b or default
            dx,dz=(u-x)/d,(v-z)/d
            w=max(2.7,a+b-.55)
            mid=(a-b)*.5
            ways.append(rect((x+u)/2-mid*dz,(z+v)/2+mid*dx,math.atan2(-dz,dx),d+.15,w))
    roadway=sh.STRtree(ways)
    sights=sh.STRtree([sh.LineString([(p[6]/4,p[7]/4),(p[6]/4+math.sin(p[8]/1000)*9,p[7]/4+math.cos(p[8]/1000)*9)]) for p in data['places'] if len(p)>9])
    original=[r for group in data['civic'].values() for r in group]
    reserved=sh.STRtree([rect(x/4,z/4,a/1000,*sizes[k]) for k,x,z,a,*_ in original])
    moved=Counter();still=Counter();result=defaultdict(list);used=[]
    for num,row in enumerate(original):
        kind,u,v,angle,label,info=row
        x,z,a=u/4,v/4,angle/1000
        w,d=sizes[kind]
        old=reserved.geometries[num]
        if kind!=2 and not (abs(x)<75 and abs(z)<1150) and roadway.query(old,predicate='intersects').size:
            i,j=key(x,z)
            polys=[nearby(m,n) for m in range(i-1,i+2) for n in range(j-1,j+2)]
            obstacles=sh.STRtree([g for walls,_ in polys for g in walls if sh.intersects_xy(g.envelope,4*x,4*z) or g.distance(sh.Point(4*x,4*z))<87])
            walks=sh.STRtree([g for _,walk in polys for g in walk if g.distance(sh.Point(10*x,10*z))<205])
            # Prefer a short shift toward the parcel. At intersections try
            # both kerbs, including the street perpendicular to the sign.
            candidates=[]
            for theta in ([a,a+math.pi/2,a-math.pi/2,a+math.pi] if kind==8 else [a]):
                c,s=math.cos(theta),math.sin(theta)
                for along in [0,-1.5,1.5,-3,3,-4.5,4.5,-6,6,-8,8,-10,10]:
                    for depth in [.5,1,1.75,2.5,3.25,4,5,6,7,8,9,-1,-2,-4,-6]:
                        delta=math.hypot(depth,along)
                        if delta>(14 if kind==8 else 5 if kind in [0,1] else 7):continue
                        u=round(4*(x+along*c-depth*s));v=round(4*(z-along*s-depth*c))
                        candidates.append((delta+(theta!=a)*2+max(-depth,0)*.6+abs(along)*.4,u,v,theta))
            for score,u,v,t in sorted(candidates):
                px,pz=u/4,v/4
                if key(px,pz) not in valid:continue
                if not walks.query(sh.Point(u*2.5,v*2.5),predicate='intersects').size:continue
                shape=rect(px,pz,t,w,d)
                if roadway.query(shape,predicate='intersects').size:continue
                if obstacles.query(rect(u,v,t,4*w,4*d),predicate='intersects').size:continue
                if any(r!=num for r in reserved.query(shape,predicate='intersects')):continue
                if kind in (3,4,5,8) and sights.query(shape,predicate='intersects').size:continue
                if any(abs(xx-px)<10 and abs(zz-pz)<10 and shape.intersects(o) for xx,zz,o in used):continue
                used.append((px,pz,shape))
                row=[kind,u,v,round(math.atan2(math.sin(t),math.cos(t))*1000),label,info]
                if kind==8 and info=='172':print('Brasil',x,z,'to',row,flush=True)
                moved[kind]+=1
                break
            else:still[kind]+=1
        result['_'.join(map(str,key(row[1]/4,row[2]/4)))].append(row)
    print('moved',moved,'remaining candidates',still)
    data['civic']=result
    packed(output/'index.bin',data)
if __name__=='__main__':main()
