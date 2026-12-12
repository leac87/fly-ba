"""Restore the inner boundaries of CABA lake relations. Fit census points
just off the bank to dry land. Do not project distant address centroids.
"""
import argparse
import collections,math,random
import osmium
from geo import cache, output, gzip, json, packed, sh, project, key
from lightwells import polygon, interior

def source():
    path=cache/'islands.bin'
    if not path.exists():
        f=cache/'ba.osm.pbf'
        relations=[]
        for obj in osmium.FileProcessor(str(f),osmium.osm.RELATION):
            if obj.tags.get('natural')!='water' and obj.tags.get('water') not in ('lake','pond'):continue
            inner=[m.ref for m in obj.members if m.role=='inner' and m.type=='w']
            outer=[m.ref for m in obj.members if m.role=='outer' and m.type=='w']
            if inner:relations.append([obj.id,obj.tags.get('name',''),inner,outer])
        wanted={i for _,_,inside,outside in relations for i in inside+outside}
        ways={}
        for obj in osmium.FileProcessor(str(f)).with_locations():
            if obj.is_way() and obj.id in wanted:
                ways[obj.id]=[project(n.lon,n.lat) for n in obj.nodes if n.location.valid()]
        packed(path,[relations,ways])
    return json.load(gzip.open(path))

def lakes(atlas):
    return {i:polygon([x*2 for x in p]) for i,(k,s,n,*p) in enumerate(atlas['areas'])
            if k=='water' and i not in atlas['port']['areas'] and len(p)>=6}

def islands(atlas):
    u,ways=source()
    water=lakes(atlas)
    groups=collections.defaultdict(list)
    def rings(ids):
        paths=[ways[str(k)] for k in ids if len(ways.get(str(k),[]))>1]
        joined=sh.line_merge(sh.MultiLineString(paths))
        for line in sh.get_parts(joined):
            if line.is_ring:
                p=sh.Polygon([(round(x*4),round(z*4)) for x,z in line.coords]).buffer(0)
                if p.area:yield p
    for rid,n,inside,outside in u:
        for g in rings(outside):
            for i,p in water.items():
                if not p.is_valid or g.intersection(p).area<.93*max(g.area,p.area):continue
                for q in rings(inside):
                    if not g.contains(q.centroid):continue
                    for row in interior(q,p,24):
                        groups[i].append(row)
                        p=p.difference(polygon(row))
    return groups

def banks(atlas,groups):
    from shapely.affinity import scale
    def metres(p):return scale(p,xfact=.25,yfact=.25,origin=(0,0))
    p=atlas['port']['rings']
    def ring(r):return [(x*.1,y*.1) for x,y in zip(r[::2],r[1::2])]
    bodies=[sh.Polygon(ring(p[0]),[ring(r) for r in p[1:]])]
    for i,g in lakes(atlas).items():
        if not g.is_valid:g=g.buffer(0)
        for q in groups.get(i,[]):g=g.difference(polygon(q))
        bodies.append(metres(g))
    for h,u,v,*coords in atlas['basins'].values():
        if not h:bodies.append(metres(polygon(coords)))
    index=sh.STRtree(bodies)
    moves=collections.defaultdict(list)
    counts=collections.Counter()
    for i,j,*_ in atlas['tiles']:
        bounds=sh.box(i*384-10,j*384-10,i*384+394,j*384+394)
        if not len(index.query(bounds,predicate='intersects')):continue
        cell=f'{i}_{j}'
        tile=json.load(gzip.open(output/(cell+'.bin')))
        points={(x,z) for x,z,*_ in tile[2]}
        if len(tile)>4:points.update((x,z) for x,z,*_ in tile[4])
        for x,z in sorted(points):
            pt=sh.Point(x*.5,z*.5)
            ids=index.query(pt,predicate='within')
            if not len(ids):continue
            q=bodies[ids[0]]
            end=sh.shortest_line(pt,q.boundary)
            d=end.length
            if 0<d<=6:
                u,v=end.coords[-1]
                x1=round(2*(u+(u-x*.5)*1.17/d))
                z1=round(2*(v+(v-z*.5)*1.17/d))
                candidate=sh.Point(x1*.5,z1*.5)
                if not len(index.query(candidate,predicate='intersects')) and (x1,z1) not in points:
                    moves[cell].append([x,z,x1,z1])
                    counts['shifted']+=1
                    continue
            moves[cell].append([x,z])
            counts['suppressed']+=1
    print(counts)
    return moves

def planting(atlas,groups):
    from court_gardens import colour
    from shapely.affinity import scale
    from functools import lru_cache
    paths=[]
    for kind,*p in atlas['ways']:
        if kind in ('path','bridge','pedestrian') and len(p)>3:
            paths.append(sh.LineString([(x*.5,z*.5) for x,z in zip(p[::2],p[1::2])]))
    walk=sh.STRtree(paths)
    @lru_cache(12)
    def existing(i,j):
        p=output/f'{i}_{j}.bin'
        if not p.exists():return []
        data=json.load(gzip.open(p))
        return [sh.Point(x*.5,z*.5) for k in (2,4) if k<len(data) for x,z,*_ in data[k]]
    trees=collections.defaultdict(list)
    for i,rows in groups.items():
        for ring in rows:
            rng=random.Random(ring[0]*37+ring[1])
            p=scale(polygon(ring),xfact=.25,yfact=.25,origin=(0,0))
            x,z,u,v=p.bounds
            a,b=key(x-5,z-5)
            c,d=key(u+5,v+5)
            near=sh.STRtree([t for m in range(a,c+1) for n in range(b,d+1) for t in existing(m,n)])
            if len(near.query(p,predicate='intersects'))>p.area/43:continue
            g=p.buffer(-1.47)
            chosen=[]
            for m in range(round(x),round(u),3):
                for n in range(round(z),round(v),3):
                    q=sh.Point(m+rng.choice([0,.5,-.5]),n+rng.choice([0,.5,-.5]))
                    if not g.contains(q) or any(q.distance(pt)<5.15 for pt in chosen):continue
                    if len(near.query(q,predicate='dwithin',distance=5.25)):continue
                    if len(walk.query(q,predicate='dwithin',distance=2.2)):continue
                    r,h,b=colour(q.x,q.y)
                    # Aerial canopy is an estimate, separate from measured trees.
                    forest=i==2164 or i==2163 and p.area<1500
                    if not (h>r+2 and h>b+5 and 31<h<143 or forest and h>30 and h>b+3 and h>=r-7):continue
                    chosen.append(q)
                    cell='%d_%d'%key(q.x,q.y)
                    trees[cell].append([round(q.x*2),round(q.y*2),rng.randint(6,12) if forest else rng.randint(4,8),0])
    print(sum(map(len,trees.values())),'estimated island crowns')
    return trees

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--apply',action='store_true')
    args=ap.parse_args()
    atlas=json.load(gzip.open(output/'index.bin'))
    groups=islands(atlas)
    print(len(groups),'lakes',sum(map(len,groups.values())),'islands',
          sum(polygon(p).area for rows in groups.values() for p in rows)/16,'m²')
    atlas.update(islands=groups,treeBanks=banks(atlas,groups),islandTrees=planting(atlas,groups))
    if args.apply:packed(output/'index.bin',atlas)
