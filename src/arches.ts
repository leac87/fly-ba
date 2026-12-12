export function arches(c:CanvasRenderingContext2D,x:number,y:number,size:number){
  c.save();c.translate(x,y);c.scale(size/100,size/100)
  c.fillStyle='#ffc51a'
  c.beginPath()
  c.moveTo(-58,46)
  c.bezierCurveTo(-57,-36,-22,-81,0,-24)
  c.bezierCurveTo(22,-81,57,-36,58,46)
  c.lineTo(42,46)
  c.bezierCurveTo(42,-49,7,-82,7,40)
  c.lineTo(-7,40)
  c.bezierCurveTo(-7,-82,-42,-49,-42,46)
  c.fill()
  c.restore()
}
