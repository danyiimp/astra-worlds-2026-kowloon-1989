import {sightLines} from './visibility.js'
import {boards} from '../settings/routes.js'
import {Batch} from '../../src/world/geometry.js'
import {Scene} from 'three'
import {createWorldState,smooth} from '../../src/worldState.js'
import {build747} from '../../src/world/boeing747.js'
import {buildAlley} from '../../src/world/alleyBottom.js'
import {buildShaft} from './well.js'
import {buildRooftops} from '../../src/world/rooftopCity.js'
import {householdMaterials} from '../../src/world/domestic.js'
import {buildRig} from '../../src/lighting/lightingRig.js'
import {buildAtmosphere} from '../../src/lighting/atmosphere.js'
import {buildFilm} from '../../src/lighting/film.js'
import {buildStreet} from './street.js'

function lowerThresholds(roof,m){
  const b=new Batch(roof,m,'duckboards')
  for(const [x1,z1,y1,x2,z2,y2,w] of boards){
    const dx=x2-x1,dy=y2-y1,dz=z2-z1
    const length=Math.hypot(dx,dy,dz)
    const steep=-Math.asin(dy/length)
    b.frame([(x1+x2)/2,(y1+y2)/2,(z1+z2)/2],[steep,Math.atan2(dx,dz),0,'YXZ'],()=>{
      b.box('wood',0,-.106,0,w*2,.087,length,0x684934)
      b.box('wood',0,-.207,0,w*2+.415,.088,length+.41,0x9b8063)
      b.box('concrete',0,-.375,0,w*2+.632,.245,length+.624,0x817969)
      for(let j=0;j<7;j++){
        const along=length*(j/6-.5)
        for(const s of [-1,1])b.box('wood',s*w*.86,-.276,along,.091,.331,.156,0x71513b)
      }
    })
  }
  b.finish()
  for(const item of roof.children){
    if(!item.name.startsWith('roof cluster')||item.material?.name!=='concrete')continue
    const points=item.geometry.attributes.position
    for(let k=0;k<points.count;k++){
      const x=points.getX(k),z=points.getZ(k),y=points.getY(k)
      if(z> -39.06||z< -56.45||x< -28.91||x>20.87||y<39.227||y>39.64)continue
      const edge=8.4*(Math.floor(x/8.4)+.5)
      if(Math.abs(x-edge)<.192)points.setY(k,39.217)
    }
  }
}

export function quarter(renderer,camera,m,quality){
  const scene=new Scene(),state=createWorldState(scene)
  state.edition=2
  householdMaterials(state,m)
  buildRig(renderer,state,quality)
  buildAlley(state,m,quality)
  buildShaft(state,m)
  buildRooftops(state,m)
  const flock=state.regions.roof.children.find(g=>g.isGroup&&g.getObjectByName('pigeon'))
  lowerThresholds(state.regions.roof,m)
  build747(state,m)
  const street=buildStreet(state,m,quality,renderer)
  for(const light of state.lights){
    if(light.p.z< -21.76&&light.p.z> -23.81&&light.p.y<5.41)light.flutter*=.11
  }
  buildAtmosphere(state)
  if(!quality)state.update(sightLines(street,state))
  const film=buildFilm(renderer,scene,camera,quality)
  function draw({time,local=time,path=0,old=time,vacant=false},sample=0,samples=1){
    state.vacant=vacant
    state.filmTime=old
    state.focusPath=path
    street.select(camera.position)
    state.setFrame(local,camera)
    const recede=state.walking?0:smooth(96.591,97.628,time)
    flock.position.set(1.001*recede,-2.116*recede,-16.635*recede)
    const flight=state.walking?(time-28.78)%43-1.11:time-93.1
    state.regions.flight.visible=camera.position.y>38&&flight>-.41&&flight<5.7
    if(state.regions.flight.visible){
      state.jet.position.set(182-73.2*flight,82.04-2.63*flight,-206+19.81*flight)
      state.jet.rotation.set(-.018,-1.306+.057*Math.sin(flight*.669),.248+.059*Math.cos(flight*.433),'YXZ')
      state.jet.updateMatrixWorld(true)
    }
    film.draw(state,false,sample,samples)
  }
  return {scene,state,street,draw,resize:film.resize}
}
