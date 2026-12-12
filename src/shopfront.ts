import type {Finish} from './displays'

type Block=(u:number,y:number,v:number,w:number,h:number,d:number,color:string,rx?:number)=>void
type Decorate=(u:number,y:number,v:number,w:number,h:number,d:number,color:string)=>void
type Theme=[string,string]
const ink='#24252a',bone='#fff7e4',gold='#c39a53',alloy='#869499'
const trims:Partial<Record<Finish,Theme[]>>={
  workshop:[['#204675',bone],['#333638','#f7c842'],['#f3eadd','#202834']],
  showroom:[['#f3f1ed','#162333'],['#2b3136','#fbfbf2']],
  furniture:[['#6b4535','#f5e7c8'],['#d4c4a2',ink]],
  hardware:[['#e0a22c',ink],['#2c4560','#ffdc7b'],['#902e32',bone]],
  fitness:[['#21212b','#f4a128'],[ink,'#e3ee3c'],['#24292b',bone]],
  optics:[['#205155',bone],['#fbf7ef','#235984'],['#403639','#f6d9a4']],
  property:[['#182d48',bone],['#f1ede0','#224961'],['#932b2d',bone]],
  bikes:[['#272832','#ee513b'],['#315767',bone]],
  flowers:[['#305333','#ffe7b2'],['#f4e3d1','#5d3230']],
  salon:[['#2d2526','#f1d6b0'],['#efdbd6','#272332'],['#364649',bone],['#191a1f','#eee7d9']],
  laundry:[['#338097',bone],['#e6ece5','#204575']],
  deli:[['#8e1d20',bone],['#eae4d2','#9e2524'],['#324638','#ffe2bc']],
  hotel:[['#322826','#edc98e'],['#233332','#f1d298'],['#352e28','#f7edcf']],
  wine:[['#482532',bone],['#51352c','#efd992']],
  kiosk:[['#c83137','#fff9e9'],['#f0b526','#302638'],['#16488c','#fafafa']],
}
export function tradeColors(kind:Finish,variant:number){
  const list=trims[kind]
  return list?.[variant%list.length]
}

export function glazing(kind:Finish,entry:boolean,count:number):Finish{
  if(!entry||count===1||kind==='workshop'||kind==='kiosk')return kind
  if(kind==='chemist')return 'pharmacy-aisle'
  if(kind==='fragrance')return 'fragrance-aisle'
  if(kind==='shoes')return 'shoe-aisle'
  if(kind==='hardware')return 'tool-aisle'
  if(kind==='market'||kind==='books'||kind==='wine')return 'aisle'
  if(kind==='hotel')return 'lobby'
  return 'entry'
}

// Add physical details in front of the windows without obstructing the door.
export function tradeTrim(kind:Finish,w:number,top:number,bay:number,entry:number,base:string,variant:number,barber:boolean,b:Block,round:Decorate){
  const span=Math.min(w-.14,bay*1.31)
  if(kind==='hotel'){
    const canopy=Math.min(w,4.62)
    top=Math.max(2.19,top-.176)
    b(0,top+.041,1.14,canopy,.231,2.05,base)
    b(0,top+.1,2.186,canopy+.046,.042,.052,gold)
    b(0,top-.067,2.184,canopy+.048,.046,.061,gold)
    b(entry,.195,.911,bay-.16,.026,1.062,'#79302e')
    for(const s of [-1,1]){
      b(s*(canopy/2-.118),top-.106,1.09,.072,.048,2.01,gold)
      b(s*(w/2-.196),top*.5+.11,.417,.29,top-.121,.321,'#624930')
      b(s*(w/2-.196),1.892,.649,.17,.677,.157,'#ffe7ae')
      for(const y of [1.529,2.246])b(s*(w/2-.196),y,.644,.229,.072,.227,gold)
    }
  }else if(kind==='workshop'){
    b(0,top-.024,.381,w,.292,.539,alloy)
    b(0,top-.172,.447,w,.049,.432,ink)
    for(const s of [-1,1]){
      const x=s*(w/2-.179)
      b(x,top*.5+.04,.342,.314,top-.09,.49,ink)
      for(let j=0;j<5;j++)b(x,.441+j*.32,.596,.264,.135,.028,'#dfaf35')
    }
    b(0,.185,.52,w-.646,.037,.59,'#777b7b')
    for(let j=0;j<4;j++)b(0,.21,.39+j*.097,w-.711,.026,.029,ink)
    if(w>5){
      const x=w*.5-.822
      for(let i=0;i<3;i++)round(x,.354+i*.251,.981,.477,.133,.477,i%2?'#24272c':'#303237')
      round(x,.991,.981,.254,.022,.254,ink)
    }
  }else if(kind==='kiosk'){
    const x=w>4?w/2-bay/2:0
    b(x,.702,.451,bay-.179,1.025,.331,base)
    b(x,1.198,.617,bay-.137,.109,.574,alloy)
    for(let i=0;i<6;i++)b(x+bay*(i-2.5)*.14,.663,.623,bay*.119,.574,.052,['#edab35','#bd2e37','#d7bf79','#286d4c','#e2c02d','#c44234'][i])
    b(x,1.31,.563,.317,.14,.188,ink)
    for(const s of [-1,1])b(x+s*bay*.4,1.83,.517,.05,1.186,.07,alloy)
    b(x,2.355,.523,bay-.178,.084,.071,alloy)
    b(0,top+.04,.747,w,.173,1.264,base,.068)
    b(0,top-.082,1.367,w,.089,.071,'#f8e9ac')
  }else if(kind==='flowers'||kind==='grocer'){
    for(const s of [-1,1]){
      const left=s<0?-w/2:entry+bay/2,right=s<0?entry-bay/2:w/2
      if(right-left<1.01)continue
      const n=Math.min(4,Math.floor((right-left)/.63))
      for(let j=0;j<n;j++){
        const x=left+(j+.5)*(right-left)/n
        if(kind==='flowers'){
          const y=.59+(j%2)*.203
          b(x,y/2+.09,.85,.426,y-.162,.466,j%2?alloy:'#9b563c')
          b(x,y,.85,.488,.073,.489,j%2?'#acb8b9':'#b26944')
          round(x,y+.211,.856,.295,.347,.285,'#457143')
          for(let k=-1;k<=1;k++)round(x+k*.162,y+.408+.131*(k===0?1:0),.995,.144,.116,.132,['#f5c349','#b52f46','#faeada','#eb856a'][(variant+j+k+1)%4])
        }else{
          b(x,.54,.872,.59,.734,.699,'#98603b')
          for(const y of [.386,.65,.849])b(x,y,1.222,.598,.043,.05,'#c79658')
          for(let k=-1;k<=1;k++)round(x+k*.168,.944,.996,.165,.123,.165,['#cc4135','#81a538','#f2b533'][(variant+j)%3])
        }
      }
    }
  }else if(kind==='salon'){
    for(const s of [-1,1]){
      b(entry+s*bay*.44,top*.5+.144,.338,.097,top-.072,.142,base)
      b(entry+s*bay*.44,1.439,.441,.036,.884,.061,gold)
    }
    if(barber&&w>2.68){
      const u=-w/2+.29
      for(const y of [1.617,2.473])b(u,y,.56,.087,.071,.754,ink)
      for(let j=0;j<10;j++)b(u,1.672+j*.083,.885,.224,.084,.202,[bone,'#c62539',bone,'#2d5886'][j%4])
      for(const y of [1.573,2.512])round(u,y,.882,.157,.119,.153,alloy)
    }
  }else if(kind==='optics'||kind==='property'||kind==='laundry'){
    for(let j=0;j<2;j++)b(0,.431+j*.145,.406,w-.129,.077,.049,base)
    if(kind==='optics'&&w>4.4){
      const x=-w/2+.366
      b(x,2.375,.665,.061,.063,.711,ink)
      b(x,2.193,1.063,.123,.119,.716,ink)
      for(const s of [-1,1]){
        round(x,2.196,1.063+s*.238,.088,.234,.24,ink)
        round(x,2.196,1.063+s*.238,.098,.183,.189,'#a8c5ca')
      }
    }
  }else if(kind==='fitness'||kind==='showroom'){
    for(const s of [-1,1])b(s*(w/2-.132),top*.5+.073,.382,.227,top,.316,base)
    b(0,1.181,.43,w-.148,.079,.043,kind==='fitness'?'#d0a43b':alloy)
    b(entry,.192,.537,span,.086,.607,alloy)
  }
}
