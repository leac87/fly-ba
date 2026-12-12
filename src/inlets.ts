import type {Batch} from './shapes'

// Centimetres on the fitted kerb, normal toward the road in milliradians,
// count of vertical windows and count of horizontal half-grates.
export type Inlet=[number,number,number,number,number]

export function inlets(b:Batch,rows?:Inlet[]){
  if(!rows?.length)return
  for(const [cx,cz,a,windows,halves] of rows){
    const x=cx*.01,z=cz*.01,yaw=a*.001,c=Math.cos(yaw),s=Math.sin(yaw)
    // Positive depth is out in the gutter. Use the normal pavement batches
    // to drape the frame on the same slope as its sidewalk, including cuts.
    function block(u:number,v:number,y:number,w:number,d:number,h:number,color:string){
      b.box(x+c*u+s*v,y,z-s*u+c*v,w,h,d,color,yaw)
    }
    const dark='#282827',concrete='#928c7f',metal='#615f58',light='#999286'
    const iron=(Math.abs(cx+cz)%3)===1?'#63594e':'#535352'
    if(windows){
      const count=Math.min(windows,2),w=count===1?1.06:.712
      const span=count*w
      block(0,-.224,.246,span+.164,.564,.039,concrete)
      block(0,.062,.19,span+.058,.067,.109,dark)
      block(0,.024,.257,span+.094,.197,.034,metal)
      block(0,.114,.257,span+.187,.037,.025,light)
      for(let i=0;i<count;i++){
        const u=(i+.5-count/2)*w
        block(u,-.288,.268,w-.039,.276,.018,iron)
        for(const k of [-1,1]){
          block(u+w*k*.38,-.285,.28,.089,.046,.012,dark)
          block(u+w*k*.486,.084,.19,.042,.051,.117,metal)
        }
        for(let k=-1;k<=1;k++)block(u+k*w*.238,.102,.192,.022,.029,.099,iron)
      }
    }
    if(!halves)continue
    // Model the central section of compound gratings. Half and double
    // grates get their own bar spacing and perimeter frame.
    const count=halves>2?2:1
    const step=halves===1?.487:halves===2?.846:halves>=6?.749:.669
    const width=step*count,d=halves===1?.382:.482
    const v=.134+d/2
    block(0,v,.143,width+.157,d+.085,.033,'#817e75')
    block(0,v,.161,width,d,.025,'#212328')
    for(const edge of [-1,1])block(0,v+edge*(d-.044)*.5,.176,width+.039,.044,.024,iron)
    for(let j=0;j<=count;j++)block(step*(j-count*.5),v,.177,.044,d,.028,metal)
    const bars=Math.max(6,Math.round(step/.078))
    for(let j=0;j<count;j++){
      const u=step*(j-count*.5)
      for(let k=1;k<bars;k++)block(u+k*step/bars,v,.176,.029,d-.064,.023,k%3?iron:metal)
      block(u+step/2,v,.177,step-.044,.027,.026,metal)
    }
  }
}
