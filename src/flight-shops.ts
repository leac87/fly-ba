import {flightSuper} from './super-front.ts'
import {flightBranch} from './banco-front.ts'
import {beiroWindow} from './beiro-balcones.ts'
import {beiroShowroom} from './beiro-showroom.ts'
import {clubsBySite} from './clubes.ts'
import {clubFront} from './club-front.ts'
import {marketCorner} from './beiro-market.ts'
import {mercados} from './mercados.ts'
import {marketElevation} from './mercado-front.ts'
import {coffeeHouses} from './cafeterias.ts'
import {coffeeElevation} from './coffee-front.ts'
import {pizzerias,pizzaTop} from './pizzerias.ts'
import {pizzaCornersAt} from './pizzeria-corners.ts'
import {pizzaElevation} from './pizzeria-front.ts'
import artwork from './flight-shops.json' with {type:'json'}
import type {Batch} from './shapes.ts'
import type {Sign} from './fronts.ts'
import type {Atlas} from './atlas.ts'
import type {Displays,Finish} from './displays.ts'
import {restaurantElevation,restaurantWalls} from './restaurant-walls.ts'
import {cafeFront} from './cafes.ts'

// The survey uses the exact planes chosen by layoutFrontages. In particular,
// neither the cadastral centroid nor the directory pin is the door position.
// Decode only nearby cells. Large arrays stay in compact integer form.
type Survey={styles:[string,string,string,Sign['trade'],number,number][],
  extra:Record<number,Partial<Sign>&{branch?:[number,number,number];cafeHeight?:number}>,cells:Record<string,number[]>}
const {styles,extra,cells}=artwork as unknown as Survey
export const storefrontCells=cells

// Use the illustrated street windows. Keep flight on the main material
// so the high-resolution second sheet can wait until a landing.
const chain:Record<string,Finish>={
  farmacity:'chemist',farmaplus:'chemist',dr:'chemist',carrefour:'market',coto:'market',dia:'market',
  burger:'counter',mostaza:'counter',mcd:'counter',subway:'counter',grido:'gelato',freddo:'gelato',
  daniel:'gelato',loteria:'ticket',open:'kiosk',k365:'kiosk',jevi:'kiosk',res:'fiambres',laverap:'laundry',
  cafe:'coffee',starbucks:'coffee',havanna:'coffee',bonafide:'coffee',tienda:'coffee',correo:'lobby'
}
const alternate:Partial<Record<Finish,Finish>>={
  'vid-sports':'clothes','vid-tyres':'workshop','vid-motos':'bikes','vid-parts':'hardware',
  'vid-groom':'pets','vid-pub':'coffee','vid-tattoo':'salon','vid-clinic':'lobby','vid-keys':'hardware',
  'salon-rapido':'comedor',empanadas:'pizza',granja:'deli',fragrance:'chemist'
}
function glass(s:Sign,atlas:Atlas):Finish{
  if(s.trade)return alternate[s.trade]??s.trade
  if(s.brand&&chain[s.brand])return chain[s.brand]
  return s.site!==undefined&&atlas.places[s.site]?.[2]==='bank'?'bank':'lounge'
}

export function* flightStores(b:Batch,atlas:Atlas,cell:string,plates:Sign[],panes?:Displays){
  const rows=cells[cell]
  if(!rows)return
  for(let i=0;i<rows.length;i+=9){
    if(i&&i%288===0)yield
    const id=rows[i],site=id<0?-1:id
    const x=rows[i+1]/1000,z=rows[i+2]/1000,a=rows[i+3]/1000,width=rows[i+4]/1000,y=rows[i+5]/1000
    const [theme,ink,brand,trade,height,unbacked]=styles[rows[i+6]],h=height/1000
    const special=extra[id],name=special?.name??atlas.places[site]?.[3].split(' / ')[0]
    if(!name)continue
    const dx=Math.sin(a),dz=Math.cos(a),span=rows[i+7]/1000,door=rows[i+8]/1000
    const foundation=atlas.elevation?.height(x-dx*.56,z-dz*.56)
    b.foundation=foundation
    if(panes)panes.foundation=foundation
    const s:Sign={site,x,y,z,a,width,h,name,theme,ink,trade:trade||undefined,brand:brand||undefined,
      shopBay:[span,door],foundation,...special}
    plates.push(s)
    if(site>0&&(flightSuper(site,b,atlas,panes)||flightBranch(site,b,atlas,panes)))continue
    if(site===8390||s.returnOf===8390||site===8930||site===23476){
      const cx=x-dx*.56,cz=z-dz*.56
      beiroWindow(s.returnOf??site,span,
        (u,y,v,w,h,d,color,rx,rz)=>b.box(cx+u*dz+v*dx,y,cz-u*dx+v*dz,w,h,d,color,a,rx,rz),
        (u,y,v,w,h,k,flip)=>panes?.add(cx+u*dz+v*dx,y,cz-u*dx+v*dz,a,w,h,k,flip),true)
      continue
    }
    const club=clubsBySite.get(site)
    if(club?.air){
      clubFront(club,b,panes,plates,atlas,true,true)
      continue
    }
    if(s.cafe&&special?.cafeHeight!==undefined){
      const height=special.cafeHeight,cx=x-dx*.551,cz=z-dz*.551
      cafeFront(s.cafe,false,span,height?Math.min(4.2,height-.09):3.65,!height,
        (u,y,v,w,h,d,color,rx,rz)=>b.box(cx+u*dz+v*dx,y,cz-u*dx+v*dz,w,h,d,color,a,rx,rz),
        (u,y,v,w,h,d,color)=>b.oval(cx+u*dz+v*dx,y,cz-u*dx+v*dz,w,h,d,color,a),
        (u,y,v,w,h,k,flip)=>panes?.add(cx+u*dz+v*dx,y,cz-u*dx+v*dz,a,w,h,k,flip),
        ()=>{})
      continue
    }
    if(special?.branch){
      const [cx,cz,wall]=special.branch
      b.foundation=s.foundation=atlas.elevation?.height(cx,cz)
      if(panes)panes.foundation=s.foundation
      restaurantElevation(site,restaurantWalls[site][0],span,wall,{
        box:(u,y,v,w,h,d,color,rx,rz)=>b.box(cx+u*dz+v*dx,y,cz-u*dx+v*dz,w,h,d,color,a,rx,rz),
        panel:(u,y,v,w,h,k,flip)=>panes?.add(cx+u*dz+v*dx,y,cz-u*dx+v*dz,a,w,h,alternate[k]??k,flip),
        print:(u,y,v,w,h)=>panes?.add(cx+u*dz+v*dx,y,cz-u*dx+v*dz,a,w,h,'counter'),
        oval:()=>{},sign:()=>{}
      })
      continue
    }
    if((site===16906||site===26666)&&cell==='-32_-1'&&trade==='showroom'){
      const cx=x-dx*.56,cz=z-dz*.56
      beiroShowroom(site===16906,
        (u,y,v,w,h,d,color,rx,rz)=>b.box(cx+u*dz+v*dx,y,cz-u*dx+v*dz,w,h,d,color,a,rx,rz),
        (u,y,v,w,h,k,flip)=>panes?.add(cx+u*dz+v*dx,y,cz-u*dx+v*dz,a,w,h,k,flip),true)
      continue
    }
    if(site===37391&&height===481)continue // Interior tenant on the mall directory
    if(unbacked){
      // Match the shallow rear wall on parcels where the map has no solid.
      b.box(x-dx*1.441,1.825,z-dz*1.441,span,3.65,1.87,'#afa292',a)
    }
    const market=mercados.get(site)
    if(market){
      const cx=x-dx*.56,cz=z-dz*.56
      marketCorner(site,b,panes,true)
      marketElevation(market,span,y-.51,door,
        (u,y,v,w,h,d,color,rx,rz)=>b.box(cx+u*dz+v*dx,y,cz-u*dx+v*dz,w,h,d,color,a,rx,rz),
        (u,y,v,w,h,k,flip)=>panes?.add(cx+u*dz+v*dx,y,cz-u*dx+v*dz,a,w,h,k,flip),
        ()=>{},true)
      continue
    }
    const coffee=coffeeHouses.get(site)
    if(coffee){
      const cx=x-dx*.56,cz=z-dz*.56
      coffeeElevation(coffee,span,y-.51,door,
        (u,y,v,w,h,d,color,rx,rz)=>b.box(cx+u*dz+v*dx,y,cz-u*dx+v*dz,w,h,d,color,a,rx,rz),
        (u,y,v,w,h,k,flip)=>panes?.add(cx+u*dz+v*dx,y,cz-u*dx+v*dz,a,w,h,k,flip),
        (u,y,v,w,h,d,color)=>b.oval(cx+u*dz+v*dx,y,cz-u*dx+v*dz,w,h,d,color,a),true)
      continue
    }
    const pizza=height===910?pizzerias.get(site):undefined
    if(pizza){
      const cx=x-dx*.56,cz=z-dz*.56
      pizzaCornersAt(site,b,panes,true)
      pizzaElevation(pizza,span,pizzaTop(pizza,y-.51),door,
        (u,y,v,w,h,d,color,rx,rz)=>b.box(cx+u*dz+v*dx,y,cz-u*dx+v*dz,w,h,d,color,a,rx,rz),
        (u,y,v,w,h,k,flip)=>panes?.add(cx+u*dz+v*dx,y,cz-u*dx+v*dz,a,w,h,k,flip),
        ()=>{},true)
      continue
    }
    // The name plate sits 1.5 cm in front of its housing. For regular shops
    // a dark opening, the transom and a coloured stall riser read at speed.
    // Projecting art and unusual panels keep only their own backing.
    b.box(x-dx*.132,y,z-dz*.132,width+.041,h+.043,.234,theme,a)
    if(height!==910&&brand!=='dia'||s.art||s.detail||s.boedo)continue
    const high=y-h*.5-.161
    const opening=brand==='dia'?span:width
    const u=x-dx*.29,v=z-dz*.29
    if(brand==='dia')b.box(u,y,v,opening,1.049,.314,'#f2f2e9',a)
    b.box(u,.15+high*.5,v,opening,high,.17,'#3e515b',a)
    if(panes){
      const n=Math.max(1,Math.ceil(opening/3.24)),kind=s.returnOf===36608?'counter':glass(s,atlas)
      for(let j=0;j<n;j++){
        const q=opening*((j+.5)/n-.5)
        panes.add(x+q*dz-dx*.182,high*.5+.179,z-q*dx-dz*.182,a,opening/n-.045,high-.124,kind,!!((j+id)&1))
      }
    }
    b.box(x-dx*.161,.317,z-dz*.161,opening,.213,.141,theme,a)
    b.box(x-dx*.132,high+.139,z-dz*.132,opening,.087,.236,brand==='dia'?theme:'#aaada7',a)
    if(!s.returnOf&&Math.abs(door)+.45<opening*.5){
      const half=Math.min(.897,opening*.49-Math.abs(door))
      const cx=x+dz*door,cz=z-dx*door
      b.box(cx-dx*.113,.159+high*.5,cz-dz*.113,half*2,high-.082,.137,'#526a72',a)
      panes?.add(cx-dx*.035,high*.5+.156,cz-dz*.035,a,half*2-.07,high-.103,'entry',!!(id&1))
      for(const q of [door-half,door+half])
        b.box(x+q*dz-dx*.06,.174+high*.5,z-q*dx-dz*.06,.071,high-.069,.085,'#afa99f',a)
    }
  }
}
