import {trunk,scanned,branches} from './materials.js'
import * as T from 'three'
export const clock={value:0}
export const canopy=new T.PlaneGeometry()
function paint(n,draw){
 const c=document.createElement('canvas')
 c.width=c.height=n
 draw(c.getContext('2d'),n)
 const map=new T.CanvasTexture(c)
 map.wrapS=map.wrapT=T.RepeatWrapping
 return map
}
const noise=paint(512,(c,n)=>{
 for(let s=4;s<=n;s*=2){
  const a=document.createElement('canvas')
  a.width=a.height=s
  const p=a.getContext('2d'),image=p.createImageData(s,s)
  for(let i=0;i<image.data.length;i+=4){
   image.data[i]=image.data[i+1]=image.data[i+2]=Math.random()*255
   image.data[i+3]=255
  }
  p.putImageData(image,0,0)
  c.globalAlpha=s===4?1:.38
  c.drawImage(a,0,0,n,n)
 }
})
const foliage=paint(1024,branches)
export function surface(g,stone){
 if(g===stone||g===trunk)return scanned(g)
 const leaf=g===canopy
 const material=leaf?new T.MeshBasicMaterial({map:foliage,alphaTest:.19,side:T.DoubleSide}):new T.MeshLambertMaterial()
 material.customProgramCacheKey=()=>leaf?'maple':g===stone?'stone':'wood'
 material.onBeforeCompile=s=>{
  s.uniforms.time=clock;s.uniforms.grain={value:noise}
  s.vertexShader='uniform float time; varying vec3 world;\n'+s.vertexShader.replace('#include <project_vertex>',`
    world=(instanceMatrix*vec4(transformed,1.)).xyz;
    ${leaf?'world=(modelMatrix*vec4(world,1.)).xyz;':''}
    ${leaf?`transformed.x+=.063*sin(time*1.65+world.z*.8+world.y)*uv.y;
    transformed.y+=.045*cos(time*2.1+world.x+world.z)*uv.x;`:''}
    #include <project_vertex>`)
  s.fragmentShader='uniform sampler2D grain; varying vec3 world;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   ${leaf?`
    // Thin-leaf transmission approximation for canopy cards.
    vec3 ray=normalize(world-cameraPosition);
    float back=pow(max(dot(ray,normalize(vec3(14.,13.,-26.))),0.),5.);
    diffuseColor.rgb*=vec3(.95,.92,.87)+back*vec3(1.85,1.38,.64)*(1.2-diffuseColor.a*.62);
   `:''}
   vec2 q=vec2(world.x+.71*world.z,world.y+world.z*.33);
   float f=texture2D(grain,q*vec2(${g===stone?'.28,.55':'.19,3.1'})).r;
   float fine=texture2D(grain,q*1.6).r;
   diffuseColor.rgb*=clamp(1.+(f-.5)*2.6+(fine-.5)*1.4,.24,1.65);
   ${g===stone?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.042,.065,.022),smoothstep(.56,.72,f)*.84);':''}
  `)
 }
 return material
}
export function valley(scene,add,rock,box,rand){
 const mist=[],glows=[]
 const halo=paint(128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'white');g.addColorStop(.23,'#ffffff70');g.addColorStop(1,'#ffffff00')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 function cloud(x,y,z,w,h,lit){
  const m=new T.SpriteMaterial({map:halo,color:lit?0xff8529:0xc1d9da,opacity:lit?.89:.34,depthWrite:false,fog:!lit,blending:lit?T.AdditiveBlending:T.NormalBlending})
  const sprite=new T.Sprite(m)
  sprite.position.set(x,y,z);sprite.scale.set(w,h,1)
  scene.add(sprite);(lit?glows:mist).push({sprite,x,y})
 }
 for(let z=6;z>-174;z-=8)for(const s of [-1,1]){
  if(z< -12&&z> -130)continue
  cloud(s*2,1.54,z+.24,2.1,2.1,true)
  cloud(s*6,rand()*3-1,z,21,3+rand()*6,false)
  for(const side of [-1,1])add(box,0x251413,s*2+.16*side,1.54,z+.17,.03,.62,.04)
  add(box,0x321912,s*2,1.53,z+.18,.36,.027,.04)
 }
 const water=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{time:clock,grain:{value:noise}},
  vertexShader:`varying vec2 v;varying float depth;
  void main(){v=uv;
  vec3 q=position;
  float f=1.-uv.y;
  q.z+=1.7*sqrt(f)+.22*sin(21.*uv.x+f*3.)+.15*cos(39.*uv.x);
  q.x*=.61+f*.57;
  vec4 p=modelViewMatrix*vec4(q,1.);depth=-p.z;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec2 v;varying float depth;uniform float time;uniform sampler2D grain;
  void main(){
   float x=v.x+.014*sin(16.*v.y+time*3.)+.03*sin(v.y*6.);
   float y=sqrt(1.01-v.y);
   float warp=texture2D(grain,vec2(x*.7,y*.83-time*.27)).r;
   x+=(warp-.5)*(.025+.09*y);
   float stream=texture2D(grain,vec2(x*1.9,y*.22)).r;
   float streak=texture2D(grain,vec2(x*3.,y*.68-time*.53)).r;
   float spray=texture2D(grain,vec2(x*5.,y*3.-time*1.2)).r;
   float edge=smoothstep(.0,.14,min(x,1.-x))*smoothstep(.0,.08,v.y)*smoothstep(0.,.035,1.-v.y);
   float ribbon=.5+.5*sin(34.*x+1.8*sin(x*13.)+warp);
   float alpha=edge*smoothstep(.32,.64,stream*.35+streak*.36+ribbon*.29)*exp(-.00069*depth*depth);
   alpha*=.68+.32*smoothstep(.17,.76,spray);
   gl_FragColor=vec4(mix(vec3(.12,.17,.18),vec3(.92,.99,1.),smoothstep(.32,.7,streak*.65+spray*.35)),alpha);
   #include <colorspace_fragment>
  }`
 })
 for(const [s,z,h] of [[-1,-26,12],[-1,-56,16],[1,-73,14],[1,-105,18],[-1,-130,14],[1,-163,12]]){
  for(let k=0;k<9;k++)add(rock,0x363331,s*(5.3+k*.62),h-3.45,z-1.5,1.38,1.48,1.7,0,k,0)
  for(let k=0;k<12;k++)cloud(s*(5+rand()*4),rand()*1.8-.2,z+2+rand(),2+rand()*4,1+rand()*3,false)
  for(let j=0;j<20;j++){
   const offset=rand()*9
   add(rock,0x373842,s*(6+offset),-2,z-4-rand()*3,2+rand()*2,h*(.84+rand()*.39),3.6,0,rand(),.08)
  }
  for(let j=0;j<3;j++){
   const sheet=new T.Mesh(new T.PlaneGeometry(4-j*.71,h+2,48,18),water)
   sheet.position.set(s*(7+j*.43),h*.5-1,z+j*.29)
   sheet.rotation.y=-s*.44
   scene.add(sheet)
   cloud(s*(6+j),.6,z+1,9,7,false)
  }
 }
 return (time,z)=>{
  for(const [i,{sprite,x,y}] of mist.entries()){
   sprite.position.x=x+Math.sin(time*.32+i)*2.6
   sprite.position.y=y+Math.cos(time*.27+i)*.36
   sprite.material.opacity=.48*T.MathUtils.smoothstep(z-sprite.position.z,1,10)
  }
  glows.forEach(({sprite},i)=>sprite.material.opacity=(.87+.09*Math.sin(time*7+i))*Math.exp(-.003*(z-sprite.position.z)**2))
 }
}

