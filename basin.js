import * as T from 'three'

// All jets in a tier are evenly spaced, so folding the polar angle gives
// the nearest impact and its neighbours without looping over every stream.
export function basin(pond,landing,count){
 const {mirrorSampler,textureMatrix,time}=pond.material.uniforms
 return new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{mirrorSampler,textureMatrix,time,landing:{value:landing},jets:{value:count}},
  vertexShader:`
   uniform mat4 textureMatrix;
   varying vec2 local;
   varying vec4 mirror;
   varying vec3 world;
   void main(){
    local=position.xy;
    vec4 p=modelMatrix*vec4(position,1.);
    world=p.xyz;
    mirror=textureMatrix*p;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`
   varying vec2 local;
   varying vec4 mirror;
   varying vec3 world;
   uniform sampler2D mirrorSampler;
   uniform float time,landing,jets;
   const float tau=6.2831853;
   vec2 slope(vec2 p,float t){
    float d=length(p);
    return p/max(.001,d)*sin(33.*d-6.*t)*.117*exp(-2.1*d);
   }
   void main(){
    float t=time/.38;
    float a=atan(local.y,local.x);
    float sector=tau/jets;
    float nearest=floor(a/sector+.5)*sector;
    vec2 waves=vec2(0.);
    float foam=0.;
    for(int i=-1;i<=1;i++){
     float angle=nearest+float(i)*sector;
     vec2 delta=local-landing*vec2(cos(angle),sin(angle));
     float d=length(delta);
     waves+=slope(delta,t+.12*sin(angle*3.+t));
     float bubbles=sin(147.*delta.x+sin(t*14.))*cos(119.*delta.y+t*8.);
     foam+=exp(-d*d*78.)*(.83+.42*bubbles+.1*sin(11.*t+angle*4.));
    }
    waves+=.039*vec2(sin(9.*local.x+4.*local.y+t*2.),cos(13.*local.y-2.*t+sin(local.x*7.)));
    float ring=sin(18.*(landing-length(local))-3.2*t+1.3*sin(4.*local.x+t)+.8*cos(6.*local.y-t));
    waves+=.019*ring*local/max(length(local),.01);
    vec3 N=normalize(vec3(waves.y,1.,waves.x));
    vec3 V=normalize(cameraPosition-world);
    float fresnel=pow(1.-clamp(dot(V,N),0.,1.),3.);
    vec2 uv=mirror.xy/mirror.w+.165*waves;
    vec3 reflection=texture2D(mirrorSampler,clamp(uv,.002,.998)).rgb;
    // Break the sunset into short streaks across the viewing direction.
    
    float x=local.x,z=local.y;
    float chop=sin(25.*z+sin(x*4.+t)+t*2.4+1.4*sin(7.*z+x-t))+.55*sin(49.*z-6.*x-t*3.7+sin(9.*x+z+t));
    float slopeY=waves.y*3.+.63*chop+.2*ring;
    float band=exp(-1.8*pow(abs(x/landing-.32+.26*slopeY),2.));
    float shadow=smoothstep(.05,.32,abs(x)+.09*chop);
    float gold=band*shadow*smoothstep(-.35,.93,slopeY);
    vec3 color=vec3(.016,.063,.113)*(.96+.35*chop)+reflection*(.32+.45*fresnel);
    color+=vec3(2.15,.45,.048)*gold+vec3(.42,.17,.105)*band*shadow*.38;
    color=mix(color,vec3(.93,.68,.46),min(foam*.68,1.));
    gl_FragColor=vec4(color,min(.98,.79+.16*fresnel+.22*gold+.13*foam));
    #include <colorspace_fragment>
   }`
 })
}

