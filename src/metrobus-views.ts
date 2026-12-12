import {platforms,metroView,expressway} from './metrobus.ts'

// Hand-selected close and approach views. Keep these independent of the
// scene renderer so the directory and the portable build can share them.
export const metroStops:[string,string,string,number,number,number,number,number][]=[
  ['MB01','9 de Julio · Hacia el Ministerio','Monserrat',14,653.7,-2.994,-.215,22],
  ['MB02','Yrigoyen · Acceso sur','Monserrat',-6.91,767,.309,.027,1.76],
  ['MB03','Yrigoyen · Andén','Monserrat',-2.1,758.3,.006,.005,1.97],
  ['MB04','9 de Julio · Bulevares','Monserrat',61,800.8,-.664,-.826,109],
  ['MB05','Obelisco Norte · Hacia Corrientes','San Nicolás',-15,-302,3.039,-.187,29],
  ['MB06','Belgrano · Ministerio de Obras Públicas','Monserrat',-11.5,1178,.018,-.139,28],
  ['MB07','9 de Julio · Santa Fe','Retiro',-14,-916,3.06,-.206,21],
  ['MB08','9 de Julio · Desde el sur','Constitución',-19,1774,.021,-.231,34]
]
for(const [line,name] of [
  ['Juan B. Justo','Murillo'],['Norte','Pico'],['Norte 2','Juramento'],['San Martín','Mosconi'],
  ['Sur','Boedo'],['del Bajo','Sarmiento'],['del Bajo 2','Paseo Colón 1500'],['Alberdi-Directorio','Quirno']
]){
  const p=platforms.find(p=>p.line===line&&p.name===name)
  if(!p)throw Error('Missing Metrobús view for '+line+' · '+name)
  const [x,z,a,pitch]=metroView(p,1,true)
  metroStops.push(['MB'+String(metroStops.length+1).padStart(2,'0'),'Metrobus '+line+' · '+p.name,line,x,z,a,pitch,18])
}
// Aim down the longest elevated section, away from the access ramps.
const deck=expressway.reduce((a,b)=>a.length>b.length?a:b)
const i=3*Math.floor(deck.length/9)
const yaw=Math.atan2(deck[i+3]-deck[i],deck[i+1]-deck[i+4])
metroStops.push(['MB17','Metrobus AU 25 de Mayo · Carril reversible','Autopista',
  deck[i]/10,deck[i+1]/10,yaw,-.287,deck[i+2]/100+14])
