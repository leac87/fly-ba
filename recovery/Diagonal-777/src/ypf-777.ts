// Main straight elevation only. The cadastral volumes supply the angled ends
// and the roof. Local +Z is outward, +X points towards Perón. Units are metres.
// Dimensions respect the existing diagonal scene's wall and cornice envelope.
export type Elevation={
  box:(x:number,y:number,z:number,w:number,h:number,d:number,color:string,rx?:number,rz?:number)=>void
}
export const ypfWidth=59.62
export const ypfHeight=37.5
export const ypfPlate={u:24.413,v:30.285,height:1.887,depth:.836,width:.565,h:.364}

const cream=['#dedbd4','#e3e0d9','#e0ded7','#dedbd6','#e2dfda','#e1ded9']
const stone=['#cbc2b2','#cec5b4','#c9c0b0','#d0c6b6','#cfc5b4','#d1c9bc']
const pane=['#52606b','#64737c','#3c4851','#38424c','#525d66','#4c5965','#6c7473','#53585a']
const blinds=['#a9a394','#b6b5ab','#b4ae9c','#c8c3b4','#aaa89d','#a4a6a2']
const iron='#322b27',brass='#836744',dark='#28282a',bronze='#544636'
const half=ypfWidth/2

// No repeated window texture. The glazing, transoms and blind hems sit behind
// the stone face. Stable variation is independent of the order tiles stream.
export function ypfElevation(f:Elevation,includeDigits=false){
  function box(x:number,y:number,z:number,w:number,h:number,d:number,color:string,roll=0){
    f.box(x,y,z,w,h,d,color,0,roll)
  }
  function panel(left:number,right:number,bottom:number,top:number,front:number,color:string){
    if(left>=right||bottom>=top)return
    const back=.02
    box((left+right)/2,(bottom+top)/2,(front+back)/2,right-left,top-bottom,front-back,color)
  }
  function band(lo:number,hi:number,front:number,color:string){
    panel(-half,half,lo,hi,front,color)
  }
  function row(y:number,h:number,width:number,n:number){
    const step=3.372
    const lo=y-h/2,hi=y+h/2
    let edge=-half
    for(let col=-8;col<=8;col++){
      const x=step*col
      const seed=(n*3727+(col+9)*1709+n*col*251+col*col*67)>>>0
      const inset=n>=1&&n<=5&&Math.abs(col)<7?.654:.591
      panel(edge,x-width/2,lo,hi,inset,cream[(col+11+n)%6])
      edge=x+width/2
      const w=width-.14
      box(x,y,.15,width,h,.236,'#544e47')
      box(x,y,.274,w,h-.125,.029,pane[seed%8])
      box(x,lo+.031,.465,width+.022,.075,.432,'#b0aaa0')
      box(x,hi-.077,.405,width,.154,.291,'#736c60')
      box(x,hi-.155,.462,w,.044,.12,'#494843')
      const sash=n===0?'#50463c':'#898984'
      box(x,y,.331,w,.069,.057,sash)
      box(x,lo+h*.257,.331,w,.046,.057,sash)
      box(x,hi-h*.26,.331,w,.052,.057,sash)
      box(x,y,.322,.038,h-.1,.07,sash)
      const level=n===0?.075:[.04,.13,.22,.32,.07,.02,.54,.9,.14,.75,.34,.1,.94,.16][(seed>>>4)%14]
      const drop=(h-.242)*level
      if(drop>.07){
        const base=hi-.158-drop
        box(x,base+drop/2,.39,w-.03,drop,.044,blinds[(seed>>>2)%6])
        box(x,base,.399,w,.053,.057,'#726e62')
        for(let i=.237;i<drop-.1;i+=.26)box(x,base+i,.414,w-.04,.013,.013,'#8c897e')
      }
      if(n===0){
        for(const side of [-1,1])box(x+side*w*.31,y,.355,.027,h-.139,.031,'#595348')
      }
    }
    panel(edge,half,lo,hi,.591,cream[n%6])
  }
  // Projecting stone cornices and the recessed bands above and below five
  // office floors. Keep a small setback above the deep crowning shelf.
  let base=7.99
  const ys=[9.488,13.334,17.21,21.086,24.962,28.838,32.605]
  for(const [n,y] of ys.entries()){
    const h=n===0?1.71:n===6?1.956:2.146
    const depth=n===0||n===6?.591:.654
    const lo=y-h/2,hi=y+h/2
    band(base,lo,depth,cream[(n+4)%6])
    row(y,h,n===0?1.962:1.914,n)
    base=hi
  }
  band(base,34.603,.597,cream[1])
  for(const y of [11.16,30.947]){
    box(0,y-.172,.722,ypfWidth,.08,.2,'#9a948a')
    box(0,y,.754,ypfWidth,.281,.243,'#dedad1')
    box(0,y+.16,.756,ypfWidth,.055,.29,'#efeae1')
  }
  // Pilasters on the main storeys end at the two narrow ledges.
  for(let k=-6.5;k<=6.5;k++){
    box(3.372*k,21.05,.691,1.302,19.417,.148,cream[(k+6.5)%6])
  }
  band(34.603,34.818,.753,'#b7afa1')
  band(34.818,34.91,.919,'#d1cbbd')
  band(34.91,35.039,1.155,'#aaa295')
  band(35.039,35.314,1.278,'#ddd6c8')
  band(35.314,35.395,1.315,'#eee8dc')
  band(35.395,ypfHeight,.381,'#cfcac1')
  for(const x of [-21,-10.5,0,10.5,21]){
    box(x,36.067,.409,2.631,.854,.11,'#afa99f')
    for(const side of [-1,1]){
      box(x+side*.623,36.051,.483,1.109,.593,.05,'#4a4b48')
      for(let i=-2;i<=2;i++)box(x+side*.623,36.051+.096*i,.53,1.124,.037,.042,'#898880')
    }
  }
  box(0,37.44,.262,ypfWidth,.111,.518,'#b9b4aa')

  // Four piers frame three separate shuttered entries. Two narrow
  // vertical lights flank them, followed by three grilles per side.
  band(-.315,.223,.733,'#92897b')
  panel(-5.801,5.801,.223,7.137,.192,iron)
  const pitch=3.474
  for(const side of [-1,1]){
    const x=side*5.212
    panel(x-.563,x+.563,.223,7.137,.953,stone[1])
    panel(x-.564,x+.564,.223,.65,.972,'#b5a995')
  }
  for(const x of [-pitch*.5,pitch*.5]){
    panel(x-.527,x+.527,.223,7.137,.953,stone[5])
    panel(x-.536,x+.536,.223,.65,.972,'#baae9a')
  }
  for(const x of [-pitch,0,pitch]){
    box(x,2.984,.308,2.345,5.477,.106,iron)
    for(const s of [-1,1]){
      box(x+s*1.157,2.984,.446,.085,5.486,.156,bronze)
      box(x+s*1.117,2.984,.52,.021,5.44,.031,brass)
    }
    for(let k=0;k<53;k++){
      const y=.376+.098*k
      box(x,y,.393,2.207,.085,.054,k%4===1?'#524232':'#594938')
      box(x,y+.033,.424,2.2,.011,.014,'#79654c')
    }
    box(x,.309,.443,2.259,.111,.128,bronze)
    box(x,5.619,.424,2.349,.204,.205,'#47372a')
    panel(x-1.17,x+1.17,5.717,7.137,.802,stone[2])
    for(let k=0;k<4;k++)box(x,5.91+k*.356,.804,2.327,.012,.009,'#968a79')
    box(x,.267,.758,2.313,.068,.818,'#b7aea0')
  }
  for(const s of [-1,1]){
    // Side lights and ashlar joints. Leave the existing small 777 plaque
    // on its own stone pier, with no invented office or tenant signage.
    const ax=s*6.997,lamp=s*7.43
    box(ax,3.68,.392,2.442,6.914,.758,stone[2])
    box(lamp,2.711,.777,.951,1.939,.072,'#968874')
    box(lamp,2.714,.821,.8,1.787,.064,iron)
    for(let k=-3;k<=3;k++)box(lamp+.104*k,2.711,.874,.023,1.774,.04,bronze)
    for(const y of [2.194,3.228])box(lamp,y,.88,.79,.034,.044,brass)
    for(let k=0;k<7;k++)box(ax,1.002+k*.94,.771,2.431,.017,.011,'#ada08b')
    // Ochavas outside this straight run remain in the cadastral model.
    for(let bay=0;bay<3;bay++){
      const step=(half-8.218)/3
      const x=s*(8.218+step*(bay+.5))
      const width=bay===2?4.969:5.314
      const sill=.826,head=3.722
      const left=x-step/2,right=x+step/2
      const creamBase=stone[bay+2]
      panel(left,right,.223,sill,.791,creamBase)
      panel(left,x-width/2,sill,head,.791,creamBase)
      panel(x+width/2,right,sill,head,.791,stone[bay+1])
      panel(left,right,head,4.773,.791,creamBase)
      box(x,2.274,.274,width,head-sill,.25,iron)
      box(x,2.274,.447,width-.109,head-sill-.087,.116,'#564630')
      box(x,.817,.573,width+.053,.102,.51,'#b2a38b')
      for(let i=-17;i<=17;i++)box(x+i*width/36,2.274,.52,.018,2.762,.03,'#302920')
      for(let i=-2;i<=2;i++)box(x+i*width*.24,2.274,.581,.074,2.838,.106,iron)
      for(let i=-1.5;i<=1.5;i++)box(x,2.269+i*.916,.595,width,.058,.121,'#302923')
      for(const q of [-1,1]){
        const a=x+q*step*.25
        const w=1.98
        panel(a-step*.25,a-w*.5,4.773,6.15,.786,stone[bay+1])
        panel(a+w*.5,a+step*.25,4.773,6.15,.786,creamBase)
        box(a,5.46,.188,w,1.384,.302,'#35332e')
        box(a,5.46,.353,w-.09,1.27,.054,pane[(bay+(s+1)+(q+1))%8])
        box(a,5.36,.416,w,.068,.119,bronze)
        box(a,5.46,.401,.043,1.343,.104,bronze)
        box(a,4.805,.585,w,.071,.421,'#a49987')
      }
      panel(left,right,6.15,7.137,.79,creamBase)
      for(const y of [1.71,2.707,3.722,4.761,6.163]){
        for(const q of [-1,1]){
          const w=(step-width)/2
          box(x+q*(width+w)/2,y,.797,w,.014,.017,'#a99d89')
        }
      }
    }
  }
  // The game already draws its numbered sign at this site. Only the
  // standalone mesh includes the small raised numerals on the plate.
  const x=6.604,y=ypfPlate.height
  box(x,y,.787,.513,.315,.05,'#453b2f')
  box(x,y,.812,.617,.423,.031,'#594a37')
  box(x,y,.829,.588,.383,.01,'#2c2925')
  for(const a of [-1,1])for(const b of [-1,1])box(x+a*.296,y+b*.2,.837,.014,.014,.02,'#b8a680')
  if(includeDigits)for(const u of [-.16,0,.16]){
    box(x+u,y+.096,.842,.118,.024,.015,'#f0e4c8')
    box(x+u+.006,y-.009,.842,.028,.207,.015,'#f0e4c8',-.438)
  }
  // A broad rectangular stone canopy continues the continuous base line.
  band(7.137,7.23,.894,'#756c5e')
  band(7.23,7.382,1.256,'#978c7a')
  band(7.382,7.88,1.347,'#d6cec1')
  band(7.88,7.99,1.379,'#e7e1d6')
  for(let j=-9;j<=9;j++)box(j*3.114,7.632,1.351,.018,.485,.014,'#aea699')
}
