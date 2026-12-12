// Each record is a packed header and a sequence of X/Z pairs in 5 cm
// units from the sector origin. No cadastral id or address ships here.
export const courtyardColors=['#846956','#b29a84','#988b7b','#a59c8d','#ac6d51','#95975e','#879353','#749151']
export type PatioAtlas=Record<string,string>
export function walkCourts(cell:string,encoded:string,visit:(kind:number,coords:number[])=>void){
  const [i,j]=cell.split('_').map(Number)
  const x=i*384,z=j*384
  const str=atob(encoded)
  let k=0
  const next=()=>{
    const t=str.charCodeAt(k++)|str.charCodeAt(k++)<<8
    return t<<16>>16
  }
  while(k<str.length){
    const header=next(),n=header&255,kind=header>>8
    if(k+4*n>str.length||kind<0||kind>9||(kind===0?n!==2:kind>=8?n!==1:n<3))
      throw Error('Invalid patio in '+cell)
    const p=[]
    for(let s=0;s<n;s++)p.push(x+next()*.05,z+next()*.05)
    visit(kind,p)
  }
}
