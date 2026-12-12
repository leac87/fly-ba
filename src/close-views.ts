import type {Destination} from './atlas.ts'

// The gate is east of the parcel centre. Face the white nameplate above
// the open iron gates from a little west of it, looking between the trees.
export const providenciaGate={x:-520.5,z:2228.25,angle:-3.109}
export const providenciaCorner:Destination={
  label:'Colegio La Providencia',note:'San José y Cochabamba',x:-508,z:2229.25,
  view:[-500.5,2221.5,-2.228,.122],yaw:-2.228,eye:2.65
}

// The pin stays on the site when the camera is on the opposite sidewalk.
// Each shot has a stable shortcut for the map and offline inspector.
type Shot=[string,string,string,number,number,number,number,number,number,string?,number?]
const shots:Shot[]=[
  ['D01','Torre Macro','Catalinas Norte',950,-1019,1040,-1098,-2.32,.536,'Banco Macro'],
  ['D02','Salesforce · Juana Manso 999','Entrada por Juana Manso',1665,644,1700,632,-1.894,.32,'Salesforce front frente'],
  ['D03','Salesforce · Dique 3','Contrafrente y paseo del dique',1610,646,1594,628,2.34,.361,'Juana Manso 999 detrás atrás reverso rear back behind'],
  ['D04','La Bombonera · Palcos','Boca Juniors',1372,3611,1352,3620,1.153,.23],
  ['D05','Estadio Monumental · Tribunas','River Plate',-5921,-6786,-5918,-6799,.231,.173],
  ['D06','Av. García del Río 2666','Saavedra',-7954,-6452.25,-7953.8,-6461.2,-3.117,.275],
  ['D07','García del Río y Cabildo','Bulevar hacia Parque Saavedra',-7691,-6522,-7715,-6518.3,-1.755,.057,'boulevard corredor'],
  ['D08','Bulevar García del Río','Plazoletas de Saavedra',-8247,-6419,-8206,-6427.2,-1.755,.046,'boulevard corredor'],
  ['D09','Parque Saavedra · Feria','Paseo de los puestos',-8538,-6354,-8510,-6376.5,-1.846,.094],
  ['D10','Instituto La Providencia','Cochabamba 1414',providenciaGate.x,providenciaGate.z,-524.1,2219.15,2.743,.03,'Colegio La Providencia · Colegio de la Providencia',3.1],
  ['D11','UADE · Campus Lima','Lima 757',-86,1478,-49,1485,-1.383,.33,'Universidad Argentina de la Empresa Lima 775'],
  ['D12','Salta 668','Monserrat · Balcón del segundo piso',-199.5,1363.5,-205.75,1361.4,1.783,.085,'Salta 668 segundo piso balcón',7.52],
  ['D13','Salta entre Chile y México','Hacia México',-205,1350,-207.31,1406,.045,.106,'Salta y Chile'],
  ['D14','Salta entre México y Chile','Hacia Chile',-205,1350,-202.71,1290,-3.095,.078,'Salta y Mexico'],
  ['D15','Facultad de Ciencias Económicas','UBA · Córdoba y Junín',-1449,-502,-1452,-526,3.02,.432,'Avenida Córdoba 2122 FCE UBA Económicas'],
  ['D16','Edificio MOP · Norte','Av. 9 de Julio',-44,912,-30,858,-2.868,.524,'ministerio de obras públicas Evita'],
  ['D17','Edificio MOP · Sur','Av. 9 de Julio',-44,961,-20,1034,-.32,.462,'ministerio de obras públicas Evita'],
  ['D18','Casa Rosada · Balcones','Plaza de Mayo',971,547,944,541,1.846,.245],
  ['D19','Congreso · Pórtico','Av. Entre Ríos',-1004,623,-975,623,-1.569,.429],
  ['D20','Teatro Colón · Marquesina','Cerrito',-72,-300,-46,-303,-1.683,.363],
  ['D21','Caminito · Conventillos','La Boca',1543,4031,1517,4028,-1.163,.206],
  ['D22','Cementerio de Recoleta','Pórtico de la Recoleta',-865,-1893,-843,-1884,-1.183,.151],
  ['D23','Facultad de Derecho · Columnata','UBA · Figueroa Alcorta',-846,-2364,-886,-2309,.627,.162],
  ['D24','Floralis Genérica · Pétalos','Plaza de las Naciones Unidas',-1017,-2499,-993,-2467,-.643,.24,'Flor de Tays Flor de Thays'],
  ['D25','Bosques de Palermo · Lago','Parque Tres de Febrero',-3152,-3942,-3153,-3897,-.671,-.245,'Rosedal',4],
  ['D26','Planetario Galileo Galilei','Bosques de Palermo',-2573,-3915,-2556,-3869,-.359,.253],
  ['D27','Monumento a Urquiza','Figueroa Alcorta y Sarmiento',-2597,-3703,-2607,-3680,.41,.255,'monumentos por figueroa alcorta'],
  ['D28','Monumento a Artigas','Av. Figueroa Alcorta',-1346,-2486,-1356,-2469,.536,.217,'monumentos por figueroa alcorta'],
  ['D29','Columna Persa','Bosques de Palermo',-2468,-3547,-2476.82,-3534.86,.628,.415,'monumentos por figueroa alcorta'],
  ['D30','Iglesia del Inmaculado Corazón de María','Frente a Plaza Constitución',-74,2304,-81,2339,.248,.51,'iglesia grande cerca de Plaza Constitución claretianos'],
  ['D31','Plaza Constitución','Centro de Trasbordo',-102,2584,-112,2538,2.918,.123],
  ['D32','Plaza Constitución · Alberdi','Monumento a Juan Bautista Alberdi',-169,2595,-164,2608,-.37,.237],
  ['D33','Torre Macro · Coronamiento','Catalinas desde el norte',950,-1019,943,-1085,3.006,-.191,'Macro desde arriba',130],
  ['D34','Juana Manso 999 · Terrazas','Salesforce y Dique 3',1638,645,1732,693,-1.094,-.415,'Salesforce desde arriba',68],
  ['D35','La Bombonera · Desde el aire','La Boca',1372,3611,1279,3677,.96,-.589,'Boca Juniors',85],
  ['D36','El Monumental · Desde el aire','Núñez',-5921,-6786,-6015,-6662,.65,-.53,'River Plate',98],
  ['D37','García del Río · Desde Cabildo','Eje del bulevar',-7958,-6473,-7782,-6506,-1.755,-.369,'Saavedra',58],
  ['D38','Parque Saavedra · Arboleda','Acceso desde el bulevar',-8562,-6368,-8458,-6401,-1.82,-.363,'Feria',48],
  ['D39','Recoleta · Bóvedas','Calles del cementerio',-1072,-1859,-1045,-1911,-2.66,-.58,'Cementerio de la Recoleta',12],
  ['D40','Constitución · Desde el aire','Plaza y estación de trenes',-102,2510,-76,2358,-3.01,-.395,'Plaza Constitución',75],
]
export const closeViews=shots.map(([id,label,note,x,z,cx,cz,yaw,pitch,alias='',eye])=>{
  const item:Destination={x,z,label,note:id+' · '+note,yaw,view:[cx,cz,yaw,pitch],lookout:id,eye:eye??1.75}
  if(id==='D10'){item.site=867;item.arrivalKmh=5}
  return {id,item,terms:[label,note,alias]}
})
export const detailRoute='Buenos Aires en detalle'
const byId=new Map(closeViews.map(v=>[v.id,v.item]))
export function detailLink(hash:string){
  return hash.startsWith('#')?byId.get(hash.slice(1).toUpperCase()):undefined
}
export function detailView(id:string){
  const result=byId.get(id)
  if(!result)throw Error('Missing detail view '+id)
  return result
}

// The atlas passes a query stripped of punctuation, accents and street prefixes.
export function detailAliases(q:string):string[]{
  if(/^(?:(?:instituto|colegio) (?:de )?)?(?:la )?providencia(?: cochabamba(?: 1414)?)?$/.test(q))return ['D10']
  if(/^(?:salesforce(?: juana manso 999)?|juana manso 999) (?:detras|atras|contrafrente|rear|back|behind|dique 3)$/.test(q))return ['D03']
  if(/^(?:salesforce|juana manso 999) (?:frente|front)$/.test(q))return ['D02']
  if(/^(?:edificio )?mop(?: sobre 9 de julio)?$/.test(q))return ['D16','D17']
  if(/^(?:monumentos (?:por |de )?)?figueroa alcorta$/.test(q))return ['D27','D28','D29']
  if(/^(?:facultad de )?ciencias economicas(?: en cordoba y junin)?$/.test(q))return ['D15']
  if(/^(?:iglesia (?:de |grande )?(?:plaza )?constitucion|constitucion iglesia)$/.test(q))return ['D30']
  if(q==='flor de tays'||q==='flor de thays')return ['D24']
  return []
}
