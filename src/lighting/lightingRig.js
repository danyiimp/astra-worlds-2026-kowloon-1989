import {
  HemisphereLight, DirectionalLight, PointLight, Color, FogExp2, PCFSoftShadowMap,
  DataTexture, RGBAFormat, FloatType, EquirectangularReflectionMapping, LinearFilter
} from 'three'
import { V, smooth, mix, vector, pi, TAU } from '../worldState.js'

function duskEnvironment(sun){
  const width=512,height=256
  const data=new Float32Array(width*height*4)
  const horizon=new Color(1.34,.73,.451),zenith=new Color(.138,.336,.644)
  const low=new Color(.135,.097,.083),hue=new Color(),ray=V()
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    const phi=pi*((j+.5)/height-.5),theta=TAU*((i+.5)/width-.5)
    ray.set(Math.cos(phi)*Math.cos(theta),Math.sin(phi),Math.cos(phi)*Math.sin(theta))
    const glare=Math.max(0,ray.dot(sun))
    const shadow=.032+.022*Math.sin(theta*37)+.016*Math.cos(theta*127)
    const blend=smooth(shadow-.01,shadow+.045,ray.y)
    hue.copy(horizon).lerp(zenith,smooth(.0,.63,ray.y))
    hue.lerp(low,1-blend)
    const energy=(1.74*glare**16+6.84*glare**304+68*glare**3044)*blend
    const k=4*(i+j*width)
    data[k]=hue.r+energy
    data[k+1]=hue.g+energy*.542
    data[k+2]=hue.b+energy*.223
    data[k+3]=1
  }
  const map=new DataTexture(data,width,height,RGBAFormat,FloatType)
  map.mapping=EquirectangularReflectionMapping
  map.minFilter=map.magFilter=LinearFilter
  map.needsUpdate=true
  return map
}

export function light(state,p,color,power,range=5,flutter=0){
  state.lights.push({p:vector(p),color:new Color(color),power,range,flutter,seed:p[2]*2.71+p[0]})
}

export function flicker(t,seed){
  const clock=t*47+seed
  const noise=Math.sin(clock*1.7)+Math.cos(clock*2.174)+Math.sin(clock*.321)
  return .973+.02*noise-.72*smooth(2.65,2.95,noise)
}

export function buildRig(renderer,state,quality){
  const scene=state.scene
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=PCFSoftShadowMap
  const sky=new HemisphereLight(0xbde6eb,0x76534b,.74)
  const sun=new DirectionalLight(0xffad5c,0)
  sun.castShadow=true
  sun.shadow.mapSize.setScalar(quality?4096:3072)
  Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:1,far:258})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.00015
  sun.shadow.normalBias=.018
  scene.add(sky,sun,sun.target)
  const pool=Array.from({length:10},()=>{
    const l=new PointLight(0xffffff,0,4,1.86)
    scene.add(l)
    return l
  })
  const deep=new Color(0x153539),well=new Color(0x798c8c),dusk=new Color(0xa87759)
  const top=new Color(0xbdebf0),outside=new Color(0xb6d6ef)
  const ground=new Color(0x6a4846),bounce=new Color(0xcc855f)
  scene.fog=new FogExp2(deep,.064)
  scene.background=new Color()
  state.sunDir=V(-.178,.162,-.91).normalize()
  scene.environment=duskEnvironment(state.sunDir)
  const east=V().crossVectors(V(0,1,0),state.sunDir).normalize()
  const vertical=V().crossVectors(state.sunDir,east)
  const units=76/sun.shadow.mapSize.x
  state.update((t,camera,s)=>{
    const y=camera.position.y
    const a=state.air,b=state.sun
    const high=Math.max(state.exterior,smooth(7,33,y))
    const exposure=mix(1.22,1.06,a)
    renderer.toneMappingExposure=mix(exposure,.845,b)+state.hatch*.77
    scene.fog.color.copy(deep).lerp(well,a*.55).lerp(dusk,b)
    scene.background.copy(scene.fog.color)
    scene.fog.density=mix(mix(.069,.034,a),.0089,b)
    sky.color.copy(top).lerp(outside,b)
    sky.groundColor.copy(ground).lerp(bounce,b)
    scene.environmentIntensity=.046+.082*a+.286*b
    sky.intensity=.55+a*.522+b*.58
    sun.intensity=high*.58+b*4.73
    sun.castShadow=y>7||state.exterior>0
    sun.target.position.copy(camera.position)
    sun.target.position.y=mix(mix(17,39,high),Math.min(y,39),state.exterior)
    for(const axis of [east,vertical]){
      const snapped=sun.target.position.dot(axis)/units
      sun.target.position.addScaledVector(axis,(Math.round(snapped)-snapped)*units)
    }
    sun.position.copy(sun.target.position).addScaledVector(state.sunDir,159)
    const look=camera.getWorldDirection(V())
    const focus=camera.position.clone().addScaledVector(look,2.4)
    for(const entry of s.lights){
      const dist=entry.p.distanceTo(focus)
      entry.weight=(.5+Math.sqrt(entry.power))/(1+dist*dist*.11)
    }
    const entries=s.lights.slice().sort((x,y)=>y.weight-x.weight)
    const cutoff=entries[pool.length]?.weight??0
    for(let i=0;i<pool.length;i++){
      const l=pool[i],e=entries[i]
      if(!e){ l.intensity=0; continue }
      const fade=smooth(0,.27,(e.weight-cutoff)/e.weight)
      l.position.copy(e.p);l.color.copy(e.color);l.distance=e.range
      l.intensity=e.power*fade*mix(1,flicker(t,e.seed),e.flutter)
    }
  })
}
