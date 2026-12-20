import {Box3,Frustum,Matrix4} from 'three'
import {V} from '../../src/worldState.js'
import {depth} from '../settings/tenement.js'

function portal(room,x1,x2,z,y1,y2){
  return new Box3().setFromPoints([V(...room.point([x1,y1,z])),V(...room.point([x2,y2,z]))]).expandByScalar(.144)
}

export function sightLines(street,state){
  const frustum=new Frustum(),clip=new Matrix4()
  const lane=new Box3(V(-1.32,-3.69,7.23),V(1.32,3.535,7.789))
  const services=[]
  const destination=state.regions.alley
  const oldMirror=destination.children.find(node=>node.isReflector)
  const detail=[]
  const streetGroup=street.root
  const bulbs=state.scene.children.filter(c=>c.isSpotLight)
  for(const a of street.suites){
    const c=a.room
    const front=c.level?portal(c,-1.685,.841,0,.794,2.573):portal(c,-1.795,1.795,0,-.013,2.552)
    const wet=front.clone()
    wet.min.y=-front.max.y
    const rear=portal(c,-2.032,-.791,-depth,-.05,2.42)
    const body=new Box3().setFromPoints([V(...c.point([-2.652,-.08,.544])),V(...c.point([2.652,3.197,-5.61]))])
    const outside=body.clone().expandByScalar(1.116)
    outside.min.y=-outside.max.y
    detail.push({a,front,wet,rear,body,outside})
  }
  for(const child of streetGroup.children){
    if(child.name==='tenement · interior gallery'||child.name==='tenement · upper floors'||child.name==='cables and crossings')services.push(child)
  }
  for(const mirror of street.mirrors){
    const render=mirror.onBeforeRender
    const last=new Matrix4()
    let lastAt=-1
    mirror.onBeforeRender=function(renderer,scene,camera,...rest){
      const seconds=performance.now()/1000
      if(last.equals(camera.matrixWorld)&&seconds-lastAt<.063)return
      last.copy(camera.matrixWorld)
      lastAt=seconds
      if(mirror!==street.mirrors[0])return render.call(this,renderer,scene,camera,...rest)
      const culled=[]
      if(destination.visible&&camera.position.z>11.1){
        destination.visible=false
        culled.push(destination)
      }
      for(const {a} of detail){
        if(!a.root.visible||Math.abs(camera.position.z-a.room.z)<4.816)continue
        culled.push(a.root)
        a.root.visible=false
      }
      try{render.call(this,renderer,scene,camera,...rest)}
      finally{for(const root of culled)root.visible=true}
    }
  }
  let previous=null,shadowAt=0
  return (time,camera)=>{
    const p=camera.position
    if(oldMirror)oldMirror.visible=true
    if(!streetGroup.visible)return
    frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const current=detail.find(k=>k.body.containsPoint(p))
    const mirror=street.mirrors.some(m=>m.visible&&m.name==='shop mirror'&&p.x<-2.87)
    const open=!current||mirror||frustum.intersectsBox(current.front)||Math.abs(p.x)<3.42
    const outside=Math.abs(p.x)<3.12
    const corridor=Math.abs(p.x)>8.09
    const onStreet=outside&&street.mirrors[0].visible
    const alcove=current&&!open&&!corridor
    for(const entry of detail){
      const {a,front,rear,wet}=entry
      const dz=Math.abs(p.z-a.room.z)
      const same=a.room.hand*p.x>3.18
      const near=a===current?.a||mirror&&dz<5.68
      const inFront=frustum.intersectsBox(onStreet?wet:front)
      const atBack=frustum.intersectsBox(rear)&&same&&corridor
      const nearGlass=!same&&p.y<8.6&&inFront&&dz<10.387
      const inRoom=near||atBack||open&&nearGlass
      a.root.visible=!!(inRoom&&streetGroup.visible)
      a.shell.visible=!!(a===current?.a||dz<4.219||corridor||mirror||!alcove&&frustum.intersectsBox(entry.outside))
    }
    const alley=state.regions.alley
    if(p.z>8.61&&(!open||!frustum.intersectsBox(lane)))alley.visible=false
    if(oldMirror)oldMirror.visible=p.z<10.819||p.y<1.173
    const service=!!(open||corridor)
    for(const child of services)child.visible=child.name==='tenement · interior gallery'||service
    if(!open){
      for(const {wrapper} of street.walkers)wrapper.visible=false
      street.mirrors[0].visible=false
    }
    for(const [i,l] of bulbs.entries()){
      l.castShadow=i===0
      if(i)continue
      const now=performance.now()
      const key=l.position.x*732+l.position.y*14+l.position.z
      l.shadow.autoUpdate=false
      l.shadow.needsUpdate=previous!==key||now-shadowAt>51
      if(l.shadow.needsUpdate){shadowAt=now;previous=key}
    }
  }
}
