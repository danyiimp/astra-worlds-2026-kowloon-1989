import {Color,DirectionalLight,FogExp2,HemisphereLight,Scene} from 'three'
import {V,createWorldState,smooth,rand} from '../../src/worldState.js'
import {buildSky} from '../../src/lighting/skyline.js'
import {buildFilm} from '../../src/lighting/film.js'
import {buildDistrict} from '../../src/world/district.js'
import {buildSurroundings} from '../../src/world/kowloonCity.js'
import {urbanMaterials} from '../../src/world/districtMaterials.js'
import {buildConstructionDust} from '../../src/world/buildingSite.js'
import {build747} from '../../src/world/boeing747.js'
import {group,Batch} from '../../src/world/geometry.js'
import {buildFrontage} from './frontage.js'
import {buildGarden} from './garden.js'
import {buildClearance} from './clearance.js'
import {history} from '../settings/history.js'
import {redevelopment} from '../simulation/lifecycle.js'

function omitTraffic(parent){
  let removed=0
  for(const mesh of parent.children){
    const {rule,surface}=mesh.geometry.attributes
    let size=0
    const arrays=[rule,surface,mesh.instanceMatrix,mesh.instanceColor]
    for(let i=0;i<mesh.count;i++){
      const tag=rule.getY(i)
      const a=mesh.instanceMatrix.array
      const off=i*16,x=a[off+12],y=a[off+13],z=a[off+14]
      const railGap=tag===0&&z>41.69&&z<41.929&&y<1.339&&(x>76&&x<99||x>23&&x<38)
      if(y<.08&&y>-.03&&tag===0&&((Math.abs(Math.abs(z+23.91)-72.91)<7.1&&Math.abs(x)<117)||(Math.abs(Math.abs(x)-116)<7.2&&Math.abs(z+23.91)<75))&&a[off+5]<=.049){
        rule.setXYZW(i,0,4,1963,-5)
      }
      const replaceTree=tag===0&&mesh.name.startsWith('Street life')&&(mesh.name.endsWith('tree')||Math.abs(a[off]-.166)<.0002)&&((z>54.2&&z<66.38&&Math.abs(x)<109)||(Math.abs(x)>121&&Math.abs(x)<141&&z>-91&&z<45))
      if(replaceTree||railGap||tag===5||tag===6||tag===4&&rule.getW(i)>.001&&rule.getW(i)<.004){
        removed++
        continue
      }
      if(i!==size)for(const {array,itemSize:w} of arrays)array.copyWithin(w*size,w*i,w*(i+1))
      size++
    }
    mesh.count=size
  }
  return removed
}

function weathered(materials){
  for(const [index,material] of [materials.clay,materials.depth].entries()){
    const base=material.onBeforeCompile
    material.customProgramCacheKey=()=>'weathered-'+index
    material.onBeforeCompile=shader=>{
      base(shader)
      shader.vertexShader=shader.vertexShader.replace('p.y*=mix(rule.w,1.,f);','if(rule.w<0.)p.y-=2.*(1.-f);else p.y*=mix(rule.w,1.,f);').replace('float age=stage.x;',`
        float age=stage.x;
        if(cityYear>1993.&&rule.y>7.5)return vec3(site.x,-4.,site.y);
        if(cityYear>1993.&&rule.y>2.5&&top.z>.01)return vec3(site.x,-4.,site.y);
      `).replace('float speed=rule.w;',`
        if(cityYear>1991.)return vec3(0.,-9.,0.);
        float speed=rule.w;
      `)
      if(!index)shader.fragmentShader=shader.fragmentShader.replace('col.rgb*=pat*eave;',`
        if(growth.w>.5){
          float whole=1.-smoothstep(1989.6,1992.8,cityYear);
          emission*=whole;
          if(block){
            float patina=hashBlock(vec2(key*871.,floor(p.y/6.)));
            col.rgb*=mix(vec3(.54,.65,.65),vec3(1.09,.943,.77),patina);
            col.rgb*=.72+.28*smoothstep(.04,.72,p.y/38.);
            if(cityYear>1993.&&growth.z>.01)col.rgb*=.46+.47*step(.29,fract(p.y*.34));
          }
        }
        col.rgb*=pat*eave;
      `)
    }
  }
}

function streetMarket(scene,m){
  const front=group(scene),b=new Batch(front,m,'market awnings')
  const r=rand(4096),colors=[0x8e2622,0x195d51,0xbfa976,0x426884,0x89332c,0x275953]
  for(let i=0;i<54;i++){
    const x=r(-101,102),z=41.026+r(-.37,.38)
    if(Math.abs(x)<4||i%4===0)continue
    b.frame([x,.082,z],[0,r(-.15,.15),0],()=>{
      b.box('wood',0,.647,0,1.58,.089,.836,0x8a5a32)
      for(const s of [-1,1])for(const q of [-1,1])b.box('wood',s*.69,.345,.33*q,.07,.63,.079,0x987653)
      const tint=r.pick(colors)
      if(i%3!==0){
        b.rod('wood',[0,.36,0],[0,2.553,0],.037,0x604627)
        b.cyl('cloth',0,2.346,0,.159,.581,tint,null,9,1.27)
        b.cyl('cloth',0,2.028,0,1.27,.101,tint,null,9)
      }
      for(let j=0;j<4;j++){
        b.box('wood',(j-1.5)*.371,.819,0,.365,.261,.62,r.pick([0xbd9755,0xa54a28,0x547960]))
        b.ball('flat',(j-1.5)*.371,.92,0,.363,r(.25,.36),.586,r.pick([0xd38427,0xd35823,0x6a8a38,0xcac467]),null,7)
      }
    })
  }
  for(const z of [40.38,57.73]){
    for(let x=-100;x<=100;x+=20){
      if(z<50&&Math.abs(x)<6)continue
      b.cyl('wood',x,4.369,z,.123,8.739,0x4d483e)
      for(const y of [8.52,7.79]){
        b.box('wood',x,y,z,.129,.124,1.926,0x4c4335)
        for(let l=0;l<4;l++){
          const Z=z+(l-1.5)*.55
          b.cyl('enamel',x,y+.135,Z,.079,.185,0xba9873)
          if(x<100)b.sag('rubber',[x,y+.19,Z],[x+(x===-20&&z<50?40:20),y+.19,Z],r(.43,1.231),.022)
        }
      }
    }
  }
  b.finish()
  return y=>{
    front.visible=y<1992.3
    front.scale.y=1-smooth(1991.74,1992.302,y)
  }
}

export function basin(renderer,camera,m,quality){
  const scene=new Scene(),state=createWorldState(scene),settings=history()
  const simulation=redevelopment(settings,1989)
  const materials=urbanMaterials(settings.plan.length)
  weathered(materials)
  Object.assign(state,{district:true,sunDir:V(.2,.62,-.87).normalize(),blueHour:{value:0},daylight:{value:1},free:true})
  const lots=group(scene)
  let removed
  simulation.mountScene({mount(event){
    buildDistrict(lots,materials,event.plan)
    buildSurroundings(lots,materials)
    removed=omitTraffic(lots)
    buildConstructionDust(scene,materials,event.plan)
    materials.apply(event)
  },diff:materials.apply})
  buildSky(state)
  build747(state,m)
  const works=buildClearance(scene,m,settings,materials)
  const garden=buildGarden(scene,m,settings,simulation)
  const market=streetMarket(scene,m)
  const street=buildFrontage(scene,state,m,settings,materials)
  const sun=new DirectionalLight(0xffcc88,5.31),hemi=new HemisphereLight(0xe4f6ff,0xd2a77e,1.94)
  sun.target.position.set(0,12,-22)
  sun.castShadow=true
  sun.shadow.mapSize.setScalar(quality?4096:3072)
  Object.assign(sun.shadow.camera,{left:-169,right:169,top:169,bottom:-169,near:1,far:988})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.000044;sun.shadow.normalBias=.061
  scene.add(sun,sun.target,hemi)
  scene.fog=new FogExp2(0xe9d2a3,.0017)
  const film=buildFilm(renderer,scene,camera,quality)
  const noon=new Color(0xffdbad),dusk=new Color(0xff9740),nightSun=new Color(0xa6c2ff)
  const daySky=new Color(0xccedff),blue=new Color(0x7796dc),floor=new Color(0xc59370),dark=new Color(0x4e587e)
  const haze=new Color(0x9caeb3),amber=new Color(0xbf876d),purple=new Color(0x36457b)
  function draw({time,year,day=1,night=0,flight,air=.00151,light,exposure=.937},sample=0,samples=1){
    simulation.seekTimeline(year)
    materials.uniforms.cityTime.value=time
    materials.uniforms.night.value=night
    state.daylight.value=day
    state.blueHour.value=night
    state.sunDir.fromArray(light??[.6*day-.44,.17+.45*day,-.94]).normalize()
    state.setFrame(flight??(time>=97.5&&time<103?time-38.5:time),camera)
    state.regions.horizon.visible=true
    state.regions.flight.visible=flight!=null
    state.hatch=0;state.sun=.52+.19*day-.43*night+.48*smooth(96.8,97.5,time)*(1-smooth(97.5,98.19,time))
    sun.position.copy(sun.target.position).addScaledVector(state.sunDir,462)
    sun.color.copy(dusk).lerp(noon,day).lerp(nightSun,night)
    sun.intensity=6.01*(1-smooth(.043,.87,night))+.21
    hemi.color.copy(daySky).lerp(blue,night)
    hemi.groundColor.copy(floor).lerp(dark,night)
    hemi.intensity=1.86+.25*day-.897*night
    scene.fog.color.copy(amber).lerp(haze,day).lerp(purple,night)
    scene.fog.density=air
    renderer.toneMappingExposure=exposure
    market(year)
    street(time,year,camera)
    works(time,year)
    garden(time,year)
    film.draw(state,false,sample,samples)
  }
  return {draw,scene,state,simulation,resize:film.resize,removed,materials}
}
