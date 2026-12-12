from geo import *
import osmium
class Map(osmium.SimpleHandler):
    def handle(self,o,ps):
        name=o.tags.get('name','')
        x,z=ps[0]
        if not ((-3900<x<-580 and -5000<z<-1800) or (-8990<x<-7650 and -6600<z<-6100) or (-240<x<100 and 2320<z<2680) or (-1600<x<-1390 and -700<z<-510) or (-200<x<-60 and 1400<z<1550) or (-600<x<-500 and 2180<z<2280) or (1540<x<1760 and 575<z<720)):return
        kinds='historic tourism leisure amenity building man_made'.split()
        kind=next((o.tags[k] for k in kinds if k in o.tags),'')
        if not ((kind in ['monument','memorial','artwork','fountain','memorial_plaque','playground','fitness_station','garden','water_tower','place_of_worship','church','university','school','park','statue','sculpture'] and (name or len(ps)>4)) or ('building' in o.tags and z>550) or (name and 'García del Río' in name and 'highway' not in o.tags)):return
        b=sh.MultiPoint(ps).bounds
        print('%d %d %d %d'%tuple(round(k) for k in b),kind,name)
        if len(ps)>2 and (kind in ['school','church','university','place_of_worship'] or 'Juana Manso' in name or ('building' in o.tags and 2360<z<2450 and -150<x<0)): print([tuple(round(c,1) for c in p) for p in sh.LineString(ps).simplify(.7).coords][:29])
    def node(self,n):
        if 'name' in n.tags:self.handle(n,[project(n.location.lon,n.location.lat)])
    def way(self,w):
        if any(k in w.tags for k in ('building','leisure','historic','amenity','tourism','name')) and len(w.nodes)>1:
            p=w.nodes[0].location
            if p.valid() and -34.63<p.lat<-34.54 and -58.48<p.lon<-58.36:
                self.handle(w,[project(n.lon,n.lat) for n in w.nodes if n.location.valid()])
Map().apply_file(str(cache/'ba.osm.pbf'),locations=True)
