import {frontageLink,frontageSearch} from './barrio.ts'
import {courtyardLink,courtyardSearch} from './courtyard-tour.ts'
import {villaLink,villaSearch} from './devoto-paseos.ts'
import {bakeryApproach,bakerySearch} from './panaderias.ts'
import {superPin,superSearch,superLink,superAliases} from './supermercados.ts'
import {bankPin,bankSides,officeLink,officeSearch} from './bancos.ts'
import {balconyLink,balconySearch,chivilcoyBay} from './balcones.ts'
import {clubLink,clubSearch,clubSite} from './clubes.ts'
import {marketTour,marketViews,visionCorner} from './mercados.ts'
import {coffeeHouses,coffeeTour,coffeeViews} from './cafeterias.ts'
import {pizzaTour,pizzaViews} from './pizzerias.ts'
import {shopIdentity,pharmacyNote,pharmacyStop} from './boticas.ts'
import {localLink,localSearch,localMatches} from './shop-register.ts'
import {devotoLink,devotoSearch} from './devoto-views.ts'
import {culturalSite,stageAlias,stageLink,stageSearch} from './carteleras.ts'
import {heritageLink,heritageSearch,heritageSite} from './patrimonio.ts'
import {dockIce,iceLink,iceSearch,sharedParlor} from './heladerias.ts'
import {schoolApproach} from './education-fronts.ts'
import {portalView} from './portales.ts'
import fittedGates from './colegio-views.json' with {type:'json'}
import {branchLinks,branchSite} from './restaurant-branches.ts'
import {restaurantApproach} from './restaurant-approaches.ts'
import {mansoStop,mansoStore} from './manso-shops.ts'
import {metroStops} from './metrobus-views.ts'
import {metroView,platforms,boarding} from './metrobus.ts'
import {streetCorners,atCorner} from './corners.ts'
import {charcasDoor} from './charcas.ts'
import {diagonalView,islandView} from './diagonal.ts'
import storeIndex from './store-index.json' with {type:'json'}
import installedSigns from './marquesinas.json' with {type:'json'}
import branchViews from './branch-views.json' with {type:'json'}
import roofStops from './roof-views.json' with {type:'json'}
import barrioStops from './barrio-views.json' with {type:'json'}
import {interiorLocation} from './upper-units.ts'
import {closeViews,detailView,detailRoute,detailAliases} from './close-views.ts'
import {districtSchools,schoolTitle,type SchoolPlan} from './education.ts'
import {notable} from './notables.ts'
import squares from './plaza-views.json' with {type:'json'}
import {rides} from './roundabouts.ts'
import stopAdjustments from './bay-offsets.json' with {type:'json'}
import vendors from './puesto-views.json' with {type:'json'}
import curbs from './colectivo-views.json' with {type:'json'}
import {access,portals,type Access} from './subte.ts'
import {railStops,type Railway} from './track.ts'

// Positions in the world are metres from the Obelisco. Survey polygons use
// half metres, detailed rooflines and shop fronts use quarter metres.
import {complete} from './stream-work.ts'
import {key,districtAt,contains} from './survey.ts'
export {SIZE,key,sector,decode,unpack,districtAt,contains,cityDistance} from './survey.ts'
export type Place=[number,number,string,string,string,number,...number[]]
export type District=[string,number,number,...number[]]
export type Way=[string,...number[]]
export type Area=[string,string,string,...number[]]
// Optional fields after the parcel key are residential flags and the
// verified trade door. Its low bit enables lettering on an unbranded bay.
// Working copies may carry the home profile at 13 and front garden
// depth in decimetres at 14. The stored survey records stay unchanged.
export type Front=[number,number,number,number,number,number,number,number,number,number,string,number?,number?,number?,number?]
// 0 stairs, 1 lift, 2 Metrobus, 3 flowers, 4 newsstand, 5 shelter,
 // 6 stop pole, 7 school crossing, 8 bicycle station.
export type Civic=[number,number,number,number,string,string]
// The last layer stores canopy inferred from aerial texture, separately
// from the city's measured trees and their species.
export type Tile=[number[][],Front[],number[][],number[][]?,number[][]?]
export type Skyline=[number,number,number[]][]
export type Campus=['state'|'private'|'infant',string,number,number,string,number]
export interface Atlas{
  corners?:import('./corners.ts').StreetRegister
  elevation?:import('./terrain').ElevationGrid
  port?:import('./estuary').Port
  homeHints?:Record<string,string>
  homeLifts?:Record<string,number[]>
  retailStart?:number
  // Original survey span followed by other pins on the same shopfront.
  branchWalls?:Record<number,[number,number,number,number,...number[]]>
  horizon?:Record<string,[string,string]>
  // Quarter-metre inner rings. Near keys are section indices in the
  // original tile. Distant keys are word offsets in the skyline stream.
  lightwells?:Record<string,Record<number,number[][]>>
  skyCourts?:Record<string,Record<number,number[][]>>
  courtRows?:Record<string,[number[],number[]]>
  courtFloors?:Record<string,number[][]>
  basins?:Record<number,import('./basins').Basin>
  islands?:Record<number,number[][]>
  treeBanks?:Record<string,number[][]>
  islandTrees?:Record<string,number[][]>
  fields?:import('./fields').PlayingFields
  walls?:Record<string,string>
  rooftops?:import('./roof-profile').RoofAtlas
  patios?:import('./patio-data').PatioAtlas
  buses?:import('./bus-service').Service[]
  busways?:number[][]
  plazas?:Record<string,[string,number,number,number,...number[]][]>
  motor?:import('./motor').MotorData
  fringe?:{paths:number[][];areas:number[][];buildings:number[][];trees:number[][];housing:number[]}
  schoolViews?:Record<number,[number,number,number,number]>
  schoolFacades?:Record<number,SchoolPlan>
  // Alternating footprint index and school id in the same survey cell.
  schoolWings?:Record<string,number[]>
  schoolProperties?:Record<string,number>
  // Triples of source tree record and fitted pavement position in decimetres.
  treeRows?:Record<string,number[]>
  treeCurbs?:Record<string,number[]>
  groves?:Record<string,string>
  schools:Record<number,Campus>
  redirects:Record<number,number>
  hints:Record<number,[number,number,number]>
  posted:Record<number,number>
  profiles:number[][]
  rail:Railway[]
  trackside?:import('./track').Trackside
  civic:Record<string,Civic[]>;signals:[number,number][]
  names:string[];kinds:string[];places:Place[];districts:District[]
  roads:number[][];blocks:number[][];parks:number[][];tiles:number[][]
  ways:Way[];areas:Area[];grounds:[string,number,number,number,number][]
}
// Inverse of scripts/geo.py. Street View headings use geographic north.
export function streetURL(x:number,z:number,yaw:number,pitch:number){
  const rotation=-2.86*Math.PI/180
  const cos=Math.cos(rotation),sin=Math.sin(rotation)
  const lon=-58.38157+(cos*x-sin*z)/91720
  const lat=-34.603734-(sin*x+cos*z)/110940
  const args=new URLSearchParams({
    api:'1',map_action:'pano',viewpoint:lat.toFixed(6)+','+lon.toFixed(6),
    heading:String((Math.round((yaw+rotation)*180/Math.PI)%360+360)%360),
    pitch:String(Math.round(pitch*180/Math.PI)),fov:'81'
  })
  return 'https://www.google.com/maps/@?'+args
}
export function simplify(s:string){
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\b(avenida|av|calle)\b\.?/g,'').replace(/[^a-z0-9]+/g,' ').trim()
}
export function title(str:string){
  str=str.replace(/^AV\.(?=\S)/,'AV. ')
  return str===str.toLocaleUpperCase('es')?str.toLocaleLowerCase('es').replace(/(^|[\s-])\p{L}/gu,s=>s.toLocaleUpperCase('es')).replace(/ (De|Del|La|Los|En|Y) /g,s=>s.toLowerCase()):str
}
export interface Destination{x:number;z:number;label:string;note:string;yaw?:number;site?:number;road?:number;entrance?:number;eye?:number;arrivalKmh?:number;lookout?:string;schoolTour?:boolean;shopTour?:string;cornerTour?:string;airport?:boolean;park?:boolean;train?:[number,number];trainCode?:string;bus?:import('./bus-service').BusView;view?:[number,number,number,number]}
// Reproducible views from the scenery guide. Store the camera, not a
// synthetic address or another landmark in the measured directory.
const viewpoints:[number,number,number,number,number,string][]=[
  [-2531,-1757,-0.52,0.163,6,"Santa Fe 3200"],
  [-1649,-1586,1.98,-0.05,9,"Pueyrredón 1800"],
  [-692.5,-1558.5,0.44,-0.14,12,"Callao 1700"],
  [-4369.5,1524.5,-2.79,-0.117,10,"La Plata 400"],
  [-6509,-4744,-1.218,0.084,11,"Cabildo 1900"],
  [-257,599,-1.755,0.178,7,"Av. de Mayo 1240"],
  [304,1540,-1.72,0.135,5,"Independencia 800"],
  [-4298.5,-361,-2.07,0.27,7.5,"Corrientes 4500"],
  [193,-132.5,-1.99,0.22,5,"Lavalle 900"],
  [700,2594,-1.86,0.088,7,"Caseros 500"],
  [-419.5,-1650,-1.245,0.23,5,"Alvear 1700"],
  [-10410,-792,-0.28,0.22,4,"Cuenca 3100"],
  [-6850,-4980,0.34,-0.772,82,"Belgrano"],
  [-4287,-362,2.4,-0.645,55,"Almagro"],
  [-754,-1494,-0.62,-0.785,68,"Recoleta"],
  [-9804,1005,-0.11,-0.755,54,"Villa Santa Rita"],
  [1,-343,-3.14,-0.495,202,"Obelisco y 9 de Julio"],
  [1652,3345,-2.331,-0.5,224,"La Bombonera"],
  [-6227,-6460,0.75,-0.593,310,"El Monumental"],
  [2200,1200,-0.741,-0.56,700,"Diques de Puerto Madero"],
  [1220,-2100,-2.635,-0.599,970,"Retiro y el puerto"],
  [-7000,1700,-1.57,-0.934,1400,"Flores al oeste"],
  [-12700,-700,1.36,-0.741,2150,"Desde Villa Devoto"],
  [-5720,7650,0.384,-0.597,3100,"Sur de Buenos Aires"],
  [1512,-2164,.86,-.286,106,"Puerto Nuevo · Dársena B"],
  [1459,184,0,-.122,35,"Dique 4 · Amarras"],
  [1377.6,154,.681,.363,1.75,"Corbeta Uruguay · Dique 4"],
  [1493,241,.709,.246,1.75,"Grúas de Puerto Madero"],
  [1402.85,595,2.547,.349,1.75,"Fragata Presidente Sarmiento · Dique 3"],
  [1514,794,-.14,-.22,57,"Puente de la Mujer · Dique 3"],
  [1614,1122,-.84,-.51,114,"Dique 2 · Azucena Villaflor"],
  [2240,3700,.462,-.446,138,"La Boca · Desembocadura del Riachuelo"],
  [-2697,-92,0,.813,1.75,"Abasto · Reloj"],
  [-2696.875,-99,0,.155,1.75,"Abasto · Av. Corrientes 3247"],
  [-2653,-50,-.49,-.35,48,"Abasto · Cinco naves"],
  [-2789,-86,.946,-.53,88,"Abasto · Bóvedas desde Agüero"]
]
// Sight lines across the escarpment and the southern slopes. Show the
// change over 100 m along the direction of view, using the actual game grid.
const inclines:[number,number,number,number,string][]=[
  [978.99,-27.45,-1.5987,0.034,'Av. Corrientes 300'],
  [-514.43,-1735.28,0.866,-0.067,'Av. Callao 1900'],
  [-96,-1588.89,-2.6894,0.034,'Libertad 1500'],
  [-5295.5,-4389.32,0.7299,-0.067,'Av. Federico Lacroze 1900'],
  [-5480.58,-4652.33,0.9948,-0.067,'Zabala 1700'],
  [-5818.59,-5040.23,-2.148,0.034,'La Pampa 1700'],
  [1131,2049.87,-1.5784,0.034,'Av. San Juan 200'],
  [-7562.15,3484.31,-2.2306,-0.067,'Gregorio de Laferrere 2800']
]
export function gradeViews(data:Atlas){
  const ground=data.elevation
  return inclines.map(([x,z,yaw,pitch,label],i)=>{
    const id='G'+String(i+1).padStart(2,'0')
    const grade=ground?ground.height(x+100*Math.sin(yaw),z-100*Math.cos(yaw))-ground.height(x,z):0
    const note=id+(ground?' · '+(grade>0?'Sube ':'Baja ')+Math.abs(grade).toFixed(1)+' m en 100 m':' · Pendientes')
    const item:Destination={lookout:id,x,z,eye:1.75,yaw,label,view:[x,z,yaw,pitch],note}
    return {id,item}
  })
}

export const terminalViews: {id:string;item:Destination}[]=[
  {id:'T26F',item:{x:-55.2,z:2681.4,yaw:2.991,eye:1.75,lookout:'T26F',
    label:'Constitución · Av. Brasil',note:'T26F · Fachada de la estación',view:[-62.63,2639.48,2.991,.248]}},
  {id:'T27F',item:{x:722.16,z:-1342.92,yaw:-.745,eye:1.75,lookout:'T27F',
    label:'Retiro Mitre · Ramos Mejía',note:'T27F · Fachada de la estación',view:[750.31,-1311.43,-.745,.231]}}
]
export const lookouts=viewpoints.map(([x,z,yaw,pitch,eye,label],i)=>{
  const id='V'+String(i+1).padStart(2,'0')
  const item:Destination={lookout:id,x,z,eye,yaw,label,view:[x,z,yaw,pitch],note:id+' · '+eye+' m'}
  return {id,item}
})
type RoofStop=[string,string,number[],number[]]
export const roofViews=(roofStops as RoofStop[]).flatMap(([label,barrio,above,street],i)=>
  [above,street].map(([x,z,yaw,pitch,eye],side)=>{
    const id='J'+String(i+1).padStart(2,'0')+(side?'P':'')
    const note=id+' · '+barrio+' · '+(side?'Street':eye+' m')
    const item:Destination={lookout:id,x,z,eye,yaw,label,view:[x,z,yaw,pitch],note}
    return {id,item,barrio,street:!!side}
  }))
const poolStops:[string,string,string,number,number,number,number,number][]=[
  ['Y01','Aimé Painé · Dos piletas','Puerto Madero',1776,1598,-0.042,-1.019,103],
  ['Y02','Aimé Painé · Jardín central','Puerto Madero',1779,1523,-0.396,-0.04,1.75],
  ['Y03','Juana Manso · Solárium','Puerto Madero',1690,970,-0.526,-1.037,108],
  ['Y04','Juana Manso · Borde de pileta','Puerto Madero',1660,920,-0.445,-0.116,1.75],
  ['Y05','Parque Norte · Vista aérea','Belgrano',-4432,-6466,-0.46,-0.86,170],
  ['Y06','Parque Norte · Pasarelas','Belgrano',-4536,-6618,0.029,0.01,1.75],
  ['Y07','Parque Olímpico · Natatorio','Villa Soldati',-5990,7375,0.15,-0.53,69],
  ['Y08','Natatorio · Partida','Villa Soldati',-6029,7274,1.81,0.063,1.75],
  ['Y09','Natatorio · Interior','Villa Soldati',-5948,7300,-1.08,-0.32,10],
  ['Y10','Natatorio · Saltos','Villa Soldati',-5961,7263,2.21,0.15,1.75],
  ['Y11','Aimé Painé · Patio sur','Puerto Madero',1781.6,1554.73,-2.35,-0.074,1.75],
  ['Y12','Juana Manso · Jardín','Puerto Madero',1655,926,-0.065,-0.076,1.75],
]
const lakeStops:typeof poolStops=[
  ['Y13','Lago del Rosedal · Isla oeste','Palermo',-3134,-3829,-0.687,-0.849,98],
  ['Y14','Lago del Rosedal · Isla este','Palermo',-2929,-3686,-0.137,-0.915,111],
  ['Y15','Jardín Japonés · Lago Shigaken','Palermo',-2374,-3188,-0.026,-0.864,142],
  ['Y16','Lago de Regatas · Islas','Palermo',-4332,-5032,-0.391,-0.78,213],
  ['Y17','Lago del Planetario','Palermo',-2470,-3905,-0.087,-0.292,9],
  ['Y18','Lago Victoria Ocampo','Palermo',-2496,-3520,-1.525,-0.652,101],
]
const sportStops:typeof poolStops=[
  ['AT01','Parque Olímpico · Pabellones','Villa Soldati',-5486,7507,-1.628,-0.83,320],
  ['AT02','Parque Olímpico · Pista principal','Villa Soldati',-5728.79,7399.88,-0.104,-0.075,1.75],
  ['AT03','Parque Olímpico · Hockey','Villa Soldati',-5917,7839,-0.11,-0.935,154],
  ['AT04','Parque Olímpico · Galería','Villa Soldati',-5840,7492,3.043,0.023,1.75],
  ['AT05','CeNARD · Pistas','Núñez',-6358,-6608,-0.514,-0.795,282],
  ['AT06','CeNARD · Delfo Cabrera','Núñez',-6394.84,-6815.1,0.627,-0.091,1.75],
  ['AT07','Parque Chacabuco · Pista','Parque Chacabuco',-5918,3381,-0.344,-0.886,179],
  ['AT08','Hipódromo de Palermo · Óvalos','Palermo',-3751,-4147,-0.78,-0.984,538],
  ['AT09','Golf · Juan Bautista Segura','Palermo',-4846,-4897,0.124,-1.006,487],
  ['AT10','Golf · Hoyo 1','Palermo',-4697,-5606,-0.662,-0.165,3.22],
  ['AT11','Golf · José Jurado','Villa Lugano',-7361,8073,-0.337,-0.668,26],
  ['AT12','Golf · Club Ciudad','Núñez',-6477,-7319,-0.876,-0.446,29],
  ['AT13','Hipódromo de Palermo · Recta','Palermo',-4685,-4744,2.212,-0.117,7],
  ['AT14','Hipódromo de Palermo · Tribunas','Palermo',-3776,-4133,-0.943,-0.328,48],
  ['AT15','Parque Olímpico · Pista auxiliar','Villa Soldati',-5782.66,7643.77,3.047,-0.071,1.75],
  ['AT16','CeNARD · Osvaldo Suárez','Núñez',-6281.109,-7106.24,-2.399,-0.095,1.75],
  ['AT17','Golf · Círculo Policía Federal','Núñez',-6621,-8132,-0.475,-0.848,152],
  ['AT18','Golf · José Jurado aéreo','Villa Lugano',-7660,8294,0.661,-0.908,476],
  ['AT19','Parque Chacabuco · Andarivel','Parque Chacabuco',-5932.9,3251.3,0.939,-0.081,1.75],
  ['AT20','Parque Sarmiento · Pista','Saavedra',-10442,-5661,-0.577,-0.91,194],
]
function parkView([id,label,barrio,x,z,yaw,pitch,eye]:typeof poolStops[number]){
  const note=id+' · '+barrio+' · '+(eye===1.75&&id.startsWith('Y')?'Poolside':eye+' m')
  const item:Destination={lookout:id,x,z,eye,yaw,label,view:[x,z,yaw,pitch],note}
  return {id,item,terms:simplify(label+' '+barrio)}
}
export const poolViews=poolStops.map(parkView)
export const lakeViews=lakeStops.map(parkView)
export const sportViews=sportStops.map(parkView)
const groveStops:typeof poolStops=[
  ['AR01','Av. Melián · Tipas','Belgrano',-7678.26,-4262.01,2.441,.197,1.75],
  ['AR02','Diagonal Norte · Jacarandás','San Nicolás',381.2,272.6,-.934,-.034,11],
  ['AR03','Parque Los Andes · Jacarandás','Chacarita',-6418,-1838,-.52,-.23,22],
  ['AR04','Plaza Irán · Palmeras','Palermo',-2493,-3537,.23,.363,1.75],
  ['AR05','El Rosedal · Palmeras','Palermo',-2924,-3691,-.31,.085,7.3],
  ['AR06','Parque Las Heras · Palos borrachos','Palermo',-2252,-2244,1.064,.292,1.75],
  ['AR07','Barrancas de Belgrano · Gomero','Belgrano',-6090,-5222,-.94,.373,1.75],
  ['AR08','Parque Centenario · Plátanos','Caballito',-4880,181,-2.1,.279,1.75],
  ['AR09','Parque Patricios · Tipas','Parque Patricios',-2619,3685,.21,.33,1.75],
  ['AR10','José P. Tamborini · Plátanos','Núñez',-7662.08,-5866.52,1.083,.147,1.75],
  ['AR11','Llerena · Plátanos','Parque Chas',-8480.83,-2419.81,.88,.167,1.75],
  ['AR12','Mujeres Argentinas · Plátanos','Puerto Madero',1854,585,.754,.27,3.8],
  ['AR13','El Rosedal · Desde el lago','Palermo',-3098,-3591,-.078,-.758,174],
  ['AR14','Parque Los Andes · Flores','Chacarita',-6365,-1800,-.593,-.728,112],
  ['AR15','Av. Melián · Desde arriba','Belgrano',-7808,-4393,2.446,-.861,135],
  ['AR16','Parque Centenario · El lago','Caballito',-4810,382,-.348,-.942,266],
]
export const groveViews=groveStops.map(parkView)
export const metroViews=metroStops.map(parkView)
type BarrioStop=[string,string,number[],number[],string,number[]]
export const barrioViews=(barrioStops as BarrioStop[]).flatMap(([name,street,door,roof,park,plaza],i)=>
  [door,roof,plaza].map(([x,z,yaw,pitch,eye],k)=>{
    const id='BA'+String(i+1).padStart(2,'0')+['','T','P'][k]
    const label=k===2?park:street
    const note=id+' · '+name+' · '+['Street','Rooftops','Park'][k]
    const item:Destination={lookout:id,x,z,eye,yaw,label,view:[x,z,yaw,pitch],note}
    return {id,item,kind:k,terms:simplify(name)}
  }))
// Non-cadastral viewpoints at road level. The optional final height keeps
// the camera above a viaduct when the explorer is set to Street.
type Curb=[number,number,string,string,number,number,number,number,number,number,number]
export const busViews=(curbs as Curb[]).map(([id,line,to,barrio,part,stop,x,z,u,v,yaw])=>{
  const item:Destination={x,z,label:'Línea '+line+' · '+to,note:'Colectivo · '+barrio,yaw,
    bus:[id,part,stop],view:[u,v,yaw,-.015]}
  return {id:'BUS'+id,item,line,barrio:simplify(barrio),end:simplify(to)}
})
type Vendor=[string,number,number,number,number,number,string]
export const stallViews=(vendors as Vendor[]).map(([id,k,u,v,t,along,barrio])=>{
  const x=u/4,z=v/4,a=t/1000,d=4.55,c=Math.cos(a),s=Math.sin(a)
  const label=k===3?'Puesto de flores':'Puesto de diarios'
  const yaw=-a-Math.atan2(along,d)
  const item:Destination={x,z,label:label+' · '+barrio,lookout:id,eye:1.75,yaw,
    note:id+' · Approximate position',view:[x+d*s+along*c,z+d*c-along*s,yaw,-.084]}
  return {id,item,terms:simplify(label+' '+barrio+(k===3?' florista':' revistas canillita'))}
})
export const carouselViews=rides.map(({id,label,x,z,yaw,distance,aliases,barrio,tall,open})=>{
  const item:Destination={label,note:id+' · '+barrio,x,z,yaw,
    view:[x-distance*Math.sin(yaw),z+distance*Math.cos(yaw),yaw,tall?.185:open?-.036:.067]}
  return {id,item,terms:simplify(label+' '+aliases+' '+barrio)}
})
const highwayStops:[string,string,string,number,number,number,number,number,number,number,number][]=[
  ['Puente Alsina','Ezequiel Demonty · Nueva Pompeya','Puente Valentín Alsina Puente Ezequiel Demonty',-3523.7,6025,-2.99,-3504,5902,-2.975,0.182,1.88],
  ['Puente Nicolás Avellaneda','La Boca · Dock Sud','Puente Nuevo Nicolás Avellaneda',2175,3917,2.37,2113.5,3856.5,2.395,0.132,28.48],
  ['Autopista 25 de Mayo','Centro · Constitución','AU1 AU 25 de Mayo Nudo 9 de Julio',-145,2124,1.6,-351.1,2122.9,1.601,0.125,11.35],
  ['Paseo del Bajo','Puerto Madero · Corredor de camiones','Paseo del Bajo Raúl Alfonsín',1316,510,-3.115,1311,412,-3.115,-0.241,5.72],
  ['Autopista Frondizi','Barracas · Salida La Boca','Autopista Presidente Arturo Frondizi AU 9 de Julio Sur',320,4365,-0.118,327.2,4470.1,-0.118,0.102,11.5],
  ['Autopista Illia','Retiro · Avenida Castillo','Autopista Arturo Illia AU Illia',-785,-3062,2.272,-869,-3141.7,2.272,0.108,2.88],
  ['Av. Leopoldo Lugones','Ciudad Universitaria · Aeroparque','Avenida Lugones',-4752,-6256,2.194,-4837.1,-6331.8,2.194,0.134,2.91],
  ['Av. General Paz','Acceso Norte · Olivos y Tigre','Avenida General Paz Gral Paz',-7320,-8050,-1.753,-7260.1,-8068.2,-1.753,0.123,11.43],
  ['Autopista Dellepiane','Terminal Dellepiane','Autopista Teniente General Luis Dellepiane AU Dellepiane',-8253,5200,0.413,-8299.9,5302,0.413,0.124,2.91],
  ['Autopista Perito Moreno','Salida Villa Luro','AU6 AU Perito Moreno',-10560,3226,-0.514,-10507.9,3318.6,-0.514,0.128,11.39],
  ['Av. Intendente Cantilo','Parque Norte · Ciudad Universitaria','Avenida Cantilo',-4736,-6316,-0.931,-4676.3,-6272.6,-0.931,0.121,2.91],
  ['Autopista Buenos Aires – La Plata','Puerto Madero · Costanera Sur','AU Buenos Aires La Plata Autopista Doctor Ricardo Balbín',1846,2572,-0.875,1913.3,2630.6,-0.875,0.124,11.35],
]
export const roadViews=highwayStops.map(([label,note,alias,x,z,yaw,u,v,a,pitch,eye],i)=>{
  const id='H'+String(i+1).padStart(2,'0')
  const item:Destination={x,z,yaw,label,note:id+' · '+note,view:[u,v,a,pitch],eye}
  return {id,item,name:simplify(label),alias:simplify(alias)}
})
const airportStops:[string,string,string,number,number,number,number,number,number,number,number][]=[
  ['AEP','Aeroparque Jorge Newbery','Costanera Norte',-2767.14,-5277.8,0.81,-2908.98,-5330.3,1.4108,-0.188,31],
  ['AEP1','Aeroparque · Partidas','Terminal de pasajeros',-2745.27,-5443.82,3.73,-2738.3,-5484.82,3.3228,0.113,1.75],
  ['AEP2','Aeroparque · Torre de control','Plataforma',-2489.68,-5196.21,0.645,-2531.24,-5147.38,0.4638,0.161,13.8],
  ['AEP3','Aeroparque · Embarque','Mangas y aviones',-2683.74,-5279.06,2.17,-2755.35,-5285.21,1.8228,0.031,7.95],
  ['AEP4','Aeroparque · Hangares','Aerolíneas Argentinas',-2742.1,-4680.62,3.837,-2695.34,-4743.05,3.7728,0.006,11.2],
  ['AEP5','Aeroparque · Pista 13/31','Cabecera norte',-3680.84,-5680.92,2.214,-3813.91,-5776.82,2.2218,-0.117,19],
]
export const airportViews=airportStops.map(([id,label,note,x,z,yaw,u,v,a,pitch,eye])=>{
  const item:Destination={label,note:id+' · '+note,x,z,yaw,view:[u,v,a,pitch],eye,airport:true}
  return {id,item}
})
export function primaryHeading(school?:Campus){
  if(!school?.[1])return ''
  const [,,number,district]=school
  return (number?'ESCUELA Nº '+number:'ESCUELA PRIMARIA')+(district?'  ·  D.E. '+district:'')
}
export function schoolNames(name:string,school?:Campus){
  const names=name.replace('DESCUB- RIENDO','DESCUB-RIENDO').split(' / ')
  function score(s:string){
    if(/^ENS\b/.test(s))return -3
    if(/^ESC\.? TEC\b/.test(s))return -2
    return /^(PROGRAMA |CURSOS |CENTRO EDUCATIVO DE NIVEL|CENTRO ACTIVIDADES)/i.test(s)?2:
      /^(COLEGIO|INSTITUTO|ESC\.|ESCUELA|LICEO|JARD[IÍ]N)/i.test(s)?0:1
  }
  if(school?.[1]){
    names.splice(school[5],1)
    return [school[1],...names.sort((a,b)=>score(a)-score(b))]
  }
  return names.sort((a,b)=>score(a)-score(b))
}
export function nearbyAddress(data:Atlas,id:number){
  const hint=data.hints?.[id]
  if(!hint)return ''
  const [road,n,cross]=hint
  return title(data.names[road])+(n?' '+n:cross>=0?' y '+title(data.names[cross]):'')
}
// Imported map pins sometimes use the city's default coordinates. Preserve
// the source records for audits but never advertise them on the monument.
export function activeListing(p:Place){
  if(/^cerrado permanentemente$/i.test(p[3]))return false
  if(p[5]===3&&Math.hypot(p[0],p[1])<47)return false
  if(p[5]===3&&/^Ovelisco\. 9\./i.test(p[3]))return false
  return true
}
export function unsignedFuel(p:Place){
  return p[2]==='fuel'&&p[3]==='Bandera Blanca'
}
function corrientesCorner(label:string):Destination{
  return {x:73.5,z:10,yaw:2.356,entrance:13,label,note:"McDonald’s · Av. Corrientes 992 · Carlos Pellegrini",view:[60,-3,2.18,.298]}
}
// The same restaurant has entrances on the avenue and the promenade.
export function dockRestaurant(p:Place){
  if(p[0]===1404&&p[1]===915&&p[3]==='Macdonal Puerto Madero Buenos')return 'Dique 3'
  if(p[0]===1391&&p[1]===910&&p[3]==="McDonald's")return 'Alicia Moreau de Justo'
}
export function floatingMuseum(p:Place){
  if(p[2]!=='museum')return
  if(p[0]===1403&&p[1]===122&&/Corbeta/.test(p[3]))return lookouts[26].item
  if(p[0]===1429&&p[1]===652&&/Fragata/.test(p[3]))return lookouts[28].item
}
// Direct links and Explore must resolve closures and superseded addresses
// the same way. These numbers identify one release of the city directory.
export function listedSite(data:Atlas,number:number){
  const id=branchSite(data,data.redirects[number]??number)
  const p=data.places[id]
  const branch=bankPin(data,id)??superPin(data,id)
  if(branch)return branch
  const venue=dockIce(data,id)??sharedParlor(data,id)??heritageSite(data,id)??culturalSite(data,id)
  if(venue)return venue
  // The curved pizza window and its neighbour advertise the same café.
  if((id===26590||id===30078)&&data.places[30078]?.[3]==='Misión Plaza')return devotoLink('VD19')
  if(id===26591&&p?.[4]==='Nueva York 4020')return devotoLink('VD18')
  if(id===3356&&p?.[4]==='Bahía Blanca 4025')return devotoLink('VD04')
  // Resolve the original restaurant bookmark to Madero Harbour.
  if(id===42403&&mansoStore(data,id)&&data.places[32709]?.[4]==='Juana Manso 1890')return atSite(data,32709)
  const onManso=mansoStop(data,id)
  if(onManso)return onManso
  // The second directory record is on Constitución, behind the same school.
  if(id===25363&&p?.[4]==='Cochabamba 1414')return detailView('D10')
  if(id===31142&&p?.[6]===-45911&&p[7]===-1428)return {...atSite(data,id),...chivilcoyBay(1)}
  if(id===16721&&p?.[6]===-51741&&p[7]===1142)return {...atSite(data,id),...visionCorner}
  if(p?.[5]===1)return colegioGate(data,id)??atSite(data,id)
  if(p&&activeListing(p))return clubSite(data,id)??restaurantApproach(data,id)??atSite(data,id)
}
// The public entrance can be off centre by more than a classroom. Keep
// atSite in the original quarter-metre frame for tile and address tools.
const fitted=fittedGates as Record<number,number[]>
export function colegioGate(data:Atlas,id:number,query=''):Destination|undefined{
  const row=fitted[id],p=data.places[id]
  if(!p||p[5]!==1)return
  if(!row)return portalView(data,atSite(data,id,query),false)
  if(Math.hypot(row[0]-p[6]/4,row[1]-p[7]/4)>14)return
  const [x,z,u,v,yaw,pitch]=row
  const raw=atSite(data,id,query)
  return {...raw,x,z,yaw,view:[u,v,yaw,pitch],note:id===1207?raw.note+' · Side wall, entrance unverified':raw.note}
}
export function schoolAbove(data:Atlas,id:number){
  if(data.places[id]?.[5]===1)return portalView(data,atSite(data,id),true,fitted[id])
}
export function siteLink(data:Atlas,hash:string){
  if(/^#ba\d\d[tp]?$/i.test(hash))return barrioViews.find(p=>p.id===hash.slice(1).toUpperCase())?.item
  const school=hash.match(/^#p(\d{1,5})a$/i)
  if(school)return schoolAbove(data,+school[1])
  if(/^#he\d\d$/i.test(hash))return iceLink(hash.slice(1))
  if(/^#pa\d{3}$/i.test(hash))return heritageLink(hash.slice(1))
  if(/^#sm\d{3}a?$/i.test(hash))return superLink(hash.slice(1))
  if(/^#bc\d{3}a?$/i.test(hash))return officeLink(hash.slice(1))
  if(/^#bl\d{3}a?$/i.test(hash))return balconyLink(hash.slice(1))
  if(/^#cb\d{3}a?$/i.test(hash))return clubLink(hash.slice(1))
  if(/^#ct\d{3}$/i.test(hash))return stageLink(hash.slice(1))
  if(/^#pm\d\dc?$/i.test(hash))return courtyardLink(hash.slice(1))
  if(/^#vd\d\d$/i.test(hash))return devotoLink(hash.slice(1))
  if(/^#dv\d{3}[ar]?$/i.test(hash))return villaLink(hash.slice(1))
  if(/^#lc\d{3}$/i.test(hash))return localLink(hash.slice(1))
  if(/^#(?:f\d\dl?|q\d{3}|ph\d{3}a?)$/i.test(hash))return frontageLink(data,hash.slice(1))
  if(/^#mb\d\d$/i.test(hash))return metroViews.find(p=>p.id===hash.slice(1).toUpperCase())?.item
  if(/^#ar\d\d$/i.test(hash))return groveViews.find(p=>p.id===hash.slice(1).toUpperCase())?.item
  const pin=hash.match(/^#p(\d{1,5})$/i)
  if(pin)return listedSite(data,+pin[1])
}
export function atSite(data:Atlas,id:number,query=''):Destination{
  const p=data.places[id]
  const [x,z,kind,name,address,,ax,az,heading]=p
  const bank=query&&bankPin(data,id)
  if(bank)return bank
  const store=superPin(data,id)
  if(store&&(query||store.x===ax/4&&store.z===az/4))return store
  // Keep unqualified school records in the original survey frame.
  // Search and direct links resolve the fitted public entrance separately.
  const venue=dockIce(data,id)??sharedParlor(data,id)??(kind!=='school'||query?heritageSite(data,id,query):undefined)??culturalSite(data,id)
  if(venue)return ax===undefined?venue:{...venue,x:ax/4,z:az/4}
  if((id===26590||id===30078)&&data.places[30078]?.[3]==='Misión Plaza')return {...devotoLink('VD19')!,x:ax/4,z:az/4}
  if(id===26591&&address==='Nueva York 4020')return {...devotoLink('VD18')!,x:ax/4,z:az/4}
  // Keep the incoming tile coordinates for the raw directory API. P links
  // and Explore use the fitted door and deduplicate the branch descriptions.
  const restaurant=restaurantApproach(data,branchSite(data,id))
  if(restaurant&&ax!==undefined)return {...restaurant,x:ax/4,z:az/4}
  const onManso=mansoStop(data,id)
  if(onManso)return {...onManso,site:id,x:ax/4,z:az/4}
  if(id===867&&address==='Cochabamba 1414')return {...detailView('D10')}
  const diagonal=diagonalView(id,x,z)
  if(diagonal)return {x:ax/4,z:az/4,site:id,label:name,note:address,yaw:diagonal[2],view:diagonal}
  const charcas=charcasDoor(id,ax,az)
  if(charcas)return {...charcas,label:title(name),note:address||'Charcas · Recoleta',site:id}
  // The municipal frontage point for the school falls on the chapel.
  if(id===942&&name.includes('DILLON'))return {x:ax/4,z:az/4,yaw:1.279,
    label:'Instituto Monseñor Dillon',note:'Almirante F. J. Seguí 863 · Caballito',site:id}
  if(ax===294&&az===40&&name==="McDonald's")return {...corrientesCorner("McDonald’s"),site:id}
  const ship=data.port&&floatingMuseum(p)
  // Retain the directory's street pin while the view faces the hull.
  if(ship)return {...ship,x:ax/4,z:az/4,site:id}
  const side=dockRestaurant(p)
  if(side)return {x:ax/4,z:az/4,label:"McDonald’s",note:'Puerto Madero · '+side,site:id,yaw:-heading/1000}
  const hint=nearbyAddress(data,id)
  const base=hint?'Near '+hint:address||kind.replaceAll('_',' ')
  const interior=interiorLocation(p)
  if(interior==='Abasto Shopping'){
    const front=lookouts[33].item
    return {x:ax===undefined?x:ax/4,z:az===undefined?z:az/4,yaw:front.yaw,view:front.view,site:id,label:title(name),note:'Abasto Shopping · Entrada por Corrientes 3247'}
  }
  const note=interior?interior+' · Interior · '+address:p[5]>=5?base+(p[5]===5?' · Survey match':' · Municipal directory'):
    p[11]?base+' · Approximate entrance':ax===undefined&&p[5]!==4?base+' · Map location':base
  const bar=notable.get(id)
  if(bar)return {x:ax===undefined?x:ax/4,z:az===undefined?z:az/4,label:bar[2],note:'Bar notable · '+note,site:id,yaw:heading===undefined?undefined:-heading/1000}
  if(kind==='pharmacy'&&ax!==undefined&&(shopIdentity(id,name)!==name||pharmacyNote(id,note)!==note))
    return {x:ax/4,z:az/4,label:shopIdentity(id,name),note:pharmacyNote(id,note),site:id,yaw:-heading/1000}
  const names=p[5]===1?schoolNames(name,data.schools?.[id]):[name.split(' / ')[0]]
  let selection=query&&names.find(n=>simplify(n)===query)||query&&names.find(n=>simplify(n).includes(query))||names[0]
  if(p[5]===1)selection=selection.replace(/^[- ]+/,'')
  if(id===37391&&name==='Havanna Shopping Devoto')return {x:ax/4,z:az/4,site:id,label:name,
    note:'Interior · Devoto Shopping · Entrada peatonal por Desaguadero',yaw:coffeeViews[id][2],view:coffeeViews[id]}
  if(id===31142&&ax===-45911&&az===-1428){
    const pin=chivilcoyBay(1)
    const view=bakeryApproach(id,pin.x*4,pin.z*4,heading)!
    return {...(query?pin:{x:ax/4,z:az/4}),site:id,label:title(name),note,yaw:view[2],view}
  }
  if(id===16721&&ax===-51741&&az===1142)return {...(query?visionCorner:{x:ax/4,z:az/4}),site:id,label:name,note,
    yaw:marketViews[id][2],view:marketViews[id]}
  selection=coffeeHouses.get(id)?.name??selection
  const approach=marketViews[id]??coffeeViews[id]??schoolApproach[id]??pizzaViews[id]??bakeryApproach(id,ax,az,heading)
  if(approach&&ax!==undefined&&Math.hypot(approach[0]-ax/4,approach[1]-az/4)<16)
    return {x:ax/4,z:az/4,label:title(selection),note,site:id,yaw:approach[2],view:approach}
  return {x:ax===undefined?x:ax/4,z:az===undefined?z:az/4,label:unsignedFuel(p)?'Estación de servicio':title(selection),note,site:id,yaw:heading===undefined?undefined:-heading/1000}
}
export function streetPoint(data:Atlas,p:number[],n?:number):Destination{
  const [id,,low,high]=p
  const t=n===undefined||low===high?.5:(n-low)/(high-low)
  let length=0
  for(let i=8;i<p.length;i+=2)length+=Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1])
  let remaining=t*length
  for(let i=8;i<p.length;i+=2){
    const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z
    const d=Math.hypot(dx,dz)||1
    if(remaining<=d||i+2===p.length)return {
      x:(x+dx*remaining/d)/2,z:(z+dz*remaining/d)/2,yaw:Math.atan2(dx,-dz),
      label:title(data.names[id])+(n!==undefined?' '+n:''),note:n!==undefined?'Approximate · street range':low?low+' – '+high:'Street',road:id}
    remaining-=d
  }
  throw new Error('Invalid street geometry')
}
// Each record in a street's sorted number index holds number, x, z, outward
// normal (milliradians) and frontage width. Positions and widths are in ¼ m.
export type Doors=Record<number,number[]>
function addressAt(data:Atlas,doors:Doors,road:number,n:number):Destination|undefined{
  const rows=doors[road]
  if(!rows)return
  let lo=0,hi=rows.length/5
  while(lo<hi){
    const i=(lo+hi)>>>1,k=i*5
    if(rows[k]===n)return {x:rows[k+1]/4,z:rows[k+2]/4,yaw:-rows[k+3]/1000,entrance:rows[k+4]/4,
      label:title(data.names[road])+' '+n,note:'Surveyed parcel',road}
    if(rows[k]<n)lo=i+1
    else hi=i
  }
}
function intersections(data:Atlas,names:string[],signNames:string[],first:string,second:string){
  const ids=(q:string)=>{
    const matches=(s:string)=>s===q||s.endsWith(' '+q)
    return new Set(names.flatMap((s,i)=>matches(s)||matches(signNames[i])?[i]:[]))
  }
  const a=ids(first),b=ids(second)
  if(!a.size||!b.size)return []
  const points:Destination[]=[]
  const duplicate=(x:number,z:number)=>points.some(p=>Math.hypot(p.x-x,p.z-z)<55)
  // Split avenues can have multiple junctions. Prefer the reviewed corner
  // over an adjacent, unsigned segment of the same crossing.
  const {tour,all}=streetCorners(data)
  const offer=(p:typeof all[number])=>{
    const forward=a.has(p.first.road)&&b.has(p.second.road)
    if(!forward&&!(a.has(p.second.road)&&b.has(p.first.road))||duplicate(p.u,p.v))return
    const label=forward?p.first.name+' y '+p.second.name:p.second.name+' y '+p.first.name
    const item=atCorner(p)
    // Keep the original wide view of the Cabildo and Juramento storefronts.
    // Its separate Esquinas stop opens on the sign like all the others.
    if(p.u===-6651&&p.v===-4964){
      points.push({x:p.u,z:p.v,label,note:'Intersection',road:item.road,view:[-6638.5,-4966.2,-2.097,.09]})
    }else points.push({...item,label,note:'Intersection'})
  }
  for(const {p} of tour)offer(p)
  for(const p of all)offer(p)
  const meet=new Map<string,number>()
  for(const r of data.roads)if(a.has(r[0]))for(let j=6;j<r.length;j+=2)meet.set(key(r[j],r[j+1]),r[0])
  for(const r of data.roads){
    if(!b.has(r[0]))continue
    for(let j=6;j<r.length;j+=2){
      const u=r[j],v=r[j+1]
      const id=meet.get(key(u,v))
      if(id===undefined||id===r[0]||duplicate(u/2,v/2))continue
      const view:Destination['view']=u===-13302&&v===-9928?[-6638.5,-4966.2,-2.097,.09]:undefined
      points.push({x:u/2,z:v/2,label:title(data.names[id])+' y '+title(data.names[r[0]]),note:'Intersection',road:id,view})
    }
  }
  return points
}
export function medianBay(kind:number,u:number,v:number,angle:number){
  if(kind!==2||Math.abs(u)>=144||Math.abs(v)>=4600)return
  const side=Math.sign(angle)||1
  return {x:side*1.65,z:v*.25,a:side*Math.PI*.5}
}
export function stopPlacement(kind:number,u:number,v:number,angle:number){
  // This unnumbered shelter falls on the crossing at Nazca / Morán. The
  // July 2025 street view shows a signal and open pavement on the corner.
  if(kind===5&&u===-41795&&v===-6990)return
  const median=medianBay(kind,u,v,angle)
  if(median)return {...median,median:true,compact:false}
  const move=(stopAdjustments as Record<string,number[]>)[kind+'/'+u+'/'+v]
  if(move&&!move.length)return
  return {x:move?.[0]??u*.25,z:move?.[1]??v*.25,a:angle*.001,median:false,compact:!!move?.[2]}
}
function gateView(p:Access,steps=false):Destination{
  const {x,z,eyeX,eyeZ,angle,lift,lines,id,station}=p
  const dx=Math.cos(angle),dz=-Math.sin(angle)
  const number=lines[0]+' · '+station+' · Boca '+p.number
  const type=lift?'Ascensor':p.mixed?'Fija y mecánica':p.mechanical?'Mecánica':p.flags&1?'Escalera':'Acceso'
  const yaw=Math.atan2(x-eyeX,eyeZ-z)
  const view:Destination['view']=steps&&!lift?
    [x-4.174*dx,z-4.174*dz,Math.atan2(dx,-dz),-.72]:
    [eyeX,eyeZ,Math.atan2(x-eyeX-(lift?0:1.46)*dx,eyeZ-z+(lift?0:1.46)*dz),.021]
  return {x,z,label:number,view,yaw,entrance:7,lookout:id,eye:1.75,note:id+' · '+type+' · '+p.to}
}
export function entrances(data:Atlas){
  return portals(data).map(p=>({id:p.id,item:gateView(p),steps:gateView(p,true),p})).sort((a,b)=>
    a.p.lines[0].localeCompare(b.p.lines[0])||a.p.station.localeCompare(b.p.station,'es')||a.p.number-b.p.number)
}
export function stationStops(data:Atlas){
  const best=new Map<string,{item:Destination;score:number}>()
  for(const group of Object.values(data.civic||{}))for(const [kind,u,v,angle,name,info] of group){
    if(kind>=2||!name)continue
    const id=info[0]+name
    const point=stopPlacement(kind,u,v,angle)
    if(!point)continue
    const {x,z,a}=point
    const gate=access([kind,u,v,angle,name,info])
    const score=(gate&&gate.way?-.5:0)+(gate&&gate.exit?2:0)+(kind===1?4:0)+(Math.abs(x)<54&&Math.abs(z)<1170?1:0)
      +(name==='ACOYTE'&&Math.hypot(x+5081.7,z-1363.5)<6?-8:0)
    if((best.get(id)?.score??Infinity)<=score)continue
    const label='Subte '+title(name)
    const note='Línea '+info[0]+(info.length>1?' · '+info.slice(1).split('').join(' / '):'')
    // Approach the entrance at an angle, seeing both the railing and roundel.
    const forward=7,side=kind===0?6.7:2.5
    const ox=forward*Math.sin(a)-side*Math.cos(a),oz=forward*Math.cos(a)+side*Math.sin(a)
    const item:Destination={x,z,label,note,yaw:-a,entrance:7,view:[x+ox,z+oz,Math.atan2(-ox,oz),.045]}
    if(gate){
      const approach=gateView(gate)
      item.x=gate.x;item.z=gate.z
      item.yaw=approach.yaw
      item.view=[gate.eyeX,gate.eyeZ,approach.yaw!,.021]
      item.label='Subte '+gate.station
      item.lookout=gate.id
      item.eye=1.75
    }
    best.set(id,{item,score})
  }
  const lines=new Map<string,Set<string>>()
  for(const p of platforms){
    const id='metro/'+p.line+'/'+p.name
    // Opposing or staggered decks share a search result. Keep every
    // service number while using the longest platform for the approach.
    const prior=best.get(id)
    const routes=lines.get(id)??new Set<string>()
    lines.set(id,routes)
    for(const r of p.bays)for(const number of r[3].split(' '))if(number)routes.add(number)
    const note=p.line+' · '+[...routes].join(' ')
    if(prior&&prior.score>=p.length){prior.item.note=note;continue}
    const view=metroView(p)
    const [u,v]=p.bays[0],{x,z}=boarding(p,u,v)
    best.set(id,{score:p.length,item:{x,z,label:'Metrobus '+p.name,note,view,yaw:view[2],entrance:7,eye:1.76}})
  }
  return [...best.values()].map(p=>p.item)
}
type Grounds=[string,string,[string,number,number,number,number,number,number][]]
const activities:Record<string,string>={
  'Ajedrez':'chess tablero','Básquet':'basket basketbol basquetbol baloncesto basketball cancha',
  'Fútbol':'futbolito football soccer cancha','Ping pong':'tenis de mesa','Vóley':'voleyball voleibol volleyball',
  'Hamacas':'hamaca juegos columpios','Tobogán':'tobogan juegos','Trepador':'juegos',
  'Subibaja':'juegos','Calesita de patio':'juegos','Gimnasio':'ejercicio fitness','Fuente':'fuentes'
}
export const parkViews=(squares as Grounds[]).map(([label,barrio,features],i)=>{
  const id='V'+String(i+1).padStart(3,'0')
  const alias=simplify(label+' '+barrio)
  const options=features.map(([kind,x,z,u,v,yaw,pitch],idx)=>{
    const item:Destination={label,x,z,note:kind+' · '+barrio,yaw,view:[u,v,yaw,pitch],park:true}
    return {id:idx?id+'-'+(idx+1):id,item,kind,keywords:simplify(kind+' '+(activities[kind]||''))}
  })
  return {id,name:simplify(label),alias,options}
})
function parkMatches(q:string,results:[number,Destination][]){
  if(q.length<4)return
  const words=q.split(' ').filter(w=>!['de','del','el','la','los','las'].includes(w))
  if(!words.length)return
  for(const {id,name,alias,options} of parkViews){
    if(id.toLowerCase()===q){results.push([-15,options[0].item]);continue}
    const filter=words.filter(w=>!alias.includes(w))
    if(!filter.length){
      // A barrio alone shouldn't fill the results with individual benches.
      if(words.some(w=>name.includes(w)))results.push([name===q?-6:name.startsWith(q)?-2.1:.47,options[0].item])
    }else{
      const pick=options.find(o=>filter.every(w=>o.keywords.split(' ').includes(w)))
      if(pick)results.push([words.length>filter.length?-6:2.6,pick.item])
    }
  }
}
// A sample of address matches across different trades. The rest are
// discoverable with a barrio, shop name or street after “Vidrieras”.
const windowStops=[
  46271,46900,47010,47203,46588,46907,46728,46594,46521,46664,47177,46456,
  46515,47215,46524,46212,46200,47153,46221,46822,46605,46799,46517,46770,
  17814,46978,47218,46987,47163,46269,47061,47188,47212,46286,46173,46667,
  46256,46179,46558,46404,46243,46523,46235,46167,46408,46284,20410,46270
]
// Spread accent folding and address lookups over several frames in flight.
const siteIndex=new WeakMap<Atlas,string[]>()
export function* indexSites(data:Atlas){
  const cached=siteIndex.get(data)
  if(cached)return cached
  const branches=branchLinks(data)
  function terms(p:Place,i:number){
    if(superAliases.has(i)||bankSides.has(i)||branches.aliases.has(i)||stageAlias(data,i)!==i||sharedParlor(data,i))return ''
    if(i===6145&&p[3]==='Dia')return 'vidriera de autos avenida francisco beiro 4567 villa devoto'
    if(i===3598&&p[2]==='bank')return 'automotores rimedio avenida francisco beiro 4410'
    const block=mansoStore(data,i)
    if(block)return i===9891?'':simplify(block.name+' Juana Manso '+block.number+(i===9890?' M y L M&L Store':''))
    if(!activeListing(p))return ''
    if(i===25363&&p[4]==='Cochabamba 1414')return ''
    const school=data.schools?.[i]
    const side=dockRestaurant(p)
    const extra=branches.extra.get(i)
    const key=extra?"McDonald's McDonalds "+extra+(i===40989?' Triunvirato 4680 Villa Urquiza':i===30245?' Cuenca 3224':''):side?"McDonald's McDonalds Puerto Madero "+side:
      unsignedFuel(p)?'Estación de servicio':p[3]+(p[2]==='fuel'?' estación de servicio':'')
    const bar=notable.get(i)
    const aka=data.branchWalls?.[i]?.slice(4).map(id=>data.places[id][3]).join(' ')
    const shop=p[2]==='pharmacy'?shopIdentity(i,p[3]):coffeeHouses.get(i)?.name??''
    const aliases=i===26666?' Toyota usados':i===32789?' Don Antonio Pizzas Empanadas':shop&&shop!==p[3]?' '+shop:
      p[2]==='pharmacy'&&shop&&!/^farmacia/i.test(shop)?' Farmacia '+shop:''
    return simplify(key+aliases+(bar?' '+bar[2]+' café bar':'')+' '+p[4]+' '+nearbyAddress(data,i)+(school?' '+school[1]+' '+school[4]:'')+(aka?' '+aka:''))
  }
  const sites:string[]=[]
  for(const [i,p] of data.places.entries()){
    if(i%384===0)yield
    sites.push(terms(p,i))
  }
  siteIndex.set(data,sites)
  return sites
}
export function directory(data:Atlas,doors:Doors={}){
  const schoolGate=(id:number,query='')=>heritageSite(data,id,query)??colegioGate(data,id,query)??atSite(data,id,query)
  let schoolWalks:Map<string,Destination[]>|undefined
  function schoolsIn(barrio:string){
    if(!schoolWalks){
      schoolWalks=new Map()
      for(const key in data.schools){
        const gate=schoolGate(+key)
        const district=districtAt(data,gate.x,gate.z)?.[0]
        if(!district)continue
        const walk=schoolWalks.get(district)??[]
        walk.push({...gate,shopTour:'Colegios de '+district})
        schoolWalks.set(district,walk)
      }
      for(const walk of schoolWalks.values())walk.sort((a,b)=>a.label.localeCompare(b.label,'es')||a.note.localeCompare(b.note,'es'))
    }
    return schoolWalks.get(barrio)?.slice()??[]
  }
  let windows:{item:Destination;terms:string;barrio:string}[]|undefined
  function shopWalk(term:string,query:string):Destination[]{
    const start=data.retailStart
    if(start===undefined)return []
    if(!term)return windowStops.filter(i=>data.places[i]).map(i=>({...atSite(data,i),shopTour:'Vidrieras'}))
    windows??=[...windowStops.filter(i=>i<start),...data.places.slice(start).map((_,i)=>start+i)].map(i=>{
      const p=data.places[i],item=atSite(data,i)
      const barrio=simplify(districtAt(data,item.x,item.z)?.[0]||'')
      return {item,barrio,terms:simplify(barrio+' '+p[3]+' '+p[4])}
    })
    const parts=term.split(' '),exact=districts.some(d=>d.name===term)
    return windows.filter(row=>exact?row.barrio===term:parts.every(word=>row.terms.includes(word)))
      .map(({item})=>({...item,shopTour:query}))
      .sort((a,b)=>a.note.localeCompare(b.note,'es',{numeric:true}))
  }
  const schoolAliases=new Map(Object.entries(data.redirects||{}).flatMap(([from,to])=>
    data.schools?.[to]?[[simplify(data.places[+from][3]),to] as const]:[]))
  const programmes=Object.keys(data.schools||{}).flatMap(key=>
    data.places[+key][3].split(' / ').flatMap(raw=>{
      const p=schoolTitle(raw)
      return p?[{...p,site:+key,raw,kind:simplify(p.type).replace('escuela ','')}]:[]
    }))
  const trainStations=railStops(data.rail||[]).map((p,i)=>({...p.item,trainCode:'T'+String(i+1).padStart(2,'0')}))
  const subway=entrances(data)
  const stations=[...stationStops(data),...trainStations].map(item=>({item,text:simplify(item.label+' '+item.note)}))
  const sites=complete(indexSites(data))
  // Searching "Havanna Caballito" should find shops in the barrio even
  // when its name is missing from the source address.
  const historicNames=new Map<string,number>()
  for(const [id,bar] of notable)if(sites[id])historicNames.set(simplify(bar[2]),id)
  const districts=data.districts.map(d=>({d,name:simplify(d[0])})).sort((a,b)=>b.name.length-a.name.length)
  const names=data.names.map(simplify)
  const signNames=names.map((s,i)=>data.corners?.names[i]?simplify(data.corners.names[i]):s)
  const cornerList=streetCorners(data)
  const routes=cornerList.tour.map(({p,barrio})=>atCorner(p,barrio))
  const shops=Object.entries(storeIndex).map(([name,lists])=>({name,area:simplify(name),lists}))
  const signWalk=[13886,9969,43166,22612,13884,25073,34087,19873,13174,17249,14757,2983,14497,2051,32747,30149]
  const mounted=Object.entries(installedSigns).map(([name,ids])=>({key:simplify(name),ids}))
  const leadView=new Map<number,number>()
  for(const [first,...others] of branchViews)for(const id of others)leadView.set(id,first)
  function marquesinas(text:string,term:string){
    const result:Destination[]=[]
    const listed=new Set<number>()
    const match=mounted.find(row=>row.key===term)
    const words=term.split(' ')
    const add=(face:number)=>{
      const id=leadView.get(face)??face
      if(listed.has(id)||!data.places[id]||data.redirects?.[id]!==undefined)return
      listed.add(id)
      result.push({...bankPin(data,id)??superPin(data,id)??atSite(data,id),shopTour:text})
    }
    if(!term)signWalk.forEach(add)
    else if(match)match.ids.forEach(add)
    else for(const {ids,key} of mounted){
      for(const id of ids){
        const p=data.places[id]
        if(!p)continue
        const record=simplify(p[3]+' '+(data.posted?.[id]===0?'':p[4]))+' '+key
        if(words.every(word=>record.includes(word)))add(id)
      }
    }
    if(term)result.sort((a,b)=>a.label.localeCompare(b.label,'es')||a.note.localeCompare(b.note,'es',{numeric:true}))
    return result
  }
  // Start with one example per barrio. With a location or shop name,
  // use all the named windows actually drawn in that category.
  function stores(text:string,q:string):Destination[]|undefined{
    const parts=q.match(/^(comercios|farmacias|kioscos|kioskos|supermercados|autoservicios)(?: (?:de |en )?(.+))?$/)
    if(!parts||!data.branchWalls)return
    const [,route,term='']=parts
    const group=route==='farmacias'?'farmacia':route.startsWith('kios')?'kiosco':route==='comercios'?undefined:'autoservicio'
    const exact=shops.some(s=>s.area===term),words=term.split(' ')
    const results:Destination[]=[]
    for(const {name,area,lists} of shops){
      if(exact&&area!==term)continue
      const ids=group?lists[group]:term?[...lists.farmacia,...lists.kiosco,...lists.autoservicio]:[lists.stop]
      if(!ids.length)continue
      for(const id of term?ids:[group==='farmacia'?pharmacyStop(ids):ids[0]]){
        const p=data.places[id]
        if(!p||data.redirects[id]!==undefined)continue
        if(term&&!exact){
          const tags=simplify(name+' '+p[3]+' '+shopIdentity(id,p[3])+' '+p[4]+' '+nearbyAddress(data,id))
          if(!words.every(word=>tags.includes(word)))continue
        }
        const item=superPin(data,id)??atSite(data,id)
        if(group==='farmacia'&&id===32789)item.label='Farmaet · Archive'
        if(group==='farmacia'&&id===9278)item.label='Porteña Lourdes · Archive'
        results.push({...item,note:name+' · '+item.note,shopTour:text})
      }
    }
    if(term){
      const rank=(p:Destination)=>group!=='farmacia'?0:p.site===3604?-1:p.site===9278||p.site===32789?1:0
      results.sort((a,b)=>rank(a)-rank(b)||a.note.localeCompare(b.note,'es',{numeric:true}))
    }
    if(results.length||route==='comercios'||exact)return results
  }
  const barrioCorners=new Map<string,typeof cornerList.all>()
  const special:Destination[]=[
    {x:0,z:0,label:'Obelisco',note:'Av. 9 de Julio y Corrientes',yaw:Math.PI},
    {x:1641,z:644,label:'Salesforce',note:'Juana Manso 999',yaw:-1.57,view:detailView('D02').view},
    {x:1485,z:546,label:'Puente de la Mujer',note:'Puerto Madero',yaw:1.57},
    {x:833,z:561,label:'Plaza de Mayo',note:'Casa Rosada',yaw:1.57},
  ]
  const barrios=data.districts.map(([label,x,z])=>({label,x,z,note:'Barrio'}))
  return {barrios,special,loadDoors(rows:Doors){doors=rows},search(text:string){
    const q=simplify(text.replace(/\s*(?:&|\/|\besq(?:uina)?\b\.?)\s*/gi,' y '))
    if(!q)return special
    if(/^ba\d\d[tp]?$/.test(q))return barrioViews.filter(p=>p.id===q.toUpperCase()).map(p=>p.item)
    const tour=q.match(/^barrio a barrio(?: (terrazas|plazas))?(?: (.+))?$/)
    if(tour){
      const kind=tour[1]==='plazas'?2:tour[1]==='terrazas'?1:0
      return barrioViews.filter(p=>p.kind===kind&&p.terms.includes(tour[2]||'')).map(p=>p.item)
    }
    const facades=frontageSearch(data,q,simplify)
    if(facades)return facades
    const gardens=courtyardSearch(/^\s*(?:pulmones|patios de manzana|courtyards)\b/i.test(text)?
      simplify(text.replace(/\bcalle\b/i,'esquinas')):q,simplify)
    if(gardens)return gardens
    const villa=villaSearch(q,simplify)
    if(villa)return villa
    const locals=localSearch(q,simplify)
    if(locals)return locals
    const devoto=devotoSearch(q,simplify)
    if(devoto)return devoto
    const supermarkets=superSearch(q,simplify)
    if(supermarkets)return supermarkets
    const offices=officeSearch(q,simplify)
    if(offices)return offices
    const balconies=balconySearch(q,simplify)
    if(balconies)return balconies
    const clubs=clubSearch(q,simplify)
    // Colegiales, San Telmo and Villa General Mitre are also club names.
    if(clubs&&!barrios.some(b=>simplify(b.label)===q))return clubs
    const stages=stageSearch(q,simplify)
    if(stages)return stages
    const patrimony=heritageSearch(q,simplify)
    if(patrimony)return patrimony
    const parlors=iceSearch(q,simplify)
    if(parlors)return parlors
    const market=marketTour(data,text,q,simplify,id=>listedSite(data,id))
    if(market)return market
    const coffee=coffeeTour(data,text,q,simplify,id=>listedSite(data,id))
    if(coffee)return coffee
    const pizza=pizzaTour(data,text,q,simplify,id=>listedSite(data,id))
    if(pizza)return pizza
    const bread=bakerySearch(data,text,q,simplify,id=>listedSite(data,id))
    if(bread)return bread
    const upper=q.match(/^(?:colegios|escuelas) desde arriba(?: (?:de |en )?(.+))?$/)
    if(upper){
      const area=upper[1]==='devoto'?'villa devoto':upper[1]
      const district=barrios.find(p=>simplify(p.label)===area)
      if(area&&!district)return []
      const tour='Colegios desde arriba'+(district?' '+district.label:'')
      const ids=district?schoolsIn(district.label).map(t=>t.site!):districtSchools
      return ids.flatMap(id=>{
        const camera=schoolAbove(data,id)
        return camera?[{...camera,shopTour:tour}]:[]
      })
    }
    const schoolRoute=q.match(/^(?:colegios|escuelas|aulas|schools)(?: de| en| in)? (.+)$/)
    if(schoolRoute){
      const area=schoolRoute[1]==='devoto'?'villa devoto':schoolRoute[1]
      const district=barrios.find(p=>simplify(p.label)===area)
      if(district)return schoolsIn(district.label)
    }
    if(/^mb\d\d$/.test(q))return metroViews.filter(p=>p.id===q.toUpperCase()).map(p=>p.item)
    if(/^(?:metrobus|metrobus 9 de julio)$/.test(q)||q==='9 de julio'&&/^\s*(?:avenida|av\.?)[ ]/i.test(text))
      return metroViews.filter(p=>q==='metrobus'||p.id<='MB08').map(p=>p.item)
    if(q==='cochabamba 1414')return [detailView('D10')]
    if(/^(?:diagonal norte|diagonal norte y esmeralda|diagonal norte y peron|peron y esmeralda|esmeralda y peron)$/.test(q))
      return [groveViews[1].item,islandView(),...[15577,11485,41774,37361].map(id=>listedSite(data,id)).filter((p):p is Destination=>!!p)]
    if(/^(?:monumento (?:a )?lisandro de la torre|lisandro de la torre monumento|plazoleta lisandro de la torre)$/.test(q))return [islandView()]
    if(/^ar\d\d$/.test(q))return groveViews.filter(p=>p.id===q.toUpperCase()).map(p=>p.item)
    const grove=q.match(/^(?:arboledas?|arbolado|arboles|tree tour)(?: (.*))?$/)
    if(grove)return groveViews.filter(p=>p.terms.includes(grove[1]||'')).map(p=>p.item)
    if(/^(?:capilla (?:del )?(?:instituto )?(?:monsenor )?dillon|segui 921|almirante f j segui 921)$/.test(q))
      return [{x:-6932.79,z:851.11,yaw:1.279,label:'Capilla · Instituto Monseñor Dillon',
        note:'Almirante F. J. Seguí 921 · Caballito',view:[-6947.829,855.622,1.279,.327]} as Destination]
    if(/^at\d\d$/.test(q)){
      const stop=sportViews.find(p=>p.id===q.toUpperCase())
      if(stop)return [stop.item]
    }
    const sport=q.match(/^(pistas y campos|pistas deportivas|atletismo|golf|hipodromo de palermo|pistas cenard|parque olimpico)(?: (.*))?$/)
    if(sport){
      const category=sport[1],part=sport[2]||''
      const subset=sportViews.filter(({terms})=>{
        if(!terms.includes(part))return false
        if(category==='atletismo')return /pista|andarivel|cenard/.test(terms)
        if(category==='pistas cenard')return terms.includes('cenard')
        return category.startsWith('pistas')||terms.includes(category)
      })
      if(subset.length)return subset.map(v=>v.item)
    }
    if(/^y\d\d$/.test(q)){
      const stop=poolViews.find(p=>p.id===q.toUpperCase())??lakeViews.find(p=>p.id===q.toUpperCase())
      if(stop)return [stop.item]
    }
    if(/^(?:lagos|lagos de palermo|islas de palermo|lake tour)$/.test(q))return lakeViews.map(v=>v.item)
    const aquatic=q.match(/^(?:piletas|piscinas|pool tour|natatorio parque olimpico)(?: (.*))?$/)
    if(aquatic){
      const term=q.startsWith('natatorio')?'natatorio':aquatic[1]||''
      return poolViews.filter(v=>v.terms.includes(term)).map(v=>v.item)
    }
    if(/^j\d\d[p]?$/.test(q)){
      const stop=roofViews.find(p=>p.id===q.toUpperCase())
      if(stop)return [stop.item]
    }
    const roofs=q.match(/^(?:tejados|techos del barrio|roof tour)(?: (.*))?$/)
    if(roofs){
      // Street-name normalisation has already removed the word "calle".
      const street=/^\s*(?:tejados|techos del barrio|roof tour)\s+(?:calle|vereda)\b/i.test(text)
      const term=(roofs[1]||'').replace(/^vereda(?: |$)/,'')
      return roofViews.filter(v=>v.street===!!street&&simplify(v.barrio+' '+v.item.label).includes(term)).map(v=>v.item)
    }
    if(q===simplify(detailRoute)||q==='en detalle')return closeViews.map(v=>v.item)
    const shot=closeViews.find(v=>v.id.toLowerCase()===q)
    if(shot)return [shot.item]
    const pair=q.match(/^e(\d{1,5})$/)
    if(pair){
      const p=cornerList.all[Number(pair[1])-1]
      if(p)return [atCorner(p,districtAt(data,p.x,p.z)?.[0])]
    }
    const route=q.match(/^(?:esquinas|nomencladores|street signs)(?: (?:de )?(.+))?$/)
    if(route&&routes.length){
      const term=route[1]||''
      const barrio=districts.find(({name})=>term===name||term.startsWith(name+' '))
      if(!term)return routes.map(item=>({...item,cornerTour:text}))
      const needle=barrio?term.slice(barrio.name.length).trim():term
      let options=cornerList.all
      if(barrio){
        if(!barrioCorners.has(barrio.name)){
          const featured=cornerList.tour.find(t=>t.barrio===barrio.d[0])?.p
          const inside=options.filter(p=>contains(barrio.d,3,p.x,p.z))
          const rank=(p:typeof inside[number])=>Number(p.signal)+Number(p.first.avenue)+Number(p.second.avenue)+(p===featured?10:0)
          barrioCorners.set(barrio.name,inside.sort((a,b)=>rank(b)-rank(a)))
        }
        options=barrioCorners.get(barrio.name)!
      }
      const items:Destination[]=[]
      for(const p of options){
        if(needle&&![p.first,p.second].some(arm=>names[arm.road].includes(needle)||signNames[arm.road].includes(needle)))continue
        const label=barrio?.d[0]||districtAt(data,p.x,p.z)?.[0]
        items.push({...atCorner(p,label),cornerTour:text})
        if(items.length===48)break
      }
      if(items.length)return items
    }
    const gate=q.match(/^u0*(\d{1,3})(s| escalera| stairs)?$/)
    if(gate){
      const record=subway.find(g=>g.p.key===+gate[1])
      if(gate[2]&&record?.p.lift)return []
      if(record)return [gate[2]?record.steps:record.item]
    }
    const stopLine=q.match(/^subte(?: linea)?(?: ([abcdeh]))?$/)
    if(stopLine)return stations.filter(t=>t.item.label.startsWith('Subte ')&&(!stopLine[1]||t.item.note.startsWith('Línea '+stopLine[1].toUpperCase()))).map(t=>t.item)
    const query=q.match(/^(bocas|escaleras|ascensores)(?: de)?(?: subte)?(?: (.+))?$/)
    if(query){
      const text=query[2]||''
      const hits=subway.filter(({p})=>!(query[1]==='ascensores'&&!p.lift||query[1]==='escaleras'&&p.lift)&&
        (!text||text.length===1&&p.lines[0].toLowerCase()===text||text.length>1&&simplify(p.station+' '+p.address).includes(text)))
      if(hits.length)return hits.map(t=>query[1]==='escaleras'?t.steps:t.item)
    }
    if(/^(?:barrancas y pendientes|pendientes|cuestas|desniveles|slopes|terrain)$/.test(q))return gradeViews(data).map(p=>p.item)
    const grade=q.match(/^g0?([1-8])$/)
    if(grade)return [gradeViews(data)[Number(grade[1])-1].item]
    if(/^(?:estaciones de tren|trenes|trains|railways)$/.test(q))return trainStations
    if(/^(?:terminales|terminales de tren|fachadas ferroviarias|estaciones historicas)$/.test(q))return terminalViews.map(p=>p.item)
    if(/^(?:t26f|(?:estacion )?(?:plaza )?constitucion (?:frente|fachada|brasil))$/.test(q))return [terminalViews[0].item]
    if(/^(?:t27f|(?:estacion )?retiro (?:mitre )?(?:frente|fachada|ramos mejia))$/.test(q))return [terminalViews[1].item]
    const train=q.match(/^t(\d\d?)$/)
    if(train&&trainStations[+train[1]-1])return [trainStations[+train[1]-1]]
    const branch=q.match(/^(?:trenes|tren|ferrocarril) (.+)$/)
    if(branch){
      const hits=trainStations.filter(t=>simplify(t.note.slice(7))===branch[1])
      if(hits.length)return hits
    }
    const stand=q.match(/^(?:puestos?|canillitas?|fl0[1-9]|pd0[1-9]|fl10|pd10)(?: |$)/)
    if(stand){
      const words=q.replace(/^(?:puestos?)\s*(?:de )?/,'').replace(/^canillitas/,'canillita').split(' ')
      const items=stallViews.filter(v=>v.id.toLowerCase()===q||words.every(w=>v.terms.includes(w)))
      if(items.length)return items.map(v=>v.item)
    }
    const walk=q.match(/^(?:vidrieras|shop tour)(?: (.+))?$/)
    if(walk)return shopWalk(walk[1]||'',text)
    const signs=q.match(/^marquesinas(?: (?:de |en )?(.+))?$/)
    if(signs)return marquesinas(text,signs[1]||'')
    const commerce=stores(text,q)
    if(commerce)return commerce
    const sameGate=schoolAliases.get(simplify(text))
    if(sameGate!==undefined)return [schoolGate(sameGate,q)]
    // Location references from the diagnostic sheets refer to this atlas.
    const above=q.match(/^p(\d{1,5})a$/)
    if(above){
      const item=schoolAbove(data,+above[1])
      return item?[item]:[]
    }
    const pin=q.match(/^p(\d{1,5})$/)
    if(pin){
      const item=listedSite(data,+pin[1])
      if(item)return [item]
    }
    if(/^(?:escuelas por barrio|escuelas de buenos aires|escuelas portenas|escuelas destacadas|school tour)$/.test(q))
      return districtSchools.map(i=>({...schoolGate(i),schoolTour:true}))
    const number=q.match(/^(?:escuela |esc )?(normal(?: superior)?|tecnica|de comercio|comercio|liceo|colegio|de educacion media)(?: n| no| nro| numero)?\s*0*(\d{1,2})(?:\s*(?:d e|de|distrito escolar|distrito)\s*0*(\d{1,2}))?$/)
    if(number){
      const kind=number[1].replace(/^normal$/,'normal superior').replace(/^comercio$/,'de comercio')
      const exact=programmes.filter(p=>p.kind===kind&&p.number===+number[2]&&(!number[3]||p.district===+number[3]))
      if(exact.length)return exact.map(p=>({...schoolGate(p.site),label:p.type+' Nº '+p.number+(p.name?' · '+title(p.name):'')}))
    }
    if(/^(?:puerto y rio|paseo del puerto|miradores del puerto|costa portena|waterfront)$/.test(q))
      return lookouts.slice(24,32).map(p=>p.item)
    if(/^(?:buque museo |museo )?(?:corbeta (?:ara )?|ara )uruguay$/.test(q))return [lookouts[26].item]
    if(/^(?:buque museo |museo )?(?:fragata (?:ara )?|ara )(?:presidente )?sarmiento$/.test(q))return [lookouts[28].item]
    const view=q.match(/^v(\d\d?)$/)
    if(view&&lookouts[Number(view[1])-1])return [lookouts[Number(view[1])-1].item]
    if(/^(?:miradores|lookouts|vistas|viewpoints|panoramas)( |$)/.test(q)){
      const term=q.split(' ').slice(1).join(' ')
      const views=lookouts.map(v=>v.item).filter(p=>simplify(p.label+' '+(districtAt(data,p.x,p.z)?.[0]||'')).includes(term))
      if(views.length)return views
    }
    const results:[number,Destination][]=[]
    const featuredViews=detailAliases(q)
    if(q.length>=4||featuredViews.length)for(const {item,terms,id} of closeViews){
      if(featuredViews.includes(id)){results.push([-9.9,item]);continue}
      const label=simplify(item.label)
      const featured=label===q||terms.some(t=>simplify(t)===q&&/\d{3,}|flor de t|uade|providencia|mop/.test(q))
      const rank=featured&&!q.includes(' y ')?-9.8:label.startsWith(q)?-6.2:2
      if(terms.some(term=>simplify(term).includes(q)))results.push([rank,item])
    }
    if(q==='madero riverside'||q==='riverside')results.push([-9,{label:'Madero Riverside',x:1492.35,z:-477.48,
      note:'Dique 4 · Cecilia Grierson 255',yaw:-.322,view:[1524,-380,-.322,.238]}])
    // Keep names like Ocho Esquinas intact when interpreting "esquina"
    // as a cross-street separator. The 9 de Julio transit stop stays first.
    const original=simplify(text)
    const cafe=historicNames.get(original)
    if(cafe!==undefined&&original!=='9 de julio')results.push([-6.8,atSite(data,cafe)])
    if(/\bnotables?\b/.test(original)){
      const parts=original.replace(/\b(?:bares|bar|cafes?|notables?|de)\b/g,' ').trim().split(/ +/)
      const matches:Destination[]=[]
      for(const [id] of notable){
        if(!sites[id])continue
        const item=atSite(data,id)
        const text=simplify(item.label+' '+(districtAt(data,item.x,item.z)?.[0]||''))
        if(parts.every(word=>text.includes(word)))matches.push(item)
      }
      if(matches.length)return matches.sort((a,b)=>a.label.localeCompare(b.label,'es'))
    }
    const rideQuery=q.replace(/\b(?:calesitas?|carr?o?us+el(?:es)?|sortija)\b/g,' ').trim()
    const looking=rideQuery!==q
    const tokens=rideQuery.split(/ +/).filter(t=>!looking||!['de','del','la','el','los','las'].includes(t))
    for(const {id,item,terms} of carouselViews){
      if(id.toLowerCase()===q)return [item]
      if((looking||q.length>3)&&tokens.every(w=>w.length===1?terms.split(' ').includes(w):terms.includes(w)))
        results.push([looking?-10:terms.includes(q)&&simplify(item.label).endsWith(q)?-.2:3.9,item])
    }
    if(looking&&results.length&&tokens.every(w=>!w))return results.map(([,p])=>p)
    parkMatches(q,results)
    const line=q.match(/^(colectivos?|bus|bondi|linea)(?=\s|\d)\s*(\d{1,3})?\s*(.*)$/)
    if(line&&data.buses&&(line[2]||line[1]!=='linea'&&q.includes(' '))){
      const matches=busViews.filter(v=>(!line[2]||+line[2]===v.line)&&(!line[3]||v.barrio.includes(line[3])||v.end.includes(line[3])))
      if(matches.length)return matches.map(v=>v.item)
    }
    for(const {id,item} of airportViews){
      if(id.toLowerCase()===q)return [item]
      if(q.length>=4&&simplify(item.label).includes(q))results.push([-7,item])
    }
    if(data.motor)for(const {id,item,name,alias} of roadViews){
      if(q===id.toLowerCase())return [item]
      if(q.length>=4&&(name.includes(q)||alias.includes(q)))results.push([name===q||alias===q?-10:-3.4,item])
    }
    for(const item of [...special,...barrios]){
      const k=simplify(item.label)
      if(k.includes(q))results.push([k===q?-10:-3,item])
    }
    localMatches(q,simplify,results)
    const words=q.split(' ')
    const primary=q.match(/^(?:esc|escuela)(?: primaria)?(?: n| no| nro| numero)?\s*0*(\d{1,2})(?:\s*(?:d e|de|distrito escolar|distrito)?\s*0*(\d{1,2}))?$/)
    if(primary){
      for(const [key,school] of Object.entries(data.schools||{})){
        if(!school[2]||school[2]!==+primary[1]||primary[2]&&+primary[2]!==school[3])continue
        const item={...schoolGate(+key)}
        item.label='Escuela Nº '+school[2]+' D.E. '+school[3]+' · '+item.label
        results.push([-12,item])
      }
      if(primary[2]||results.length)return results.filter(r=>r[0]===-12).map(r=>r[1])
    }
    for(const {item,text} of stations){
      if(!words.every(w=>w.length===1?text.split(' ').includes(w):text.includes(w)))continue
      const name=simplify(item.label),stop=name.replace(/^(subte|metrobus|estacion) /,'')
      const weight=name===q?-8:stop===q?-4.8:/^(subte|metrobus|estacion|tren)\b/.test(q)?-3:1
      results.push([weight+text.length/500,item])
    }
    const address=q.match(/^(.+?) (\d{1,5})$/)
    const corner=q.split(' y ')
    for(let i=1;i<corner.length;i++){
      const left=corner.slice(0,i).join(' y '),right=corner.slice(i).join(' y ')
      for(const item of intersections(data,names,signNames,left,right))results.push([-9,item])
    }
    if(q==='corrientes 992')results.push([-9,corrientesCorner('Av. Corrientes 992')])
    if(q==='charcas 2601'&&data.places[13886]?.[4]==='Charcas 2601')results.push([-9,atSite(data,13886)])
    if(q==='corrientes 3247')results.push([-9,lookouts[33].item])
    if(/^mc ?donald(?: ?s)?(?: (?:obelisco|corrientes(?: 992)?|carlos pellegrini))?$/.test(q)){
      const id=data.places.findIndex(p=>p[6]===294&&p[7]===40&&p[3]==="McDonald's")
      if(id>=0)results.push([-9,atSite(data,id)])
    }
    if(q==='juana manso 999')results.push([-9,special[1]])
    const streets=names.map((s,i)=>s.includes(address?address[1]:q)?i:-1).filter(n=>n>=0)
    const matches=new Set(streets)
    if(matches.size){
      const unique=new Set<number>()
      if(address)for(const id of streets){
        const point=addressAt(data,doors,id,+address[2])
        if(point){
          results.push([names[id]===address[1]?-8:-6,point])
          unique.add(id)
        }
      }
      for(const r of data.roads){
        if(!matches.has(r[0])||unique.has(r[0]))continue
        if(address&&(+address[2]<r[2]||+address[2]>r[3]))continue
        const item=streetPoint(data,r,address?+address[2]:undefined)
        results.push([address?names[r[0]]===address[1]?-5:-3:names[r[0]]===q?-2:4,item])
        unique.add(r[0])
        if(unique.size>=15)break
      }
    }
    const area=districts.find(({name})=>q.endsWith(' '+name)||q.startsWith(name+' '))
    const local=area?(q.endsWith(' '+area.name)?q.slice(0,-area.name.length-1):q.slice(area.name.length+1)):''
    const parts=local.split(' ')
    const used=new Set(results.map(([,d])=>d.site))
    for(let i=0;i<sites.length;i++){
      const s=sites[i],p=data.places[i]
      if(!s||used.has(i)||data.redirects?.[i]!==undefined)continue
      const inArea=area&&parts.every(w=>s.includes(w))&&contains(area.d,3,p[6]===undefined?p[0]:p[6]/4,p[7]===undefined?p[1]:p[7]/4)
      if(!inArea&&!words.every(w=>s.includes(w)))continue
      const item=clubSite(data,i)??restaurantApproach(data,i)??(p[2]==='school'?schoolGate(i,inArea?local:q):atSite(data,i,inArea?local:q))
      const name=simplify(item.label)
      const mapOnly=p[6]===undefined&&p[5]!==4
      const posted=address&&data.posted?.[i]===+address[2]&&simplify(p[4])===q
      const weight=posted?-5.6:s===q||name===q?-4:inArea&&name===local?-3:inArea&&s.startsWith(local)?-1:s.startsWith(q)?0:s.includes(q)?1:3
      results.push([weight+(mapOnly?1.5:0)+Math.min(.49,s.length/500),item])
      if(results.length>1400&&q.length<3)break
    }
    return results.sort((a,b)=>a[0]-b[0]).slice(0,45).map(r=>r[1])
  }}
}
