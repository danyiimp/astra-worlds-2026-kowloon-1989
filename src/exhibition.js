import { WebGLRenderer, PerspectiveCamera, Scene } from 'three'
import { createWorldState, clamp } from './worldState.js'
import { buildMaterials } from './world/textures.js'
import { householdMaterials } from './world/domestic.js'
import { buildRooftops } from './world/rooftopCity.js'
import { buildShaft } from './world/stairwellShaft.js'
import { buildAlley } from './world/alleyBottom.js'
import { buildRig } from './lighting/lightingRig.js'
import { buildAtmosphere } from './lighting/atmosphere.js'
import { buildFilm } from './lighting/film.js'
import { liveSound, playbackTrack } from './audio/soundscape.js'
import { createDirector } from './camera/documentary.js'
import { duration, inside, isFast } from './camera/sequence.js'
import { liveLegend } from '../film/src/live.tsx'
import { createPanorama } from './world/panorama.js'

const args=new URLSearchParams(location.search)
const manual=args.has('capture')
const quality=manual||args.has('cinema')
const canvas=document.querySelector('canvas')
const renderer=new WebGLRenderer({canvas,powerPreference:'high-performance',antialias:false,preserveDrawingBuffer:manual})
renderer.info.autoReset=false
const camera=new PerspectiveCamera(55,16/9,.048,1600)
const director=createDirector(camera,canvas)
const scene=new Scene()
const state=createWorldState(scene)
state.edition=2
const materials=buildMaterials()
householdMaterials(state,materials)
buildRig(renderer,state,quality)
buildAlley(state,materials,quality)
buildShaft(state,materials)
buildRooftops(state,materials)
buildAtmosphere(state)
const interior=buildFilm(renderer,scene,camera,quality)
const panorama=createPanorama(renderer,camera,quality)
const gl=renderer.getContext()
const debug=gl.getExtension('WEBGL_debug_renderer_info')
const control={
  time:Number(args.get('time')||0),free:false,muted:false,legends:true,paused:args.has('paused'),
  outdoor:true,anchor:0,sound:null
}
let legend
function resize(){
  const ratio=manual?1:Math.min(devicePixelRatio,1920/innerWidth,1080/innerHeight)
  const w=Math.round(innerWidth*ratio),h=Math.round(innerHeight*ratio)
  renderer.setSize(w,h,false)
  camera.aspect=w/h
  camera.updateProjectionMatrix()
  interior.resize(w,h)
  panorama.resize(w,h)
  legend?.resize()
  if(legend&&control.paused)render(control.time)
}
function draw(time,dt=0,sample=0,samples=1){
  const cue=director.frame(control.free?control.anchor:time,dt,control.free)
  control.outdoor=cue.outdoor
  if(cue.outdoor){
    panorama.draw({...cue,time},sample,samples)
  }else{
    state.filmTime=time
    state.focusPath=cue.path
    state.free=control.free
    const clock=time<43.5?time-28:time<52?time+18:time+46.87
    state.setFrame(clock,camera)
    state.regions.flight.visible=false
    interior.draw(state,false,sample,samples)
  }
}
function refresh(){
  legend?.draw(control.time,control.legends&&!control.free)
}
function render(time){
  control.time=clamp(time,0,duration-1/600)
  control.sound?.seek(control.time)
  camera.clearViewOffset()
  draw(control.time)
  refresh()
}
function expose(t,fps=60){
  control.time=t
  const fast=isFast(t)
  const count=fast?9:3
  const span=fast?.74:.594
  const offsets=[-4,-3,-2,-1,1,2,3,4,0]
  for(let i=0;i<count;i++){
    const n=fast?offsets[i]:[-1,1,0][i]
    const sub=n*span/(count*fps)
    const x=fast?n*.093:n*.307
    const y=fast?((n*4+13)%9-4)*.091:-n*.213
    let at=Math.max(0,t+sub)
    for(const cut of inside)if((at<cut)!==(t<cut))at=t
    if(n===0)camera.clearViewOffset()
    else camera.setViewOffset(canvas.width,canvas.height,x,y,canvas.width,canvas.height)
    draw(at,0,i,count)
  }
}
function toggleCamera(free){
  const moved=control.free
  control.free=free
  control.anchor=control.time
  director.setFree(free)
  if(moved&&!free&&control.paused)render(control.time)
  refresh()
}
function seek(time){
  toggleCamera(false)
  render(time)
}
function status(){
  return {
    t:control.time,free:control.free,muted:control.muted,captions:control.legends,paused:control.paused,
    size:[canvas.width,canvas.height],position:camera.position.toArray(),...renderer.info.render,
    sound:control.sound?.status(),buildings:panorama.simulation.snapshot().lots.length,
    exterior:control.outdoor,year:panorama.simulation.year,webgl:gl.getError(),
    gpu:gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL??gl.RENDERER)
  }
}
window.addEventListener('keydown',e=>{
  if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
  if(e.code==='KeyC')toggleCamera(!control.free)
  if(e.code==='KeyR')seek(0)
  if(e.code==='KeyQ'){control.legends=!control.legends;refresh()}
  if(e.code==='KeyM'){control.muted=!control.muted;control.sound?.mute(control.muted)}
  if(e.code==='Space'&&!control.free&&e.target.tagName!=='BUTTON'){
    e.preventDefault()
    control.paused=!control.paused
    control.sound?.pause(control.paused)
  }
  if(!control.free&&['ArrowLeft','ArrowRight'].includes(e.code))seek(control.time+(e.code==='ArrowRight'?2:-2))
})
let last=0
function tick(now){
  const dt=last?Math.min(.1,(now-last)/1000):0
  last=now
  if(!control.paused){
    control.time=(control.time+dt)%duration
    if(control.sound)control.time=control.sound.tick(control.time)
  }
  if(!control.paused||control.free){
    draw(control.time,dt)
    refresh()
  }
  requestAnimationFrame(tick)
}
resize()
window.addEventListener('resize',resize)
draw(inside[0])
panorama.alignEntry(scene)
if(!manual)for(const t of [45.3,54.7])draw(t)
render(control.time)
canvas.classList.add('ready')
window.kowloon={render,expose,duration,status,simulation:panorama.simulation}
if(manual)window.inspectWorld={renderer,scene,state,camera,materials,panorama,interior}
if(!manual){
  legend=liveLegend(seek)
  refresh()
  requestAnimationFrame(tick)
  playbackTrack('audio/documentary.opus',duration).then(buffer=>{
    control.sound=liveSound(buffer)
    control.sound.start(control.time)
    control.sound.mute(control.muted)
    control.sound.pause(control.paused)
  }).catch(error=>console.warn('Documentary soundtrack unavailable',error.message))
}
