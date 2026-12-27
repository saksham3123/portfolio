import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

export function finish(renderer,camera,reduce){
 const hdr=renderer.extensions.has('EXT_color_buffer_float')
 const frame=new T.WebGLRenderTarget(1,1,{
  type:hdr?T.HalfFloatType:T.UnsignedByteType,depthTexture:new T.DepthTexture(1,1),
  generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
 })
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.05
 const size=new T.Vector2(),previous=new T.Matrix4(),current=new T.Matrix4()
 const u={image:{value:frame.texture},depthMap:{value:frame.depthTexture},
  reprojection:{value:new T.Matrix4()},clipRange:{value:new T.Vector2(camera.near,camera.far)}}
 const quad=new FullScreenQuad(new T.ShaderMaterial({
  uniforms:u,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 v;
   void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`
   uniform sampler2D image,depthMap;
   uniform mat4 reprojection;
   uniform vec2 clipRange;
   varying vec2 v;
   float distanceAt(float d){
    return clipRange.x*clipRange.y/mix(clipRange.y,clipRange.x,d);
   }
   void main(){
    float d=texture2D(depthMap,v).r;
    float z=distanceAt(d);
    vec2 px=1./vec2(textureSize(image,0));
    vec3 c=textureLod(image,v,0.).rgb;
    if(d<1.){
     // Opposite depth samples cancel the slope of flat walls.
     float ao=0.;
     for(int i=0;i<5;i++){
      float a=float(i)*1.88496;
      vec2 offset=vec2(cos(a),sin(a))*px*clamp(52./z,2.,16.)*(.4+.15*float(i));
      float l=distanceAt(texture2D(depthMap,v-offset).r);
      float r=distanceAt(texture2D(depthMap,v+offset).r);
      ao+=smoothstep(.003,.035,(2.*z-l-r)/z)*(1.-smoothstep(.24,1.,max(abs(l-z),abs(r-z))));
     }
     vec4 old=reprojection*vec4(vec3(v,d)*2.-1.,1.);
     vec2 shift=(old.xy/old.w*.5+.5-v)/px;
     float speed=length(shift);
     if(speed>1. && old.w>0.){
      vec2 stepUV=shift*px*min(.32,7./speed)/4.;
      for(int i=1;i<=4;i++)c+=textureLod(image,v+stepUV*float(i),0.).rgb;
      c*=.2;
     }
     c*=1.-ao*.087;
    }
    vec3 halo=textureLod(image,v,3.5).rgb+textureLod(image,v,5.5).rgb;
    c+=max(halo-.68,vec3(0.))*.19;
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 return scene=>{
  renderer.getDrawingBufferSize(size)
  const resized=frame.width!==size.x||frame.height!==size.y
  if(resized)frame.setSize(size.x,size.y)
  renderer.setRenderTarget(frame)
  renderer.render(scene,camera)
  renderer.setRenderTarget(null)
  current.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  if(reduce||resized)u.reprojection.value.identity()
  else u.reprojection.value.copy(current).invert().premultiply(previous)
  previous.copy(current)
  quad.render(renderer)
 }
}
