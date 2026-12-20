import {
  BackSide, BufferGeometry, DataTexture, Float32BufferAttribute,
  LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RedFormat, ShaderMaterial,
  SphereGeometry, DoubleSide
} from 'three'
import { rand, pi, TAU, smooth, mix } from '../worldState.js'
import { mesh, Batch, basic } from '../world/geometry.js'
import { paint } from '../world/textures.js'

function noiseMap(){
  const rng=rand(2213)
  const map=new DataTexture(Uint8Array.from({length:512*512},()=>rng.int(0,255)),512,512,RedFormat)
  map.wrapS=map.wrapT=RepeatWrapping
  map.magFilter=LinearFilter
  map.generateMipmaps=true
  map.minFilter=LinearMipmapLinearFilter
  map.needsUpdate=true
  return map
}

const noiseCode=`
uniform sampler2D randomMap;
float valueNoise(vec2 p){
  vec2 f=fract(p);
  return texture2D(randomMap,(floor(p)+f*f*(3.-2.*f)+.5)/512.).r;
}
float fbm(vec2 p){
  float v=0.,scale=.53;
  for(int i=0;i<6;i++){
    v+=valueNoise(p)*scale;
    p=mat2(1.81,1.08,-1.08,1.81)*p+vec2(37.,53.);
    scale*=.488;
  }
  return v;
}`

const skyShader=`
varying vec3 worldDir;
uniform vec3 sunDirection;
uniform float time,emergence,daylight,blueHour;
${noiseCode}
void main(){
  vec3 ray=normalize(worldDir);
  float h=max(.001,ray.y);
  float dist=length(ray-sunDirection);
  float toward=max(.0,dot(normalize(ray.xz),normalize(sunDirection.xz)));
  vec3 high=vec3(.044,.144,.281);
  vec3 low=mix(vec3(.768,.389,.206),vec3(1.364,.363,.067),pow(toward,4.));
  vec3 sky=mix(low,high,1.-exp(-3.86*h));
  float air=exp(-6.3*h);
  sky+=vec3(.48,.302,.195)*air;
  sky+=vec3(1.,.311,.038)*(.127/(dist+.195)+.411*exp(-dist*4.6));
  vec2 p=ray.xz/(h+.092);
  p*=vec2(2.51,3.83);
  p.x+=time*.0084;
  float veil=fbm(p*.52+vec2(9.,78.));
  float clouds=fbm(p*.91+veil*.43);
  float thin=fbm(p*vec2(.651,3.98)+12.6);
  float cloud=smoothstep(.351,.714,clouds*.849+thin*.151)*smoothstep(.007,.16,h);
  float lit=fbm(p*.91+veil*.43-sunDirection.xz*.148);
  float edge=smoothstep(.0,.194,clouds-lit);
  float warmth=pow(toward,3.)*exp(-h*1.35);
  vec3 dark=mix(vec3(.093,.131,.189),vec3(.339,.104,.042),warmth);
  vec3 silver=mix(vec3(.964,.532,.276),vec3(1.644,.536,.085),warmth);
  vec3 cloudTint=mix(silver,dark,smoothstep(.417,.715,lit+.04));
  cloudTint+=edge*silver*.75;
  sky=mix(sky,cloudTint,cloud*.874);
  sky+=vec3(.364,.187,.055)*smoothstep(.49,.81,thin)*toward;
  sky+=vec3(1.,.436,.064)*(.017/(dist*dist+.0022))*(1.-cloud*.49);
  sky+=vec3(12.6,8.1,3.4)*(1.-smoothstep(.0213,.0243,dist))*(1.-cloud*.79);
  sky=mix(vec3(.622,.421,.267),sky,smoothstep(-.105,.023,ray.y));
  sky=mix(vec3(.288,.436,.49)+sky*.12,sky,emergence);
  vec3 midDay=mix(vec3(.854,.757,.61),vec3(.113,.319,.536),1.-exp(-4.1*h));
  midDay=mix(midDay,mix(vec3(1.,.945,.849),vec3(.571,.627,.685),clouds),cloud*.81)+vec3(1.,.83,.56)*.036/(dist*dist+.015);
  sky=mix(sky,midDay,daylight);
  vec3 twilight=mix(vec3(.202,.156,.174),vec3(.011,.026,.072),1.-exp(-7.88*h));
  twilight+=vec3(.53,.119,.021)*pow(toward,3.)*exp(-h*12.);
  twilight=mix(twilight,vec3(.047,.046,.078)+exp(-h*6.)*vec3(.161,.082,.043),cloud*.74);
  sky=mix(sky,twilight,blueHour);
  gl_FragColor=vec4(sky,1.);
}`

function profile(points,a){
  if(a<points[0][0]||a>points.at(-1)[0])return 0
  let i=1
  while(points[i][0]<a)i++
  const [x,y]=points[i-1],[u,v]=points[i]
  return mix(y,v,(a-x)/(u-x))
}

const rockProfile=[
  [-.019,0],[.045,.019],[.081,.047],[.112,.058],[.129,.065],[.146,.089],
  [.173,.101],[.192,.134],[.201,.13],[.207,.142],[.214,.172],[.223,.188],
  [.228,.218],[.242,.224],[.25,.236],[.273,.238],[.291,.229],[.316,.206],
  [.344,.164],[.361,.161],[.393,.162],[.431,.142],[.45,.127],[.489,.117],
  [.53,.121],[.592,.094],[.632,.071],[.712,.035],[.82,0]
]

function hills(state,layer,noise,emergence){
  const pos=[],uv=[],index=[],rng=rand(447+layer)
  const radius=[317,487,742,1032][layer]
  const n=2640
  const ridge=[]
  let jag=0
  for(let i=0;i<=n;i++){
    const a=TAU*(i/n-.5)
    jag=.73*jag+rng(-.0038,.0038)
    const v=.031*Math.sin(a*7+layer*11)+.017*Math.sin(a*17+layer)+.0068*Math.cos(a*47-layer)+.0041*Math.sin(a*133+layer)+jag
    const base=[.045,.092,.134,.177][layer]
    const shoulder=layer===1?profile(rockProfile,a):0
    const pass=1-.519*Math.exp(-((a+.353)**2)/.078)
    ridge.push(base*pass+v*(shoulder>.03?.337:1)+shoulder)
  }
  for(let j=0;j<=7;j++){
    for(let i=0;i<=n;i++){
      const a=TAU*(i/n-.5),f=j/7
      const r=radius*(1-f*(.137+.053*Math.sin(a*31+layer)+.023*Math.cos(a*103)))
      const y=38+radius*ridge[i]*(1-f)-f*(state.district?49:19)+Math.sin(f*pi)*(Math.sin(a*191+f*7)*1.768+Math.sin(a*53-f*8)*3.831)
      pos.push(r*Math.sin(a),y,-r*Math.cos(a)-29)
      uv.push(i/n*36,f)
      if(i*j>0){
        const k=j*(n+1)+i
        index.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
      }
    }
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geo.setIndex(index);geo.computeVertexNormals()
  const mat=new ShaderMaterial({
    uniforms:{randomMap:{value:noise},sunDirection:{value:state.sunDir},layer:{value:layer},emergence,daylight:state.daylight??{value:0},blueHour:state.blueHour??{value:0}},
    vertexShader:`
      varying vec3 vPos,orient;
      varying vec2 fragUV;
      void main(){
        fragUV=uv;orient=normal;vPos=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 fragUV;
      varying vec3 vPos,orient;
      uniform vec3 sunDirection;
      uniform float layer,emergence,daylight,blueHour;
      ${noiseCode}
      void main(){
        vec3 view=normalize(vPos-cameraPosition);
        float forwardLight=max(.0,dot(view,sunDirection));
        float mist=pow(forwardLight,4.)*.73;
        float d=distance(view,sunDirection);
        vec2 p=vec2(fragUV.x*17.,vPos.y*.092);
        float bank=fbm(p*vec2(.52,.38)+71.5);
        float rough=fbm(p*1.6+bank*4.6);
        float cuts=fbm(p*vec2(2.3,.75)+rough*2.3+p.yy*.34);
        float crags=abs(cuts-.47);
        float strata=fbm(p*vec2(1.7,7.6)+vec2(0.,rough*3.5+p.x*.72));
        float ridge=dot(normalize(orient),vec3(-.69,.41,.62));
        vec3 rock=mix(vec3(.033,.065,.061),vec3(.151,.116,.129),smoothstep(.41,.78,strata+bank*.29));
        rock*=.42+rough*.731+.19*ridge+crags*.349;
        vec3 haze=mix(vec3(.367,.237,.229),vec3(1.365,.443,.097),mist);
        float edge=.09+.122*layer+.51*pow(fragUV.y,1.31)+rough*.066+ridge*.059;
        edge+=(strata-.52)*.036+(cuts-.47)*.041+max(0.,bank-.39)*.13;
        vec3 col=mix(rock,haze,clamp(edge,0.,.85));
        col+=vec3(.36,.129,.054)*smoothstep(.21,.41,crags)*smoothstep(.29,.83,bank)*.44;
        col+=vec3(1.,.366,.05)*.038/(d+.071);
        col=mix(col,mix(rock*vec3(.91,1.67,1.68),vec3(.495,.548,.563),clamp(.13+edge,.0,.974)),daylight);
        col=mix(col,mix(vec3(.005,.011,.024),vec3(.143,.121,.136),clamp(.026+edge*.9,.0,.938)),blueHour);
        vec3 horizon=mix(mix(vec3(.756,.31,.169),vec3(.496,.55,.568),daylight),vec3(.059,.073,.14),blueHour);
        col=mix(col,horizon,.94*smoothstep(.21,.89,fragUV.y)*min(1.,daylight+blueHour));
        col=mix(col,horizon,.314*daylight*(1.-smoothstep(.05,.4,fragUV.y)));
        gl_FragColor=vec4(mix(vec3(.18,.242,.244),col,emergence),1.);
      }`,
    side:DoubleSide
  })
  const ridgeMesh=mesh(state.regions.horizon,geo,mat,[0,0,0],[0,0,0],false)
  if(state.district)ridgeMesh.scale.set(3.48,3.04,3.48)
}

function distantFront(k){
  const rng=rand(903+19*k)
  return paint(512,1024,(ctx,w,h)=>{
    ctx.fillStyle=['#7b7470','#9c826a','#846e63','#797374'][k]
    ctx.fillRect(0,0,w,h)
    const count=k%2?5:4,layers=k===2?16:19
    for(let i=0;i<460;i++){
      ctx.fillStyle='rgba(20,25,25,'+rng(.014,.21)+')'
      ctx.fillRect(rng(0,w),rng(-90,h),rng(1,9),rng(20,297))
    }
    for(let j=0;j<layers;j++){
      const step=w/count,floor=h/layers,base=floor*j
      ctx.fillStyle='#322b2bcc';ctx.fillRect(0,base,w,k%2?4:7)
      ctx.fillStyle='#f0bd83a0';ctx.fillRect(0,base+floor-2,w,2)
      for(let i=0;i<count;i++){
        const x=i*step+6,y=base+10
        const width=step-12,height=floor*.61
        const lit=rng()>.89
        const inside=lit?rng.pick(['#ffd798','#e49745','#ff9f4b','#c4d2a4']):rng.pick(['#3d3b39','#4e4541','#735746','#3b4146','#281e21'])
        ctx.fillStyle='#292527';ctx.fillRect(x-2,y-2,width+4,height+5)
        ctx.fillStyle=inside;ctx.fillRect(x,y+3,width,height-4)
        ctx.fillStyle=rng.pick(['#594e41','#96867a','#312c2a'])
        for(let q=1;q<4;q++)ctx.fillRect(x+q*width/4-2,y,3,height)
        ctx.fillRect(x,y+7,width,2)
        ctx.fillStyle='#25283385';ctx.fillRect(x+2,y+5,rng(3,34),height-6)
        if(rng()<.66){
          const off=rng(0,width-24)
          ctx.fillStyle='#2c2829';ctx.fillRect(x+off,y+height-5,24,16)
          ctx.fillStyle='#b9aa96';ctx.fillRect(x+off,y+height-8,24,12)
          ctx.fillStyle='#453f3a';ctx.fillRect(x+off+2,y+height-6,9,8)
        }
        if((i+k)%3===0){
          ctx.fillStyle='#221d19';ctx.fillRect(x-5,y+height-13,width+10,2)
          for(let q=0;q<7;q++)ctx.fillRect(x-4+q*width/6,y+height-11,2,14)
          if(rng()>.42)for(let q=0;q<3;q++){
            ctx.fillStyle=rng.pick(['#a83923','#c8ae8a','#436164','#64788e'])
            ctx.fillRect(x+q*width*.273,y+height-14,rng(8,19),rng(8,23))
          }
        }
      }
    }
    for(let q=0;q<2;q++){
      ctx.fillStyle='#51443c';ctx.fillRect(q*(w-8),0,8,h)
      ctx.fillStyle='#c39776';ctx.fillRect(q*(w-8),0,3,h)
    }
  })
}

function skylineBlocks(state,m){
  const rng=rand(1949)
  const b=new Batch(state.regions.horizon,m,'Kowloon City',false)
  const facades=[],details=rand(997)
  for(let k=0;k<4;k++){
    facades.push(basic(0xffe6d1,.84,{map:distantFront(k)}))
  }
  for(let j=0;j<766;j++){
    const angle=rng(-pi,pi)
    const r=rng(111,304)
    const x=r*Math.sin(angle),z=-r*Math.cos(angle)-21
    if(Math.abs(x)<112&&z> -92&&z<48)continue
    const h=rng(19,43)+rng()**6*26,w=rng(7.5,15),d=rng(7,14),a=rng(-.36,.26)
    b.box(rng.pick(facades),x,h*.5,z,w,h,d,rng.pick([0xffffff,0xdfd5c9,0xc0b6ac]),[0,a,0])
    const top=rng(.16,.68)
    b.box('flat',x,h+1.354,z,w*top,2.711,d*.486,0x56493d,[0,a,0])
    if(j%3===0)b.box('flat',x+w*.21,h+2.7,z+d*.1,.286,6.382,.286,0x3e3332)
    if(j%4===0)b.cyl('iron',x-w*.29,h+.861,z-d*.27,1.148,1.726,0xffffff,null,8)
    if(r>209||h<31)continue
    b.frame([x,h,z],[0,a,0],()=>{
      const trim=details.pick([0x877566,0x64514a,0x6a625f])
      for(const s of [-1,1]){
        b.box('flat',s*(w*.5-.093),.261,0,.197,.67,d,trim)
        b.box('flat',0,.256,s*(d*.5-.084),w,.64,.183,trim)
        for(let f=0;f<6;f++){
          const drop=f*h/19
          b.box('flat',s*w*.49,-drop,0,.58,.21,d+.316,trim)
          b.box('flat',0,-drop,s*d*.49,w+.498,.245,.62,trim)
        }
      }
      const count=details.int(1,5)
      for(let i=0;i<count;i++){
        const tx=details(-.45,.45)*w,tz=details(-.44,.44)*d
        const ty=details(2.1,5.91)
        b.box('iron',tx,ty*.5,tz,.101,ty,.102)
        b.box('iron',tx,ty,tz,1.92,.082,.12,0xffffff,[0,details(-1,1),.048])
        if(i===2)b.cyl('flat',tx,.972,tz,.84,1.89,trim,null,10)
      }
    })
  }
  b.finish()
}

export function buildSky(state,m){
  const noise=noiseMap(),time={value:0},emergence={value:0}
  const sky=new ShaderMaterial({
    uniforms:{sunDirection:{value:state.sunDir},time,emergence,randomMap:{value:noise},daylight:state.daylight??{value:0},blueHour:state.blueHour??{value:0}},
    vertexShader:`
      varying vec3 worldDir;
      void main(){
        worldDir=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_Position.z=gl_Position.w;
      }`,
    fragmentShader:skyShader,side:BackSide,depthWrite:false
  })
  const dome=mesh(state.regions.horizon,new SphereGeometry(1350,44,28),sky,[0,0,0],[0,0,0],false)
  dome.frustumCulled=false
  dome.renderOrder=5
  for(let i=0;i<4;i++)hills(state,i,noise,emergence)
  if(!state.district)skylineBlocks(state,m)
  state.update((t,camera,s)=>{
    dome.position.copy(camera.position)
    time.value=state.district&&t>=59?t+46.87:t
    emergence.value=Math.max(s.exterior,smooth(31,40.5,camera.position.y))
  })
}
