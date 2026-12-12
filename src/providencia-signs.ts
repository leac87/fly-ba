import type {SignArtwork} from './towers.ts'

type Ink=CanvasRenderingContext2D
export const schoolName='COLEGIO LA PROVIDENCIA'
export const levels='JARDIN • PRIMARIO • SECUNDARIO'
const blue='#162e70',edge='#101e46'

// Draw the same enamel shield on the wide gate lintel and on the ochava.
function shield(c:Ink,x:number,y:number,size:number){
  c.save()
  c.translate(x,y)
  c.scale(size/100,size/100)
  c.beginPath()
  c.moveTo(-46,-47)
  c.lineTo(46,-47)
  c.bezierCurveTo(46,4,34,31,0,52)
  c.bezierCurveTo(-34,31,-46,4,-46,-47)
  c.closePath()
  c.shadowColor='#0d234260'
  c.shadowBlur=5;c.shadowOffsetX=4;c.shadowOffsetY=5
  c.fillStyle=blue;c.fill()
  c.shadowColor='transparent'
  c.strokeStyle='#c0c9d1';c.lineWidth=4;c.stroke()
  c.fillStyle='#fffdf5';c.font='bold 39px Georgia, serif'
  c.textAlign='center'
  c.fillText('C',-21,-11)
  c.fillText('L',19,-11)
  c.fillText('P',0,29)
  c.restore()
}

// Condense by the same amount on every platform, including the shadow
// and return edges. The letters stand proud of the white metal backing.
function raised(c:Ink,text:string,x:number,y:number,width:number,depth:number){
  c.save()
  c.translate(x,y)
  c.scale(width/c.measureText(text).width,1)
  c.textAlign='center'
  c.shadowColor='#131e3677';c.shadowBlur=depth;c.shadowOffsetY=depth
  c.fillStyle=edge
  for(let d=depth;d>0;d--){
    c.fillText(text,d,d)
    c.shadowColor='transparent'
  }
  c.fillStyle=blue
  c.fillText(text,0,0)
  c.restore()
}

export const cornerName:SignArtwork={width:1024,height:448,draw(c){
  c.font='900 145px Georgia, serif'
  raised(c,'COLEGIO',345,125,613,9)
  raised(c,'LA',345,257,170,9)
  raised(c,'PROVIDENCIA',504,392,933,9)
  shield(c,830,139,241)
}}
export const schoolLevels:SignArtwork={width:2048,height:160,draw(c){
  c.font='900 136px "Arial Black", Arial, sans-serif'
  raised(c,levels,1016,125,1984,9)
}}
export const nameplate:SignArtwork={width:1536,height:192,draw(c){
  c.fillStyle='#f9f9f3'
  c.fillRect(184,16,1150,160)
  c.strokeStyle='#bbc1c3';c.lineWidth=4;c.strokeRect(184,16,1150,160)
  c.font='bold 110px Arial, sans-serif'
  raised(c,schoolName,757,133,1102,3)
  shield(c,91,96,134)
  c.fillStyle=blue;c.fillRect(1360,61,153,74)
  c.fillStyle='#fff';c.textAlign='center';c.font='bold 57px Arial, sans-serif'
  c.fillText('1414',1436,119)
}}
