import * as T from 'three'
import {paint} from './shapes'
import type {State} from './flight'
import {onRunway} from './aep-frame'

const pi=Math.PI
const yellow='#ffb414',sun='#ffca21',black='#202533',blue='#394964',cream='#fff4d6'

export function airplane(){
  const pivot=new T.Group(), model=new T.Group(), cockpit=new T.Group(), prop=new T.Group()
  pivot.add(model,cockpit,prop)
  const skins=new Map<string,T.Material>()
  function skin(color:string) {
    if(!skins.has(color)) skins.set(color,new T.MeshPhongMaterial({
      color,shininess:color===black?28:54, specular:color===black?0x27272e:0x5c5040,side:T.DoubleSide
    }))
    return skins.get(color)!
  }
  function mesh(geo:T.BufferGeometry,color:string|T.Material,x=0,y=0,z=0,parent:T.Object3D=model){
    const shape=new T.Mesh(geo,typeof color==='string'?skin(color):color)
    shape.position.set(x,y,z)
    parent.add(shape)
    return shape
  }
  function ellipsoid(x:number,y:number,z:number,w:number,h:number,d:number,color:string|T.Material,parent:T.Object3D=model){
    const s=mesh(new T.SphereGeometry(1,28,16),color,x,y,z,parent)
    s.scale.set(w,h,d)
    return s
  }
  function tube(points:number[][],r:number,color:string,parent:T.Object3D=model){
    const curve=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)))
    return mesh(new T.TubeGeometry(curve,24,r,8,false),color,0,0,0,parent)
  }
  // Loft one continuous skin across a set of airfoil or fuselage sections.
  function loft(sections:number[][],fn:(row:number[],t:number)=>number[],mat:string|T.Material,n=32,reverse=false){
    const vertices:number[]=[],index:number[]=[]
    sections.forEach((row,r)=>{
      for(let j=0;j<n;j++){
        vertices.push(...fn(row,j*pi*2/n))
        if(r===0)continue
        const a=(r-1)*n+j,b=(r-1)*n+(j+1)%n
        index.push(...(reverse?[a,a+n,b,b,a+n,b+n]:[a,b,a+n,b,b+n,a+n]))
      }
    })
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    g.setIndex(index)
    g.computeVertexNormals()
    return mesh(g,mat)
  }

  // Station, width, height, vertical centre, measured from the wing root.
  const hull=[[-3.22,0.12,0.12,0],[-3.15,0.51,0.49,0],[-2.97,0.66,0.64,0],
    [-2.67,0.7,0.67,0],[-1.9,0.704,0.68,0],[-1,0.73,0.72,0],[0.2,0.714,0.68,0],
    [1.18,0.55,0.53,0.016],[2.4,0.37,0.38,0.066],[3.86,0.18,0.24,0.132],
    [4.15,0.078,0.13,0.16],[4.24,0.012,0.012,0.17]]
  const station=([z,w,h,y]:number[],t:number)=>[w*Math.cos(t),y+h*Math.sin(t),z]
  loft(hull,station,yellow)
  loft([[-2.89,0.689,0.662,0],[-2.67,0.712,0.684,0]],station,black)
  loft([[-2.65,0.712,0.683,0],[-2.57,0.713,0.687,0]],station,cream)
  for(const s of [-1,1]){
    tube(hull.slice(3,-1).map(([z,w,,y])=>[s*w,y,z]),0.069,black)
    tube(hull.slice(3,-1).map(([z,w,,y])=>[s*(w-0.012),y+0.123,z]),0.025,cream)
    for(let j=0;j<4;j++) ellipsoid(s*0.67,0.23,-2.39+j*0.164,0.023,0.13,0.05,black)
  }
  const glass=new T.ShaderMaterial({
    vertexShader:`varying vec3 n; varying vec3 v;
    void main(){ vec4 p=modelViewMatrix*vec4(position,1.); v=normalize(-p.xyz); n=normalMatrix*normal; gl_Position=projectionMatrix*p; }`,
    fragmentShader:`varying vec3 n; varying vec3 v;
    void main(){ vec3 nn=normalize(n); vec3 r=reflect(-normalize(v),nn);
      vec3 col=mix(vec3(0.009,0.023,0.044),vec3(0.09,0.28,0.43),smoothstep(-0.1,1.,r.y));
      col+=smoothstep(0.81,1.,r.y)*0.17 + pow(1.-abs(dot(nn,normalize(v))),3.)*0.26;
      col+=vec3(0.65,0.81,0.92)*pow(max(0.,dot(r,normalize(vec3(-0.6,0.75,0.6)))),16.);
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`,
    side:T.DoubleSide
  })
  const cabin=[[-1.91,0.25,0.2,0.475],[-1.73,0.54,0.38,0.48],[-1.22,0.627,0.767,0.5],
    [-0.8,0.662,0.904,0.47],[-0.12,0.672,0.95,0.438],[0.43,0.63,0.84,0.415],
    [0.97,0.49,0.576,0.4],[1.5,0.29,0.19,0.36],[1.65,0.11,0.09,0.35]]
  loft(cabin,station,glass)
  for(const i of [2,5,6]){
    const [z,w,h,y]=cabin[i]
    tube(Array.from({length:19},(_,j)=>[w*Math.cos(j*pi/18),y+h*Math.sin(j*pi/18),z]),i===6?0.049:0.036,i===6?yellow:black)
  }
  for(const s of [-1,1])tube(cabin.map(([z,w,,y])=>[w*s,y,z]),0.05,yellow)

  for(const s of [-1,1]){
    const wing=([x,c,y,z]:number[],t:number)=>{
      const height=0.12*c*Math.sin(t)*(1-0.31*Math.cos(t))
      return [s*x,y+height,z+c*Math.cos(t)]
    }
    const row=(x:number)=>[x,1.19-x*0.065,-0.28+x*0.067,-0.56+x*0.043]
    const bands:[number,string][]=[[0.32,sun],[3.87,cream],[3.98,black],[4.2,sun],[4.34,black],[4.75,cream],[4.86,sun]]
    for(let i=0;i<bands.length-1;i++)loft([row(bands[i][0]),row(bands[i+1][0])],wing,bands[i][1],28,s===1)
    loft([row(4.86),row(5.53),[5.77,0.756,0.114,-0.33],[5.94,0.58,0.133,-0.34],[6.055,0.34,0.144,-0.34],[6.11,0.012,0.15,-0.35]],wing,sun,28,s===1)
    // Control surfaces, wingtip lamps, and Argentine blue-white-blue roundels.
    tube([1,2.6,4.7,5.62].map(x=>[s*x,-0.198+x*0.062,0.15-x*0.01]),0.011,'#b1761e')
    for(const x of [2.9,5.51])tube([[s*x,-0.198+x*0.062,0.15-x*0.01],[s*x,-0.28+x*0.067,0.63-0.022*x]],0.011,'#b1761e')
    for(const [i,color] of ['#399ad4','#fff9ef','#3c9eda'].entries()){
      const decal=mesh(new T.CircleGeometry(0.45-i*0.14,36),color,s*3.06,0.052+i*0.003,-0.515)
      decal.rotation.set(-pi/2,0,s*0.067,'ZXY')
    }
    ellipsoid(6.048*s,0.151,-0.39,0.095,0.089,0.175,s<0?'#fd4740':'#45d8ab')
    const tailrow=(x:number)=>[x,0.74-x*0.108,0.128+x*0.027,3.35+x*0.095]
    loft([tailrow(0.02),tailrow(1.54)],wing,yellow,24,s===1)
    loft([tailrow(1.54),tailrow(1.79)],wing,black,24,s===1)
    loft([tailrow(1.79),[1.96,0.47,0.18,3.57],[2.12,0.326,0.19,3.58],[2.18,0.01,0.195,3.6]],wing,sun,24,s===1)
    tube([[s*0.3,-0.4,-1.33],[s*0.91,-1.12,-1.27]],0.064,black)
    tube([[s*0.51,-0.3,-0.66],[s*0.91,-1.12,-1.27]],0.046,blue)
    ellipsoid(s*0.93,-1.19,-1.29,0.12,0.293,0.3,black)
    ellipsoid(s*0.93,-1.09,-1.24,0.19,0.206,0.487,yellow)
  }
  const fin=([y,front,rear,w]:number[],t:number)=>[w*Math.sin(t),y,(front+rear)*0.5+(rear-front)*0.5*Math.cos(t)]
  const finrow=(y:number)=>[y,2.01+0.8*y,4.22+0.064*y,0.104-0.017*y]
  loft([finrow(0.1),finrow(1.19)],fin,yellow)
  loft([finrow(1.19),finrow(1.46)],fin,black)
  loft([finrow(1.46),finrow(1.61),[1.76,3.62,4.3,0.078],[1.8,3.77,4.2,0.06],[1.81,3.94,4.05,0.015]],fin,sun)
  ellipsoid(0,1.805,4.12,0.06,0.055,0.078,'#e6432e')
  tube([[0,-0.04,3.6],[0,-0.31,3.76]],0.052,black)
  ellipsoid(0,-0.38,3.76,0.079,0.172,0.172,black)
  prop.position.set(0,0,-3.23)
  ellipsoid(0,0,-0.12,0.31,0.31,0.48,black,prop)
  const blade=new T.MeshBasicMaterial({color:black,transparent:true,depthWrite:false,opacity:.17})
  for(const s of [-1,1]){
    ellipsoid(0,s*0.87,0,0.095,0.785,0.042,blade,prop)
  }
  const blur=paint(256,256,c=>{
    c.translate(128,128)
    for(let i=1;i<128;i++){
      c.beginPath();c.arc(0,0,i,0,2*pi)
      c.strokeStyle=i<109?'#222c3e0a':'#fffef00e';c.stroke()
    }
  })
  mesh(new T.PlaneGeometry(3.32,3.32),new T.MeshBasicMaterial({map:blur,side:T.DoubleSide,transparent:true,depthWrite:false}),0,0,0,prop)

  const hood=ellipsoid(0,0.012,-2.41,0.72,0.66,1.26,yellow,cockpit)
  hood.scale.z=0.96
  ellipsoid(0,0.15,-1.39,1.22,0.59,0.22,black,cockpit)
  tube(Array.from({length:25},(_,j)=>[0.72*Math.cos(j*pi/24),0.45+1.26*Math.sin(j*pi/24),-1.075]),0.027,black,cockpit)
  for(const s of [-1,1]){
    tube([[0.72*s,0.45,-1.2],[0.71*s,0.48,0]],0.067,black,cockpit)
  }
  const gaugeMap=paint(200,200,c=>{
    c.translate(100,100)
    for(const [i,tone] of ['#798890','#060c16','#223242'].entries()){
      c.fillStyle=tone;c.beginPath();c.arc(0,0,100-i*6,0,pi*2);c.fill()
    }
    for(let i=0;i<40;i++){
      c.fillStyle='#f5f4e5';c.fillRect(-1.7,-82,3.4,i%5===0?19:9)
      c.rotate(pi/20)
    }
    c.fillStyle='#ffbd21';c.fillRect(-3,-71,6,80)
  })
  const gauges=[-1,0,1].map(i=>mesh(new T.CircleGeometry(0.118,40),new T.MeshBasicMaterial({map:gaugeMap}),i*0.281,0.535-Math.abs(i)*0.04,-1.175,cockpit))
  // The city shadow map is cached across many frames. Keep a soft moving
  // silhouette on the terrain so the pilot can judge the last few metres.
  const shade=paint(256,192,c=>{
    c.translate(128,96);c.scale(16,16)
    c.fillStyle=c.shadowColor='#162035'
    c.shadowBlur=7
    for(const [x,z,w,d] of [[0,.4,.84,3.95],[0,-.53,6.16,1.15],[0,3.38,2.17,.61]]){
      c.beginPath();c.ellipse(x,z,w,d,0,0,2*pi);c.fill()
    }
  })
  const shadow=new T.Mesh(new T.PlaneGeometry(16,12,8,6).rotateX(-pi/2),
    new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}))
  let previous=0
  const display=(time:number,state:State,inside:boolean)=>{
    // At zero clearance the main tyres touch the pavement. Rotate about
    // their axle as the tail settles, then blend back to the flight pose.
    const {x,y,z}=state
    const free=T.MathUtils.smoothstep(y,0,4)
    const rolling=.09+.092*(1-T.MathUtils.smoothstep(state.speed,3,23))
    const pitch=T.MathUtils.lerp(rolling,state.pitch,free)
    const avenue=Math.abs(x)<64&&Math.abs(z)<1150
    const plaza=Math.abs(x)<19&&Math.abs(z)<47
    const pavement=onRunway(x,z)?.404:plaza?.34:avenue?0:.13
    const axle=1.19*Math.cos(pitch)-1.29*Math.sin(pitch)
    const gear=(pavement+.293+axle)*(1-T.MathUtils.smoothstep(y,4,16))
    pivot.position.set(x,y+gear+(state.runway?0:Math.sin(time*2.1)*.038*free),z)
    pivot.rotation.set(pitch,-state.yaw,-state.bank*T.MathUtils.smoothstep(y,0,6),'YXZ')
    shadow.visible=y<22
    if(shadow.visible){
      shadow.material.opacity=.38*(1-T.MathUtils.smoothstep(y,0,22))
      shadow.position.set(x+.66*(y+1),pavement+.10,z+.60*(y+1))
      shadow.rotation.y=-state.yaw
      shadow.scale.x=Math.abs(Math.cos(pivot.rotation.z))
    }
    // Integrate angular velocity. Multiplying by total elapsed time made
    // small throttle changes jump the propeller on longer flights.
    const elapsed=T.MathUtils.clamp(time-previous,0,.1)
    const sweep=(31+state.speed*.53)*elapsed
    previous=time
    prop.rotation.z=(prop.rotation.z+sweep)%(2*pi)
    // A two-blade prop aliases in reverse above a quarter turn per draw.
    // Blend the blades into the continuous disc before that happens.
    if(sweep>0){
      const opacity=.17*(1-T.MathUtils.smoothstep(sweep,.64,pi/2))
      blade.opacity=Math.min(opacity,blade.opacity+.65*elapsed)
      blade.visible=blade.opacity>.003
    }
    model.visible=!inside
    cockpit.visible=inside
    gauges[0].rotation.z=1.45-Math.min(55,state.speed)*.083-Math.max(0,state.speed-55)*.006
    gauges[1].rotation.z=state.bank
    gauges[2].rotation.z=1-state.y*0.029
  }
  return {pivot,shadow,display}
}

