import {finish} from './finish.js'
import {approach,fountain} from './garden.js'
import {castle,rooms} from './castle.js'
import './mist.js'
import {trunk,cliff} from './materials.js'
import {canopy,surface,valley,clock} from './valley.js'
import * as T from 'three'
import {git,email,work,archive} from './data.js'
const $=s=>document.querySelector(s)
const titles=['Saksham',...work.map(w=>w[0]),'Let’s talk']
const dialog=$('dialog'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
titles.forEach((title,i)=>{
 $('nav').innerHTML+='<button data-go="'+i+'" aria-label="'+title+'"></button>'
 $('section').innerHTML+='<button data-go="'+i+'">0'+i+'　'+title+'</button>'
})
const link=(name,url)=>'<a href="'+url+'">'+name+' ↗</a>'
archive.forEach(([name,path])=>$('details').innerHTML+=link(name,git+'/'+path))
$('#menu').onclick=()=>dialog.showModal()
$('#close').onclick=()=>dialog.close()
let current=-1
let ride=null
function go(i,timed=false){
 dialog.close()
 if(timed&&!reduce){
  if(!ride)ride={from:progress,to:i,start:performance.now()}
  return
 }
 ride=null
 scrollTo({top:(document.documentElement.scrollHeight-innerHeight)*i/5,behavior:reduce?'instant':'smooth'})
}
for(const event of ['wheel','touchstart','pointerdown']){
 window.addEventListener(event,e=>{
  if(event==='wheel'||!e.target.closest?.('button,a'))ride=null
 },{passive:true})
}
window.addEventListener('keydown',e=>{
 if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End','Escape',' '].includes(e.key))ride=null
})
document.onclick=e=>{const b=e.target.closest('[data-go]');if(b)go(+b.dataset.go,!!b.closest('main'))}
$('#next').onclick=()=>go((current+1)%6,current<5)
function chapter(i){
 current=i
 const w=work[i-1]
 const [label,body,actions]=i===0?['Full-stack developer · India','I’m Saksham. I build tools for teams, from HR software to real-time chat.','<button data-go="1">Enter the castle　↓</button>']:i===5?['Contact · Delhi NCR','Have a project or role in mind?',link(email,'mailto:'+email)+link('GitHub',git)+link('LinkedIn','https://www.linkedin.com/in/saksham31203/')]:['0'+i+'　/　'+rooms[i-1]+'　·　'+w[2],w[4],link('Source code',git+'/'+w[1])+(w[6]?link(i===1?'Live demo':'Evaluation',w[6]):'')]
 $('main').innerHTML='<small>'+label+'</small><h1 class="'+(i?'':'home')+'">'+titles[i]+'<i>.</i></h1><p>'+body+'</p>'+(w?'<small>'+w[3]+'</small>':'')+'<div class="links">'+actions+'</div>'
 $('nav').childNodes.forEach((el,j)=>el.setAttribute('aria-current',i===j))
 $('.count').textContent='0'+i+' / 05'
 $('#next').textContent=i===5?'Begin again ↑':i?'Next stop ↓':'Scroll to explore ↓'
}
chapter(0)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.08,180)
const renderer=new T.WebGLRenderer({canvas:$('canvas'),antialias:true})
scene.background=new T.Color(0xffceb0)
const draw=finish(renderer,camera,reduce)
scene.fog=new T.FogExp2(0xb7ada1,.026)
let seed=51
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const batches=new Map(),dummy=new T.Object3D()
const box=new T.BoxGeometry(),rock=cliff,cone=new T.CylinderGeometry(.38,1,1,8),pole=new T.CylinderGeometry(.48,.52,1,12)
function add(g,c,x,y,z,w,h,d,a=0,b=0,r=0){
 if(x>3 && z>-29 && z<4 && g!==trunk && g!==canopy)return
 dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(a,b,r);dummy.updateMatrix()
 if(!batches.has(g))batches.set(g,[])
 batches.get(g).push([dummy.matrix.clone(),new T.Color(c)])
}
const wood=0x321e21,ink=0x201a22,red=0xb72f16,gold=0xffad47
function gate(z){
 for(const s of [-1,1]){
 add(pole,red,s*2.8,3.55,z,.56,7.1,.56,0,0,s*.04)
 add(pole,ink,s*2.91,.54,z,.66,1.1,.66)
 add(box,ink,s*2.68,6.96,z,.87,.28,.86)
 for(let j=0;j<3;j++)add(box,[red,wood,ink][j],s*3.87,7.2+j*.18,z,2.25,.21,.69+j*.14,0,0,s*.145)
 }
 add(box,red,0,5.73,z,8,.35,.38)
 for(let j=-12;j<=12;j++){
  const x=j*.2,y=4.88+.11*x*x
  add(box,0xa87946,x,y,z,.23,.074,.08,0,0,.22*x)
  if(j%4===0&&j!==0)for(let k=0;k<4;k++)add(box,0xf8e8ca,x+.04*(k%2),y-.09-k*.13,z,.095,.16,.016,0,0,.4*(k%2?1:-1))
 }
 for(let j=0;j<3;j++)add(box,[red,wood,ink][j],0,7.04+j*.18,z,5.7,.21,.69+j*.14)
 add(box,wood,0,6.35,z,.82,1.32,.45)
 add(box,gold,0,6.35,z+.24,.32,.65,.04)
}
function tower(x,y,z,floors){
 for(let j=0;j<floors;j++){
 const w=3.6-j*.32,k=y+j*2.55
 add(box,wood,x,k+1,z,w*1.5,2,w*1.5)
 for(let l=-2;l<=2;l++)add(box,0xff9843,x+l*w*.26,k+1,z+w*.76,w*.16,.83,.08)
 for(let l=0;l<6;l++)add(box,l===0?ink:0x34303a,x,k+2+l*.18,z,w*(2.4-.22*l),.21,w*(2.4-.22*l))
 for(const s of [-1,1])add(box,ink,x+s*w*1.14,k+2.17,z,w*.44,.18,w*2.4,0,0,s*.29)
 }
 add(cone,ink,x,y+floors*2.55+1.5,z,.26,3,.26)
}
function tree(x,y,z,h){
 if(x>3 && z>-29 && z<4)z=-33-x*.65
 const s=Math.sign(x)
 add(trunk,ink,x,y+h*.38,z,h*.061,h*.83,h*.061,0,0,s*.18)
 for(let j=0;j<12;j++){
 const a=rand()*6.28,len=h*(.15+rand()*.28),k=y+h*(.35+.038*j)
 const start=new T.Vector3(x-s*(k-y)*.18,k,z)
 const end=start.clone().add(new T.Vector3(len*Math.cos(a),len*.6,len*Math.sin(a)))
 const delta=end.clone().sub(start)
 const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.clone().normalize()))
 add(trunk,ink,...start.lerp(end,.5).toArray(),h*.014,delta.length(),h*.014,rot.x,rot.y,rot.z)
 for(let l=0;l<6;l++)add(canopy,[0x99290b,0xc9460c,0x661b11,0xee7814][l%4],end.x+(rand()-.5)*h*.28,end.y+rand()*h*.09,end.z+(rand()-.5)*h*.27,h*.45,h*.34,1,rand()*.85,rand()*2-1,rand()*.8-.4)
 }
}
for(let j=0;j<365;j++){
 const z=6-j*.5
 if(z< -16 && z> -130)continue
 add(box,[0x6b4140,0x674039,0x78483a][j%3],0,-.15,z,4.4,.26,.483)
 for(const s of [-1,1]){
 if(s===1&&z<=-12&&z>=-16)continue
 if(j%4===0)add(box,wood,s*2,.52,z,.17,1.2,.17)
 if(j%16===0){
 add(box,ink,s*2,1.19,z,.46,.15,.46)
 add(box,0xffcf77,s*2,1.53,z,.32,.58,.32)
 add(cone,ink,s*2,1.96,z,.47,.31,.47)
 add(rock,gold,s*2,2.16,z,.09,.12,.09)
 }
 }
}
for(const s of [-1,1]){
 for(const y of [.45,.96]){
  const end=s===1?-11.6:-16
  add(box,wood,s*2,y,(6-end)/2+end,.16,.14,6-end)
  add(box,wood,s*2,y,-153,.16,.14,46)
 }
 for(let j=0;j<120;j++){
 const x=s*(7+rand()*16),z=5-rand()*204
 add(rock,0x39303b,x,-3,z,Math.min(5,Math.abs(x)-3),3+rand()*5,5,0,rand(),0)
 if(j%4===0)tree(x,0,z,4+rand()*8)
 }
}
gate(-7);gate(-151)
tower(7,2,-47,5);tower(-8,2,-112,3);tower(8,3,-140,4);tower(0,1,-175,5)
for(let j=0;j<230;j++){
 const s=j%2?1:-1,z=-rand()*181,x=s*(4.5+rand()*8)
 const h=rand()*1.6+.36
 add(rock,wood,x,-.7,z,h*1.4,h,h,rand(),rand()*6,rand())
 if(j%3===0)for(let k=0;k<4;k++)add(canopy,0x666d2d,x+rand(),h-.5,z,2.2,1.45,1,0,k,0)
}
for(let j=0;j<7;j++)tree(j%2?5:-5,0,-4-j*24,10)
const wind=valley(scene,add,rock,box,rand)
const profile=[new T.Vector2(.09,-.64)]
for(let i=0;i<10;i++){
 const r=1-i*.09,y=i*.092-.5
 profile.push(new T.Vector2(r,y),new T.Vector2(.48*r,y+.13))
}
profile.push(new T.Vector2(0,.56))
const ridge=new T.LatheGeometry(profile,6)
for(let k=0;k<520;k++){
 const x=rand()*94-47,z=-42-rand()*32
 const height=3+rand()*5
 const y=2+Math.abs(x)*.19+Math.sin(x*.43)*1.6+rand()*2
 add(ridge,0x223e37,x,y,z,.16*height,height,.16*height)
}
const ranges=[]
for(const [geometry,all] of batches){
 const material=surface(geometry,rock)
 for(const end of [false,true]){
 const items=all.filter(([matrix])=> (matrix.elements[14]<-96)===end)
 if(!items.length)continue
 // Front-to-back lets the depth buffer reject hidden fragments early.
 items.sort(([a],[b])=>b.elements[14]-a.elements[14])
 const mesh=new T.InstancedMesh(geometry,material,items.length)
 items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
 scene.add(mesh)
 mesh.castShadow=mesh.receiveShadow=geometry!==canopy
 ranges.push({mesh,end})
 }
}
const outside=new T.Group()
 outside.add(...scene.children);scene.add(outside)
 const garden=new T.Group();scene.add(garden)
 const spray=fountain(garden)
 const timber=new T.MeshLambertMaterial({color:0x734336})
 for(const y of [.45,.96]){
  const edge=new T.Mesh(new T.BoxGeometry(4,.13,.15),timber)
  edge.position.set(0,y,-16);garden.add(edge)
 }
 for(let j=0;j<16;j++){
  const plank=new T.Mesh(new T.BoxGeometry(.493,.23,4.45),timber)
  plank.position.set(2.45+j*.5,-.15,-14);garden.add(plank)
 }
 for(const side of [-1,1]){
  for(const y of [.45,.96]){
   const rail=new T.Mesh(new T.BoxGeometry(8,.13,.15),timber)
   rail.position.set(6,y,-14+side*2);garden.add(rail)
  }
  for(let j=0;j<5;j++){
   const post=new T.Mesh(new T.BoxGeometry(.18,1.23,.18),timber)
   post.position.set(2+j*2,.54,-14+side*2);garden.add(post)
  }
 }
 garden.rotation.y=Math.PI/2;garden.position.set(14,0,-8)
 const ambient=new T.HemisphereLight(0xfff3ec,0x987581,1.5);scene.add(ambient);const interior=castle(scene,renderer)
const light=new T.DirectionalLight(0xffbf81,3)
light.castShadow=true
light.shadow.mapSize.set(1024,1024)
Object.assign(light.shadow.camera,{left:-18,right:18,top:18,bottom:-18,near:.5,far:75})
light.shadow.camera.updateProjectionMatrix()
light.shadow.normalBias=.055
light.shadow.radius=2.5
light.shadow.autoUpdate=false
scene.add(light,light.target)

const sky=document.createElement('canvas'),ctx=sky.getContext('2d')
const texture=new T.CanvasTexture(sky)
texture.colorSpace=T.SRGBColorSpace
scene.background=texture
function size(){
 const w=innerWidth,h=innerHeight,mobile=w<740
 renderer.setPixelRatio(Math.min(Math.max(1.1,devicePixelRatio),2,Math.sqrt(3200000/(w*h))))
 renderer.setSize(w,h)
 camera.setViewOffset(w,h,mobile?0:-w*.15,mobile?h*.14:0,w,h)
 texture.dispose();sky.width=w;sky.height=h
 const g=ctx.createLinearGradient(0,0,0,h*.68)
 g.addColorStop(0,'#435067');g.addColorStop(.55,'#f4a770');g.addColorStop(1,'#ffcead')
 ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
 const sun=ctx.createRadialGradient(w*(mobile?.62:.74),h*(mobile?.16:.255),0,w*(mobile?.62:.74),h*(mobile?.16:.255),h*.39)
 sun.addColorStop(0,'#fff7c9');sun.addColorStop(.28,'#ffc474aa');sun.addColorStop(1,'#ff965400')
 ctx.fillStyle=sun;ctx.fillRect(0,0,w,h)
 ctx.fillStyle='#fff6c7';ctx.beginPath();ctx.arc(w*(mobile?.62:.74),h*(mobile?.16:.255),h*.068,0,Math.PI*2);ctx.fill()
 for(let j=0;j<4;j++){
 ctx.beginPath();ctx.moveTo(0,h)
 for(let x=0;x<=w;x++){
 let y=.36+j*.082-(mobile?.14:0)
 for(let k=1;k<170;k*=2)y+=.09*Math.sin(x/h*6*k+j*7+k*3)/k
 const pine=Math.pow(Math.abs(Math.sin(x*.36+j)),8)*(.009+.009*Math.sin(x*.055))
 ctx.lineTo(x,(y-.002*Math.sin(x*47+j)-pine)*h)
 }
 ctx.lineTo(w,h);ctx.fillStyle=['#cc947d','#997372','#655661','#3c3847'][j];ctx.fill()
 }
 texture.needsUpdate=true
}
size();window.onresize=()=>{size();previous=-1}
const leaves=new T.InstancedMesh(new T.PlaneGeometry(.085,.045),new T.MeshBasicMaterial({color:0xff6929,side:T.DoubleSide}),240)
leaves.frustumCulled=false;scene.add(leaves)
let progress=0,last=0,previous=-1
function render(now){
 requestAnimationFrame(render)
 if(document.hidden)return
 const dt=Math.min(.08,(now-last)*.001);last=now
 const target=Math.max(0,Math.min(5,5*scrollY/(document.documentElement.scrollHeight-innerHeight)))
 if(reduce && previous===target)return
 previous=target
 if(ride){
  const t=T.MathUtils.clamp((now-ride.start)/3000,0,1)
  // Drive camera and scrollbar together so damping adds no extra settling time.
  progress=T.MathUtils.lerp(ride.from,ride.to,(1-Math.cos(Math.PI*t))/2)
  scrollTo({top:(document.documentElement.scrollHeight-innerHeight)*progress/5,behavior:'instant'})
  if(t===1)ride=null
 }else{
  progress=reduce?Math.round(target):T.MathUtils.damp(progress,target,5.6,dt)
 }
 const i=Math.round(progress)
 if(i!==current)chapter(i)
 const d=progress-i
 const entering=progress<1
 const ease=(a,b)=>T.MathUtils.smootherstep(progress,a,b)
 const opacity=entering?1-ease(.035,.22)+ease(.76,.97):1-T.MathUtils.smootherstep(Math.abs(d),.09,.34)
 $('main').style.opacity=opacity
 $('main').style.visibility=opacity===0?'hidden':'visible'
 // Ease off at the gate, then accelerate through the opening.
 const travel=entering?progress+.045*Math.sin(2*Math.PI*progress):
  progress-Math.sin(progress*2*Math.PI)*.038
 const time=reduce?0:now*.001
 camera.position.set(.82*Math.sin(travel*3.5),2.6+.62*Math.sin(travel*4.3),-travel*28)
 camera.rotation.set(.115+.055*Math.sin(travel*4),.09*Math.sin(travel*3.5)-.08*Math.sin(travel*5),.016*Math.sin(travel*4.8),'YXZ')
 clock.value=time
 const path=approach(progress)
 const sunZ=travel>4.24?-136:-12
 if(light.target.position.z!==sunZ){
  light.target.position.set(0,0,sunZ)
  light.position.set(14,13,sunZ-26)
  light.shadow.needsUpdate=true
  renderer.shadowMap.needsUpdate=true
 }
 renderer.shadowMap.autoUpdate=travel>.36&&travel<4.68
 const blend=interior(entering?path.distance/28:travel,time)
 const focus=entering?ease(.77,.98):blend*(1-T.MathUtils.smootherstep(Math.abs(d),.005,.335))
 camera.position.x*=1-blend
 if(innerWidth<740){camera.position.x-=1.75*focus;camera.position.z+=1.95*focus}
 camera.position.y=T.MathUtils.lerp(camera.position.y,2.48,blend)
 camera.rotation.y=T.MathUtils.lerp(camera.rotation.y,-.73,focus)
 camera.rotation.x=T.MathUtils.lerp(camera.rotation.x,innerWidth<740?.026:.085,blend)
 camera.rotation.z*=1-blend
 if(!entering){
  // Reframe the doors during the dolly, then turn toward the next exhibit.
  const center=1-focus
  const offset=innerWidth<740?0:Math.atan(.30*camera.aspect*Math.tan(T.MathUtils.degToRad(camera.fov/2)))
  const arc=Math.sin(2*Math.PI*progress)*center*center*blend
  camera.position.x-=.46*arc
  camera.position.y-=.17*center*blend
  camera.rotation.y-=offset*center*blend+.047*arc
  camera.rotation.x-=center*blend*(innerWidth<740?.19:.066)
  camera.rotation.z+=.009*arc
 }
 if(entering){
  const mobile=innerWidth<740
  const center=ease(.04,.28)
  camera.position.set(path.x-(mobile?1.75*focus:0),2.6-.12*center,-path.distance+(mobile?1.95*focus:0))
  const offset=mobile?0:Math.atan(.30*camera.aspect*Math.tan(T.MathUtils.degToRad(camera.fov/2)))
  camera.rotation.y=T.MathUtils.lerp(path.yaw-offset*center,-.73,focus)
  camera.rotation.x=T.MathUtils.lerp(.115,mobile?-.065:.01,center)*(1-focus)+(mobile?.026:.085)*focus
  camera.rotation.z=0
 }
 ambient.intensity=1.5-blend*1.08;light.intensity=3.05-blend*2.92
 scene.fog.density=.026-blend*.018
 garden.visible=progress<.73
 for(const {mesh,end} of ranges)mesh.visible=end!==garden.visible
 outside.visible=garden.visible||travel>4.24
 outside.rotation.y=garden.visible?Math.PI/2:0
 outside.position.set(garden.visible?14:0,0,garden.visible?-8:0)
 if(garden.visible)spray(time)
 leaves.visible=blend<.5
 if(outside.visible)wind(time,garden.visible?path.x-14:camera.position.z)
 if(leaves.visible)for(let j=0;j<leaves.count;j++){
 dummy.position.set(7*Math.sin(j*37+time*.32),10-(j*1.31+time*.59)%11,-((j*3.72+camera.position.z+180)%24)+camera.position.z)
 dummy.rotation.set(j+time*2,j*.11,time+j)
 dummy.scale.setScalar(1);dummy.updateMatrix();leaves.setMatrixAt(j,dummy.matrix)
 }
 if(leaves.visible)leaves.instanceMatrix.needsUpdate=true
 draw(scene)
}
requestAnimationFrame(render)



