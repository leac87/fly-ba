// The sidewalk survey gives us slab boundaries, not materials. Retain the
// directional texture of each plot, including on the clipped corners.
const paving=['#b7ac9d','#aca9a4','#c7bfaf','#bdb4aa','#c9c1ac','#aba7a0','#b59989','#b8b2a6']
const red=['#b3846b','#b07964','#ac7865','#bb856e']
const gray=['#a8a29b','#b3afa5','#b1ada6','#a39e96']
export function sidewalkStyle(x:number,z:number){
  const seed=Math.abs(x*11+z*37)
  const type=seed%12
  // 20 cm squares, 40 cm grooved cement, diagonal relief, nine
  // smaller squares and fluted concrete. Keep one finish per property.
  if(type===0||type===6)return {finish:5,tint:paving[seed%8]}
  if(type===1||type===4)return {finish:8,tint:red[(seed>>2)%4]}
  if(type===2||type===7)return {finish:9,tint:gray[(seed>>3)%4]}
  if(type===9||type===10)return {finish:10,tint:paving[seed%8]}
  return {finish:1,tint:paving[seed%8]}
}

// The frontage of Av. Boedo 819–831 has a tile field and a lighter
// concrete band at the tree line. Split the measured quads along their
// existing short sides. No overlay or additional vertical kerb.
export function boedoSidewalk(p:number[]){
  if(p.length!==8||p[0]<-32991||p[0]>-32984||p[1]<19549||p[1]>19721)return
  if(!((p[0]===-32991&&p[1]===19549)||(p[0]===-32988&&p[1]===19623)||(p[0]===-32984&&p[1]===19721)))return
  const [x,z,a,b,c,d,u,v]=p
  const l=x+.21*(a-x),m=z+.21*(b-z),r=u+.21*(c-u),s=v+.21*(d-v)
  return {curb:[x,z,l,m,r,s,u,v],tiles:[l,m,a,b,c,d,r,s]}
}

// UVs repeat every 6.4 m. Use the actual screen footprint of each groove
// to fade the sub-tile relief on long views and near the horizon.
export const pavementDetail=`
float pavingJoint(vec2 p,vec2 footprint,float thickness){
  vec2 d=abs(fract(p+.5)-.5);
  vec2 w=max(footprint,vec2(.0005));
  vec2 seam=1.-smoothstep(vec2(thickness)-w*.6,vec2(thickness)+w*.6,d);
  seam*=min(vec2(1.),vec2(thickness*2.35)/w)*(1.-smoothstep(vec2(.23),vec2(.72),w));
  return max(seam.x,seam.y);
}
float vereda(vec2 coord,float kind,vec3 grain,vec2 width){
  float scale=kind<5.5&&kind>4.5?32.:16.;
  vec2 slab=coord*scale;
  vec2 px=width*scale;
  float grout=pavingJoint(slab,px,.008);
  float bevel=pavingJoint(slab-.018,px,.007);
  vec2 cell=floor(slab);
  vec2 key=fract(cell*vec2(.1031,.11369));
  key+=dot(key,key.yx+33.33);
  float tone=fract(key.x*key.y);
  float light=.76+(grain.r-.76)*.94+(grain.b-.76)*.41;
  light+=(tone-.5)*.103*(1.-smoothstep(.08,.74,max(px.x,px.y)));
  light+=.102*bevel-.338*grout;
  if(kind<1.5||kind>7.5){
    vec2 relief=vec2(4.);
    if(kind>9.5)relief=vec2(1.,8.);
    else if(kind>8.5){
      slab=vec2(slab.x+slab.y,slab.x-slab.y);
      px=vec2(px.x+px.y);
      relief=vec2(2.);
    }else if(kind>7.5)relief=vec2(3.);
    float groove=pavingJoint(slab*relief,px*relief,.027);
    float edge=pavingJoint(slab*relief-.061,px*relief,.024);
    light+=(.093*edge-.215*groove)*(1.-grout);
  }
  return light;
}`
