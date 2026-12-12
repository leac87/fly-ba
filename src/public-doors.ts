type Block=(u:number,y:number,v:number,w:number,h:number,d:number,color:string,tilt?:number)=>void
type Sign=(u:number,y:number,v:number,w:number,h:number,text:string,base:string,ink:string)=>void
const stone='#d6c9b4',ash='#9e9487',dark='#282e32',bronze='#ac8a51',timber='#674231',slate='#47565e',milk='#f4ede0'
const uses:Record<string,string>={
  museum:'gallery',cultural_center:'gallery',arts_centre:'gallery',library:'gallery',
  gallery:'gallery',place_of_worship:'sanctuary',hospital:'health',clinic:'health',
  townhall:'civic',courthouse:'civic',public_building:'civic',embassy:'civic',
  community_centre:'civic',government_office:'civic'
}
// A mapped attraction may be a landmark tree, a flag, a street or a statue.
// Its label belongs in Explore and conveys no evidence of a shop at that address.
export function publicDoor(kind:string,name:string,w:number,h:number,wall:boolean,b:Block,sign:Sign):boolean{
  if(kind==='attraction')return true
  const use=uses[kind]
  if(!use||!name)return false
  if(w<.92||h<1.86)return true
  const health=use==='health',sacred=use==='sanctuary',gallery=use==='gallery'
  const accent=health?'#166079':gallery?'#294349':sacred?'#51362c':'#24384c'
  const plate=health?milk:sacred?'#cfb681':accent
  const ink=health?accent:sacred?dark:milk
  if(!wall){
    const span=Math.min(2.818,w*.911)
    for(const e of [-1,1])b(e*span*.424,1.263,0,.072,2.226,.091,slate)
    b(0,1.959,0,span+.106,1.074,.159,dark)
    sign(0,1.96,.096,span,.973,name,plate,ink)
    return true
  }
  const door=Math.min(w*.657,health?3.47:sacred?2.68:2.349)
  const high=Math.min(h-.44,health?2.691:sacred?3.36:3.087)
  const side=(w-door)/2
  const edge=health?'#c6d1cf':sacred?'#c5ad94':stone
  b(0,h*.5,.084,w,h,.243,edge)
  b(0,high*.5+.15,.217,door,high,.148,dark)
  b(0,.236,.439,door+.17,.156,.583,ash)
  for(const e of [-1,1]){
    const u=e*door*.244
    b(u,high*.5+.175,.318,door*.465,high-.094,.134,sacred?timber:'#3a5057')
    if(sacred){
      for(let j=0;j<3;j++){
        const y=.208+high*(j+.5)/3
        b(u,y,.395,door*.386,high*.291,.096,'#81533d')
        b(u,y,.449,door*.293,high*.222,.048,timber)
      }
    }else{
      for(const j of [.16,.762])b(u,.15+high*j,.399,door*.473,.069,.11,health?milk:bronze)
      b(u,.28,.401,door*.471,.181,.112,slate)
      if(health)b(u,1.297,.418,door*.469,.163,.061,'#7ebaba')
    }
    b(e*.098,1.419,.495,.042,.509,.083,sacred?bronze:milk)
    const jamb=e*(door/2+.066)
    b(jamb,high*.5+.174,.321,.121,high+.163,.328,health?slate:ash)
    if(side>.632)for(const y of [.397,high+.121])b(jamb,y,.333,.242,.269,.359,edge)
    if(side>2.11){
      const n=Math.max(1,Math.floor(side/2.088)),step=(side-.419)/n
      for(let j=0;j<n;j++){
        const x=e*(door/2+.257+(j+.5)*step)
        if(e>0&&j===0&&!health)continue
        const width=step*.696
        b(x,1.816,.229,width+.126,1.923,.145,ash)
        b(x,1.816,.328,width,1.789,.092,slate)
        b(x,.871,.356,width+.133,.091,.33,stone)
        b(x,1.816,.387,.053,1.842,.069,dark)
        b(x,2.228,.387,width,.057,.069,dark)
        if(sacred)for(let k=-2;k<=2;k++)b(x+k*width/5,1.844,.416,.037,1.856,.048,dark)
      }
    }
  }
  if(health){
    const span=Math.min(w*.962,6.722)
    b(0,high+.297,.558,span,.792,.794,milk)
    sign(0,high+.301,.971,span-.083,.754,name,plate,ink)
    b(0,high-.132,.949,span,.102,1.569,accent)
  }else{
    const span=Math.min(side-.322,1.792)
    if(span>1.02){
      const x=door/2+.312+span*.5
      b(x,1.932,.293,span+.061,.919,.129,bronze)
      sign(x,1.932,.373,span,.862,name,plate,ink)
    }else{
      const width=Math.min(w*.931,3.74)
      b(0,high+.366,.311,width,.448,.212,bronze)
      sign(0,high+.366,.426,width-.074,.394,name,plate,ink)
    }
    b(0,high+.683,.31,Math.min(w,door+.892),.166,.773,stone)
    if(gallery&&w>5.3){
      b(-door*.5-.31,2.584,.384,.16,1.202,.31,dark)
      b(-door*.5-.31,2.561,.566,.105,.957,.098,'#fff5c9')
    }
  }
  return true
}

