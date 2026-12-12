"""Compact local commuter alignments from the same OSM extract as the street layer."""
from geo import *
import osmium
from shapely.ops import substring
ids={129384:'Belgrano Norte',1878867:'Sarmiento',1889579:'Urquiza',1894770:'San Martín',3443503:'Belgrano Sur',3739886:'Roca',4572178:'Mitre',2953074:'Mitre',2790166:'Mitre'}
def sources():
 members={};all_ids=set()
 boundary=sh.union_all([g for k,g in districts()]).buffer(40)
 sh.prepare(boundary)
 for f in osmium.FileProcessor(str(cache/'ba.osm.pbf'),osmium.osm.RELATION):
    if f.id in ids:
        members[f.id]=[(m.type,m.ref,m.role) for m in f.members]
        all_ids.update(m.ref for m in f.members)
 tracks={};stations={};platforms={}
 pp=osmium.FileProcessor(str(cache/'ba.osm.pbf')).with_locations().with_filter(osmium.filter.IdFilter(all_ids))
 for f in pp:
    if f.is_node():
        x,z=project(f.location.lon,f.location.lat)
        if sh.intersects_xy(boundary,x,z):stations[f.id]=(x,z,f.tags.get('name') or '')
    elif f.is_way():
        p=[project(n.lon,n.lat) for n in f.nodes if n.location.valid()]
        if len(p)<2:continue
        g=sh.LineString(p)
        if g.distance(boundary)>320:continue
        if f.tags.get('railway')=='platform' or f.tags.get('public_transport')=='platform':
            platforms[f.id]=(g,f.tags.get('name'))
        else:
            tracks[f.id]=(g,f.tags.get('bridge'),f.tags.get('tunnel'))
 return members,tracks,stations,platforms

def service(k,seq,tracks,stops,platforms,boundary):
    # Roca's circuit visits Constitución twice. Keep the outbound corridor.
    active=[i for t,i,r in seq if not r and t=='w' and i in tracks]
    if k==3739886:active=active[:len(active)//2]
    geometry=sh.line_merge(sh.MultiLineString([tracks[i][0] for i in active]))
    merged=max(sh.get_parts(geometry),key=lambda p:p.length)
    here=[(i,sh.Point(*stops[i][:2]),stops[i][2]) for t,i,r in seq if t=='n' and i in stops]
    anchor=here[0][1]
    if merged.project(anchor)>merged.length/2:merged=sh.reverse(merged)
    intervals=[]
    for i in active:
        g,bridge,tunnel=tracks[i]
        if bridge=='viaduct' or bridge and g.length>450:
            a,b=sorted(merged.project(sh.Point(g.coords[j])) for j in [0,-1])
            intervals.append([a,b])
    # Successive bridge spans share the raised approach from Palermo.
    # The height of an individual span is not supplied by the relation.
    if k==1894770:intervals.append([2169,6761])
    if k in (2953074,2790166):intervals.append([3136,6580])
    if k==4572178:intervals.append([3127,5385])
    def height(d):
        # Survey tags locate the elevated stretches. Short connectors across
        # roads share their elevation. Transition grades are illustrative.
        return .36+6.42*max([0]+[min(1,(d-a+315)/239,(b+315-d)/239) for a,b in intervals])
    last=0;stations=[]
    for index,(t,i,role) in enumerate(seq):
        if t!='n' or i not in stops:continue
        x,z,label=stops[i]
        q=sh.Point(x,z)
        if q.distance(merged)>60:continue
        distance=merged.project(q)
        if distance<last+90 and stations:continue
        next_id=seq[index+1][1]
        length=139;side=1
        if next_id in platforms:
            g,_=platforms[next_id]
            middle=g.centroid
            if middle.distance(q)<138:
                ctr=merged.project(middle)
                if abs(ctr-distance)<104:distance=ctr
                before,after=[merged.interpolate(max(0,distance+j)) for j in [-4,4]]
                side=1 if (after.y-before.y)*(middle.x-q.x)-(after.x-before.x)*(middle.y-q.y)>0 else -1
                length=min(224,max(73,round(g.length/(2 if g.is_closed else 1))))
        stations.append([label,round(distance,1),side,length])
        last=distance
    if k==3739886:
        # The circuit service passes the intermediate station without calling.
        # Do not infer additional stops from the names of nearby streets.
        stations=stations[:1]
    inside=max(sh.get_parts(merged.intersection(boundary)),key=lambda g:g.length)
    end=min(merged.length,max(merged.project(sh.Point(inside.coords[-1]))+60,last+120))
    active=substring(merged,0,end).simplify(.38).segmentize(31)
    path=[]
    for x,z in active.coords:
        d=round(merged.project(sh.Point(x,z)),1)
        if path and d<=path[-4]+.2:continue
        path.extend([d,round(x,2),round(z,2),round(height(d),2)])
    return dict(line=ids[k],relation=k,path=path,stations=stations)

def main():
    data=json.load(gzip.open(output/'index.bin'))
    m,t,s,p=sources()
    boundary=sh.union_all([g for n,g in districts()]).buffer(270)
    rail=[]
    for k in ids:
        entry=service(k,m[k],t,s,p,boundary)
        print(k,entry['line'],entry['path'][-4],entry['stations'])
        assert entry['stations'] and entry['stations'][-1][1]<=entry['path'][-4]+2
        rail.append(entry)
    data['rail']=rail
    packed(output/'index.bin',data)

if __name__=='__main__':main()

