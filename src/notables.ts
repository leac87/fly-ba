import type {Front} from './atlas'

// Curated crosswalk from public venue IDs to the city's cultural registry.
// Treatments describe the art direction. Multiple names can share a palette.
export type FinishBar='cedar'|'green'|'wine'|'ebony'|'ivory'|'pink'|'azure'|'violet'|'yellow'
export type Letter='roman'|'script'|'deco'|'inline'
export type Bar=[number,number,string,FinishBar,Letter,string?]
export const cafes:Bar[]=[
  [3758,30,'Los 36 Billares','wine','roman','red'],
  [30008,31,'Ocho Esquinas','green','script','green'],
  [42267,32,'9 de Julio','wine','inline'],
  [2736,43,'Bar Británico','green','roman','green'],
  [3971,45,'Bar de Cao','cedar','script','green'],
  [20238,49,'El Estaño 1880','cedar','roman'],
  [3988,50,'El Federal','green','script','green'],
  [4717,54,'London City','ebony','roman','red'],
  [31047,55,'Bar Oviedo','azure','roman'],
  [15117,56,'Café Plaza Dorrego','green','roman','green'],
  [31368,57,'Bar Quintino','ivory','deco'],
  [3752,59,'Bar Seddon','wine','deco','red'],
  [3983,60,'Bar Sur','ebony','inline'],
  [3411,62,'Bárbaro','wine','script'],
  [32882,64,'Bidou de las Luces','cedar','roman','cream'],
  [36003,68,'Boston City','ebony','deco'],
  [3553,71,'Café de García','cedar','script'],
  [35302,72,'Café de la Esquina','ivory','script','cream'],
  [18004,75,'Café de la U','azure','deco'],
  [3947,76,'Café de los Angelitos','ivory','script','wine'],
  [15050,78,'El Banderín','ivory','script'],
  [20553,82,'Café Margot','cedar','script','green'],
  [5422,84,'Montecarlo','green','deco','green'],
  [42865,85,'Café Monserrat','wine','roman'],
  [38080,86,'Café Bar Nostalgia','cedar','script','green'],
  [5707,87,'Café Palacio','ebony','inline','cream'],
  [16097,90,'Bar Roma','green','roman'],
  [30239,91,'Café Roma','cedar','deco'],
  [30145,93,'Café Thibon','wine','deco','stripe'],
  [1859,94,'Café Tortoni','green','roman'],
  [4171,99,'Café Tabac','ebony','deco','black'],
  [43997,104,'Casa Watson','green','deco'],
  [13366,106,'Celta Bar','green','roman'],
  [33023,116,'Bar del Glorias','ivory','inline'],
  [28964,126,'Confitería Ideal','green','script','green'],
  [4747,128,'Confitería Saint Moritz','wine','script'],
  [21081,132,'Bar Don Juan','cedar','roman'],
  [30122,136,'El Buzón','green','script','green'],
  [5142,137,'El Coleccionista','ebony','roman'],
  [12580,138,'Bar El Colonial','wine','roman','wine'],
  [5524,140,'El Faro','green','script'],
  [5013,142,'El Gato Negro','wine','roman','red'],
  [14273,147,'El Preferido de Palermo','pink','inline'],
  [29928,148,'El Progreso','ivory','roman'],
  [17664,149,'El Querandí','ebony','script','wine'],
  [31630,150,'El Símbolo','wine','deco'],
  [27250,151,'El Tokio','cedar','roman','cream'],
  [22790,153,'El Viejo Buzón','azure','script'],
  [28363,157,'Esquina Homero Manzi','ebony','inline','black'],
  [2573,162,'Florida Garden','ivory','deco'],
  [2737,165,'El Hipopótamo','cedar','roman','green'],
  [22786,168,'Bar Iberia','wine','inline','red'],
  [3739,172,'La Academia','green','deco'],
  [1982,174,'La Biela','green','script','green'],
  [21149,175,'La Buena Medida','ivory','inline'],
  [15197,181,'La Embajada','wine','script'],
  [27476,184,'La Esquina de Aníbal Troilo','cedar','roman'],
  [29869,186,'La Farmacia','green','inline'],
  [2555,187,'La Flor de Barracas','cedar','script'],
  [6237,189,'La Giralda','ivory','deco','cream'],
  [16304,199,'La Perla','azure','script','green'],
  [2574,201,'La Poesía','green','script','green'],
  [19180,203,'La Puerto Rico','ebony','inline','black'],
  [2575,206,'Las Violetas','violet','script','wine'],
  [14208,207,'Le Caravelle','ebony','roman'],
  [2102,213,'Los Galgos','cedar','roman'],
  [3990,214,'Los Laureles','green','script'],
  [19969,228,'Miramar','wine','roman','wine'],
  [19419,235,'Olimpo','ivory','inline'],
  [4267,242,'Petit Colón','cedar','script'],
  [5837,256,'San Bernardo','green','deco'],
  [30260,266,'Stylo Café','ebony','script','cream'],
  [16148,275,'The New Brighton','ebony','roman','green'],
  [12296,277,'Varela Varelita','yellow','inline']
]
export const notable=new Map(cafes.map(bar=>[bar[0],bar]))
// Unoccupied continuation bays verified on the same parcel as the main sign.
export const returns=new Map<string,number>([
  ['2797/5630',2574],['2799.5/5640',2574],['2799/5658',2574],['4226/14338',20238],['3384/9746',2736],
  ['-14588/2629',2575],['-14554/2630',2575],['-15651/-8891.5',14273],['-15624/-8910',14273],['-12351/-1543',15050],['-12344/-1558',15050],
  ['-44750/23993',31047],['-44822/24030',31047]
])

// A few commercial entrances were associated with just one short segment
// of a continuous wall. Link adjacent surveyed edges before fitting the bays.
export function joinCafeBays(rows:Front[]){
  const result:Front[]=[]
  for(const r of rows){
    const id=r[6]
    const side=(x:number,z:number,u:number,v:number)=>{
      const next=r.slice() as Front
      next[0]=(x+u)/2;next[1]=(z+v)/2
      next[2]=Math.round(1000*Math.atan2(z-v,u-x))
      next[3]=Math.hypot(x-u,z-v)+.4
      next[5]=0;next[6]=-1
      result.push(next)
    }
    if(id===2574||id===20238){
      const face=r.slice() as Front
      face[0]=id===2574?2777:4213.5
      face[3]=id===2574?34:31
      result.push(face)
      if(id===2574){
        side(2800,5633,2794,5627)
        side(2799,5647,2800,5633)
      }
    }else{
      if(id===2575)side(-14598,2622,-14578,2636)
      if(id===14273)side(-15656,-8892,-15646,-8891)
      result.push(r)
    }
  }
  return result
}

