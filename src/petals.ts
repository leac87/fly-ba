// A petal is a turned sheet with a shallow concave inner face. The same
// parameterization drives the metal skin, plate joints and rolled edges.
export function shellPoint(t:number,u:number,outer:boolean):[number,number,number]{
  const h=11.69*Math.sin(t),f=Math.cos(t)
  const x=5.411*f*u*(1+.22*Math.sin(t))
  const curve=f*(1-u*u)*(outer?1.86:.746)-.362*f*u*u
  return [x,11.405+h*.842-curve*.54,6.882+h*.54+curve*.842]
}
