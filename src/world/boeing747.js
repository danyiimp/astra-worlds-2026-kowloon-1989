import {
  AdditiveBlending, Color, Sprite, SpriteMaterial, CatmullRomCurve3, Euler
} from 'three'
import { V, pi, TAU, clamp, smooth, rand, mix } from '../worldState.js'
import { fuselage, wings, landingGear } from './airframe.js'
import { Batch, group, basic, solid } from './geometry.js'
import { paint } from './textures.js'

const trajectory=[
  [97,132,147,-982],[104,83,115,-641],[110,44,96,-363],
  [114,21.5,81.4,-242],[117,7.23,74.884,-173.607],[120,-6.73,70.859,-130.779],
  [123,-19.732,68.2,-103.361],[126,-36.18,66.62,-83.889],
  [129,-58.63,65.11,-66.107],[131,-81.21,64.12,-52.38],
  [133,-114.659,63.869,-32.44],[136,-184.361,59.472,7.185],[140,-318.441,51.79,79.18]
]
const approach=new CatmullRomCurve3(trajectory.map(entry=>V(...entry.slice(1))),false,'catmullrom',.436)

export function flightParameter(t){
  let i=0
  t=clamp(t,trajectory[0][0],trajectory.at(-1)[0])
  while(i<trajectory.length-2&&t>trajectory[i+1][0])i++
  const a=trajectory[i][0],b=trajectory[i+1][0]
  const dt=b-a,f=(t-a)/dt
  const v0=i?2*dt/(b-trajectory[i-1][0]):1
  const v1=i<trajectory.length-2?2*dt/(trajectory[i+2][0]-a):1
  return (i+f*(v0+f*(3-2*v0-v1+f*(v0+v1-2))))/(trajectory.length-1)
}

export const planeAt=t=>approach.getPoint(flightParameter(t))
export const bankAt=t=>.712*smooth(109.2,119.7,t)*(1-smooth(120.8,129.7,t))

function halo(){
  return paint(256,256,(ctx,w,h)=>{
    const g=ctx.createRadialGradient(128,128,0,128,128,128)
    g.addColorStop(0,'#ffffffff')
    g.addColorStop(.045,'#fffffff2')
    g.addColorStop(.104,'#fffada88')
    g.addColorStop(.262,'#ffe9b439')
    g.addColorStop(.62,'#ffc4710a')
    g.addColorStop(1,'#ffb34f00')
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
    for(let i=0;i<4;i++){
      ctx.save();ctx.translate(128,128);ctx.rotate(i*pi/4)
      const ray=ctx.createLinearGradient(-121,0,121,0)
      ray.addColorStop(0,'#ffe7b500')
      ray.addColorStop(.5,i===0?'#ffffd577':'#ffefd125')
      ray.addColorStop(1,'#ffe7b500')
      ctx.fillStyle=ray
      ctx.fillRect(-121,-.7,242,1.4)
      ctx.restore()
    }
  })
}

function lamp(parent,b,texture,x,y,z,size,color,intensity,beacon=false){
  const mat=new SpriteMaterial({map:texture,color:new Color(color).multiplyScalar(intensity),transparent:true,blending:AdditiveBlending,depthWrite:false,fog:false})
  const glow=new Sprite(mat)
  glow.scale.set(size,size*.81,1)
  glow.position.set(x,y,z)
  glow.renderOrder=7
  parent.add(glow)
  if(!beacon)b.ball(basic(color,intensity*3.1),x,y,z,.287,.253,.367,0xffffff,null,12)
  return glow
}

function nacelle(state,b,parent,x,y,z,offset){
  const spin=group(parent,[x,y,z+1.481])
  const disk=new Batch(spin,b.materials,'turbofan',false)
  const tone=0xe0ded4
  b.frame([x,y,z],[0,0,0],()=>{
    const rz=[pi/2,0,0]
    b.cyl('cowl',0,0,.487,1.34,2.88,tone,rz,48,1.529)
    b.cyl('enamel',0,0,-1.147,1.526,.463,0xc3c8c8,rz,36,1.426)
    b.cyl('steel',0,0,-1.37,1.451,.129,0x899597,rz,36,1.422)
    b.cyl('rubber',0,0,-1.532,1.365,.218,0xffffff,rz,32,1.233)
    b.cyl('steel',0,0,-2.116,1.024,1.843,0x868681,rz,32,.875)
    b.cyl('black',0,0,-3.142,.841,.301,0xffffff,rz,24,.732)
    b.cyl('steel',0,0,-3.451,.389,.479,0x867d73,rz,20,.103)
    b.ring('steel',0,0,1.91,1.277,.131,0xc9d1cf,null,40)
    b.cyl('black',0,0,1.936,1.182,.043,0xffffff,rz,36)
    b.ring('iron',0,0,1.992,1.106,.054,0x9ca7a9,null,36)
    b.ring('steel',0,0,-.674,1.496,.031,0x939fa1,null,28)
    b.ring('paint',0,0,.132,1.453,.021,0x958669,null,28)
    b.ring('steel',0,0,-1.899,1.025,.036,0x738084,null,32)
    b.ring('steel',0,0,-2.729,.93,.039,0x859094,null,32)
    for(let i=0;i<14;i++){
      const a=i/14*TAU
      b.rod('metal',[Math.cos(a)*1.023,Math.sin(a)*1.023,-1.676],[Math.cos(a)*.947,Math.sin(a)*.947,-2.579],.027,0x758384,5)
    }
    b.ball('enamel',0,1.282,-.764,.683,1.369,5.032,0xbec5c8,[.089,0,0],16)
    b.box('metal',0,1.647,-1.785,.416,1.251,3.682,0xa7b0b4,[.24,0,0])
    b.cyl('rubber',0,0,2.104,.391,.189,0xffffff,rz,24,.342)
    b.ball('steel',0,0,2.196,.561,.561,.325,0x8e958d,null,16)
    b.cyl('paint',0,0,2.347,.092,.057,0xebe1bd,rz,16)
  })
  spin.position.z=z+1.981
  for(let j=0;j<28;j++){
    const a=TAU*j/28
    disk.box('steel',Math.sin(a)*.712,Math.cos(a)*.712,0,.114,.821,.037,j%2?0x464d51:0x303538,[.069,-.353,-a+.162])
  }
  disk.finish()
  state.exhausts.push([V(x,y,z-3.116),V(x,y+.277,z-29.812)])
  state.update(t=>{
    spin.rotation.z=t*13.47+offset
  })
}

function cowl(){
  const rng=rand(1233)
  return solid(0xffffff,.339,.3,{map:paint(1024,512,(ctx,w,h)=>{
    ctx.fillStyle='#efebdf';ctx.fillRect(0,0,w,h)
    for(let k=0;k<8;k++){
      ctx.fillStyle='#23170e56';ctx.fillRect(k*128,0,2,h)
      ctx.fillStyle='#fffef1af';ctx.fillRect(k*128+2,0,2,h)
      for(let j=0;j<20;j++){
        ctx.fillStyle='#6c655585';ctx.fillRect(k*128+6,21+j*24,3,3)
      }
    }
    for(const y of [63,266,436]){
      ctx.fillStyle='#4b4a4295';ctx.fillRect(0,y,w,3)
    }
    for(let i=0;i<251;i++){
      const x=rng(0,w),z=rng(-96,h)
      ctx.fillStyle='#7466561e';ctx.fillRect(x,z,rng(1,11),rng(20,141))
    }
    for(let i=0;i<4;i++){
      ctx.fillStyle='#313736';ctx.fillRect(i*256+37,306,81,31)
      ctx.fillStyle='#a67643';ctx.fillRect(i*256+39,309,77,8)
      ctx.fillStyle='#50534e';ctx.fillRect(i*256+44,373,63,5)
    }
  })})
}

export function build747(state,m){
  const parent=group(state.regions.flight)
  parent.name='Boeing 747-200 · Kai Tak'
  const b=new Batch(parent,{...m,cowl:cowl()},'747-200')
  fuselage(parent,b)
  wings(parent,b)
  landingGear(b)
  const texture=halo()
  const lamps=[],flash=[]
  for(const s of [-1,1]){
    nacelle(state,b,parent,s*9.728,-2.536,4.729,s*7)
    nacelle(state,b,parent,s*19.127,-1.648,-2.331,s*4)
    for(let i=0;i<2;i++){
      const x=s*(4.778+i*.488),z=8.059-i*.362
      b.box('iron',x,-.925,z-.261,.482,.389,.457)
      lamps.push(lamp(parent,b,texture,x,-.959,z+.21,7.654,0xffe6b2,5.657))
    }
    lamps.push(lamp(parent,b,texture,.201*s,-4.556,23.91,4.81,0xfff1cc,4.725))
    flash.push(lamp(parent,b,texture,s*29.907,2.088,-12.013,2.839,s===-1?0x4eff9e:0xff3633,3.047,true))
  }
  flash.push(lamp(parent,b,texture,0,-3.596,-2.181,3.88,0xff180a,6.23,true))
  flash.push(lamp(parent,b,texture,0,5.31,18.336,3.664,0xff2411,5.483,true))
  b.finish()
  const flightMaterials=new Set()
  parent.traverse(obj=>{if(obj.material&&!obj.isSprite&&!obj.material.isShaderMaterial)flightMaterials.add(obj.material)})
  const density={value:.0052}
  const variants=new Map()
  parent.traverse(obj=>{
    const original=obj.material
    if(!flightMaterials.has(original))return
    if(!variants.has(original)){
      const custom=original.clone()
      custom.onBeforeCompile=shader=>{
        shader.uniforms.flightDensity=density
        shader.fragmentShader='uniform float flightDensity;\n'+shader.fragmentShader.replace('#include <fog_fragment>',`
          float extinction=1.-exp(-flightDensity*flightDensity*vFogDepth*vFogDepth);
          gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,extinction);
        `)
      }
      custom.customProgramCacheKey=()=> 'flight-haze'
      variants.set(original,custom)
    }
    obj.material=variants.get(original)
  })
  const rot=new Euler(0,0,0,'YXZ')
  const forward=V(),eye=V()
  state.jet=parent
  state.update((t,camera)=>{
    const u=flightParameter(t)
    approach.getPoint(u,parent.position)
    approach.getTangent(u,forward)
    rot.set(-.029,Math.atan2(forward.x,forward.z),bankAt(t),'YXZ')
    parent.quaternion.setFromEuler(rot)
    const range=eye.subVectors(camera.position,parent.position).length()
    const forwardFactor=smooth(-.267,.684,eye.normalize().dot(forward))
    const falloff=(1-smooth(248,533,range))*forwardFactor
    density.value=mix(.0034,.0063,smooth(129,468,range))
    for(const s of lamps){
      s.material.opacity=falloff
      s.visible=falloff>.018
    }
    const a=(t*1.053)%1
    for(const [i,s] of flash.entries()){
      const pulse=smooth(.064,.094,a)*(1-smooth(.102,.156,a))
      s.material.opacity=(i<2?.257+pulse:.021+pulse)*(1-smooth(140,268,range))
    }
  })
}
