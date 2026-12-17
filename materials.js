import * as T from 'three'
const loader=new T.TextureLoader()
function scan(name){
 const map=loader.load('/'+name+'.jpg',()=>window.dispatchEvent(new Event('resize')))
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.colorSpace=T.SRGBColorSpace
 return {value:map}
}
const stone=scan('rock_wall_02'),gravel=scan('aerial_rocks_02'),bark=scan('bark_willow_02'),soil=scan('forest_ground_04')
export const trunk=new T.CylinderGeometry(.31,.54,1,9)
export const cliff=new T.IcosahedronGeometry(1,5)
const p=cliff.attributes.position
for(let i=0;i<p.count;i++){
 const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
 const scale=1+.104*Math.sin(x*9+z*5)*Math.cos(y*8)+.044*Math.sin(27*y+14*z)
 const edge=t=>Math.sign(t)*Math.pow(Math.abs(t),.76)
 p.setXYZ(i,edge(x)*scale,edge(y)*scale,edge(z)*scale)
}
cliff.computeVertexNormals()
export function scanned(g){
 const isRock=g===cliff
 const m=new T.MeshLambertMaterial()
 m.customProgramCacheKey=()=>isRock?'outcrop':'bark'
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{stone,gravel,bark,soil})
  s.vertexShader='varying vec3 wp; varying vec3 smoothN;\n'+s.vertexShader.replace('#include <project_vertex>','smoothN=mat3(instanceMatrix)*normal;wp=(instanceMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>')
  s.fragmentShader=`
   varying vec3 wp; varying vec3 smoothN;
   uniform sampler2D stone,gravel,bark,soil;
   vec3 projectScan(sampler2D tex,vec3 q,vec3 w){
    return texture2D(tex,q.zy).rgb*w.x+texture2D(tex,q.xz).rgb*w.y+texture2D(tex,q.xy).rgb*w.z;
   }
  `+s.fragmentShader.replace('#include <color_fragment>',`
   vec3 N=normalize(cross(dFdx(wp),dFdy(wp)));
   N=normalize(mix(N,normalize(smoothN),.75)); vec3 w=pow(abs(N),vec3(4.));
   w/=dot(w,vec3(1.));
   ${isRock?`
    vec3 base=projectScan(stone,wp*.14,w);
    vec3 detail=projectScan(gravel,wp*.38,w);
    vec3 moss=projectScan(soil,wp*.29,w)*vec3(.53,.86,.44);
    vec3 face=base*(.44+detail*3.)*vec3(.65,.74,.85);
    diffuseColor.rgb=mix(face,moss,smoothstep(.18,.75,N.y+detail.r*.74))*(.32+.68*smoothstep(-2.,3.,wp.y));
   `:`
    diffuseColor.rgb=projectScan(bark,wp*vec3(.68,.28,.68),w)*vec3(.48,.37,.31);
   `}
  `)
 }
 return m
}

export function branches(c,n){
 const r=Math.random
 function twig(x,y,a,len,level){
  const u=x+Math.cos(a)*len,v=y+Math.sin(a)*len
  c.strokeStyle='#353535';c.lineWidth=level*.74+.42
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
  if(level<4)for(let j=0;j<8;j++){
   const tone=Math.floor(46+r()*195)
   c.save();c.translate(u+r()*87-43,v+r()*74-37);c.rotate(a+r()*3)
   c.fillStyle='rgb('+tone+','+tone+','+tone+')'
   c.beginPath()
   for(let k=0;k<14;k++){
    const t=k*Math.PI/7,d=k%2?4:6+r()*7
    c.lineTo(d*Math.cos(t),d*Math.sin(t))
   }
   c.fill();c.restore()
  }
  if(level)for(const sign of [-1,1])twig(u,v,a+sign*(.2+r()*.69),len*(.69+r()*.16),level-1)
 }
 for(let j=0;j<16;j++){
  const x=n*(.28+r()*.44),y=n*(.43+r()*.29)
  twig(x,y,-1.57+(x/n-.5)*5+r()*1.7-.85,27+r()*51,4)
 }
}
