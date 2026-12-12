import type {Batch} from './shapes'
import type {Displays} from './displays'
import type {StallPanel} from './press-rack'

// Open doors, a return at each end and a recessed selling window.
// Stay inside the curb fitter's 1.72 m deep footprint below the roof.
export function puesto(b:Batch,panels:Displays,x:number,z:number,a:number,flowers:boolean,rng:()=>number,metal=false){
  const c=Math.cos(a),s=Math.sin(a)
  function box(u:number,y:number,v:number,w:number,h:number,d:number,color:string,tilt=0){
    b.box(x+c*u+s*v,y,z-s*u+c*v,w,h,d,color,a,tilt)
  }
  function sheet(u:number,y:number,v:number,w:number,h:number,kind:StallPanel,alt:boolean,turn=0){
    panels.add(x+c*u+s*v,y,z-s*u+c*v,a+turn,w,h,kind,alt)
  }
  const w=flowers?3.4:3.76
  const shadow='#17221f',zinc='#93a49f',trim='#60716c'
  const color=metal?'#989fa5':flowers?rng()<.46?'#2b4b43':'#30393e':rng()<.5?'#164a3e':'#225542'
  const dark=metal?'#42474a':flowers?'#222c2e':'#1c3931'
  // Pressed steel panels, a folded roof edge and a light below the awning.
  box(0,1.25,-.751,w,2.18,.124,dark)
  box(0,.54,-.058,w,.72,1.446,color)
  // The pavement mesh has small gaps and several spot elevations.
  box(0,.069,-.014,w+.039,.298,1.635,'#928b80')
  // The custom 9 de Julio ground skips pavement polygons touching the
  // avenue. Extend the stone under these stands up to the service curb.
  if(Math.abs(x)>66.9&&Math.abs(x)<76&&Math.abs(z)<1150){
    const span=Math.abs(x)-66.1
    const width=Math.min(6,span+2.97)
    const center=Math.sign(x)*(66.1+width/2)
    b.box(center,.07,z,width,.318,Math.cos(a)**2>0.5?2.65:5.08,'#baaf9e')
  }
  box(0,.212,-.048,w+.018,.11,1.49,shadow)
  for(let i=0;i<7;i++)box(w*(i-3)/7,1.302,-.819,w/7-.022,2.018,.018,color)
  for(const side of [-1,1]){
    const u=side*(w/2-.064)
    box(u,1.321,-.078,.101,2.167,1.444,color)
    box(u,1.3,.625,.09,2.19,.094,trim)
    for(const y of [.36,2.21])box(u+side*.052,y,-.072,.034,.041,1.354,dark)
    for(const v of [-.71,.602])box(u+side*.046,1.301,v,.043,2.037,.041,shadow)
    for(let i=0;i<6;i++)box(u+side*.051,2.036+i*.038,-.15,.022,.019,.57,shadow)
  }
  box(0,2.372,0,w+.173,.114,1.86,dark)
  box(0,2.447,0,w+.104,.039,1.764,trim)
  box(0,2.365,.676,w+.227,.121,.874,color,.107)
  box(0,2.263,1.093,w+.244,.155,.048,dark)
  box(0,2.211,1.119,w+.244,.016,.014,zinc)
  box(0,2.302,.284,w-.421,.04,.064,'#fff6c2')
  for(let i=-3;i<=3;i++)box(i*w/7,2.478,-.12,.031,.02,1.426,zinc)
  box(0,.903,.441,w-.04,.06,.764,trim)
  box(0,.936,.443,w-.04,.027,.774,zinc)
  if(flowers){
    for(const side of [-1,1]){
      sheet(side*.95,1.617,-.67,1.27,1.307,'bouquets',side<0)
      for(const y of [1.008,1.431,1.859])box(side*.95,y,-.526,1.279,.034,.279,trim)
      // Flower racks on the side panels of the municipal kiosk.
      sheet(side*(w*.5+.014),1.176,-.074,1.133,1.46,'bouquets',side>0,side*Math.PI/2)
      for(const y of [.432,.914,1.403])box(side*w*.5,y,-.074,.066,.034,1.181,trim)
    }
    const dyes=['#fff7d3','#dc4145','#f3c445','#cc5384','#eb8368','#b7a2df']
    function bouquet(u:number,base:number,v:number,size:number){
      const px=x+c*u+s*v,pz=z-s*u+c*v
      b.column(px,base+.143*size,pz,.145*size,.286*size,'#647779')
      b.column(px,base+.276*size,pz,.153*size,.027*size,zinc)
      const shade=dyes[Math.floor(rng()*dyes.length)]
      for(let j=0;j<6;j++){
        const t=j*2.399,depth=Math.sin(t)*size*.123,along=Math.cos(t)*size*.122
        const h=base+size*(.417+rng()*.131)
        const xx=px+c*along+s*depth,zz=pz-s*along+c*depth
        b.crown(xx,h-.088*size,zz,.092*size,.143*size,.102*size,j%2?'#38603d':'#65813a',t)
        b.crown(xx,h,zz,.084*size,.082*size,.093*size,shade,t)
        b.crown(xx+s*size*.049,h+.052*size,zz+c*size*.049,.038*size,.036*size,.04*size,'#ffda78',t)
      }
      b.crown(px,base+.618*size,pz,.091*size,.101*size,.106*size,shade)
    }
    for(let j=-3;j<=3;j++)bouquet(.436*j,.955,.49,.75+rng()*.44)
    for(const side of [-1,1]){
      box(side*1.333,1.253,-.145,.548,.613,.461,color)
      bouquet(side*1.333,1.565,-.145,1.014)
    }
    for(let j=-3;j<=3;j++)box(j*.43,.578,.678,.397,.485,.036,dark)
    for(let j=-2;j<=2;j++)sheet(j*.574,.609,.701,.561,.482,'bouquets',j%2===0)
  }else{
    // Pairs of racks set at different depths around the open counter.
    const alt=rng()>.5
    sheet(0,1.723,-.67,1.088,.965,'magazines',alt)
    box(0,1.196,-.55,1.081,.06,.295,trim)
    for(const side of [-1,1]){
      const u=side*1.168
      box(u,1.608,.408,1.216,1.326,.122,dark)
      for(let j=0;j<2;j++){
        const v=.525-j*.023,y=1.268+j*.658
        sheet(u,y,v,1.173,.637,j?'magazines':'front-pages',side<0?!alt:alt)
        for(const shift of [-.31,.006])box(u,y+shift,v+.007,1.208,.021,.035,zinc)
        for(const t of [-.5,.5])box(u+t*1.196,y,v,.022,.653,.029,trim)
      }
      sheet(side*(w/2+.014),1.305,-.079,.975,1.293,'front-pages',side<0,side*Math.PI/2)
      for(const y of [.654,1.299])box(side*w/2,y,-.079,.078,.036,1.089,zinc)
      for(let k=0;k<4;k++){
        const u=side*(.238+k*.433)
        box(u,.986,.542,.391,.074,.47,'#d7ceb5')
        box(u,1.025,.542,.391,.016,.469,k%2?'#f0e6d7':'#faf0d6')
        box(u,1.039,.651,.318,.014,.108,k%2?'#27587c':'#b44032')
      }
    }
    for(let j=-2;j<=2;j++){
      sheet(j*.716,.623,.686,.688,.489,j%2?'front-pages':'magazines',j%2===0?alt:!alt)
      box(j*.716,.374,.692,.697,.039,.118,zinc)
    }
    box(0,.474,.717,w-.16,.021,.021,dark)
    box(0,1.071,.072,.586,.214,.267,shadow)
    box(0,1.199,.044,.571,.047,.334,trim)
  }
}
