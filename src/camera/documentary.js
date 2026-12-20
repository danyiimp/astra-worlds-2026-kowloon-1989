import { createRail } from './cinematicRail.js'
import { smooth,V,mix } from '../worldState.js'
import { Quaternion } from 'three'
import { shot } from './sequence.js'

export function createDirector(camera,canvas){
  const rail=createRail(camera,canvas)
  const match=new Quaternion()
  const frame=(time,dt,free)=>{
    const cue=shot(time)
    camera.near=cue.outdoor?.24:.048
    camera.far=cue.outdoor?5000:1600
    if(free){
      rail.fly(dt)
      camera.updateProjectionMatrix()
      return cue
    }
    if(!cue.outdoor){
      rail.frame(cue.path)
      camera.fov+=7.3*smooth(36.75,38.25,time)*(1-smooth(40.9,41.4,time))
      const pull=smooth(57.16,59.34,time)
      camera.position.y+=pull*5.25
      camera.rotateX(pull*.093)
      camera.fov+=pull*3.48
      const lift=smooth(58.44,59.031,time)
      if(lift>0){
        match.copy(camera.quaternion)
        camera.lookAt(V(-.178,.465,-.91).add(camera.position))
        camera.quaternion.slerp(match,1-lift)
        camera.fov=mix(camera.fov,43,lift)
      }
    }else{
      const [x,y,z,tx,ty,tz,fov,roll]=cue.view
      camera.position.set(x,y,z)
      camera.lookAt(tx,ty,tz)
      camera.rotateZ(roll)
      camera.fov=fov
    }
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    return cue
  }
  return {frame,setFree:rail.setFree}
}
