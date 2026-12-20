import { WebGLRenderer, PerspectiveCamera, Scene } from 'three'
import { createWorldState, duration } from './worldState.js'
import { buildMaterials } from './world/textures.js'
import { householdMaterials } from './world/domestic.js'
import { build747 } from './world/boeing747.js'
import { buildRooftops } from './world/rooftopCity.js'
import { buildShaft } from './world/stairwellShaft.js'
import { buildAlley } from './world/alleyBottom.js'
import { buildRig } from './lighting/lightingRig.js'
import { buildAtmosphere } from './lighting/atmosphere.js'
import { buildFilm } from './lighting/film.js'
import { createRail } from './camera/cinematicRail.js'
import { liveSound, playbackTrack, renderSoundscape } from './audio/soundscape.js'

const args=new URLSearchParams(location.search)
const manual=args.has('capture'),quality=manual||args.has('cinema')
const playback=!manual&&!args.has('synthesize')?playbackTrack().catch(()=>null):null
const canvas=document.querySelector('canvas')
const renderer=new WebGLRenderer({canvas,powerPreference:'high-performance',antialias:false,preserveDrawingBuffer:manual})
renderer.info.autoReset=false
const camera=new PerspectiveCamera(65,16/9,.048,1600)
const scene=new Scene()
const state=createWorldState(scene)
const m=buildMaterials()
householdMaterials(state,m)
buildRig(renderer,state,quality)
buildAlley(state,m,quality)
buildShaft(state,m)
buildRooftops(state,m)
build747(state,m)
buildAtmosphere(state)
const rail=createRail(camera,canvas)
const film=buildFilm(renderer,scene,camera,quality)
function resize(){
  const ratio=manual?1:Math.min(devicePixelRatio,1920/innerWidth,1080/innerHeight)
  const w=Math.round(innerWidth*ratio),h=Math.round(innerHeight*ratio)
  renderer.setSize(w,h,false)
  camera.aspect=w/h
  camera.updateProjectionMatrix()
  film.resize(w,h)
}
resize()
window.addEventListener('resize',resize)
let playhead=Number(args.get('time')||0),last=0,sound=null,score
const soundtrack=()=>score??=renderSoundscape(state.leaks)
function draw(t,showTitle=true,dt=0,sample=0,samples=1){
  if(state.free)rail.fly(dt)
  else rail.frame(t)
  state.setFrame(t,camera)
  film.draw(state,showTitle,sample,samples)
}
const shutterSamples=[[-.3125,.1875,-.221],[.3125,-.1875,.221],[0,0,0]]
function expose(t,fps,showTitle=true){
  for(const [i,[x,y,offset]] of shutterSamples.entries()){
    if(x||y)camera.setViewOffset(canvas.width,canvas.height,x,y,canvas.width,canvas.height)
    else camera.clearViewOffset()
    draw(Math.max(0,t+offset/fps),showTitle,0,i,shutterSamples.length)
  }
}
window.addEventListener('keydown',e=>{
  if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
  if(e.code==='KeyC'){state.free=!state.free;rail.setFree(state.free)}
  if(e.code==='KeyR'){playhead=0;last=0;state.free=false;rail.setFree(false);sound?.seek(0)}
  if(e.code==='KeyQ')state.captions=!state.captions
  if(e.code==='KeyM'){state.muted=!state.muted;sound?.mute(state.muted)}
})
function tick(now){
  const dt=last?Math.min(.1,(now-last)/1000):0
  last=now
  playhead=(playhead+dt)%duration
  if(sound)playhead=sound.tick(playhead)
  draw(playhead,true,dt)
  requestAnimationFrame(tick)
}
if(!manual)for(const t of [49.7,64.1,81.7,93,123.5])draw(t,false)
draw(playhead)
canvas.classList.add('ready')
const gl=renderer.getContext()
const debug=gl.getExtension('WEBGL_debug_renderer_info')
window.kowloon={
  soundtrack,
  duration,
  expose,
  render(t,showTitle=false){
    playhead=t
    sound?.seek(t)
    draw(t,showTitle)
  },
  status(){
    return {t:state.time,free:state.free,muted:state.muted,captions:state.captions,
      size:[canvas.width,canvas.height],position:camera.position.toArray(),...renderer.info.render,
      sound:sound?.status(),buildings:state.buildings,webgl:gl.getError(),gpu:gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL??gl.RENDERER)}
  }
}
if(!manual){
  requestAnimationFrame(tick)
  const track=playback?playback.then(buffer=>buffer??soundtrack()):soundtrack()
  track.then(buffer=>{
    sound=liveSound(buffer)
    sound.start(playhead)
    if(state.muted)sound.mute(true)
  })
}
if(manual)window.inspectWorld={renderer,scene,state,camera,m,film}
