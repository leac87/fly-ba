import * as T from 'three'
import {WebGLProgram} from 'three/src/renderers/webgl/WebGLProgram.js'
import {writeFileSync,readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {topography} from '../src/topography.ts'
import {ElevationGrid} from '../src/terrain.ts'
const grid=new ElevationGrid(JSON.parse(gunzipSync(readFileSync('public/metro/terrain.bin'))))
const setup=topography(grid)
for(const key of ['basic','depth','lambert','phong','points']){
  const codes={}
  const gl={createProgram:()=>({}),createShader:key=>key,shaderSource:(name,s)=>codes[name]=s,VERTEX_SHADER:'vert',FRAGMENT_SHADER:'frag',
    compileShader(){},attachShader(){},bindAttribLocation(){},linkProgram(){}}
  const renderer={getContext:()=>gl,debug:{},outputColorSpace:T.SRGBColorSpace}
  const mat=new T.MeshLambertMaterial()
  const mesh=new T.Mesh(new T.BoxGeometry(),mat)
  setup(mesh)
  const p={...T.ShaderLib[key],uniforms:{},defines:{},precision:'highp',shaderType:key,shaderName:key,outputColorSpace:T.SRGBColorSpace,
    numClipIntersection:0,numClippingPlanes:0,numDirLights:1,numSpotLights:0,numPointLights:0,numRectAreaLights:0,numHemiLights:1,
    numDirLightShadows:1,numSpotLightShadows:0,numSpotLightMaps:0,numPointLightShadows:0,numSpotLightShadowsWithMaps:0,
    numLightProbes:0,shadowMapEnabled:true,shadowMapType:T.PCFSoftShadowMap,toneMapping:T.NoToneMapping,depthPacking:key==='depth'?T.RGBADepthPacking:0,
    instancing:key!=='points',vertexColors:true,useFog:true,fog:true,fogExp2:true,map:key==='phong',mapUv:'uv'}
  mat.onBeforeCompile(p,renderer)
  new WebGLProgram(renderer,'',p,{})
  for(const [type,s] of Object.entries(codes)){
    if(s.includes('undefined'))console.log(key,type,s.split('\n').filter(s=>s.includes('undefined')).slice(0,5))
    writeFileSync('.geo/probe-'+key+'.'+type,s.replace(/#version 300 es/,'#version 330 core').replace(/^\s*precision .*?;/gm,'').replace(/\b(highp|lowp|mediump)\b/g,''))
  }
}

