// Compose each pane's weathering from two independent, translucent layers.
// The row/column mixing is invertible, so every pane has a distinct pair.
// Only the final atlas is a WebGL texture. The scratch canvases live for
// the duration of one atlas build, at its actual desktop or touch scale.
export function windowGrain(columns:number,rows:number,random:(seed:number)=>()=>number){
  const layers:HTMLCanvasElement[]=[]
  function layer(key:number,pixels:number){
    if(layers[key])return layers[key]
    const source=document.createElement('canvas')
    source.width=source.height=pixels
    const ctx=source.getContext('2d')!
    ctx.setTransform(ctx.canvas.width/320,0,0,ctx.canvas.height/320,0,0)
    const rng=random(3339+key*1739)
    for(let n=0;n<2800;n++){
      const x=rng()*320,y=rng()*320,w=rng()*1.42+.54
      ctx.fillStyle=rng()>.5?'#fff8e521':'#17162324'
      ctx.fillRect(x,y,w,1.25)
    }
    return layers[key]=ctx.canvas
  }
  return (c:CanvasRenderingContext2D,i:number)=>{
    const pixels=Math.max(1,Math.round(c.canvas.width/columns))
    const row=Math.floor(i/columns),a=(i%columns+row*5)%columns,b=(row+3*a)%rows
    c.save()
    c.imageSmoothingEnabled=false
    c.drawImage(layer(a,pixels),0,0,320,320)
    c.drawImage(layer(columns+b,pixels),0,0,320,320)
    c.restore()
  }
}
