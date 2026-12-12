// Street elevations are in metres in the frontage's own coordinate frame.
// Only the reviewed parcel faces enter here. Basements, neighbouring plots,
// tenants, and the back half of each surveyed roof retain their own models.
import type {Finish} from './displays'
import type {Access} from './curb-access.ts'
import type {Plant} from './front-garden.ts'
import type {HomeStudy} from './home-references.ts'
import type {Box,Panel,Tag} from './houses.ts'
const white='#efece0',cream='#e2d6bc',iron='#26282b',bronze='#67513c',silver='#bdc2bd',shadow='#2a2526'
const rust='#993f32',slate='#36444a',buff='#b19a7d',ochre='#b6884b',glass='#354951'
export function studiedHouse(study:HomeStudy,a:number,w:number,door:number,
  box:Box,panel:Panel,tag:Tag,access:Access,x:number,z:number,dx:number,dz:number,plant:Plant){
  const {id,eave:h}=study
  if(id===4&&a!==-2580)return false
  const wide=w+.16
  // The survey has three street-facing edges on each of these ochavas.
  const face=id===9?a===724?-1:a===1816?1:0:id===10?a===339?-1:a===1893?1:0:0
  function wall(color:string,height=h,base=0,u=0,width=wide,v=.078){
    box(u,base+height/2,v,width,height,.21,color)
  }
  function course(u:number,y:number,width:number,t:number,color:string,v=.266,d=.219){
    box(u,y,v,width,t,d,color)
  }
  function facing(kind:Finish,u:number,y:number,width:number,height:number,v=.197,alt=false,pitch=3.07){
    const n=Math.ceil(width/pitch)
    for(let i=0;i<n;i++)panel(u+width*((i+.5)/n-.5),y,v,width/n,height,kind,alt)
  }
  function rail(u:number,y:number,width:number,t:number,v:number,color:string,n=0){
    const count=n||Math.ceil(width/.152)
    for(let i=0;i<=count;i++)box(u+width*(i/count-.5),y+t/2,v,.026,t,.036,color)
    for(const at of [.08,.87,1])box(u,y+t*at,v,width+.038,.038,.048,color)
  }
  function bars(u:number,y:number,width:number,t:number,v:number,color:string,count=6){
    for(let i=0;i<=count;i++)box(u,y+t*i/count,v,width,.033,.043,color)
    for(const s of [-1,0,1])box(u+s*width/2,y+t/2,v,.039,t,.04,color)
  }
  function diamonds(u:number,y:number,width:number,t:number,v:number,color:string,n:number){
    const step=width/n,slant=Math.atan2(t,step)
    for(let i=0;i<n;i++)for(const s of [-1,1]){
      const mid=u-width/2+step*(i+.5)
      for(const top of [-1,1])box(mid+s*step*.25,y+t/2+top*t*.25,v,Math.hypot(step,t)*.5,.022,.028,color,0,-s*top*slant)
    }
  }
  function arc(u:number,spring:number,width:number,rise:number,color:string,t=.103,v=.366,fill=shadow){
    const n=18
    let px=u-width/2,py=spring
    for(let i=1;i<=n;i++){
      const theta=i*Math.PI/n,q=u-width/2*Math.cos(theta),b=spring+rise*Math.sin(theta)
      const at=(px+q)/2,high=(py+b)/2
      box(at,(spring+high)/2,v-.069,q-px+.009,high-spring+.021,.071,fill)
      box(at,high,v,Math.hypot(q-px,b-py)+.026,t,.147,color,0,Math.atan2(b-py,q-px))
      px=q;py=b
    }
  }
  function plate(u:number,y=1.88,v=.336){
    if(!door)return
    box(u,y,v,.389,.215,.06,'#172736')
    tag(u,y,v+.041,.372,.2,String(door),'#20364a','#fff4da')
    box(u,1.39,v,.169,.328,.067,iron)
    panel(u,1.39,v+.04,.153,.31,'interfono',true)
  }
  function portal(u:number,width:number,top:number,color:string,kind:Finish='tablero',v=.274,alt=false){
    const t=top-.15
    box(u,.15+t/2,v-.046,width,t,.132,shadow)
    panel(u,.15+t/2,v+.037,width-.073,t-.024,kind,alt)
    for(const side of [-1,1])box(u+side*(width-.025)/2,.15+t/2,v+.068,.095,t,.226,color)
    box(u,top,v+.065,width+.083,.112,.196,color)
    box(u,.163,v+.071,width+.181,.112,.601,buff)
    box(u+width*.322,1.22,v+.109,.046,.308,.088,'#c7aa77')
  }
  function pane(u:number,bottom:number,width:number,t:number,color=white,finish:Finish='cortina',alt=false,v=.287){
    const y=bottom+t/2
    box(u,y,v-.044,width+.146,t+.165,.139,shadow)
    panel(u,y,v+.034,width,t,finish,alt)
    for(const d of [-1,1]){
      box(u+d*(width+.047)/2,y,v+.043,.07,t+.145,.104,color)
      box(u,y+d*(t+.054)/2,v+.055,width+.17,.077,.137,color)
    }
    course(u,bottom-.058,width+.245,.082,color,v+.073,.301)
  }
  function blind(u:number,bottom:number,width:number,t:number,color=white,v=.37,count=2){
    box(u,bottom+t/2,v,width,t,.046,color)
    const n=Math.ceil(t/.085)
    for(let j=1;j<n;j++)box(u,bottom+t*j/n,v+.027,width,.015,.014,'#8e897d')
    for(let j=1;j<count;j++)box(u-width/2+width*j/count,bottom+t/2,v+.037,.044,t,.036,color)
    box(u,bottom,v+.033,width,.051,.04,color)
  }
  function air(u:number,y:number,v=.444){
    box(u,y,v,.816,.534,.36,'#d6d3c4')
    box(u-.115,y,v+.186,.424,.423,.032,slate)
    for(let i=-4;i<=4;i++)box(u-.115,y+i*.045,v+.21,.409,.018,.012,silver)
    box(u+.25,y+.086,v+.188,.157,.058,.015,'#457799')
    for(const d of [-1,1])box(u+.26*d,y-.28,v,.045,.055,.482,iron)
  }
  function garage(u:number,width:number,top:number,kind:Finish,color:string,v=.287,alt=true){
    access.reserve(x+u*dx-v*dz,z+u*dz+v*dx,dx,dz,width)
    const t=top-.145
    box(u,top-t/2,v-.048,width+.128,t+.042,.143,shadow)
    panel(u,top-t/2,v+.036,width,t,kind,alt)
    for(const d of [-1,1])box(u+d*(width+.073)/2,top-t/2,v+.047,.075,t,.134,color)
    course(u,top+.053,width+.21,.116,color,v+.072,.21)
    course(u,.159,width+.11,.063,'#a59a8c',v+.126,.709)
  }
  function balcony(u:number,width:number,y:number,color:string,grille:string,horizontal=false,d=1.17){
    course(u,y,width+.097,.19,color,d/2,d+.142)
    if(horizontal)bars(u,y+.072,width,.896,d,grille)
    else rail(u,y+.072,width,.896,d,grille)
    for(const side of [-1,1]){
      for(const y0 of [.209,.953])box(u+side*width/2,y+y0,d/2,.04,.049,d,grille)
      for(let j=.3;j<d;j+=.171)box(u+side*width/2,y+.526,j,.038,.886,.036,grille)
    }
  }
  function garden(u:number,width:number,v:number,color:string,height:number,fence:string,hedge=false){
    box(u,.154,(v+.135)/2,width,.155,v-.135,'#657347')
    box(u,.128+height/2,v,width,height,.224,color)
    box(u,height+.138,v,width+.028,.056,.289,buff)
    rail(u,height+.166,width,1.06,v,fence)
    for(const s of [-1,1])box(u+width*.492*s,height+.7,v,.083,1.17,.074,fence)
    if(hedge){
      for(let j=0;j<Math.ceil(width/.53);j++){
        const q=u+width*((j+.5)/Math.ceil(width/.53)-.5)
        const t=.5+Math.sin(q*3.1)*.21
        plant(q,.296+t*.7,v-.49,.332,t,.352,'#415438')
        plant(q+.092,.245+t*1.309,v-.45,.283,.317,.279,j%2?'#657348':'#53673f')
      }
    }
  }
  function gable(u:number,width:number,rise:number,paint:string,trim:string,back:number){
    for(const s of [-1,1]){
      box(u+s*width/4,h+rise*.5,.203,Math.hypot(width/2,rise)+.147,.169,.412,trim,0,-s*Math.atan2(rise,width/2))
      for(let j=0;j<5;j++){
        const at=(j+.61)/5
        box(u+s*width/2*at,h+rise*(1-at)-.103,.238,.072,.163,.417,trim)
      }
    }
    for(let j=0;j<38;j++){
      const y=(j+.5)/38
      box(u,h+rise*y,.052,width*(1-y),rise/38+.003,.248,paint)
      if(back)box(u,h+rise*y,-back,width*(1-y),rise/38+.003,.116,paint)
    }
  }
  function trellis(u:number,bottom:number,width:number,t:number,color:string,v:number,n:number){
    for(let i=0;i<=n;i++)box(u+width*(i/n-.5),bottom+t/2,v,.075,t,.084,color)
    for(const s of [0,.25,1])box(u,bottom+t*s,v,width,.074,.056,color)
    diamonds(u,bottom+t*.26,width,t*.709,v+.021,color,n*2)
  }
  switch(id){
    case 1:{
      wall('#a7654d')
      facing('brick',0,h/2,wide,h,.199,true)
      gable(1.126,5.47,1.25,'#ac6f54',white,0)
      garage(-2.956,2.402,2.37,'metal',bronze)
      blind(-2.956,.205,2.37,2.049,'#dadbd1',.358,3)
      pane(-2.612,3.475,1.99,1.407)
      blind(-2.612,3.475,1.99,1.407)
      pane(.971,3.069,1.63,1.92)
      blind(.971,3.069,1.63,1.92)
      balcony(.993,3.49,2.923,'#aa7052',iron)
      diamonds(.993,3.124,3.442,.531,1.182,iron,6)
      pane(.605,1.024,1.74,1.279)
      blind(.605,1.024,1.74,1.279)
      portal(3.404,1.357,2.49,iron,'pasillo')
      plate(2.47)
      garden(.449,4.022,1.61,'#985638',.219,iron)
      for(const u of [-1.079,2.007])plant(u,.567,.797,.468,.413,.394,'#546436')
      break
    }
    case 2:{
      wall('#cbb9a5')
      facing('laja',.075,4.91,wide-.166,3.61,.197,true)
      course(0,h-.17,wide,.311,white)
      course(.075,3.297,wide,.274,'#938775')
      for(const u of [-2.04,2.038]){
        pane(u,3.825,2.26,2.257,iron,'cortina')
        blind(u,4.612,2.226,1.472,'#dcd7c8',.359)
        rail(u,3.866,2.225,2.179,.428,iron,6)
      }
      garage(2.09,3.864,2.797,'metal',iron)
      portal(-.682,1.106,2.64,iron,'pasillo')
      plate(-1.484)
      for(const s of [-1,1])box(-.682+s*.436,2.816,.551,1.04,.107,1.07,'#726453',0,-s*.53)
      garden(-3.032,2.264,.854,slate,1.121,iron,true)
      break
    }
    case 3:{
      wall('#e8d6ac')
      wall('#af9381',1.16,0,0,wide,.106)
      course(0,h-.249,wide,.531,'#9a7b61')
      course(0,h-.521,wide,.087,'#694937',.33)
      portal(.014,1.013,2.321,bronze)
      rail(.014,.173,1.036,2.112,.479,white,6)
      plate(.831)
      box(.014,2.458,.552,1.518,.062,.991,'#b6a88c',.311)
      for(let j=-7;j<=7;j++)box(.014+j*.099,2.49,.552,.013,.033,.991,'#d5c8af',.311)
      for(const s of [-1,1]){
        pane(2.388*s,1.155,1.93,1.194,bronze,'persiana',s<0)
        rail(2.388*s,1.173,1.916,1.187,.447,white,9)
      }
      break
    }
    case 4:{
      wall(white)
      gable(.17,7.86,2.64,white,'#af7c49',5.044)
      pane(.17,3.481,1.082,.947,bronze,'postigos')
      rail(.17,3.5,1.102,.983,.435,iron,6)
      pane(-1.761,.927,1.654,1.4,bronze,'postigos')
      portal(1.479,1.276,2.104,rust,'zaguan')
      arc(1.479,2.104,1.335,.685,rust,.165)
      for(let i=-7;i<=7;i++){
        const t=i*Math.PI/15
        box(1.479+Math.sin(t)*.883,2.204+Math.cos(t)*.71,.57,.213,.05,.972,'#cbb79b',0,-t)
      }
      garage(-5.188,2.04,2.179,'metal',rust,2.214,false)
      wall(rust,2.66,0,-5.188,2.532,2.008)
      garden(-1.567,4.643,1.949,rust,.311,iron,true)
      rail(1.519,.172,1.409,1.89,1.948,iron)
      garden(3.09,1.59,1.949,rust,.311,iron,true)
      for(const q of [-3.77,.763,2.236,3.783])box(q,1.086,1.949,.263,2.156,.318,rust)
      plate(.763,1.781,2.166)
      break
    }
    case 5:{
      wall('#8e4036')
      course(0,h-.088,wide,.158,'#cc8c7c',.433,.881)
      for(const u of [-3.9,-.34]){
        pane(u,.828,2.166,1.454,cream,'persiana')
        blind(u,1.464,2.166,.809,'#eee5d7')
      }
      wall(buff,h,0,-2.169,.682,.271)
      panel(-2.169,h/2,.381,.698,h,'laja',true)
      garage(2.944,2.773,2.183,'metal',cream)
      blind(2.944,.188,2.73,1.99,white,.373,4)
      portal(5.01,1.005,2.223,white,'vidrio')
      garden(-2.143,7.065,3.851,buff,.458,iron)
      facing('laja',-2.143,.341,7.065,.431,3.974,true,1.858)
      rail(2.958,.166,2.815,1.628,3.851,iron)
      rail(5.006,.166,1.171,1.628,3.851,iron)
      for(const u of [-5.564,1.434,4.334,5.718])box(u,.77,3.851,.211,1.49,.267,buff)
      plate(4.334,1.214,4.021)
      break
    }
    case 6:{
      wall('#e2e0ce')
      for(const u of [-3.574,-.14,2.815])pane(u,.916,1.824,1.309,bronze,'postigos',u<0)
      portal(4.536,1.112,2.203,bronze)
      garden(-.736,9.283,3.622,white,.721,iron,true)
      for(let i=-2;i<=2;i++)plant(.71*i,1.503,2.79,.594,.623+.206*Math.cos(i),.61,i%2?'#57693d':'#4c643e')
      rail(4.612,.175,1.42,1.721,3.622,iron)
      for(const u of [-3.87,1.588,3.884])box(u,.577,3.761,.412,.41,.047,slate)
      plate(3.884,1.45,3.797)
      for(const s of [-1,1]){
        const v=s<0?4.667:4.948
        garage(7.014*s,2.744,2.264,'metal',white,v,false)
        rail(7.014*s,.175,2.801,2.142,v+.174,iron)
        course(7.014*s,2.531,3.106,.24,white,v,.422)
      }
      box(0,h-.052,.412,wide,.167,.836,'#9a5238',.174)
      facing('tejas',0,h-.096,wide,.175,.851,false,2.48)
      break
    }
    case 7:{
      wall('#ddcebb')
      facing('simil',0,h/2,wide,h)
      wall('#413c38',.833,0,0,wide,.118)
      for(const u of [-4.95,-.853]){
        for(let j=0;j<7;j++)course(u,1.05+.423*j,.729,.4,'#e6d9c4',.265,.231)
      }
      pane(-2.942,1.022,2.392,1.824,cream)
      blind(-2.942,1.022,2.392,1.824,'#cec8b6')
      arc(-2.942,2.847,2.464,.563,cream,.139,.39,'#bbb6a7')
      rail(-2.942,.994,2.5,.32,.535,iron)
      for(const [u,width] of [[.398,1.017],[2.503,1.984],[4.713,.968]]){
        if(u<1)portal(u,width,2.866,'#cdc1aa','pasillo')
        else if(width>1.5)garage(u,width,2.866,'porton',iron,.284,false)
        else{
          box(u,1.502,.257,width,2.732,.082,shadow)
          panel(u,1.502,.31,width,2.732,'porton')
        }
        arc(u,2.877,width+.028,.562,white,.091,.394)
        rail(u,.69,width,2.184,.45,iron,Math.floor(width/.18))
        diamonds(u,1.186,width,1.53,.466,'#666356',Math.ceil(width/.3))
        for(const s of [-1,1])box(u+s*(width*.5+.067),1.502,.383,.117,2.799,.172,cream)
      }
      plate(1.219)
      for(const [y,t,d] of [[3.786,.093,.374],[4.19,.162,.536],[4.34,.118,.714],[4.747,.117,.481]]){
        course(0,y,wide,t,'#e9d8bc',.267,d)
      }
      course(0,3.986,wide,.283,'#9f8666',.249,.191)
      for(let j=0;j<36;j++){
        const u=wide*((j+.5)/36-.5)
        box(u,4.112,.486,.113,.127,.195,cream)
        for(const s of [-1,1])box(u+.064*s,3.97,.365,.218,.032,.052,cream,0,.733*s)
      }
      course(-2.942,3.51,.384,.229,buff)
      break
    }
    case 8:{
      wall('#e8e6dd')
      facing('laja',0,.38,wide,.573,.207,true)
      portal(.065,2.203,2.609,white,'porter')
      trellis(.065,.198,2.191,2.345,white,.481,2)
      plate(1.532)
      for(const s of [-1,1]){
        const u=s*3.398
        pane(u,1.053,2.392,1.247,white,'cortina',true)
        rail(u,1.044,2.379,1.287,.436,white)
        facing('brick',u,5.979,4.15,4.942,.216)
        for(const y of [3.973,6.572]){
          pane(u,y,2.247,1.482,white)
          blind(u,y+.117,2.236,1.371)
          course(u,y+1.684,2.568,.107,white)
        }
      }
      for(const y of [2.982,5.651,8.415])course(0,y,wide,.097,white)
      break
    }
    case 9:{
      const yellow='#be963d',terracotta='#bd6a44',plaster='#efdfc3'
      wall(plaster)
      facing('laja',0,1.006,wide,1.798,.209,true)
      if(face>=0){
        const u=face?-.861:0,width=face?3.822:4.619
        garage(u,width,2.526,'shutter',buff)
        blind(u,.185,width,2.337,yellow,.365,1)
        if(face){
          portal(2.081,1.011,2.35,cream)
          plate(1.432)
        }
      }else garage(-2.894,1.831,2.413,'cochera',buff)
      course(0,3.741,wide,.127,terracotta)
      if(face){
        course(0,3.889,wide,.443,terracotta,.551,1.163)
        const n=Math.round(w/1.237)
        for(let j=0;j<n;j++){
          const u=w*((j+.5)/n-.5)
          box(u,5.128,.529,w/n,2.067,1.072,slate)
          pane(u,4.736,w/n-.128,1.368,white,'cortina',true,1.071)
          box(u,4.421,1.107,w/n-.119,.446,.057,'#886336')
        }
      }else for(const u of [-1.262,1.262]){
        pane(u,3.814,1.94,1.88)
        blind(u,4.675,1.944,1.021,white,.39,3)
        rail(u,3.802,1.968,.937,.597,iron)
        course(u,4.434,1.854,.399,'#b58e55',.542,.07)
      }
      course(0,6.141,wide,.146,terracotta,.482,face?1.402:.649)
      course(0,7.792,wide,1.161,slate)
      for(let j=0;j<Math.ceil(w/1.19);j++)box(w*(j/Math.ceil(w/1.19)-.5),7.791,.419,.063,1.189,.091,silver)
      course(0,h-.059,wide,.144,'#645447',.494,1.078)
      break
    }
    case 10:{
      const stone='#e3d6c0',gray='#414443'
      wall(stone,h-3.747,3.747)
      if(face){
        wall(gray,3.855)
        const n=face===1?3:1,pitch=w/n
        for(let j=0;j<n;j++){
          const u=pitch*(j+.5)-w/2,entrance=face===1&&j===2
          if(entrance){
            portal(u,1.269,2.846,iron,'vidrio')
            plate(u-1.095)
          }else{
            pane(u,.56,pitch-.591,2.244,iron,j?'cafeteria':'coffee',true)
            for(const d of [-1,0,1])box(u+pitch*.203*d,1.661,.438,.049,2.249,.058,iron)
            course(u,2.317,pitch-.506,.065,iron,.441,.074)
            box(u,3.072,.627,pitch-.152,.128,1.063,gray,.2)
            course(u,2.911,pitch-.197,.208,iron,1.108)
          }
        }
      }
      course(0,3.902,wide,.369,gray,.342,.731)
      for(let i=0;i<7;i++)course(0,4.48+i*.517,wide,.025,'#b29e88',.206,.037)
      const n=face===1?3:1
      if(face<0){
        course(1.805,1.917,.398,.222,iron,.352,.11)
        tag(1.805,1.917,.417,.383,.206,String(door),'#233443','#faf7e8')
      }
      for(let j=0;j<n;j++){
        const u=w*((j+.5)/n-.5)
        pane(u,4.649,1.405,2.463,bronze,'postigos',true)
        for(const d of [-1,1]){
          course(u,7.403+d*.097,1.902+d*.169,.101,white,.338,.391)
          box(u+d*.861,5.966,.28,.141,2.801,.207,cream)
          box(u+d*.337,7.263,.425,.557,.127,.148,white,0,-d*.431)
        }
        course(u,7.336,.266,.426,buff,.457,.185)
        if(face){
          balcony(u,2.4,4.557,stone,iron,false,.993)
          diamonds(u,4.728,2.39,.594,1.023,bronze,7)
        }else course(u,4.31,2.505,.402,cream)
      }
      for(const d of [-1,1])box(d*(w*.5-.162),6.12,.264,.25,4.091,.221,cream)
      course(0,8.054,wide,.118,cream,.371,.471)
      course(0,8.286,wide,.189,white,.382,.627)
      course(0,8.755,wide,.172,cream)
      for(let j=0;j<Math.floor(w/.318);j++)box(w*((j+.5)/Math.floor(w/.318)-.5),8.131,.521,.117,.166,.177,buff)
      if(!face){
        arc(0,8.761,2.728,.691,stone,.161,.253,'#d1bea2')
        arc(0,8.754,1.095,.448,buff,.123,.401,stone)
        course(0,8.715,1.065,.266,stone)
      }
      // The real business still owns the diagonal window, lettering and
      // terrace. Only its upper story was installed by this routine.
      return !!face
    }
    case 11:{
      wall('#cbbca1')
      facing('laja',0,1.428,wide,2.857,.205,true)
      facing('simil',0,5.02,wide,1.942,.211,true)
      course(0,3.386,wide,1.28,'#583b38',.251,.267)
      for(let j=0;j<17;j++)course(-4.67+j*.578,3.07+j%2*.587,.17,.068,'#b77d4a',.392,.026)
      for(const u of [-4.06,1.034]){
        if(u>0)portal(u,.909,2.426,bronze,'tablero')
        else box(u,1.27,.278,.953,2.241,.1,iron)
        box(u,1.269,.343,.887,2.151,.041,'#83362e')
        for(const y of [.937,1.715]){
          box(u+.121,y,.383,.215,.571,.039,shadow)
          box(u+.121,y,.404,.023,.566,.016,bronze)
          box(u+.121,y,.404,.205,.028,.017,bronze)
        }
        box(u-.307,1.145,.39,.054,.145,.079,'#cfb682')
        course(u,2.258,.812,.136,slate,.387,.034)
      }
      plate(.201)
      for(const u of [-1.901,3.084]){
        pane(u,.998,1.726,1.278)
        blind(u,.998,1.726,1.278)
        rail(u,.993,1.73,1.278,.47,white)
        diamonds(u,1.063,1.706,1.133,.481,white,5)
        pane(u-.523,4.298,2.558,1.315)
        blind(u-.523,4.298,2.558,1.315,'#dcd9cc',.382,4)
      }
      air(4.347,5.545)
      break
    }
    case 12:{
      wall('#bc866b')
      facing('brick',0,h/2,wide,h,.212,true)
      course(0,2.885,wide,.151,white)
      course(0,5.667,wide,.249,white)
      for(const u of [-3.219,.662]){
        pane(u,1.264,1.827,1.04)
        blind(u,1.264,1.827,1.04)
        bars(u,1.289,1.829,.989,.465,slate)
      }
      for(const [u,y,t] of [[-3.228,3.774,1.281],[-.395,3.008,2.088],[2.721,3.008,2.088]]){
        pane(u,y,1.789,t)
        blind(u,y,1.789,t)
      }
      portal(3.884,1.177,2.459,bronze)
      plate(3.009)
      air(2.332,2.516)
      balcony(1.858,5.593,2.896,white,slate,true,1.268)
      for(const y of [2.9,5.72]){
        course(1.994,y,5.353,.136,white,.645,1.341)
        for(let j=0;j<12;j++){
          const t=(j+.5)*Math.PI/24
          const depth=.329+Math.cos(t)
          box(-.666-Math.sin(t),y,depth*.5,.159,.148,depth,white)
        }
      }
      box(2.478,.42,.648,1.211,.557,.94,'#a87356')
      facing('brick',2.478,.42,1.21,.557,1.132,true)
      for(let i=-2;i<=2;i++)box(2.47+i*.182,.815,.647,.083,.396,.096,'#60734c',0,-i*.24)
      break
    }
    case 13:{
      wall('#b5a58e')
      course(0,2.736,wide,.96,'#806955')
      course(0,2.275,wide,.068,'#c7b391')
      course(0,h-.083,wide,.157,'#8c7c68')
      portal(-2.769,1.041,2.171,bronze)
      plate(-2.002)
      for(const u of [-.951,1.926]){
        pane(u,1.016,1.139,1.082,bronze,'persiana')
        diamonds(u,1.023,1.126,1.063,.464,iron,5)
        diamonds(u,1.023,1.126,.537,.466,iron,5)
        diamonds(u,1.55,1.126,.537,.466,iron,5)
      }
      air(1.973,2.718,.53)
      break
    }
    case 14:{
      wall('#4d403a')
      wall('#c7b59d',2.819,3.348,0,wide,.099)
      garage(.073,4.327,3.092,'shutter',silver)
      blind(.073,.179,4.313,2.268,'#dcded9',.379,1)
      blind(.073,2.474,4.313,.609,'#d4d5d1',.375,4)
      portal(3.31,.877,2.076,cream,'vidrio')
      box(3.31,1.071,.345,.817,1.832,.038,white)
      box(3.404,1.349,.373,.111,.908,.026,iron)
      plate(2.61)
      box(-3.176,1.16,.292,1.023,2.021,.106,iron)
      for(let j=0;j<5;j++)course(-3.176,.528+j*.367,.947,.025,silver,.365,.022)
      for(const u of [-3.133,3.229]){
        box(u,2.777,.248,.95,.629,.069,shadow)
        rail(u,2.472,.936,.6,.349,iron,6)
      }
      for(const u of [-1.58,1.569]){
        pane(u,3.592,1.578,1.877,iron)
        blind(u,4.622,1.546,.871)
      }
      balcony(0,7.378,3.398,'#967a70',iron,true,1.273)
      diamonds(0,3.568,7.36,.702,1.285,iron,8)
      course(0,3.555,7.412,.495,'#836b67',1.246,.169)
      course(0,5.985,7.416,.542,'#836b67',1.246,.169)
      course(0,5.869,7.48,.145,cream,.622,1.278)
      for(const y of [3.309,5.722])diamonds(0,y,7.313,.463,1.348,iron,14)
      for(let j=0;j<=8;j++)box(7.366*(j/8-.5),4.752,1.267,.03,2.696,.034,iron)
      bars(0,h-.103,7.35,.459,.323,iron,2)
      diamonds(0,h-.087,7.324,.411,.34,iron,6)
      air(-3.033,5.329)
      break
    }
    case 15:{
      wall('#694f40')
      wall('#b6a48a',h-3,3,0,wide,.105)
      facing('stone',0,1.49,wide,2.969,.199)
      for(const [u,width,n] of [[-2.969,1.332,2],[2.489,2.428,4]]){
        if(n===2)portal(u,width,2.187,white,'vidrio')
        else garage(u,width,2.187,'metal',white)
        arc(u,2.173,width,.246,white,.11,.414)
        box(u,1.178,.374,width,2.017,.038,shadow)
        trellis(u,.192,width,1.983,white,.454,n)
      }
      plate(-2.024,1.881,.398)
      pane(-.412,1.103,1.747,1.013,cream)
      blind(-.412,1.103,1.747,1.022)
      arc(-.412,2.096,1.787,.255,'#84624c',.11,.358,'#dfd5be')
      pane(-2.761,3.608,2.11,1.486,white)
      bars(-2.761,3.621,2.072,1.427,.465,white,12)
      pane(2.591,3.257,2.425,1.89,iron,'cortina',true)
      balcony(1.319,5.17,3.071,'#b9a690',silver,false,1.005)
      diamonds(1.319,3.297,5.124,.65,1.026,silver,10)
      course(0,2.997,wide,.144,white,.642,1.331)
      for(let j=0;j<9;j++){
        const y=5.284+j*.124,v=1.267-j*.104
        course(0,y,wide,.149,'#353238',v,.235)
        for(let k=0;k<33;k++)box(w*((k+.25+(j%2)*.5)/33-.5),y-.051,v+.099,.221,.079,.072,k%3?'#474143':'#564943')
      }
      break
    }
    case 16:{
      wall('#754b37')
      facing('brick',0,h/2,wide,h,.198,true)
      portal(-4.566,1.08,2.251,bronze)
      plate(-4.083,1.814,1.269)
      for(const u of [-1.906,2.356])pane(u,.917,2.611,1.382,bronze,'postigos')
      garden(.701,9.414,1.184,buff,.365,ochre,true)
      rail(.701,.575,9.432,1.604,1.184,ochre,59)
      rail(-4.657,.156,1.207,2.043,1.184,ochre,7)
      for(let i=0;i<22;i++){
        const u=-3.613+i*.409,t=.778+Math.sin(i*.501)*.517
        plant(u,1.372,.758,.393,t,.415,i%3?'#3d5037':'#496341')
        if(i%4===0)plant(u,1.353+t*.66,1.205,.292,.301,.246,'#617445')
      }
      wall('#aa7548',2.663,0,-8.681,6.521,1.334)
      facing('stone',-8.681,1.362,6.512,2.69,1.464)
      garage(-8.681,5.172,2.214,'cochera',bronze,1.551)
      blind(-8.681,2.172,5.178,.366,'#ba8743',1.697,7)
      for(const [u,v,width] of [[-8.659,-1.086,3.876],[-1.917,-3.068,2.101],[3.754,-3.619,1.774]]){
        box(u,h+1.034,v-.435,width,1.466,1.365,'#8c583d')
        box(u,h+1.428,v+.269,width-.18,.517,.054,shadow)
        rail(u,h+1.184,width-.17,.507,v+.307,bronze)
        box(u,h+1.846,v-.373,width+.268,.158,1.693,'#a55336',.154)
        facing('tejas',u,h+1.751,width+.264,.149,v+.486,true)
      }
      break
    }
    default:return false
  }
  return true
}
