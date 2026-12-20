import { BufferGeometry, Float32BufferAttribute, DoubleSide } from 'three'
import { pi, TAU, rand, smooth, vector } from '../worldState.js'
import { basic, solid } from './geometry.js'
import { paint } from './textures.js'
import { acUnit, grille } from './fixtures.js'

const washing=[0xc3b89f,0x966659,0xb42b22,0x2d5866,0xc1bba4,0xbeb9a3,0x345689,0x315b5e,0x8c4c48,0xb87d32]
const timber=[0x8d6949,0x757458,0xafae91,0x514839,0x49453d]
const laundryShapes=new Map()
const roomColors=[0xfeb368,0x86c4aa,0x7ba4bc,0xf6d586,0x97683e,0xf3c382,0x9cdad6,0x9e905d]

function curtain(id){
  const rng=rand(id*417+92)
  return paint(512,512,(ctx,w,h)=>{
    const glow=ctx.createRadialGradient(rng(115,390),rng(92,185),0,241,199,372)
    glow.addColorStop(0,'#fffef2');glow.addColorStop(.55,'#c6b59b');glow.addColorStop(1,'#6f6358')
    ctx.fillStyle=glow;ctx.fillRect(0,0,w,h)
    ctx.fillStyle='#322e299e'
    for(let i=0;i<11;i++){
      const W=rng(14,86),H=rng(32,140)
      ctx.fillRect(rng(-30,w),h-H,W,H)
    }
    if(id%3===0){
      const x=rng(78,416)
      ctx.filter='blur(8px)'
      ctx.fillStyle='#211c18b7'
      ctx.beginPath();ctx.ellipse(x,274,37,44,.08,0,TAU);ctx.fill()
      ctx.beginPath();ctx.ellipse(x-6,426,75,132,-.13,0,TAU);ctx.fill()
      ctx.filter='none'
    }
    for(const s of [-1,1]){
      const x=s>0?w:0,dx=rng(65,236)
      ctx.fillStyle='rgba(54,47,45,.51)'
      ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x-s*dx,0);ctx.quadraticCurveTo(x-s*dx*.41,h*.55,x-s*dx*.83,h);ctx.lineTo(x,h);ctx.fill()
      for(let j=0;j<21;j++){
        ctx.strokeStyle='rgba(22,16,14,'+rng(.09,.31)+')'
        ctx.lineWidth=rng(1,7)
        const k=rng(0,dx)
        ctx.beginPath();ctx.moveTo(x-s*k,0);ctx.quadraticCurveTo(x-s*k*.41,h*.55,x-s*k*.83,h);ctx.stroke()
      }
    }
    if(id%2===1){
      for(let j=0;j<500;j+=24){
        ctx.fillStyle='rgba(13,21,24,'+rng(.18,.32)+')'
        ctx.fillRect(0,j,512,9)
      }
    }
    for(let j=0;j<5000;j++){
      ctx.fillStyle='rgba(24,18,12,'+rng(0,.39)+')'
      ctx.fillRect(rng(0,w),rng(0,h),rng(.5,2.4),rng(1,7))
    }
    ctx.lineWidth=28;ctx.strokeStyle='#19181582';ctx.strokeRect(0,0,w,h)
  })
}

export function householdMaterials(state,m){
  m.rooms=Array.from({length:12},(_,id)=>basic(0xffffff,id%3===0?2.37:1.69,{map:curtain(id)}))
  const time={value:0}
  m.washing=solid(0xffffff,.88,0,{side:DoubleSide,map:m.cloth.map})
  m.washing.onBeforeCompile=shader=>{
    shader.uniforms.windTime=time
    shader.vertexShader='uniform float windTime; varying float pattern;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      vec4 mvPosition=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        mvPosition=instanceMatrix*mvPosition;
        pattern=fract(dot(instanceMatrix[3].xz,vec2(.3521,1.7183)));
      #else
        pattern=fract(dot(floor(mvPosition.xz*.25),vec2(.3521,1.7183)));
      #endif
      float f=pow(clamp(1.-uv.y,0.,1.),1.56);
      vec3 p=mvPosition.xyz;
      float breeze=mix(.009,.058,smoothstep(29.,41.,p.y))*mix(.39,1.,pattern);
      float a=windTime*(1.01+.83*pattern)+p.z*.8+p.x*1.36+pattern*6.28;
      float gust=.59+.41*sin(windTime*.92+p.z*.26-p.x*.39);
      breeze*=gust;
      float ripple=sin(a+uv.x*3.+uv.y*4.)+.4*sin(a*1.52-uv.y*5.7);
      mvPosition.x+=breeze*f*(.62+.51*ripple);
      mvPosition.z+=breeze*f*(1.1+.63*ripple);
      mvPosition.y+=f*breeze*(.14+.16*sin(a*2.1));
      mvPosition=modelViewMatrix*mvPosition;
      gl_Position=projectionMatrix*mvPosition;
    `)
    shader.fragmentShader='varying float pattern;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float seam=1.-smoothstep(.0,.014,min(min(vMapUv.x,1.-vMapUv.x),vMapUv.y));
      float stripe=step(.73,fract(vMapUv.y*16.+.06*sin(vMapUv.x*8.)));
      float weave=step(.84,fract(vMapUv.x*11.))*.6;
      if(pattern<.16)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.589,.51),stripe*.66);
      else if(pattern<.29)diffuseColor.rgb*=1.-.49*max(weave,stripe);
      else if(pattern>.85)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.652,.559,.443),.58*step(vMapUv.y,.082));
      diffuseColor.rgb*=1.-seam*.33;
    `)
  }
  m.washing.customProgramCacheKey=()=> 'wind'
  state.update(t=>{time.value=t})
}

function laundryGeometry(kind){
  if(laundryShapes.has(kind))return laundryShapes.get(kind)
  const pos=[],uv=[],index=[],n=20
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
    const u=i/n,v=j/n
    let x=u-.5,y=-v
    if(kind===1){
      x*=1-.14*v-.248*smooth(.28,.399,v)+.105*smooth(.5,.99,v)
      y-=.104*Math.max(0,1-Math.abs(x)*5.5)*(1-smooth(0,.31,v))
      y-=.097*smooth(.304,.49,Math.abs(x))*(1-smooth(.22,.37,v))
      y-=.026*Math.cos(v*14)*u
    }
    if(kind===2)x=x*(.921-.23*v)+Math.sign(x)*.082*v*v
    if(kind===3)x*=.571+.527*smooth(0,.92,v)
    if(kind===4)x*=.95-.17*v
    if(kind===5){
      x*=.79+.16*smooth(.0,.44,v)
      y-=.13*Math.max(0,1-Math.abs(x)*4.1)*(1-smooth(0,.23,v))
    }
    x+=.035*Math.sin(v*4+u*5)*v
    y+=.029*Math.sin(u*19+.14)*v+.032*Math.sin(v*3.1+u*9.1)*v
    const z=(.04*Math.sin(u*19+v*.63)+.022*Math.cos(u*32+v*1.1)+v*v*.096+.037*v*Math.sin(v*11+u*4))*smooth(-.07,.23,v)
    pos.push(x,y,z);uv.push(u,1-v)
    if(i>0&&j>0){
      if(kind===2&&j>6&&Math.abs(i-10.5)<1.9)continue
      const k=j*(n+1)+i
      index.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
    }
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geo.setIndex(index);geo.computeVertexNormals()
  laundryShapes.set(kind,geo)
  return geo
}

export function clothesline(b,A,B,dip,count,rng){
  const a=vector(A),e=vector(B)
  const width=a.distanceTo(e)/count
  const rot=Math.atan2(a.z-e.z,e.x-a.x)
  b.sag('iron',a,e,dip,.008,0xffffff,16)
  for(let i=0;i<count;i++){
    if(i>0&&rng()<.179)continue
    const t=(i+.51)/count,p=a.clone().lerp(e,t)
    p.y-=dip*4*t*(1-t)
    const type=rng.pick([0,1,2,3,4,5,0,1])
    const w=Math.min(rng(.52,.87),width*.92)*[1.04,.98,.79,1,.54,.67][type]
    const h=rng(.78,1.16)*[.79,.653,.917,.751,.41,.534][type]
    const slope=(e.y-a.y-4*dip*(1-2*t))/a.distanceTo(e)
    b.put(laundryGeometry(type),'washing',p,[w,h,rng(.51,.91)],[rng(-.078,.078),rot,Math.atan(slope),'YXZ'],rng.pick(washing))
    for(const s of [-1,1]){
      const u=s*w*(type===3?.231:.31)
      b.box('wood',p.x+u*Math.cos(rot),p.y+u*slope,p.z-u*Math.sin(rot),.029,.095,.028,0xddb97d,[0,rot,slope+.08])
    }
  }
}

export function birdcage(b,x,y,z){
  const bamboo=0xba8d54
  b.rod('iron',[x,y+.227,z],[x,y+.781,z],.007)
  for(let j=0;j<16;j++){
    const a=TAU*j/16,u=.172*Math.cos(a),v=.172*Math.sin(a)
    b.rod('wood',[x+u,y-.232,z+v],[x+u,y+.119,z+v],.005,bamboo,5)
    b.curve('wood',[[x+u,y+.116,z+v],[x+.83*u,y+.227,z+.83*v],[x,y+.298,z]],.0048,bamboo,6,4)
  }
  for(const off of [-.203,-.093,.052,.131])b.ring('wood',x,y+off,z,.174,.009,bamboo,[pi/2,0,0])
  b.cyl('wood',x,y-.233,z,.182,.041,bamboo,null,20)
  b.cyl('wood',x,y+.298,z,.047,.034,bamboo)
  b.rod('wood',[x-.178,y-.074,z],[x+.178,y-.074,z],.012)
  b.ball('cloth',x,y-.022,z,.107,.079,.063,0xc1aa53)
  b.ball('flat',x+.046,y+.013,z,.056,.059,.051,0x967447)
}

export function apartment(b,x,y,z,w,h,rng,detail=true){
  const paint=rng.pick(timber)
  const lit=rng()>.297
  const glass=lit?rng.pick(b.materials.rooms):'glass'
  const color=lit?rng.pick(roomColors):0x9db7b7
  b.box('concrete',x,y,z,w+.225,h+.236,.128,0x786855)
  b.panel(glass,x,y,z+.077,w,h,color)
  for(const s of [-1,1]){
    b.box('wood',x+s*w/2,y,z+.109,.076,h+.15,.128,paint)
    b.box('wood',x,y+s*h/2,z+.112,w+.09,.077,.129,paint)
  }
  b.box('wood',x,y+h*.223,z+.124,w,.041,.067,paint)
  for(let j=-1;j<2;j++)b.box('wood',x+j*w*.25,y,z+.125,j===0?.049:.025,h,.053,paint)
  b.box('concrete',x,y-.5*h-.063,z+.172,w+.281,.121,.417,0xbdafa3)
  const cage=rng()>.37
  if(cage){
    const d=rng(.477,.87)
    const clr=rng.pick([0x998373,0x5d4b41,0xb5b18c,0x79968c])
    b.box('metal',x,y-h*.5-.061,z+d*.52,w+.198,.067,d,clr)
    b.box('sheet',x,y+h*.56,z+d*.5,w+.28,.069,d+.17,clr,[.133,0,0])
    grille(b,x,y,z+d,w+.112,h,detail?14:9,clr,detail)
    for(const s of [-1,1]){
      for(let j=0;j<4;j++)b.box('iron',x+s*(w/2+.042),y,z+j*.25*d,.016,h,.016,clr)
      b.box('iron',x+s*(w/2+.04),y+.27*h,z+d/2,.016,.026,d,clr)
    }
    if(detail){
      for(let j=0;j<3;j++){
        const X=x-w*.36+.296*j,Y=y-h*.5+.083
        b.cyl('paint',X,Y,z+d*.66,.125,.211,rng.pick([0x774031,0x905637,0xb58357]),null,9,.087)
        for(let k=0;k<8;k++){
          const a=k*2.41
          b.ball('cloth',X+.091*Math.sin(a),Y+rng(.16,.29),z+d*.66+.096*Math.cos(a),.101,rng(.19,.39),.057,rng.pick([0x506433,0x33452b,0x44633d]),[rng(-.8,.8),a,rng(-1,1)],6)
        }
      }
    }
  }
  if(rng()<.73)acUnit(b,x+rng(-.46,.46),y-h/2-.456,z+.292,rng(.671,.956),detail)
  if(detail&&rng()>.48)b.curve('rubber',[[x-.62,y-h*.5,z+.19],[x-.87,y-h*.5-.194,z+.34],[x-.757,y-h*.5-.886,z+.29],[x+.378,y-h*.5-.62,z+.316]],.022,0xffffff,14)
}
