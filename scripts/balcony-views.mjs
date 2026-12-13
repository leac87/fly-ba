// Fit a view to each studied street face in both directions along the curb.
// Check adjoining sectors as well. A camera can be across the tile seam.
import {createServer} from 'vite'
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'

const supers=process.argv.includes('--supermercados')
const school=process.argv.includes('--escuelas')
const offices=school||supers||process.argv.includes('--bancos')
const apartments=school?[]:JSON.parse(readFileSync(supers?'src/supermercados.json':offices?'src/bancos.json':'src/balcones.json'))
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
const {separateTrees}=await server.ssrLoadModule('/src/sectors.ts')
const {trunkInView}=await server.ssrLoadModule('/src/navigation.ts')
const {contains}=await server.ssrLoadModule('/src/atlas.ts')
await server.close()
const read=k=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+k+'.bin')))
const data=read('index'),cells=new Map(),valid=new Set(data.tiles.map(([i,j])=>i+'_'+j))
data.corners=read('corners')
function near(x,z){
  const trees=[],faces=[],stops=[]
  for(let i=Math.floor(x/384)-1;i<=Math.floor(x/384)+1;i++)for(let j=Math.floor(z/384)-1;j<=Math.floor(z/384)+1;j++){
    const key=i+'_'+j
    if(!valid.has(key))continue
    if(!cells.has(key)){
      const tile=read(key)
      separateTrees(tile,data,key)
      const walls=tile[0].map(r=>{
        let l=Infinity,b=Infinity,t=-Infinity,f=-Infinity
        for(let n=3;n<r.length;n+=2){
          l=Math.min(l,r[n]/4);t=Math.max(t,r[n]/4)
          b=Math.min(b,r[n+1]/4);f=Math.max(f,r[n+1]/4)
        }
        return {l,b,t,f,r}
      })
      if(cells.size>32)cells.delete(cells.keys().next().value)
      cells.set(key,{walls,trees:tile[2].concat(tile[4]??[])})
    }
    const tile=cells.get(key)
    for(const t of tile.trees)if(Math.abs(t[0]/2-x)<36&&Math.abs(t[1]/2-z)<36)trees.push(t)
    for(const v of tile.walls)if(v.l<x+32&&v.t>x-32&&v.b<z+32&&v.f>z-32)faces.push(v)
    for(const p of data.civic[key]||[])if(Math.hypot(p[1]/4-x,p[2]/4-z)<34)stops.push(p)
  }
  return {trees,faces,stops}
}

// Final checks against the actual canopy, roadside kiosks and awnings.
// Values are setback, lateral shift, eye height in metres, and pitch.
const framed={
  // Three narrow passages in Retiro. The opposite wall is only 3–6 m away.
  P1645:[3.51,-.124,1.75,.208],P1716:[5.12,-1,1.75,.164],P1803:[2.89,.07,1.75,.228],
  P1645A:[4.18,.42,5.34,-.608],P1716A:[5.78,-1.8,5.65,-.47],P1803A:[3.4,.22,5.26,-.662],
  P1232A:[9.391,-2.183,6.76,-.369],P583A:[12.488,-4.402,8.849,-.374],
  P583:[11.871,-1.081,1.75,.163],P1773:[9.116,-.562,1.75,.177],
  P1527:[7.04,-1.993,1.75,.119],P1527A:[8.821,3.19,6.21,-.396],
  SM001:[11.83,1.9,1.75,.336], SM001A:[9.24,3.35,10.2,-.396],
  SM002:[14.15,-11.54,1.75,.169], SM002A:[17,-9,10.4,-.347],
  SM003:[8.2,-2.67,1.75,.178], SM003A:[12,3,7.77,-.355],
  SM004:[10.7,-3.838,1.75,.151], SM004A:[14,-7,8.83,-.28],
  SM006:[8.784,-1.38,1.75,.164], SM008:[8.6,-1,1.75,.186],
  SM009:[9.7,-1.224,1.75,.153], SM010:[11.13,1.57,1.75,.144],
  SM011:[10.747,5.843,1.75,.125], SM012:[9.23,-1,1.75,.14],
  SM024A:[13,-4,7.1,-.18], SM361A:[11.31,-11.7,9.4,-.283],
  SM062:[8,2,1.75,.155], SM107:[6,3.3,1.75,.233], SM200:[6.5,.65,1.75,.211],
  SM235A:[12.4,-6.57,9.52,-.363], SM286:[5.45,1.15,1.75,.209], SM289A:[8,2,7.2,-.41],
  SM324:[6.03,1.88,1.75,.214], SM478:[8.71,-2.14,1.75,.192],
  SM529:[11.46,5.29,1.75,.142], SM543:[8,-1.89,1.75,.137], SM579A:[11,-4,8.1,-.388],
  SM016:[8,5,1.75,.217], SM111A:[8,-2,7.6,-.402],
  SM290:[6,-1,1.75,.314], SM290A:[6,2,6.2,-.44],
  SM292A:[7,3,7.1,-.42], SM416A:[7,-3,7.5,-.466], SM474A:[7,2,7.5,-.467],
  BC001:[12.4,-3.2,1.75,.201], BC002:[11.78,1.3,1.75,.201],
  BC005:[8.53,-1.91,1.75,.157], BC008:[11.43,3.01,1.75,.182],
  BC015:[10.75,-3.863,1.75,.22], BC017:[7.35,-3.47,1.75,.113],
  BC001A:[14,9,9.21,-.326], BC002A:[14,-6,10.65,-.344], BC004A:[14,12,9.4,-.314],
  BC018A:[12,-8,7.8,-0.26],
  BC020:[7,-4,1.75,0.1779],
  BC021:[8,-3,1.75,0.1681],
  BC021A:[12,-8,7.8,-0.26],
  BC039A:[8,1,7.2,-0.4655],
  BC069A:[6,3,7.3,-0.554],
  BC185A:[6,3,7.3,-0.554],
  BC253:[7,4,1.75,0.1779],
  BC263A:[7,-5,8,-0.5134],
  BC312:[7,-4,1.75,0.1779],
  BC312A:[8,1,7.2,-0.4655],
  BC361:[7,-4,1.75,0.1779],
  BC378A:[6,3,7.3,-0.554],
  BC386:[6,1,1.75,0.234],
  BC395:[7,4,1.75,0.1779],
  BC446:[5,-2,1.75,0.263],
  BC471A:[8,1,7.2,-0.4655],
  BC506A:[5.8,-1,6.5,-0.5175],
  BC534:[5,-2,1.75,0.263],
  BC535A:[8,1,7.2,-0.4655],
  BC564:[7,4,1.75,0.1779],
  BC582A:[8,1,7.2,-0.4655],
  BC587:[7,-4,1.75,0.1779],
  BC646A:[7,-5,8,-0.5134],
  BC660A:[8,1,7.2,-0.4655],
  BL190A:[6,0,13,-0.455],
  BL362A:[6,0,13,-0.455],
  BL044A:[7,0,16.53,-0.455],
  BL107A:[10,-5,23.6,-0.73208],
  BL316A:[9,0,29,-0.90469],
  BL369A:[10,-5,27,-0.70179],
  BL385A:[10,-5,23.6,-0.73208],
  BL009A:[11,16,25,-0.54927],
  BL106A:[11,16,25,-0.46461],
  BL142A:[11,-16,25,-0.69507],
  BL074:[5.33,-6.41,1.75,.197], BL460:[9,-7,1.75,.225], BL462:[9,-7,1.75,.237],
  BL013A:[6,.5,14.22,-.28], BL074A:[9,-7,14.22,-.28],
  BL221A:[10,-1.5,11.12,-.28], BL229A:[12,-5,15.93,-.28],
  BL299A:[4.5,7,7,-.16], BL400A:[12,-5,21.1,-.28], BL457A:[7,-4,8.27,-.28],
  BL466A:[12,-5,14.22,-.28]
}
if(school){
  const source=file=>JSON.parse(readFileSync('src/'+file+'.json'))
  const walls=new Map(source('colegios').map(p=>[p.site,p]))
  const fitted=source('colegio-views')
  const entrances=source('portales').map(p=>({...p,street:true})).concat(source('portales-historicos'))
  for(const [site,[x,z]] of Object.entries(fitted)){
    const old=walls.get(+site),raw=data.places[site]
    entrances.push({site:+site,x,z,a:(old?.a??raw[8])/1000,w:old?.width??raw[9]/4,h:data.schoolFacades[site][0]/4})
  }
  for(const p of entrances.sort((a,b)=>a.site-b.site))apartments.push({...p,id:'P'+p.site})
  assert.equal(new Set(apartments.map(p=>p.id)).size,Object.keys(data.schools).length)
}
const angle={}
for(const p of apartments){
  const [u,v,r,s]=p.edge??[]
  const cx=p.x??(u+r)/8,cz=p.z??(v+s)/8,a=p.a??Math.atan2(v-s,r-u)
  const width=p.w??Math.hypot(r-u,s-v)/4,c=Math.cos(a),sn=Math.sin(a)
  const {trees,faces,stops}=near(cx,cz)
  const blocked=(x,z,h)=>faces.some(o=>o.l<x&&o.t>x&&o.b<z&&o.f>z&&o.r[0]/4+.96>=h&&contains(o.r,3,x*2,z*2))
  const height=offices?Math.min(10,Math.max(4,p.h)):p.h
  for(const high of school&&!p.street?[true]:[false,true]){
    const key=p.id+(high?'A':'')
    if(framed[key]){angle[key]=framed[key];continue}
    const ideal=offices?Math.min(high?16:13,Math.max(high?12:7.8,width*1.09)):Math.min(high?16.7:12.7,Math.max(9,width*1.08))
    const lean=((p.key??p.site)&1?-1:1)*(high?.537:offices?.162:.287)
    const base=offices&&high?8.4:(high?Math.max(8,Math.min(26,p.h*.617)):1.75)
    let score=Infinity,best
    for(const shift of [0,-1,1,-2.5,2,-4,-5,-6,-7,-8])
      for(const t of [lean,-lean,0,.21,-.21,.42,-.42,.61,-.61,.81,-.81,1.04,-1.04])
        for(const lift of high?[0,2.2,4.5,-2]:[0]){
          const d=+(ideal+shift).toFixed(3)
          if(d<5.3)continue
          const along=+(t*d).toFixed(3),eye=+(base+lift).toFixed(2)
          const dx=d*sn+along*c,dz=d*c-along*sn,x=cx+dx,z=cz+dz
          const length=Math.hypot(dx,dz),yaw=-a-Math.atan2(along,d)
          const pitch=(high?Math.atan2(Math.min(-1,height*.419-eye),length):
            Math.min(.309,Math.atan2(offices?Math.min(2.57,Math.max(1.04,height*.46-1.45)):Math.max(2.812,p.h*.312-1.45),length)))
          let cost=Math.abs(shift)*.641+Math.abs(t-lean)*2.7+Math.abs(lift)*.731
          if(cost>=score||trunkInView({x,z,yaw},trees))continue
          // Keep a margin behind the viewpoint to avoid a projecting
          // balcony or shop awning across a narrow street.
          if(blocked(x+dx*1.48/length,z+dz*1.48/length,eye)||blocked(x,z,eye))continue
          let ok=true
          for(let i=0;i<length-.36;i+=.48){
            const f=i/length
            if(blocked(x-f*dx,z-f*dz,eye+i*Math.tan(pitch))){ok=false;break}
          }
          if(!ok)continue
          for(const [tx,tz,h0] of trees){
            const h=h0*.88+.88,mx=tx*.5-x,mz=tz*.5-z
            const d=-(mx*dx+mz*dz)/length,q=Math.abs(mx*dz-mz*dx)/length
            if(d< -4.38||d>length-.23)continue
            const y=eye+Math.max(0,d)*Math.tan(pitch)
            const radius=y>h+1.1?0:y<h*.33?.31:Math.min(h*.398,3.824)
            const offset=Math.hypot(q,Math.min(d,0))
            if(offset<radius+.073)cost+=18+(radius-offset)*7
            if(offset<radius+1.45)cost+=6
            if(offset<radius+Math.min(width,12)*.326*d/length)cost+=1.83
          }
          for(const [type,tx,tz] of stops){
            if(!high&&Math.hypot(tx/4-x,tz/4-z)<(type===6?.921:3.88))cost+=18
          }
          if(cost<score){score=cost;best=[d,along,eye,+pitch.toFixed(5)]}
        }
    if(!best)console.log('No approach',key)
    angle[key]=best
  }
}
assert.ok(Object.values(angle).every(Boolean))
const out='{\n'+Object.entries(angle).map(([k,v])=>'  "'+k+'": '+JSON.stringify(v)).join(',\n')+'\n}\n'
const path=school?'src/portal-vistas.json':supers?'src/super-vistas.json':offices?'src/banco-vistas.json':'src/balcony-angles.json'
if(process.argv.includes('--write'))writeFileSync(path,out)
else assert.equal(out,readFileSync(path,'utf8').replaceAll('\r',''))
console.log(apartments.length,'addresses',Object.keys(angle).length,'views')
