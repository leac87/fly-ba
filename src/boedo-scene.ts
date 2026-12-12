import type {Atlas} from './atlas'
import type {Sign} from './fronts'
import type {Solid} from './flight'
import type {Batch} from './shapes'
import type {Displays,Finish} from './displays'
import {boedoOrigin,boedoRow} from './boedo'

const black='#262528',iron='#393a41',chrome='#999b99',stone='#c9c6bc',ivory='#edeae2'
const wood='#50352b',blue='#253969',glass='#425967',coffee='#352922'
type Shop=typeof boedoRow[number]

function frame(b:Batch,shop:Shop,data:Atlas){
  const a=shop.a
  const foundation=data.elevation?.height(shop.x,shop.z)
  b.foundation=foundation
  function box(u:number,y:number,v:number,w:number,h:number,d:number,tint:string,rx=0,rz=0){
    const {x,z}=boedoOrigin(shop,u,v)
    b.box(x,y,z,w,h,d,tint,a,rx,rz)
  }
  function post(u:number,y:number,v:number,r:number,h:number,tint:string){
    const {x,z}=boedoOrigin(shop,u,v)
    b.column(x,y,z,r,h,tint)
  }
  function oval(u:number,y:number,v:number,w:number,h:number,d:number,tint:string){
    const {x,z}=boedoOrigin(shop,u,v)
    b.oval(x,y,z,w,h,d,tint,a)
  }
  return {box,post,oval,foundation}
}

export function boedoEdge(x:number,z:number){
  return x> -3307&&x< -3304.7&&z>1945.54&&z<1971.48
}
export function boedoClear(x:number,z:number){
  return x> -3306.6&&x< -3296.05&&z>1945.72&&z<1971.3
}

// The Art Deco parapet, covered balcony and café window wall are visible
// above the signs even when lettering and the patio chairs are unloaded.
export function boedoShell(b:Batch,solids:Solid[],data:Atlas){
  for(const shop of boedoRow){
    const {box,post,foundation}=frame(b,shop,data)
    const {w,id}=shop
    function obstruction(u:number,v:number,w:number,d:number,minY:number,h:number){
      const {x,z}=boedoOrigin(shop,u,v)
      solids.push({x,z,w,d,minY,h,foundation,rotation:shop.a})
    }
    if(id===14486){
      box(0,4.01,.087,w,7.86,.33,'#c5c3bb')
      box(0,6.625,-.62,w,2.27,1.46,'#b4b0a6')
      box(0,6.97,.17,w,.63,.55,'#d5d2ca')
      box(0,7.955,.155,w,.113,.53,ivory)
      box(0,4.98,.273,7.29,3.23,.06,iron)
      for(let n=0;n<6;n++){
        const x=(n-2.5)*1.194
        box(x,5.29,.32,1.157,2.365,.065,n===3?'#313b41':n%2?'#637781':'#556e7c')
        box(x,6.21,.359,1.126,.451,.018,'#8fabb6')
        box(x,5.93,.382,1.2,.062,.082,chrome)
        box(x+.585,5.29,.39,.047,2.404,.113,'#b5b7af')
        if(n===3)box(x-.36,5.07,.426,.164,1.685,.089,black)
      }
      for(const side of [-1,1]){
        box(side*3.956,4.36,.271,.82,4.82,.412,'#bdbdb6')
        for(const y of [4.06,5.34,6.62])box(side*3.958,y,.482,.817,.024,.031,chrome)
      }
      box(0,3.699,.382,7.59,1.051,.269,'#8d9092')
      box(0,3.13,.49,7.62,.117,.382,iron)
      box(0,6.702,.48,7.66,.135,.81,stone)
      obstruction(0,-.32,w,1.66,5.48,8)
      // The canopy runs parallel to the kerb. Keep a walking lane between
      // the café doors and the tables, open at both ends.
      const center=.28
      box(center,2.786,3.675,7.912,.093,2.453,coffee,.126)
      box(center,2.59,4.88,7.96,.253,.084,black)
      box(center,2.563,5.425,7.866,.069,1.048,'#a19b8b',.073)
      for(const u of [-3.62,.28,4.175]){
        for(const v of [2.57,5.93])post(u,v<3?1.661:1.382,v,.05,v<3?2.911:2.335,iron)
        box(u,2.782,3.682,.057,.117,2.52,black,.165)
        box(u,2.486,5.417,.066,.081,1.128,iron,.073)
      }
      for(const y of [.395,1.144,2.433])box(center,y,5.934,7.86,.06,.066,iron)
      for(let i=0;i<11;i++){
        const u=-3.611+i*.778
        box(u,.777,5.924,.047,.739,.042,iron)
        if(i<10)box(u+.39,.765,5.929,.743,.639,.067,'#423b38')
      }
      obstruction(center,4.2,7.95,3.52,2.37,3.12)
    }else if(id===20540){
      box(0,4.433,.068,w,8.79,.304,'#dddcd6')
      box(0,5.663,.246,5.51,2.367,.065,iron)
      for(let k=-3;k<=3;k++){
        box(k*.748,5.53,.303,.685,2.06,.082,k%2?'#647580':glass)
        box(k*.748,6.21,.352,.685,.47,.018,'#8e9ba2')
      }
      for(const u of [-3.535,3.535]){
        box(u,6.582,.228,1.089,5.24,.31,ivory)
        box(u,9.18,.181,1.238,.174,.41,'#b8b9b6')
        for(const y of [7.22,7.538,7.93])box(u,y,.401,1.077,.055,.119,'#adafaf')
      }
      for(const y of [7.62,8.62])box(0,y,.273,w,.126,.277,ivory)
      box(0,8.273,.272,2.611,.67,.125,'#c6c4be')
      // A projecting steel lattice supports the translucent balcony roof.
      box(0,7.31,.998,8.48,.103,1.877,'#99a9ab')
      for(const v of [.26,1.103,1.917])box(0,7.22,v,8.67,.1,.097,iron)
      for(let i=-6;i<=6;i++)box(i*.687,7.229,1.084,.071,.139,1.847,iron)
      for(const u of [-3.944,3.944])box(u,6.736,.955,.078,.094,1.817,iron,-.53)
      box(0,4.682,.814,w,.197,1.718,ivory)
      for(let i=-23;i<=23;i++)box(i*.131,5.17,1.574,.04,.883,.042,chrome)
      for(const u of [-3.692,3.692])box(u,5.14,1.19,1.191,.936,.926,stone)
      box(0,5.604,1.58,6.352,.072,.098,iron)
      box(0,4.131,.568,w,1.377,.799,'#23252b')
      for(let i=-21;i<=21;i++)box(i*.201,4.446,.983,.024,.638,.043,'#414145')
      obstruction(0,1,w,1.861,3.451,7.38)
      obstruction(0,.153,w,.6,8.5,9.27)
    }else{
      box(0,2.62,.068,w,5.11,.327,'#aa9f8b')
      for(const u of [-4.112,4.112])box(u,4,-.812,.224,2.573,1.78,'#b6ad9d')
      box(0,3.422,.245,8.42,1.24,.095,'#292932')
      for(let i=-17;i<=17;i++){
        box(i*.232,3.47,.308,.208,.81,.103,'#a3aba0')
        box(i*.232,3.49,.369,.036,.837,.022,iron)
      }
      box(0,4.794,.195,8.273,1.28,.322,'#343953')
      box(0,4.052,.32,8.38,.181,.77,black)
      box(-.866,3.024,1.142,5.657,.087,1.796,blue,.372)
      box(-.866,2.646,1.971,5.658,.185,.075,'#202f55')
      for(const u of [-3.62,1.878])box(u,2.918,1.13,.058,.047,1.883,chrome,.37)
      obstruction(0,.17,w,.57,2.75,5.44)
      obstruction(-.866,1.194,5.69,1.72,2.57,3.44)
    }
  }
  // Service lines above the window wall. Follow the building line, with a
  // short bracket at either end and a shallow sag between the two masts.
  const {box,post}=frame(b,boedoRow[1],data)
  for(const s of [-1,1]){
    const x=12.52*s,top=8.74+s*.19
    const low=s<0?5.28:7.92
    post(x,(top+low)/2,.08,.056,top-low,iron)
    for(const y of [top-.18,top-.42]){
      box(x,y,.44,.06,.057,.91,iron)
      for(const v of [.54,.836])post(x,y+.068,v,.05,.134,stone)
    }
    box(x,top-.57,.254,.21,.297,.201,'#5e6062')
  }
  for(const [v,top,sag,r] of [[.83,8.65,.43,.024],[.56,8.4,.61,.021],[1.07,8.14,.46,.035]]){
    const line=(t:number)=>top+.19*t-sag*(1-t*t)
    for(let k=-8;k<8;k++){
      const y=line(k/8),end=line((k+1)/8),step=12.52/8
      box((k+.5)*step,(y+end)/2,v,Math.hypot(step,end-y)+.01,r,r,'#343438',0,Math.atan2(end-y,step))
    }
  }
  b.foundation=undefined
}

// One shared sign atlas also carries the small awning marks, so this row
// adds no individual sign materials or remote images.
export function boedoPrint(c:CanvasRenderingContext2D,w:number,kind:string){
  const mid=w*.5
  function text(label:string,x:number,y:number,font:string,ink:string,width:number){
    c.fillStyle=ink;c.font=font;c.fillText(label,x,y,width)
  }
  if(kind==='martinez'){
    for(const k of [1,0]){
      text('MARTÍNEZ',mid+1.7*k,42+2*k,'900 46px Arial',k?'#17191c':'#f0eee9',w-12)
      text('CAFÉ',mid+k,11+1.65*k,'bold 15px Georgia',k?'#131419':'#ede5d6',w-28)
    }
  }else if(kind==='pigmento'){
    c.translate(mid,0);c.scale(1.32,1.16);c.translate(-mid,-4.1)
    for(const [x,y,r,color] of [[-73,17,5,'#edb634'],[-81,31,7,'#0081ad'],[-67,31,8,'#bf2947']] as const){
      c.fillStyle=color;c.beginPath();c.arc(mid+x,y,r,0,Math.PI*2);c.fill()
    }
    text('PIGMENTO',mid+15,27,'bold 29px Arial','#262228',135)
    text('P E R F U M E R Í A S',mid+15,47,'bold 8px Arial','#504643',132)
  }else if(kind==='shoes'){
    c.fillStyle='#243779';c.fillRect(mid-37,3,74,58)
    text('Czt',mid,26,'italic bold 43px Georgia',ivory,63)
    text('C A L Z A R T E',mid,52,'bold 8px Arial',ivory,65)
    text('JAGUAR',mid*.31,32,'bold 15px Georgia','#1c2d43',mid*.4)
    text('INSTINTO',mid*1.7,32,'bold 14px Arial','#232535',mid*.4)
  }else if(kind==='awning')text('MARTÍNEZ',mid,33,'bold 37px Arial',ivory,w-12)
  else text('Versalles',mid,32,'italic 35px Georgia','#433931',w-10)
}

export function boedoShops(b:Batch,signs:Sign[],displays:Displays,data:Atlas){
  for(const shop of boedoRow){
    const {box,post,oval,foundation}=frame(b,shop,data)
    const {id,a,w}=shop
    displays.foundation=foundation
    function sign(u:number,y:number,v:number,width:number,h:number,name:string,theme:string,art?:string,primary=false){
      const p=boedoOrigin(shop,u,v)
      const mark:Sign={...p,foundation,y,width,h,name,a,theme,ink:ivory,boedo:art}
      if(primary){
        mark.site=id
        mark.brand=id===14486?'cafe':id===20540?'pigmento':'calzarte'
        mark.shopBay=[w,id===14486?-2.45:id===20551?2.53:0]
      }
      signs.push(mark)
    }
    function window(u:number,y:number,v:number,width:number,h:number,kind:Finish,alt=false){
      const {x,z}=boedoOrigin(shop,u,v)
      displays.add(x,y,z,a,width,h,kind,alt)
    }
    const cafe=id===14486,perfume=id===20540
    const tint=perfume?ivory:cafe?black:'#322f32'
    box(0,1.727,.246,w,3.116,.178,tint)
    if(cafe){
      sign(-.21,3.78,.537,3.672,.914,'Café Martínez','#8b8e8f','martinez',true)
      // Separate sheets keep the espresso machine, tables and light shades
      // in proportion behind the six window frames.
      window(-1.66,1.674,.36,3.135,2.766,'cafeteria',true)
      window(1.48,1.674,.36,3.135,2.766,'cafeteria')
      for(const u of [-2.88,-2.455,1.819,2.254]){
        post(u,2.854,.479,.017,.39,iron)
        oval(u,2.643,.476,.14,.07,.099,'#c79052')
        oval(u,2.606,.483,.113,.047,.092,'#f1daad')
      }
      for(let i=-3;i<=3;i++)box(i*1.053-.09,1.661,.414,.059,2.761,.093,wood)
      for(const y of [.408,2.59,2.891])box(-.1,y,.427,6.391,.078,.101,black)
      for(const u of [-3.258,3.066]){
        box(u,3.294,.651,.063,.088,.559,black)
        box(u,3.466,.902,.262,.407,.247,'#e8dbb0')
        for(const s of [-1,1])box(u+s*.124,3.421,1.036,.028,.414,.029,black)
        for(const y of [3.241,3.647])box(u,y,.925,.348,.053,.346,black)
        oval(u,3.704,.931,.209,.124,.192,black)
        post(u,3.804,.915,.042,.205,black)
      }
      // A separate door to the adjoining hall, between the two businesses.
      box(3.827,1.75,.363,.989,3.213,.112,'#c2b6a7')
      window(3.816,1.512,.441,.864,2.448,'entry')
      sign(3.799,2.955,.465,1.109,.584,'Versalles','#eee6dc','hall')
      sign(-3.559,1.764,.491,.343,.196,'819',black)
      for(const u of [-2.24,2.74])sign(u,2.585,4.931,1.014,.198,'Martínez',black,'awning')
      sign(.21,.779,5.977,1.65,.364,'Martínez',black,'awning')
      for(const u of [-2.661,-.89,.93,2.821]){
        const v=4.18
        post(u,.568,v,.063,.753,iron)
        post(u,.917,v,.392,.071,'#88654a')
        post(u,.286,v,.216,.084,black)
        for(const dir of [-1,1]){
          const x=u+dir*.527
          box(x,.663,v,.41,.075,.429,'#80533c')
          for(const k of [-1,1])for(const n of [-1,1])
            box(x+k*.17,.473,v+n*.179,.044,.436,.038,iron)
          box(x+dir*.177,.912,v,.061,.423,.411,wood)
          post(u+dir*.176,.967,v,.101,.024,ivory)
          post(u+dir*.176,1.022,v,.069,.103,ivory)
        }
      }
      for(const u of [-3.396,3.862])for(const v of [2.824,5.563]){
        box(u,.509,v,.474,.532,.533,'#4e4844')
        oval(u,.904,v,.262,.346,.286,'#577438')
      }
    }else if(perfume){
      box(0,3.628,.94,8.49,1.176,.289,black)
      sign(0,3.725,1.097,7.753,.86,'Pigmento','#f5f3ed','pigmento',true)
      box(-.083,3.09,.981,8.08,.067,.727,ivory)
      for(let j=0;j<5;j++){
        const u=-3.257+j*1.445
        window(u,1.639,.377,1.411,2.637,j===2?'fragrance-aisle':'fragrance',j%2===0)
        box(u-.712,1.647,.46,.051,2.744,.158,'#cbc8c2')
      }
      box(-.37,.317,.462,7.219,.187,.18,stone)
      box(-.37,2.856,.432,7.4,.11,.192,chrome)
      box(3.725,1.567,.371,1.128,2.583,.146,'#979593')
      box(3.342,1.463,.462,.04,.398,.083,iron)
      sign(3.73,2.897,.481,.447,.225,'825',iron)
      // Small pale bust on a brick plinth near the kerb.
      box(-1.13,.769,5.42,1.147,1.038,.668,'#b8a693')
      for(let i=0;i<8;i++){
        const y=.314+.129*i
        box(-1.13,y,5.42,1.16,.118,.682,i%2?'#9b6349':'#b77c5e')
        for(let k=0;k<4;k++)box(-1.13+(k-1.5)*.29,y,5.764,.278,.119,.013,
          ['#935f49','#b57a5b','#a5664b','#a06c5a'][(k+i*3)%4])
      }
      box(-1.13,1.325,5.42,1.228,.095,.743,stone)
      box(-1.13,1.393,5.42,.629,.069,.437,'#aba08f')
      oval(-1.13,1.539,5.42,.352,.146,.174,'#aea496')
      post(-1.13,1.712,5.42,.089,.182,stone)
      oval(-1.131,1.865,5.43,.148,.193,.143,stone)
      oval(-1.131,1.936,5.407,.157,.139,.153,'#aba394')
      oval(-1.13,1.798,5.477,.118,.117,.119,stone)
      oval(-1.13,1.844,5.587,.028,.052,.033,'#d7d0c4')
      for(const s of [-1,1]){
        oval(-1.13+s*.144,1.854,5.423,.021,.056,.029,stone)
        oval(-1.13+s*.062,1.874,5.565,.039,.013,.009,'#8c8376')
        box(-1.13+s*.137,1.55,5.592,.105,.247,.038,'#bcb5a7',0,-s*.526)
      }
      box(-1.13,.896,5.786,.617,.273,.041,'#776248')
      for(let k=0;k<4;k++)box(-1.13,.954-.04*k,5.809,k===0?.356:.467,.013,.007,'#b9a785')
      for(const s of [-1,1])for(const y of [.805,.987])oval(-1.13+s*.266,y,5.813,.012,.012,.009,'#c7b884')
    }else{
      sign(0,4.802,.372,8.126,1.157,'Calzarte','#e6e6e1','shoes',true)
      for(let j=0;j<4;j++){
        const u=-3.036+j*2.014
        window(u,1.564,.371,1.972,2.52,j===3?'shoe-aisle':'shoe-back',j%2===1)
        box(u-1,1.638,.43,.086,2.794,.144,black)
        if(j===3)continue
        for(let k=0;k<5;k++){
          const y=.621+k*.373
          box(u,y-.091,.535,1.881,.033,.18,chrome)
          for(const d of [-.61,-.22,.2,.602]){
            const color=[ivory,'#89644e',black,'#ae7e63',blue,'#7e4441'][(j+2*k+Math.round((d+.61)*2.5))%6]
            oval(u+d+.023,y-.017,.526,.149,.049,.081,color)
            box(u+d-.076,y+.011,.526,.132,.096,.128,color)
            box(u+d-.013,y+.032,.526,.103,.039,.139,color,0,-.39)
            for(let n=0;n<3;n++)box(u+d-.033+n*.029,y+.031-n*.011,.526,.012,.037,.147,color===ivory?chrome:ivory,0,-.42)
            box(u+d-.092,y+.055,.526,.085,.024,.092,'#3e3734')
            box(u+d,y-.052,.543,.307,.031,.147,ivory)
          }
        }
      }
      box(0,.352,.47,8.221,.238,.262,black)
    }
  }
  b.foundation=displays.foundation=undefined
}
