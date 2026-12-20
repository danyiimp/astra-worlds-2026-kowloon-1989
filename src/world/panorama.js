import { Scene,Color,HemisphereLight,DirectionalLight,FogExp2,PCFSoftShadowMap,Mesh,PlaneGeometry,MeshBasicMaterial,WebGLRenderTarget,HalfFloatType } from 'three'
import { createWorldState, V, mix, smooth } from '../worldState.js'
import { createKowloonEvolution } from '../simulation/kowloonEvolution.js'
import { buildFilm } from '../lighting/film.js'
import { buildSky } from '../lighting/skyline.js'
import { urbanMaterials } from './districtMaterials.js'
import { buildConstructionDust } from './buildingSite.js'
import { buildDistrict } from './district.js'
import { buildSurroundings } from './kowloonCity.js'

export function createPanorama(renderer,camera,quality){
  const scene=new Scene()
  const state=createWorldState(scene)
  const simulation=createKowloonEvolution({year:1989})
  const {plan}=simulation.snapshot()
  const materials=urbanMaterials(plan.length)
  state.district=true
  state.sunDir=V(-.32,.37,-.81).normalize()
  state.blueHour={value:0}
  state.daylight={value:1}
  state.regions.horizon.visible=true
  state.exterior=1
  state.free=true
  buildSky(state)
  simulation.mountScene({mount(event){
    buildDistrict(scene,materials,event.plan)
    buildConstructionDust(scene,materials,event.plan)
    buildSurroundings(scene,materials)
    materials.apply(event)
  },diff:materials.apply})
  scene.background=new Color(0x958271)
  scene.fog=new FogExp2(0xdac8b5,.00168)
  const hemi=new HemisphereLight(0xfff9ee,0xc0ad9c,2)
  const sun=new DirectionalLight(0xffdeb7,3.97)
  sun.target.position.set(0,12,-22)
  sun.castShadow=true
  sun.shadow.mapSize.setScalar(quality?4096:3072)
  Object.assign(sun.shadow.camera,{left:-185,right:185,top:185,bottom:-185,near:1,far:988})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.000053
  sun.shadow.normalBias=.065
  scene.add(hemi,sun,sun.target)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=PCFSoftShadowMap
  const afternoon=new Color(0xffce98),dusk=new Color(0xffa05b),blue=new Color(0x8999df)
  const fogA=new Color(0xb6c4ca),fogB=new Color(0xc99377),fogC=new Color(0x3e4972)
  const daySky=new Color(0xc9e1ff),nightSky=new Color(0x617bb6),ground=new Color(0xaa8e78),nightGround=new Color(0x504f66)
  const portal=new WebGLRenderTarget(1440,810,{type:HalfFloatType,samples:4})
  const gateway=new Mesh(new PlaneGeometry(3.776,2.124),new MeshBasicMaterial({map:portal.texture,color:new Color(1.37,1.46,1.49),fog:false}))
  gateway.position.set(0,1.181,39.2)
  scene.add(gateway)
  const film=buildFilm(renderer,scene,camera,quality)
  function alignEntry(interior){
    const target=renderer.getRenderTarget()
    renderer.setRenderTarget(portal)
    renderer.render(interior,camera)
    renderer.setRenderTarget(target)
  }
  function draw({time,year,day,night},sample=0,samples=1){
    simulation.seekTimeline(year)
    gateway.visible=year>1978
    materials.uniforms.cityTime.value=time
    materials.uniforms.night.value=night
    state.daylight.value=day
    state.blueHour.value=night
    const late=smooth(59.3,65.48,time)
    state.sunDir.set(mix(-.178,.726,day),.162+.288*day-.227*late,mix(-.91,.394,day)).normalize()
    state.setFrame(time,camera)
    state.regions.flight.visible=false
    state.regions.horizon.visible=true
    state.sun=.43+day*.257-night*.27
    state.hatch=0
    sun.position.copy(sun.target.position).addScaledVector(state.sunDir,462)
    sun.color.copy(dusk).lerp(afternoon,day).lerp(blue,night)
    sun.intensity=(4.5+day*.68)*(1.-smooth(.03,.92,night))+.22
    hemi.color.copy(daySky).lerp(nightSky,night)
    hemi.groundColor.copy(ground).lerp(nightGround,night)
    hemi.intensity=2.1+.19*day-1.07*night
    scene.fog.color.copy(fogB).lerp(fogA,day).lerp(fogC,night)
    const clearing=smooth(5.5,7.1,time)*(1-smooth(12.5,16.,time))
    scene.fog.density=.001395-.000245*day-.000238*night
    renderer.toneMappingExposure=.949+.017*day+.098*night+clearing*.179
    film.draw(state,false,sample,samples)
  }
  return {draw,scene,state,simulation,alignEntry,resize:film.resize}
}
