import {river} from './river.js'
import * as T from 'three'

export function fountain(parent){
 const base=new T.Group()
 base.position.set(0,-.22,-21)
 parent.add(base)
 const stone=new T.MeshStandardMaterial({color:0x555358,roughness:.81})
 const bronze=new T.MeshStandardMaterial({color:0x937343,metalness:.34})
 const water=new T.MeshPhongMaterial({color:0x357078,shininess:100})
 function part(g,m,y){
  const o=new T.Mesh(g,m);o.position.y=y;base.add(o);return o
 }
 const basins=[]
 for(const [radius,y] of [[3,.4],[1.65,1.55],[.86,2.65]]){
  part(new T.CylinderGeometry(radius,radius*.62,.46,48),stone,y-.24)
  const bowl=part(new T.CircleGeometry(radius*.98,80),water,y+.052)
  bowl.rotation.x=-Math.PI/2;basins.push(bowl)
  part(new T.TorusGeometry(radius,.075,8,64),bronze,y).rotation.x=Math.PI/2
 }
 part(new T.CylinderGeometry(.19,.46,3,32),stone,1.12)
 const ripple=river(base,basins)
 const flow=new T.ShaderMaterial({
  uniforms:{seconds:{value:0}},transparent:true,depthWrite:false,
  vertexShader:`varying vec2 v;varying float edge;
   void main(){
    v=uv; v.x+=.12*instanceMatrix[0].z;
    vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);
    edge=1.-abs(dot(normalize(normalMatrix*mat3(instanceMatrix)*normal),normalize(p.xyz)));
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`uniform float seconds;varying vec2 v;varying float edge;
   void main(){
    float phase=24.*v.x+8.*v.x*v.x-seconds*9.;
    float wave=.5+.5*sin(phase+sin(phase*.42+v.y*6.283));
    float glint=pow(wave,5.);
    float spark=pow(.5+.5*sin(phase*4.+sin(v.y*12.566+phase)),6.);
    vec3 c=mix(vec3(.08,.21,.32),vec3(1.,.44,.14),edge*.47+glint*.49);
    gl_FragColor=vec4(c+vec3(.9,.48,.2)*spark,.09+.17*edge+.21*glint+.3*spark);
    #include <colorspace_fragment>
   }`
 })
 // Continuous parabolic tubes with moving highlights instead of discrete particles.
 for(const [start,end,y,drop,lift,radius,count] of [
  [.09,.72,2.7,.04,6.6,.024,12],[.84,1.49,2.72,1.16,.36,.035,18],[1.64,2.76,1.62,1.21,.47,.04,22]
 ]){
  const curve=new T.QuadraticBezierCurve3(new T.Vector3(start,y,0),new T.Vector3((start+end)/2,y+lift/2,0),new T.Vector3(end,y-drop,0))
  const tube=new T.TubeGeometry(curve,64,radius,8,false)
  const p=tube.attributes.position
  for(let j=0;j<p.count;j++){
   const u=tube.attributes.uv.getX(j)
   const center=curve.getPointAt(u)
   const taper=1-.31*u+.07*Math.sin(15*u)
   p.setXYZ(j,center.x+(p.getX(j)-center.x)*taper,center.y+(p.getY(j)-center.y)*taper,p.getZ(j)*taper)
  }
  const jets=new T.InstancedMesh(tube,flow,count)
  for(let i=0;i<count;i++){
   const a=i*2*Math.PI/count
   const height=1+(lift>1?.135:.035)*Math.sin(5*a+.3)
   const transform=new T.Matrix4().makeRotationY(a)
   transform.scale(new T.Vector3(1,height,1))
   transform.setPosition(0,y*(1-height),0)
   jets.setMatrixAt(i,transform)
  }
  base.add(jets)
 }
 // Fine spray follows the same ballistic arcs, with separate flight times.
 const drops=new T.BufferGeometry(), seeds=[]
 for(let i=0;i<3600;i++)seeds.push(Math.random(),Math.random(),Math.random())
 drops.setAttribute('position',new T.Float32BufferAttribute(seeds,3))
 const spray=new T.Points(drops,new T.ShaderMaterial({
  uniforms:flow.uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`uniform float seconds; varying float light;
   void main(){
    float a=position.x*6.283185;
    float h=position.y;
    bool top=position.z<.38;
    bool mid=position.z<.65;
    float u=fract(position.z*19.+seconds*(top?.82:1.65)*(.91+.18*h));
    float r=top?.06+u*(.32+.49*h):mid?.84+u*(.53+.24*h):1.64+u*(.87+.46*h);
    float y=top?2.7+(6.+2.8*h)*u*(1.-u):mix(mid?2.72:1.62,mid?1.56:.41,u*u)+.24*h*u*(1.-u);
    vec4 p=modelViewMatrix*vec4(r*cos(a),y,r*sin(a),1.);
    gl_Position=projectionMatrix*p;
    gl_PointSize=clamp(13./max(.1,-p.z),1.,3.);
    light=(.19+.72*h)*sin(3.14159*u)*(.55+.45*sin(43.*u+a));
   }`,
  fragmentShader:`varying float light;
   void main(){
    gl_FragColor=vec4(1.,.55,.23,light*(1.-smoothstep(.1,.5,length(gl_PointCoord-.5))));
   }`
 }))
 spray.frustumCulled=false
 base.add(spray)
 const lamp=new T.PointLight(0xffaf68,28,7)
 lamp.position.y=3.7;base.add(lamp)
 return t=>{
  ripple(t)
  flow.uniforms.seconds.value=t
 }
}

// The bridge runs west. A quarter circle joins it to the northbound castle walk.
export function approach(p){
 const s=(p+.069*Math.sin(2*Math.PI*p))*(26+2*Math.PI)
 const a=T.MathUtils.clamp((s-10)/4,0,Math.PI/2)
 const x=Math.max(0,10-s)+4*(1-Math.sin(a))
 const distance=8+4*(1-Math.cos(a))+Math.max(0,s-10-2*Math.PI)
 return {x,distance,yaw:Math.PI/2*(1-T.MathUtils.smootherstep(s,8,16.1))}
}
