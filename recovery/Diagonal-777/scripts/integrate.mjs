import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const base=dirname(dirname(fileURLToPath(import.meta.url)))
const old=`  offices(ypf,59.62,37.5,17,false)
  for(let i=-4;i<=4;i++){
    const m=i*6.601,entry=i===1
    ypf.box(m,entry?2.97:2.2,.515,5.23,entry?5.85:2.73,.095,bronze)
    if(entry){
      for(const side of [-1,1]){
        ypf.box(m+side*1.882,3.76,.642,.49,7.27,.63,lintel)
        ypf.box(m+side*1.278,2.54,.586,1.83,4.47,.088,'#43362c')
      }
      ypf.box(m,3.57,.652,1.75,6.53,.766,'#a5a096')
    }else{
      for(let k=-8;k<=8;k++)ypf.box(m+k*.307,2.17,.592,.025,2.64,.038,'#302927')
      for(let k=-2;k<=2;k++)ypf.box(m,2.18+k*.535,.602,5.21,.044,.038,'#5b4e44')
    }
  }`
const oldMark="mark(frame(b,24.413,30.285,A-Math.PI),0,2.778,1.091,.565,.364,'777',37361)"
const newMark="mark(frame(b,ypfPlate.u,ypfPlate.v,A-Math.PI),0,ypfPlate.height,ypfPlate.depth,ypfPlate.width,ypfPlate.h,'777',37361)"
export const referenceScene=`  const ypf=frame(b,31.02,30.27,A-Math.PI+.0027)
${old}
  b.foundation=foundation(data,72,-2)`
const newScene=referenceScene.replace(old,'  ypfElevation(ypf)')
export const referenceMark=oldMark
const oldPose='id===37361?[21,10.7,24,30.28,.346]'
const newPose='id===37361?[21,10.7,29.9,29.83,.192]'
export function integrate(scene,views){
  scene=scene.replaceAll('\r\n','\n')
  views=views.replaceAll('\r\n','\n')
  if(!scene.includes(newScene)){
    if(scene.split(referenceScene).length!==2)throw Error('Compare current YPF geometry before integrating')
    scene="import {ypfElevation,ypfPlate} from './ypf-777'\n"+scene.replace(referenceScene,newScene)
  }
  if(!scene.includes(newMark)){
    if(scene.split(oldMark).length!==2)throw Error('Compare the P37361 plate before integrating')
    scene=scene.replace(oldMark,newMark)
  }
  if(!views.includes(newPose)){
    if(views.split(oldPose).length!==2)throw Error('Compare current P37361 pose before integrating')
    views=views.replace(oldPose,newPose)
  }
  return {'diagonal-scene.ts':scene,'diagonal.ts':views,'ypf-777.ts':readFileSync(join(base,'src','ypf-777.ts'),'utf8')}
}
// Generate a reviewable overlay beside this script. Never modify the game
// directory, which may contain recovered files or more recent edits.
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  if(!process.argv[2])throw Error('Pass the directory containing the complete Fly BA project')
  const read=name=>readFileSync(resolve(process.argv[2],'src',name),'utf8')
  const out=integrate(read('diagonal-scene.ts'),read('diagonal.ts'))
  const save=join(base,'overlay','src')
  mkdirSync(save,{recursive:true})
  for(const [file,text] of Object.entries(out))writeFileSync(join(save,file),text,{flag:'wx'})
  console.log('Proposed files',save)
}
