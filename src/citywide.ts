import * as T from 'three'
import {indexSites} from './atlas'
import {mapSteps} from './hud'
import {heritage} from './heritage'
import {belgrano} from './belgrano'
import {surveyMeshes,type Relief} from './scans'
import {landmarksAndScreens} from './city'
import {escalators} from './subte-scene'
import {stairCuts} from './subte'
import {railwaySteps} from './railways'
import {calesitas} from './calesitas'
import {fountains} from './spray'
import {airport} from './airport'
import {terrainSteps} from './ground'
import {structureSteps} from './structures'
import {stadiums} from './arena'
import {venues,prepareVenues} from './venues'
import {sectors} from './sectors'
import {blockReader} from './blocks'
import {motorwayTraffic} from './motor-traffic'
import {vehicleModel} from './streets'
import {Batch} from './shapes'
import {skylineSteps} from './skyline'
import {replacedSkyline} from './towers'
import type {Atlas,Skyline} from './atlas'
import {localHit,type Solid} from './flight'

export {planFlight} from './fly-to'
export {explorer} from './explorer'
export {historyViewer} from './memory'
export {siteLink} from './atlas'
export {detailLink} from './close-views'
export {clearStreet,explore,streetView} from './navigation'

export type City=ReturnType<typeof buildCity> extends Generator<void,infer Result>?Result:never
export function* buildCity(renderer:T.WebGLRenderer,data:Atlas,far:Skyline,reliefs:Relief[],finishStreets:(group:T.Group,b:Batch)=>void){
  const city=new T.Group()
  const solids:Solid[]=[]
  yield* mapSteps(data)
  yield* indexSites(data)
  prepareVenues(data)
  const batch=new Batch()
  batch.cuts=stairCuts(data)
  const readBlock=blockReader(data)
  finishStreets(city,batch)
  yield
  const roads=yield* terrainSteps(city,data)
  const pavement=city.children.filter(child=>child.userData.pavement) as T.Mesh[]
  const airfield=airport(city,solids)
  yield
  const water=fountains(city)
  const carousels=calesitas(city,solids)
  yield
  const animateCity=landmarksAndScreens(city,batch,solids,data,()=>{})
  yield
  venues(city,batch,data,solids)
  const sport=stadiums(city,solids)
  yield
  const buildings=yield* structureSteps(city,solids,batch.cuts,data.areas,data.elevation)
  yield
  heritage(city,batch,solids)
  belgrano(city,solids,batch)
  yield
  const survey=yield* surveyMeshes(city,reliefs,renderer)
  yield
  const flow=motorwayTraffic(city,data,vehicleModel)
  const motion=escalators(city,data)
  yield
  const railwayTraffic=yield* railwaySteps(city,data.rail||[],data.trackside,roads,solids)
  yield
  const backdrop=yield* skylineSteps(city,data,far,replacedSkyline)
  const stream=sectors(city,data,far,roads,map=>renderer.initTexture(map),readBlock.near,readBlock.air,backdrop)
  batch.mount(city,true,true,288,1500)
  return {city,solids,obstacle:localHit(solids),roads,pavement,airfield,water,carousels,animateCity,sport,buildings,survey,flow,motion,railwayTraffic,stream}
}
