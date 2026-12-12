import type {Destination} from './atlas.ts'

// The pin stays on the site when the camera is on the opposite sidewalk.
// Each shot has a stable shortcut for the map and offline inspector.
type Shot=[string,string,string,number,number,number,number,number,number,string?,number?]
const shots:Shot[]=[
  ['D01','Torre Macro','Catalinas Norte',950,-1019,1040,-1098,-2.32,.536,'Banco Macro'],
  ['D02','Salesforce · Juana Manso 999','Entrada por Juana Manso',1665,644,1700,632,-1.894,.32,'Salesforce front frente'],
  ['D03','Salesforce · Dique 3','Contrafrente y paseo del dique',1610,646,1592,627,2.346,.395,'Juana Manso 999 detrás atrás reverso rear back behind'],
  ['D04','La Bombonera · Palcos','Boca Juniors',1372,3611,1352,3620,1.153,.23],
  ['D05','Estadio Monumental · Tribunas','River Plate',-5921,-6786,-5918,-6799,2.825,.159],
  ['D06','Av. García del Río 2666','Saavedra',-7954,-6452.25,-7956,-6463,2.924,.36],
  ['D07','García del Río y Cabildo','Bulevar hacia Parque Saavedra',-7691,-6522,-7705,-6524,-1.755,.057,'boulevard corredor'],
  ['D08','Bulevar García del Río','Plazoletas de Saavedra',-8134,-6438,-8115,-6444,-1.761,.054,'boulevard corredor'],
  ['D09','Parque Saavedra · Feria','Paseo de los puestos',-8538,-6354,-8510,-6376.5,-1.846,.094],
  ['D10','Instituto La Providencia','Cochabamba 1414',-532,2228.75,-533.5,2215.6,3.029,.301,'Colegio de la Providencia'],
  ['D11','UADE · Campus Lima','Lima 757',-86,1478,-49,1485,-1.383,.33,'Universidad Argentina de la Empresa Lima 775'],
  ['D12','Salta 668','Monserrat',-199.5,1363.5,-207.3,1367.55,1.125,.249],
  ['D13','Salta entre Chile y México','Hacia México',-205,1350,-207.31,1406,.045,.106,'Salta y Chile'],
  ['D14','Salta entre México y Chile','Hacia Chile',-205,1350,-202.71,1290,-3.095,.078,'Salta y Mexico'],
  ['D15','Facultad de Ciencias Económicas','UBA · Córdoba y Junín',-1449,-502,-1452,-526,3.02,.432,'Avenida Córdoba 2122 FCE UBA Económicas'],
  ['D16','Edificio MOP · Norte','Av. 9 de Julio',-44,912,-30,858,-2.868,.524,'ministerio de obras públicas Evita'],
  ['D17','Edificio MOP · Sur','Av. 9 de Julio',-44,961,-20,1034,-.32,.462,'ministerio de obras públicas Evita'],
  ['D18','Casa Rosada · Balcones','Plaza de Mayo',971,547,944,541,1.846,.245],
  ['D19','Congreso · Pórtico','Av. Entre Ríos',-1004,623,-975,623,-1.569,.429],
  ['D20','Teatro Colón · Marquesina','Cerrito',-72,-300,-46,-303,-1.683,.363],
  ['D21','Caminito · Conventillos','La Boca',1543,4031,1547,4034,-1.311,.131],
  ['D22','Cementerio de Recoleta','Pórtico de la Recoleta',-865,-1893,-843,-1884,-1.183,.151],
  ['D23','Facultad de Derecho · Columnata','UBA · Figueroa Alcorta',-846,-2364,-886,-2309,.627,.162],
  ['D24','Floralis Genérica · Pétalos','Plaza de las Naciones Unidas',-1017,-2499,-993,-2467,-.643,.24,'Flor de Tays Flor de Thays'],
  ['D25','Bosques de Palermo · Lago','Parque Tres de Febrero',-3152,-3942,-3132,-3911,-.415,.124,'Rosedal'],
  ['D26','Planetario Galileo Galilei','Bosques de Palermo',-2573,-3915,-2556,-3869,-.359,.253],
  ['D27','Monumento a Urquiza','Figueroa Alcorta y Sarmiento',-2597,-3703,-2580,-3684,-.73,.212,'monumentos por figueroa alcorta'],
  ['D28','Monumento a Artigas','Av. Figueroa Alcorta',-1346,-2486,-1322,-2461,-.748,.203,'monumentos por figueroa alcorta'],
  ['D29','Columna Persa','Bosques de Palermo',-2468,-3547,-2446,-3527,-.833,.281,'monumentos por figueroa alcorta'],
  ['D30','Iglesia del Inmaculado Corazón de María','Frente a Plaza Constitución',-74,2304,-57,2356,-.32,.376,'iglesia grande cerca de Plaza Constitución claretianos'],
  ['D31','Plaza Constitución','Centro de Trasbordo',-102,2584,-112,2538,2.918,.123],
  ['D32','Plaza Constitución · Alberdi','Monumento a Juan Bautista Alberdi',-169,2595,-164,2608,-.37,.237],
]
export const closeViews=shots.map(([id,label,note,x,z,cx,cz,yaw,pitch,alias='',eye])=>{
  const item:Destination={x,z,label,note:id+' · '+note,yaw,view:[cx,cz,yaw,pitch],eye}
  return {id,item,terms:[label,note,alias]}
})
