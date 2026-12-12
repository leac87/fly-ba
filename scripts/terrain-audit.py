"""Compare the packaged surface with the source contours in each barrio."""
from terrain import *
import csv

def audit():
    meta=json.load(gzip.open(output/'terrain.bin'))
    assert meta[:5]==[x0,z0,step,nx,nz]
    raw=base64.b64decode(meta[5],validate=True)
    delta=np.frombuffer(raw,dtype='<i2').reshape(nz,nx)
    field=np.cumsum(delta,axis=1)/64
    assert 0<field.min()<=field.max()<32
    assert np.all(field[:,[0,-1]]==bank) and np.all(field[[0,-1]]==bank)
    pts,n=contour_samples()
    x,z,h=pts[:n].T
    error=np.abs(h-lookup(field,x,z))
    d=json.load(gzip.open(output/'index.bin'))
    rows=[]
    for name,_,_,*boundary in d['districts']:
        poly=sh.Polygon(ring(boundary,.5)).buffer(0)
        sh.prepare(poly)
        inside=sh.intersects_xy(poly,x,z)
        assert inside.any(),name
        values=np.percentile(error[inside],[50,95,100])
        rows.append([name,inside.sum(),*values.round(3)])
    assert len(rows)==48
    with (cache/'terrain-errors.csv').open('w',encoding='utf-8',newline='') as out:
        writer=csv.writer(out)
        writer.writerow(['Barrio','Source vertices','Median abs. m','95th pct. m','Max abs. m'])
        writer.writerows(rows)
    print('Errors in metres at original vertices',n,np.percentile(error,[50,95,99,100]).round(3))
    print('Largest 95th-percentile deviations',sorted(rows,key=lambda r:r[3],reverse=True)[:4])
    assert np.percentile(error,95)<1 and np.median(error)<.25
    grade=np.hypot(*np.gradient(field,step))
    print('Grade, percent',np.percentile(grade*100,[50,95,99,100]).round(3))
    assert grade.max()<.065
    # Check every point used to triangulate the actual game water mesh.
    xx,zz=np.asarray([v for p in d['port']['rings'] for v in ring(p,.1)]).T
    assert np.abs(lookup(field,xx,zz)-bank).max()<.001
    print(len(xx),'estuary vertices level')
    air=json.load(open('src/aep.json'))
    x,z=air['origin'];angle=air['angle']
    t,v=np.mgrid[0:air['length']:5,-30:31:5]
    u=x+t*math.cos(angle)+v*math.sin(angle)
    w=z-t*math.sin(angle)+v*math.cos(angle)
    assert np.abs(lookup(field,u,w)-bank).max()<.001
    print(u.size,'runway points level')
    decks=[]
    for service in d['rail']:
        for name,platforms in service['decks'].items():
            for p in platforms:
                u,w,_=np.asarray(p['path']).reshape(-1,3).T
                decks.append((float(np.ptp(lookup(field,u*.1,w*.1))),name))
    assert len(decks)==102 and max(decks)[0]<.01
    print(len(decks),'platforms, height range per centreline',np.percentile([v for v,_ in decks],[50,95,100]).round(3),max(decks))
    print('Reference heights',[(name,float(lookup(field,np.array([x]),np.array([z]))[0])) for name,x,z in [
        ('Obelisco',0,0),('Plaza de Mayo',833,561),('Salesforce',1641,644),('Zabala',-5481,-4652)]])

if __name__=='__main__':audit()
