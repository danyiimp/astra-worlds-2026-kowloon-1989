import {
  WebGLRenderTarget, HalfFloatType, DepthTexture, ShaderMaterial, Vector2, LinearFilter,
  Mesh, PlaneGeometry, OrthographicCamera, Scene, ACESFilmicToneMapping, SRGBColorSpace,
  Vector3, Vector4, Color, AdditiveBlending
} from 'three'
import { paint } from '../world/textures.js'
import { smooth } from '../worldState.js'

const vertexShader=`
varying vec2 vUv;
void main(){
  vUv=uv;
  gl_Position=vec4(position.xy,0.,1.);
}`

const blurShader=`
varying vec2 vUv;
uniform sampler2D source;
uniform vec2 stepSize;
uniform float threshold;
void main(){
  vec3 c=texture2D(source,vUv).rgb*.227027;
  c+=.316216*(texture2D(source,vUv+stepSize*1.384615).rgb+texture2D(source,vUv-stepSize*1.384615).rgb);
  c+=.070270*(texture2D(source,vUv+stepSize*3.230769).rgb+texture2D(source,vUv-stepSize*3.230769).rgb);
  float b=max(c.r,max(c.g,c.b));
  gl_FragColor=vec4(min(c*mix(1.,smoothstep(.42,1.52,b),threshold),vec3(15.)),1.);
}`

const compositeShader=`
varying vec2 vUv;
uniform sampler2D source,depthBuffer,nearBloom,wideBloom,hazeBloom,credits,quote;
uniform vec2 pixel;
uniform float district,time,sun,hatch,quoteOpacity,titleOpacity,nearClip,farClip,focal,endFade,focus;
uniform vec3 nozzles[4],wakes[4];
uniform float heat;
uniform vec4 origins[18],axes[18];
uniform vec3 energy[18];
uniform int beamCount;
uniform mat4 observer;
float viewZ(vec2 uv){
  return nearClip*farClip/(farClip-texture2D(depthBuffer,uv).r*(farClip-nearClip));
}
float ambient(vec2 uv){
  float z=viewZ(uv);
  if(z>80.)return 1.;
  float radius=clamp(.24*focal/z,3.,48.);
  float sum=0.;
  vec2 offs=vec2(1.,0.);
  for(int i=0;i<7;i++){
    float q=.15+float(i)*.138;
    vec2 d=offs*pixel*radius*q;
    float a=z-viewZ(uv+d);
    float b=z-viewZ(uv-d);
    float span=radius*q*z/focal;
    vec2 h=vec2(a,b)/span;
    vec2 v=h*inversesqrt(1.+h*h)*(1.-smoothstep(vec2(.26),vec2(.93),abs(vec2(a,b))));
    sum+=max(0.,v.x+v.y-.08);
    offs=mat2(-.73737,.67549,-.67549,-.73737)*offs;
  }
  return 1.-min(.62,sum*.098)*(1.-smoothstep(42.,80.,z));
}
float rand(vec2 p){
  vec3 p3=fract(p.xyx*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
vec3 turbulence(vec2 uv){
  if(heat<=.0)return vec3(0.);
  float z=viewZ(uv);
  vec3 flow=vec3(0.);
  for(int i=0;i<4;i++){
    vec3 a=nozzles[i],b=wakes[i];
    vec2 d=(uv-a.xy)/pixel;
    vec2 v=(b.xy-a.xy)/pixel;
    float u=clamp(dot(d,v)/max(dot(v,v),.001),0.,1.);
    float depth=mix(a.z,b.z,u);
    float radius=(1.34+2.48*u)*focal/max(.1,depth);
    vec2 norm=(d-v*u)/radius;
    float dist=dot(norm,norm);
    if(dist<1.6&&z>depth){
      float weight=(1.-smoothstep(.0,1.58,dist))*(1.-smoothstep(.09,1.,u));
      float phase=time*8.15+float(i)*17.12;
      vec2 p=d*vec2(.157,.319)+vec2(phase,phase*.46);
      vec2 wind=sin(p*1.173+cos(p.yx*.817+phase)+.42*cos(p.yx*3.17-phase));
      flow+=vec3(wind*.031,.0014)*radius*weight;
    }
  }
  return flow*heat;
}
vec3 scattering(vec2 uv){
  if(beamCount==0)return vec3(0.);
  vec3 ray=mat3(observer)*vec3((uv-.5)/pixel/focal,-1.);
  float z=viewZ(uv)*length(ray);
  ray=normalize(ray);
  vec3 fog=vec3(0.);
  for(int i=0;i<18;i++){
    if(i>=beamCount)break;
    vec3 q=observer[3].xyz-origins[i].xyz;
    float width=origins[i].w;
    vec3 axis=axes[i].xyz;
    float span=axes[i].w;
    float a=dot(axis,q),b=dot(axis,ray);
    vec3 r=ray-b*axis,o=q-a*axis;
    float k=max(.00001,dot(r,r));
    float d=dot(o,r);
    float det=d*d-k*(dot(o,o)-width*width);
    if(det<=0.)continue;
    float h=sqrt(det);
    float nearEdge=max(0.,(-d-h)/k);
    float farEdge=min(z,(-d+h)/k);
    if(abs(b)>.0001){
      vec2 ends=vec2(-a,span-a)/b;
      nearEdge=max(nearEdge,min(ends.x,ends.y));
      farEdge=min(farEdge,max(ends.x,ends.y));
    }else if(a<0.||a>span)continue;
    if(nearEdge>=farEdge)continue;
    float stepSize=(farEdge-nearEdge)/7.;
    float acc=0.;
    for(int j=0;j<7;j++){
      float t=nearEdge+(float(j)+.5)*stepSize;
      float u=clamp((a+b*t)/span,0.,1.);
      float radius=width*(.23+.77*u);
      vec3 p=o+t*r;
      float scatter=max(0.,1.-dot(p,p)/(radius*radius));
      scatter*=scatter;
      float pattern=.94+.085*sin(6.7*p.x+5.1*p.z+8.8*u+time*.72);
      acc+=scatter*scatter*(1.-u)*smoothstep(.0,.051,u)*pattern/max(.17,radius);
    }
    float phase=1.+.39*max(0.,-b);
    fog+=energy[i]*(phase*min(1.38,acc*stepSize))*(1.-smoothstep(4.,24.,nearEdge));
  }
  return fog;
}
vec3 optics(vec3 center,vec2 uv){
  float z=viewZ(uv);
  float aperture=mix(2.94,1.81,sun)*focal/914.;
  float coc=min(5.1,abs(1./z-1./focus)*aperture);
  if(coc<.46)return center;
  float total=1.;
  vec3 radiance=center;
  vec2 stepDir=vec2(1.,0.);
  for(int i=0;i<11;i++){
    vec2 sampleUv=uv+stepDir*pixel*coc*sqrt((float(i)+1.)*.09);
    float depth=viewZ(sampleUv);
    float weight=1.-.94*smoothstep(.03,.44,(z-depth)/max(z,.01));
    radiance+=texture2D(source,sampleUv).rgb*weight;
    total+=weight;
    stepDir=mat2(-.73737,.67549,-.67549,-.73737)*stepDir;
  }
  return mix(center,radiance/total,smoothstep(.46,1.47,coc));
}
void main(){
  vec2 q=vUv-.5;
  float r2=dot(q,q);
  vec2 aberration=pixel*q*r2*2.35;
  vec3 jet=turbulence(vUv);
  vec2 uv=vUv+pixel*jet.xy;
  vec3 c=texture2D(source,uv).rgb;
  c.r=texture2D(source,uv+aberration).r;
  c.b=texture2D(source,uv-aberration).b;
  c=optics(c,uv);
  c=mix(c,vec3(.269,.172,.143),min(.18,jet.z));
  float ao=ambient(vUv);
  c*=mix(ao,1.,smoothstep(.75,2.,max(c.r,max(c.g,c.b))));
  c+=scattering(vUv);
  vec3 bloom=texture2D(nearBloom,vUv).rgb*.115+texture2D(wideBloom,vUv).rgb*.137+texture2D(hazeBloom,vUv).rgb*.19;
  c+=bloom*mix(.96,.54,sun)+hatch*bloom*.35;
  c*=1.-smoothstep(.07,.53,r2)*.49;
  c*=mix(vec3(.99,1.,1.02),vec3(1.09,.985,.91),sun);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  vec3 image=gl_FragColor.rgb;
  float l=dot(image,vec3(.2126,.7152,.0722));
  image=mix(vec3(l),image,mix(1.09,1.04,sun));
  image+=vec3(.008,.028,.033)*(1.-smoothstep(.0,.54,l));
  image=mix(image,vec3(.034,.024,.022),sun*.034);
  float noise=rand(gl_FragCoord.xy+fract(time*.37)*832.)+rand(gl_FragCoord.yx+fract(time*.53)*311.)-1.;
  image+=noise*(.014+.014*(1.-abs(l*2.-1.)))*(1.-.56*district);
  if(district>.5){
    float slope=1.097;
    image=(image-.42)*slope+.42;
    image+=vec3(.009,.021,.024)*(1.-smoothstep(.0,.54,l));
  }
  vec2 card=q*vec2(max(1.,pixel.y/pixel.x/1.777778),max(1.,pixel.x/pixel.y*1.777778))+.5;
  if(titleOpacity>0.){
    vec4 title=texture2D(credits,card);
    image=mix(image*(1.-titleOpacity*.42),title.rgb,title.a*titleOpacity);
  }
  if(quoteOpacity>0.){
    vec4 cap=texture2D(quote,card);
    image=mix(image,cap.rgb,cap.a*quoteOpacity);
  }
  gl_FragColor=vec4(image*(1.-endFade),1.);
}`

function inscriptions(){
  function center(ctx,str,y,font,color,space){
    ctx.font=font
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    ctx.fillStyle=color
    ctx.letterSpacing=space+'px'
    ctx.fillText(str,960+space*.5,y)
  }
  const credits=paint(1920,1080,ctx=>{
    ctx.shadowColor='#080c0f';ctx.shadowBlur=15
    center(ctx,'九龍城寨',425,'600 66px "Kaiti TC", "Heiti TC", serif','#f2d3a0',21)
    center(ctx,'KOWLOON WALLED CITY',548,'400 67px "Times New Roman",serif','#fff7e6',13)
    center(ctx,'1 9 8 9',645,'400 28px Georgia,serif','#ffdfab',5)
    ctx.fillStyle='#ffdcaa9c'
    ctx.fillRect(710,642,141,1.5);ctx.fillRect(1069,642,141,1.5)
  },false)
  const quote=paint(1920,1080,ctx=>{
    const grad=ctx.createLinearGradient(0,770,0,1080)
    grad.addColorStop(0,'#0000');grad.addColorStop(1,'#01080dcc')
    ctx.fillStyle=grad;ctx.fillRect(0,770,1920,310)
    ctx.shadowColor='#000';ctx.shadowBlur=8
    center(ctx,'“the city as organic megastructure, not set rigidly for a lifetime',900,'italic 34px Georgia,serif','#fff7df',.4)
    center(ctx,'but continually responsive to the changing requirements of its users.”',946,'italic 34px Georgia,serif','#fff7df',.4)
    center(ctx,'PETER POPHAM   /   CITY OF DARKNESS',1006,'500 19px sans-serif','#efd3a7',4)
  },false)
  return {credits,quote}
}

function shader(fragmentShader,values){
  const uniforms={}
  for(const [key,value] of Object.entries(values))uniforms[key]={value}
  return new ShaderMaterial({vertexShader,fragmentShader,uniforms,depthWrite:false,depthTest:false})
}

export function buildFilm(renderer,scene,camera,quality){
  renderer.toneMapping=ACESFilmicToneMapping
  renderer.outputColorSpace=SRGBColorSpace
  const depthBuffer=new DepthTexture(1,1)
  const target=new WebGLRenderTarget(1,1,{type:HalfFloatType,depthTexture:depthBuffer,samples:quality?4:2})
  const shutter=new WebGLRenderTarget(1,1,{type:HalfFloatType,depthBuffer:false})
  const integrate=shader(`
    varying vec2 vUv;
    uniform sampler2D source;
    uniform float weight;
    void main(){gl_FragColor=vec4(weight*texture2D(source,vUv).rgb,1.);}
  `,{source:target.texture,weight:1})
  integrate.transparent=true
  integrate.blending=AdditiveBlending
  const levels=[2,4,8].map(scale=>({scale,passes:[0,1].map(()=>new WebGLRenderTarget(1,1,{type:HalfFloatType,depthBuffer:false,minFilter:LinearFilter}))}))
  const blur=shader(blurShader,{source:null,stepSize:new Vector2(),threshold:0})
  const finish=shader(compositeShader,{
    source:target.texture,depthBuffer,nearBloom:levels[0].passes[1].texture,
    wideBloom:levels[1].passes[1].texture,hazeBloom:levels[2].passes[1].texture,
    pixel:new Vector2(),district:0,time:0,sun:0,hatch:0,nearClip:camera.near,farClip:camera.far,
    nozzles:[],wakes:[],heat:0,focal:0,...inscriptions(),titleOpacity:0,quoteOpacity:0,endFade:0,
    beamCount:0,observer:camera.matrixWorld,focus:5,
    origins:Array.from({length:18},()=>new Vector4()),
    axes:Array.from({length:18},()=>new Vector4()),
    energy:Array.from({length:18},()=>new Color())
  })
  const post=new Scene(),eye=new OrthographicCamera(-1,1,1,-1,0,1)
  const quad=new Mesh(new PlaneGeometry(2,2),blur)
  const jets=Array.from({length:8},()=>new Vector3())
  const axis=new Vector3()
  finish.uniforms.nozzles.value=jets.slice(0,4)
  finish.uniforms.wakes.value=jets.slice(4)
  function project(point,jet,out){
    out.copy(point).applyMatrix4(jet.matrixWorld).applyMatrix4(camera.matrixWorldInverse)
    const z=-out.z
    out.applyMatrix4(camera.projectionMatrix)
    out.set(out.x*.5+.5,out.y*.5+.5,z)
  }
  quad.frustumCulled=false
  post.add(quad)
  function resize(w,h){
    target.setSize(w,h)
    shutter.setSize(w,h)
    for(const level of levels)for(const pass of level.passes)pass.setSize(Math.ceil(w/level.scale),Math.ceil(h/level.scale))
    finish.uniforms.pixel.value.set(1/w,1/h)
  }
  function draw(state,showTitle=true,sample=0,samples=1){
    renderer.info.reset()
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    let src=target.texture
    if(samples>1){
      integrate.uniforms.weight.value=1/samples
      quad.material=integrate
      renderer.setRenderTarget(shutter)
      renderer.autoClear=sample===0
      renderer.render(post,eye)
      renderer.autoClear=true
      if(sample+1<samples)return
      src=shutter.texture
    }
    finish.uniforms.source.value=src
    quad.material=blur
    for(const {passes,scale} of levels){
      for(const [i,dest] of passes.entries()){
        blur.uniforms.source.value=src
        const reach=scale===8?2.54:scale===4?1.67:1.04
        blur.uniforms.stepSize.value.set(i?0:reach/dest.width,i?reach/dest.height:0)
        blur.uniforms.threshold.value=scale===2&&i===0?1:0
        renderer.setRenderTarget(dest)
        renderer.render(post,eye)
        src=dest.texture
      }
    }
    const t=state.focusPath??state.time,u=finish.uniforms
    u.time.value=state.time;u.sun.value=state.sun;u.hatch.value=state.hatch
    u.district.value=state.district?1:0
    u.nearClip.value=camera.near;u.farClip.value=camera.far
    u.focal.value=target.height/(2*Math.tan(camera.fov*Math.PI/360))
    const near=(a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t))
    u.focus.value=state.free?5:5.7-3.38*near(10.9,13.4,15.2,17.6)-3.83*near(22,25.26,26.8,29.3)
      -3.49*near(47,50.2,52.4,56.5)+7.3*near(55,64,76,82)+37*smooth(95,112,t)
    let active=0
    for(const shaft of state.shafts){
      if(!state.regions[shaft.region].visible)continue
      const {top,bottom,radius,color,opacity}=shaft
      const fade=shaft.region==='alley'?1-smooth(1.6,4.2,camera.position.x):1-smooth(40.2,42.71,camera.position.y)
      if(fade<.001||active>=18)continue
      axis.subVectors(bottom,top)
      const length=axis.length()
      axis.normalize()
      u.origins.value[active].set(top.x,top.y,top.z,radius)
      u.axes.value[active].set(axis.x,axis.y,axis.z,length)
      u.energy.value[active].set(color).multiplyScalar(opacity*fade*.726)
      active++
    }
    u.beamCount.value=active
    u.heat.value=state.regions.flight.visible?1-smooth(88,187,camera.position.distanceTo(state.jet.position)):0
    if(u.heat.value>0){
      for(const [i,[start,end]] of state.exhausts.entries()){
        project(start,state.jet,jets[i])
        project(end,state.jet,jets[i+4])
        if(jets[i].z<2||jets[i+4].z<2)u.heat.value=0
      }
    }
    u.titleOpacity.value=showTitle&&!state.free?smooth(.5,1.8,t)*(1-smooth(4.5,6.4,t)):0
    u.endFade.value=showTitle&&!state.free?smooth(138.11,139.968,t):0
    u.quoteOpacity.value=state.captions?1:0
    quad.material=finish
    renderer.setRenderTarget(null)
    renderer.render(post,eye)
  }
  return {resize,draw}
}
