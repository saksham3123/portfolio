import {basin} from './basin.js'
import * as T from 'three'
import { Water } from 'three/addons/objects/Water.js'

// Periodic slopes keep the ripple field seamless as it drifts.
function normals(){
 const size=256, data=new Uint8Array(size*size*4)
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const x=i*Math.PI*2/size,y=j*Math.PI*2/size,k=(i+j*size)*4
  const bend=Math.sin(6*x+2*y)+.6*Math.sin(11*y-4*x)
  data[k]=128+7*Math.sin(12*x+4*y+bend)+4*Math.cos(37*x-12*y)
  data[k+1]=128+9*Math.cos(13*y+3*x+bend)+5*Math.sin(33*y-9*x+bend)
  data[k+2]=254;data[k+3]=255
 }
 const map=new T.DataTexture(data,size,size)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 return map
}
export function river(base,basins){
 const size=innerWidth<740?320:512
 const pond=new Water(new T.CircleGeometry(21,96),{
  textureWidth:size,textureHeight:size,waterNormals:normals(),
  distortionScale:1.45,waterColor:0x184b51,sunColor:0xffda9b,
  sunDirection:new T.Vector3(-.7,.31,-.54).normalize(),fog:true
 })
 pond.rotation.x=-Math.PI/2;pond.position.y=-.25
 pond.material.uniforms.size.value=12
 base.add(pond)
 // Reuse one planar reflection for all three bowls. Hide them from the mirror pass.
 for(const [i,bowl] of basins.entries())bowl.material=basin(pond,[2.76,1.49,.72][i],[22,18,12][i])
 // The valley moves as one group. Reflect the actual bridge, trees and castle.
 const reflect=pond.onBeforeRender
 let prev=-1
 pond.onBeforeRender=function(...args){
  const t=pond.material.uniforms.time.value
  if(t>0&&t-prev<.012)return
  prev=t
  const hidden=base.children.filter(o=>o!==pond&&o.isMesh&&o.visible)
  for(const o of hidden)o.visible=false
  try{reflect.apply(this,args)}finally{for(const o of hidden)o.visible=true}
 }
 let seed=439
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const grass=new T.BufferGeometry(),xyz=[],colors=[]
 const green=new T.Color()
 for(let i=0;i<8600;i++){
  const z=rand()*25-10,side=i%3?-1:1
  const x=side*(4.7+rand()*3+Math.sin(z*.8)*.67)
  if(side>0&&z>3)continue
  const y=-.27,h=.32+rand()*.51,w=.025+rand()*.045
  xyz.push(x-w,y,z,x+w,y,z,x+rand()*.45-.22,y+h,z+.08)
  green.setHSL(.16+rand()*.09,.29,.11+rand()*.2)
  for(const scale of [.19,.3,1.3])colors.push(green.r*scale,green.g*scale,green.b*scale)
 }
 grass.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 grass.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const reeds=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const wind={value:0}
 reeds.onBeforeCompile=s=>{
  s.uniforms.wind=wind
  s.vertexShader='uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  transformed.x+=.12*max(position.y+.27,0.)*sin(wind*1.4+position.z*1.2+position.x);`)
 }
 base.add(new T.Mesh(grass,reeds))
 return time=>{wind.value=time;pond.material.uniforms.time.value=time*.38}
}
