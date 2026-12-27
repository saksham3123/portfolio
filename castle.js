import * as T from 'three'
import {work} from './data.js'

export const rooms=['Records hall','Observatory','Treasury','Lantern gallery']
export function castle(scene,renderer){
 const loader=new T.TextureLoader()
 function material(name,repeat,color){
  const maps=['diff','nor_gl','rough'].map(type=>{
   const t=loader.load('/'+name+'_'+type+'.jpg',()=>window.dispatchEvent(new Event('resize')))
   t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...repeat);t.anisotropy=4
   return t
  })
  maps[0].colorSpace=T.SRGBColorSpace
  return new T.MeshStandardMaterial({map:maps[0],normalMap:maps[1],roughnessMap:maps[2],color,normalScale:new T.Vector2(.75,.75)})
 }
 const wood=material('dark_wood',[1,2],0xffcfac),stone=material('castle_brick_broken_06',[2,2],0x968e88)
 const floor=material('wood_floor_deck',[3,6],0xd6b696),cedar=material('wood_table_001',[1,1],0xbc7b55)
 const brass=new T.MeshStandardMaterial({color:0xe0a255,metalness:.59,roughness:.29})
 const black=new T.MeshStandardMaterial({color:0x18151b})
 const glow=c=>new T.MeshBasicMaterial({color:c})
 const paper=glow(0xffd292),cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,40,24)
 const column=new T.CylinderGeometry(1,1,1,32)
 const root=new T.Group();scene.add(root)
 const halls=[],doors=[],motions=[]
 const accents=[0xffac55,0x83cfff,0xff6634,0xff9bab]
 const pools=[0xffbf86,0x96ccff,0xff9562,0xffb7ca]
 let seed=707
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 function group(parent,x,y,z){
  const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o
 }
 function obj(parent,m,x,y,z,w,h,d,g=cube){
  const o=new T.Mesh(g,m)
  o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o)
  o.castShadow=!m.isMeshBasicMaterial;o.receiveShadow=true
  return o
 }
 function lantern(parent,x,y,z,r,m){
  const g=group(parent,x,y,z)
  obj(g,brass,0,(6-y)/2,0,.012,6-y,.012,column)
  obj(g,m,0,0,0,r,r*1.38,r,sphere)
  for(let k=-5;k<=5;k++){
   const a=r*Math.sqrt(1-(k/5.4)**2)+.009
   obj(g,black,0,k*r*.25,0,a,k%5?.013:.085,a,column)
  }
  obj(g,brass,0,-r*1.7,0,.026,r*.96,.026,column)
  return g
 }
 function plaque(i){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=1280
  const c=canvas.getContext('2d')
  c.fillStyle=['#39231c','#101e31','#471811','#301b2c'][i];c.fillRect(0,0,1024,1280)
  for(let j=0;j<55000;j++){
   c.fillStyle='rgba(224,186,119,'+random()*.12+')';c.fillRect(random()*1024,random()*1280,1+random()*3,2)
  }
  c.strokeStyle=c.fillStyle='#ffda93';c.lineWidth=3;c.textAlign='center'
  for(const n of [28,43])c.strokeRect(n,n,1024-2*n,1280-2*n)
  c.font='34px monospace';c.fillText('0'+(i+1)+'    /    '+rooms[i].toUpperCase(),512,158)
  c.save();c.translate(512,487)
  for(let j=0;j<[12,5,8,6][i];j++){
   c.rotate(2*Math.PI/[12,5,8,6][i]);c.beginPath();i===2?c.rect(-105,-105,210,210):c.ellipse(0,i===1?0:-91,34+i*12,i===1?216:117,0,0,Math.PI*2);c.stroke()
  }
  c.restore()
  c.font='92px Georgia';c.fillText(work[i][0],512,884,910)
  c.font='31px monospace';c.fillText(work[i][2].toUpperCase(),512,990)
  c.fillStyle='#b13924';c.fillRect(461,1080,102,102);c.fillStyle='#ffe6ae';c.font='72px Georgia';c.fillText('S',512,1156)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return new T.MeshBasicMaterial({map})
 }
 // Open threshold and flared overlapping roof courses
 const front=group(root,0,0,-18)
 for(const side of [-1,1]){
  obj(front,stone,side*5.4,3,0,6.4,6,.85)
  obj(front,wood,side*2.29,2.9,.6,.46,5.8,.64)
  lantern(front,side*3.05,3.45,1,.44,paper)
 }
 for(let j=0;j<3;j++){
  const y=5.3+j*2.23,w=9-j*1.65
  obj(front,wood,0,y,0,w*1.65,1.65,4)
  for(let k=-5;k<=5;k++){
   obj(front,paper,k*w*.13,y,.01+2,w*.105,.97,.04)
   obj(front,wood,k*w*.13,y,2.05,.06,1,.04)
  }
  const shape=new T.PlaneGeometry(2*w,6,40,12),p=shape.attributes.position
  for(let k=0;k<p.count;k++){
   const x=p.getX(k),z=p.getY(k)
   p.setXYZ(k,x,1.65-.32*Math.abs(z)+.71*(x/w)**6,z)
  }
  shape.computeVertexNormals()
  const tile=black.clone();tile.side=T.DoubleSide
  obj(front,tile,0,y,0,1,1,1,shape)
  for(let k=-24;k<=24;k++){
   const x=k*w/24
   obj(front,black,x,y+1.2+.71*(x/w)**6,1.5,.065,3.22,.065,column).rotation.x=-1.26
  }
 }
 for(let i=0;i<4;i++){
  const g=group(root,0,0,-28*(i+1));halls.push(g)
  const tint=glow(accents[i])
  obj(g,floor,0,-.03,-4,12,.15,28)
  obj(g,wood,0,6.17,-4,12,.32,28)
  for(const side of [-1,1]){
   obj(g,i===2?stone:wood,side*6,3,-4,.3,6,28)
   for(let j=0;j<7;j++){
    const z=8-j*4
    if(side===1&&j===3)continue
    obj(g,wood,side*4.75,3,z,.21,6,.21,column)
    for(const y of [.2,5.55])obj(g,brass,side*4.75,y,z,.24,.21,.24,column)
    obj(g,cedar,side*4.75,5.63,z,1.35,.29,.86)
    if(side===1)obj(g,wood,0,5.89,z,12,.35,.44)
    if(side<0||j%2===0){
     obj(g,tint,side*5.79,3,z, .03,3.8,3.1)
     for(let k=-3;k<=3;k++)obj(g,wood,side*5.73,3,z+k*.44,.09,4,.059)
     for(let k=-3;k<=3;k++)obj(g,wood,side*5.73,3+k*.53,z,.09,.055,3.3)
    }
   }
  }

  const display=group(g,3.74,0,-4.18);display.rotation.y=-.76
  obj(display,black,0,.24,0,5,.48,2.4)
  obj(display,brass,0,.49,0,5,.035,2.4)
  obj(display,plaque(i),0,3.13,0,2.55,3.2,1,new T.PlaneGeometry())
  for(const y of [1.49,4.77])obj(display,brass,0,y,0,.063,2.85,.063,column).rotation.z=Math.PI/2
  for(const s of [-1,1]){
   obj(display,brass,s*.95,5.37,0,.013,1.23,.013,column)
   lantern(display,s*1.91,3.92,.39,.27,tint)
  }
  if(i===0){
   for(const s of [-1,1]){
    const shelf=group(g,4.12,0,-4.7+s*5.35);shelf.rotation.y=-Math.PI/2
    obj(shelf,wood,0,2.42,0,4.6,4.84,.24)
    for(let k=0;k<7;k++){
     obj(shelf,cedar,0,.34+k*.63,.31,4.7,.09,.82)
     for(let b=0;b<15;b++)obj(shelf,[black,cedar,brass,wood][Math.floor(random()*4)],b*.29-2,.66+k*.63,.41,.21,.38+random()*.16,.47).rotation.z=.12*random()
    }
   }
  }else if(i===1){
   const rings=group(display,0,3.1,-.32)
   for(let j=0;j<5;j++)obj(rings,brass,0,0,0,1,1,1,new T.TorusGeometry(2.25+j*.09,.035,10,100)).rotation.set(.17*j,.15*j,j)
   motions.push(t=>rings.rotation.z=t*.12)
   for(let j=0;j<135;j++)obj(g,paper,random()*10-5,5.47,-random()*16,.026,.026,.026,sphere)
  }else if(i===2){
   for(let j=0;j<7;j++){
    const chest=group(g,3.45,.05,j*1.75-10)
    obj(chest,cedar,0,.48,0,1.86,.96,1.52)
    for(const z of [-.52,.52])obj(chest,brass,0,.48,z,1.89,1,.088)
    for(let k=0;k<8;k++)obj(chest,brass,random()*1.1-.55,1.12+k*.06,random()-.5,.52,.135,.29)
   }
  }else{
   for(let j=0;j<34;j++){
    const l=lantern(g,(j%2?1:-1)*(2.5+random()*2),2+random()*3,-7-random()*9,.15+random()*.21,j%3?tint:paper)
    motions.push(t=>l.rotation.z=.049*Math.sin(t+j))
   }
  }
 }
 // Keep all five thresholds independent of room visibility.
 for(let n=0;n<=4;n++){
  const z=-18-28*n
  const frame=group(root,0,0,z)
  obj(frame,wood,0,5.55,0,12.2,1.18,.64)
  obj(frame,black,0,5,.36,5.3,.26,.34)
  obj(frame,brass,0,4.89,.54,5,.034,.04)
  for(const side of [-1,1]){
   obj(frame,wood,side*4,3,0,4.16,6.1,.52)
   obj(frame,black,side*2.07,2.5,.32,.29,5,.35)
   for(const y of [.27,4.63])obj(frame,brass,side*2.07,y,.33,.31,.13,.38)
   const door=group(frame,side,0,0)
   doors.push({door,side,z})
   obj(door,cedar,0,2.5,0,2,5,.16)
   obj(door,paper,0,3.17,.09,1.76,2.93,.032)
   for(let k=-3;k<=3;k++)obj(door,wood,k*.24,3.17,.13,.044,3,.052)
   for(let k=-4;k<=4;k++)obj(door,wood,0,3.17+k*.34,.14,1.8,.048,.052)
   for(const y of [.22,1.67,4.67])obj(door,black,0,y,.13,2,.115,.065)
   obj(door,brass,-side*.76,1.26,.13,.089,.21,.048)
  }
 }
 // Batch repeated timber, shelving and lantern parts in their local frames.
 function batch(parent){
  const sets=new Map()
  for(const item of parent.children){
   if(item.isGroup){batch(item);continue}
   const id=item.geometry.uuid+item.material.uuid
   if(!sets.has(id))sets.set(id,[])
   sets.get(id).push(item)
  }
  for(const list of sets.values()){
   if(list.length<4)continue
   const first=list[0],mesh=new T.InstancedMesh(first.geometry,first.material,list.length)
   mesh.castShadow=first.castShadow;mesh.receiveShadow=true
   list.forEach((item,i)=>{item.updateMatrix();mesh.setMatrixAt(i,item.matrix);parent.remove(item)})
   parent.add(mesh)
  }
 }
 batch(root)
 const transition=new T.Color()
 const key=new T.SpotLight(0xffe0b5,260,22,.95,.68,1.5)
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.028
 const fill=new T.PointLight(0xff9351,38,12,1.7)
 scene.add(key,key.target,fill)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 return (travel,time)=>{
  const distance=28*travel
  const chapter=T.MathUtils.clamp(travel-1,0,3)
  const i=Math.floor(chapter),next=Math.min(3,i+1)
  const mix=T.MathUtils.smootherstep(chapter-i,.32,.85)
  const blend=T.MathUtils.smoothstep(distance,13,21)*(1-T.MathUtils.smoothstep(distance,120,130))
  // Each hall starts ten units before its center. Load the next one
  // just before the doors begin opening, including on reverse scroll.
  halls.forEach(g=>{
   const offset=distance+g.position.z
   g.visible=(g===halls[0]||offset>=-21)&&offset<=29
  })
  front.visible=distance<22
  for(const {door,side,z} of doors){
   const gap=Math.abs(distance+z)
   door.parent.visible=gap<39
   if(!door.parent.visible)continue
   const open=z===-18?1-T.MathUtils.smootherstep(gap,.96,5.8):1-T.MathUtils.smootherstep(gap,2,10)
   door.position.x=side*(1+2.05*open)
  }
  // The rotating rings and swinging lanterns also cast moving shadows.
  key.shadow.autoUpdate=!key.shadow.map||blend>0&&(key.position.z!==-distance+.4||halls[1].visible||halls[3].visible)
  key.position.set(-2,5.3,-distance+.4);key.target.position.set(4,1,-distance-5)
  key.color.set(pools[i]).lerp(transition.set(pools[next]),mix);key.intensity=blend*185
  fill.position.set(2,2.3,-distance-3);fill.color.set(accents[i]).lerp(transition.set(accents[next]),mix);fill.intensity=blend*(24+Math.sin(time*4))
  motions.forEach(f=>f(time))
  return blend
 }
}
