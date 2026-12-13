// Diagnostic-only. Draw the original loop and the proposed grain over
// precisely the same seeded art, using the actual in-game painter.
export function instrumentAtlas(code,inject){
  code=inject(code,'const grain=windowGrain(cols,rows,random)','const renderAtlas=(compact:boolean,factor:number)=>{const grain=windowGrain(cols,rows,random)')
  code=inject(code,'const tex=paint(size*cols,size*rows,c=>{','return paint(size*cols*factor,size*rows*factor,c=>{c.scale(factor,factor);')
  code=inject(code,'      grain(c,i)',`      if(compact)grain(c,i)
      else for(let n=0;n<5600;n++){
        box(rng()*320,rng()*320,rng()*1.42+.54,1.25,rng()>.5?'#fff8e521':'#17162324')
      }`)
  return inject(code,'  })\n  windowAtlas=tex',`  },true)}
  const tex=renderAtlas(true,1)
  window.B.compare(renderAtlas(false,1).image,tex.image,cols,rows,types)
  window.B.compare(renderAtlas(false,.5).image,renderAtlas(true,.5).image,cols,rows,types)
  windowAtlas=tex`)
}
export function comparePixels(original,compact,cols,rows,types){
  const {width,height}=original
  if(compact.width!==width||compact.height!==height)throw Error('Atlas dimensions differ')
  const size=width/cols,area=width*height,totals=new Array(256).fill(0)
  const a=original.getContext('2d'),b=compact.getContext('2d')
  let delta=0,squared=0,alpha=0,max=0
  const panels=[]
  for(let y=0;y<rows;y++){
    const old=a.getImageData(0,y*size,width,size).data,next=b.getImageData(0,y*size,width,size).data
    for(let x=0;x<cols;x++){
      let sum=0,changed=0
      const id=y*cols+x
      for(let j=0;j<size;j++){
        let pos=(j*width+x*size)*4
        for(let i=0;i<size;i++,pos+=4){
          const r=Math.abs(old[pos]-next[pos]),g=Math.abs(old[pos+1]-next[pos+1]),b=Math.abs(old[pos+2]-next[pos+2])
          const d=Math.max(r,g,b)
          if(d)changed++
          sum+=r+g+b
          squared+=r*r+g*g+b*b
          if(old[pos+3]!==next[pos+3])alpha++
          totals[d]++
          max=Math.max(max,d)
        }
      }
      delta+=sum
      panels.push({id,label:types[id%types.length],changed,mae:sum/(size*size*3)})
    }
  }
  const worst=panels.reduce((a,b)=>a.mae>b.mae?a:b)
  const cells=[types.indexOf('books'),types.indexOf('coffee'),types.indexOf('classroom'),worst.id]
  const preview=source=>{
    const c=document.createElement('canvas')
    c.width=c.height=2*size
    const ctx=c.getContext('2d')
    cells.forEach((id,i)=>ctx.drawImage(source,id%cols*size,Math.floor(id/cols)*size,size,size,i%2*size,Math.floor(i/2)*size,size,size))
    return c.toDataURL('image/png')
  }
  return {width,height,size,area,panels,totals,alpha,mae:delta/(area*3),rms:Math.sqrt(squared/(area*3)),max,
    cells:cells.map(id=>panels[id].label),before:preview(original),after:preview(compact)}
}
