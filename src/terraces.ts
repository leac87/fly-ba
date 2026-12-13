import tables from './terraces.json'
import {random} from './shapes'
import type {Round,Block} from './cafes'

// Source, followed by pairs of along-wall and out-from-wall centimetres.
// 0 is illustrative, 1 a public sidewalk grant, 2 mapped outdoor seating,
// 3 a terrace represented in the historic café references.
export const terraces:Record<number,number[]>=tables
const iron='#353131',cream='#eee1c5',brass='#b78b4c'
const palettes=['#824736','#a1542e','#166152','#b03c2c','#c19251','#183d42','#593124']
const coats=['#b99a79','#334f68','#974d38','#304750','#4a8374','#dad9cd','#b89046']
const skins=['#a96645','#d39771','#e8b58d','#c5825a','#885133']
const hair=['#392523','#473534','#291c1a','#935337','#b8a696']
type Disk=(u:number,y:number,v:number,r:number,h:number,color:string)=>void

export function seating(site:number,block:Block,oval:Round,disk:Disk){
  const data=terraces[site]
  if(!data)return
  const rng=random(8971+site*179)
  const pick=(colors:string[])=>colors[Math.floor(rng()*colors.length)]
  const historic=data[0]===3,round=historic||site%5<3
  const tint=site===22842?'#c24144':site===14515?'#41324e':site===26636?'#343331':site===6271?'#242422':historic?'#225847':pick(palettes)
  const frame=site===14515?'#a0643e':site===22842?tint:round?iron:site%2?tint:'#695748'
  const top=site===22842?tint:site===14515?'#ac744e':round?cream:pick(['#c49763','#925535','#b88961',cream])
  for(let i=1;i<data.length;i+=2){
    const x=data[i]*.01,z=data[i+1]*.01
    const served=data[0]!==0&&rng()<.52
    // Single pedestal, cast base and a marble or slatted top.
    disk(x,.273,z,.238,.067,frame)
    disk(x,.596,z,.051,.646,frame)
    if(round){
      disk(x,.932,z,.345,.049,brass)
      disk(x,.964,z,.338,.037,top)
    }else{
      block(x,.933,z,.592,.056,.582,frame)
      for(let k=-2;k<=2;k++)block(x,.961,z+k*.131,.649,.042,.121,top)
    }
    for(const side of [-1,1]){
      const u=x+.628*side
      const occupied=served&&(side<0||rng()<.67)
      for(const k of [-1,1]){
        for(const j of [-1,1])block(u+j*.15,.448,z+k*.154,.03,.429,.033,frame,0,j*.081)
        block(u+side*.192,.832,z+k*.153,.034,.454,.039,frame,0,-side*.089)
      }
      if(site===14515)for(const q of [-1,1])block(u,.478,z+q*.153,.038,.596,.042,frame,0,-.617*side)
      if(round)disk(u,.661,z,.204,.058,tint)
      else block(u,.661,z,.385,.062,.381,tint)
      for(let k=0;k<2;k++)block(u+side*(.207+.008*k),1.022-.105*k,z,.052,.074,.386,tint)
      if(!occupied)continue
      // Seated diners face across the table. Bent elbows and knees keep
      // hands at table level and feet on the pavement.
      const skin=pick(skins),coat=pick(coats),color=pick(hair)
      const pants=rng()<.5?'#364451':'#4b4041'
      const lean=rng()*.073
      for(const k of [-1,1]){
        const v=z+k*.091
        block(u-side*.143,.73,v,.338,.128,.126,pants)
        block(u-side*.294,.502,v,.123,.408,.113,pants)
        block(u-side*.337,.295,v,.212,.102,.119,'#392d28')
        block(u-side*.026,1.04,z+.187*k,.11,.315,.114,coat,0,-.23*side)
        block(u-side*.185,.997,z+.177*k,.244,.098,.106,coat,0,-.33*side)
        oval(u-side*.328,1.043,z+.17*k,.071,.05,.048,skin)
      }
      oval(u-lean*side,1.037,z,.134,.342,.205,coat)
      oval(u-.034*side-lean*side,1.454,z,.126,.154,.12,skin)
      oval(u-.012*side-lean*side,1.54,z,.142,.097,.126,color)
      if(rng()<.32)oval(u+.085*side-lean*side,1.431,z,.072,.185,.123,color)
      const cx=x+.183*side
      disk(cx,.99,z,.08,.014,cream)
      disk(cx,1.039,z,.046,.083,'#fff3db')
      disk(cx,1.082,z,.039,.004,'#3e2519')
      oval(cx,1.05,z+.045,.012,.022,.028,cream)
    }
    if(data[0]&&rng()<.52){
      const v=z+.089
      disk(x,1.077,v,.039,.19,'#40766d')
      disk(x,1.208,v,.019,.086,'#34615c')
      disk(x,1.075,v,.041,.078,cream)
      disk(x-.067,1.034,v-.199,.037,.101,'#99b7bd')
    }
  }
}
