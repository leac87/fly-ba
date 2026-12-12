"""Draw the landscape beyond the 3D border from the same local sources as fringe.py."""
from geo import cache,districts,gzip,json,output,packed,project,sh
from fringe import metres,outlines
from PIL import Image,ImageDraw,ImageFilter
from collections import Counter
from pathlib import Path
import osmium,sys,random

# Match the local metre projection. Oversample the drawing before producing
# the 1024 px pages used in flight. All coast masks share the game's shore.
span=6144
west,north,east,south=-5,-3,3,4
step=3
side=span//step
dims=((east-west)*side,(south-north)*side)
def pixel(x,z):
    return (round(x/step)-west*side,round(z/step)-north*side)

def ways():
    path=cache/'provinceWays.bin'
    if path.exists() and '--extract' not in sys.argv:return json.load(gzip.open(path))
    records=[]
    proc=osmium.FileProcessor(str(cache/'ba.osm.pbf')).with_locations().with_filter(
        osmium.filter.KeyFilter('highway','building','natural','landuse','leisure','railway','waterway','aeroway'))
    streets={'motorway':15,'trunk':14,'primary':13,'secondary':11,'tertiary':10,'residential':7,
        'living_street':6,'unclassified':7,'service':4}
    for way in proc:
        if not way.is_way() or len(way.nodes)<2:continue
        t=way.tags
        if t.get('tunnel')=='yes':continue
        kind=None
        width=0
        if t.get('building') and way.is_closed():
            if t.get('building') in ('no','ruins','construction'):continue
            kind='roof'
        elif t.get('highway','').removesuffix('_link') in streets:
            name=t['highway']
            width=7 if name.endswith('_link') else streets[name]
            width=min(25,max(width,round(metres(t.get('lanes'))*3.25)))
            kind='road'
        elif t.get('railway') in ('rail','light_rail'):kind,width='rail',5
        elif t.get('aeroway') in ('runway','taxiway'):kind,width='runway',42 if t.get('aeroway')=='runway' else 19
        elif t.get('waterway') in ('stream','river','canal'):kind,width='channel',6 if t['waterway']=='stream' else 14
        elif not way.is_closed():continue
        elif t.get('natural')=='water' or t.get('waterway')=='riverbank':kind='water'
        elif t.get('leisure')=='pitch':kind='court'
        elif t.get('landuse') in ('industrial','port','commercial','retail'):kind='plant'
        elif t.get('landuse')=='residential':kind='home'
        elif t.get('natural') in ('wood','scrub','grassland','wetland'):kind='forest'
        elif t.get('leisure') in ('park','golf_course','garden','recreation_ground') or t.get('landuse') in ('grass','forest','meadow','cemetery','recreation_ground'):kind='park'
        if not kind:continue
        p=[pixel(*project(n.lon,n.lat)) for n in way.nodes if n.location.valid()]
        if len(p)<(2 if width else 4):continue
        xs,zs=zip(*p)
        if max(xs)<0 or max(zs)<0 or min(xs)>=dims[0] or min(zs)>=dims[1]:continue
        records.append([kind,width,p])
    packed(path,records)
    return records

def draw():
    rng=random.Random(9070)
    out=output/'overview'
    out.mkdir(exist_ok=True)
    records=ways()
    print(Counter(row[0] for row in records),flush=True)
    # Infill outside mapped land uses has a quieter earth tone. The drawing
    # contains no names, boundary lines, road shields or copied map tiles.
    base=Image.new('RGB',dims,'#928f7c')
    ink=ImageDraw.Draw(base)
    def poly(coords,tone):ink.polygon([tuple(p) for p in coords],tone)
    def line(coords,width,tone):ink.line([tuple(p) for p in coords],tone,max(1,round(width/step)),joint='curve')
    tones={'home':'#a39a88','plant':'#a39f96','park':'#799056','court':'#759757','forest':'#607c4d','water':'#588388'}
    for kind in ('home','plant','forest','park','court','water'):
        for k,w,p in records:
            if k!=kind:continue
            poly(p,tones[k])
            if k in ('park','forest'):
                xs,zs=zip(*p)
                x,z=min(xs),min(zs)
                u,v=max(xs),max(zs)
                # Use the polygon itself as a stencil for mottled vegetation.
                if u-x<4 or v-z<4 or (u-x)*(v-z)>4500000:continue
                patch=Image.new('L',(u-x+1,v-z+1))
                ImageDraw.Draw(patch).polygon([(i-x,j-z) for i,j in p],255)
                for _ in range(min(9000,(u-x)*(v-z)//32)):
                    i,j=rng.randint(x,u),rng.randint(z,v)
                    if patch.getpixel((i-x,j-z)):ink.ellipse((i-1,j-1,i+1,j+1),rng.choice(('#507449','#819951','#5d8046')))
    colors=['#ada293','#b3a896','#ac9480','#978575','#c3b9ac','#968b7e','#a7a298','#beaa9c','#a78672','#b5b3a5','#acb1b0','#c0b1a3','#ab6a52','#9d958c']
    shadows=['#706f64','#676d64','#777665']
    def roof(p):
        xs,zs=zip(*p)
        w=max(xs)-min(xs);d=max(zs)-min(zs)
        if w<1 or d<1 or w*d>55000:return False
        tone=rng.choice(colors) if w*d<170 else rng.choice(['#bdb7aa','#a7a6a2','#bab7b2','#939c9d','#aeaba6'])
        ink.polygon([(x+1,z+1) for x,z in p],rng.choice(shadows))
        poly(p,tone)
        return True
    count=0
    for source in outlines():
        with gzip.open(source) as f:
            for data in f:
                pos=data.partition(b'[[[')[2]
                if not pos:continue
                start=pos.partition(b']')[0].split(b',')
                x,z=pixel(*project(float(start[0]),float(start[1])))
                if not (0<=x<dims[0] and 0<=z<dims[1]):continue
                feature=json.loads(data)
                if 0<feature['properties'].get('confidence',-1)<.69:continue
                coords=feature['geometry']['coordinates'][0]
                if len(coords)>3 and roof([pixel(*project(*pt[:2])) for pt in coords]):count+=1
        print('Estimated outlines drawn',count,flush=True)
    for k,w,p in records:
        if k=='roof':roof(p)
    for k,w,p in records:
        if k=='channel':line(p,w,'#597779')
        elif k=='road':line(p,w+5.4,'#a69e91')
        elif k=='rail':line(p,w+8,'#88836d')
    for k,w,p in records:
        if k=='road':
            line(p,w,'#666869' if w>=10 else '#797873')
            if w>=13:line(p,1,'#8a8880')
            if 5<w<=10:
                for x,z in p[1:]:
                    if rng.random()<.69:
                        a=x+rng.choice((-2,2))
                        ink.ellipse((a-1,z-1,a+1,z+1),rng.choice(('#5d7c48','#739050','#69804d')))
        elif k=='rail':line(p,w,'#625e59')
        elif k=='runway':line(p,w,'#747577')

    city=sh.union_all([g for _,g in districts()])
    alpha=Image.new('L',dims,255)
    # A short overlap avoids a visible line between the 3D outskirts and
    # the painted ground. Never obscure buildings or the city roof layer.
    ImageDraw.Draw(alpha).polygon([pixel(*p) for p in city.buffer(1340).exterior.coords],0)
    alpha=alpha.filter(ImageFilter.GaussianBlur(14))
    sea=json.load(gzip.open(output/'index.bin'))['port']['rings'][0]
    ImageDraw.Draw(alpha).polygon([pixel(u/10,v/10) for u,v in zip(sea[::2],sea[1::2])],0)
    ids=[]
    for i in range(west,east):
        for j in range(north,south):
            x,z=(i-west)*side,(j-north)*side
            bounds=(x,z,x+side,z+side)
            mask=alpha.crop(bounds)
            if not mask.getbbox():continue
            page=base.crop(bounds)
            page.putalpha(mask)
            name='p'+str(i)+'_'+str(j)
            page.resize((1024,1024),Image.Resampling.LANCZOS).save(out/(name+'.webp'),quality=74,method=5)
            ids.append([i,j])
    Path('src/province-pages.json').write_text(json.dumps(ids,separators=(',',':'))+'\n')
    print('Distant pages',len(ids),flush=True)
if __name__=='__main__':draw()
