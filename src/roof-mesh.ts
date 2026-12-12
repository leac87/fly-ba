import {ShapeUtils,Vector2} from 'three'

// The source nodes are exact to the millimetre. In world coordinates,
// round-off in the ear tests can make a collinear valley look like a
// hairline triangle. Use the same integer grid as the generator.
export function roofTriangles(points:number[][],face:number[]){
  const [x,,z]=points[face[0]]
  const ring=face.map(n=>new Vector2(
    Math.round((points[n][0]-x)*1000),Math.round((points[n][2]-z)*1000)
  ))
  return ShapeUtils.triangulateShape(ring,[])
}
