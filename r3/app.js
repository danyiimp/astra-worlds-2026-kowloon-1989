import {PerspectiveCamera,PCFSoftShadowMap,WebGLRenderer} from 'three'
import {createRail} from '../src/camera/cinematicRail.js'
import {buildMaterials} from '../src/world/textures.js'
import {clamp,smooth} from '../src/worldState.js'
import {at,duration,cuts,fast} from './film/cut.js'
import {viewer} from './film/browser.jsx'
import {quarter} from './world/quarter.js'
import {roomView} from './settings/tenement.js'
import {basin} from './world/basin.js'
import {walkways,places} from './settings/routes.js'
import {stroll} from './simulation/stride.js'
import {music} from './soundscape.js'

const canvas=document.querySelector('canvas')
const args=new URLSearchParams(location.search)
const manual=args.has('capture'),quality=manual||args.has('cinema')
const renderer=new WebGLRenderer({canvas,powerPreference:'high-performance',antialias:false,preserveDrawingBuffer:manual})
renderer.info.autoReset=false
renderer.shadowMap.enabled=true
renderer.shadowMap.type=PCFSoftShadowMap
const gl=renderer.getContext()
const debug=gl.getExtension('WEBGL_debug_renderer_info')
const camera=new PerspectiveCamera(55,16/9,.05,1600)
const rail=createRail(camera,canvas)
const materials=buildMaterials()
const panorama=basin(renderer,camera,materials,quality)
const interior=quarter(renderer,camera,materials,quality)
const plan=walkways(interior.street.suites)
const walk=stroll(plan,places,camera)
const state={
  time:Number(args.get('time')||0),walking:false,seconds:29.25,paused:args.has('paused'),
  titles:!args.has('clean'),muted:args.has('muted'),cue:null,errors:[],connected:0
}
let sound,hud

function resize(){
  const ratio=manual?1:Math.min(devicePixelRatio,1920/innerWidth,1080/innerHeight)
  const w=Math.max(1,Math.round(innerWidth*ratio)),h=Math.max(1,Math.round(innerHeight*ratio))
  renderer.setSize(w,h,false)
  camera.aspect=w/h
  camera.updateProjectionMatrix()
  panorama.resize(w,h);interior.resize(w,h)
  hud?.resize()
  if(hud&&state.paused&&!state.walking)render(state.time)
}

function pose(view){
  const [x,y,z,a,b,c,fov,roll=0]=view
  camera.position.set(x,y,z);camera.lookAt(a,b,c);camera.rotateZ(roll)
  camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld()
}

function draw(cue,sample=0,samples=1){
  const inTown=cue.room||cue.inside
  camera.near=inTown?.043:.23;camera.far=inTown?1600:5000
  if(cue.rail!=null){
    rail.frame(cue.rail)
    if(cue.rail>=23&&cue.rail<28.48){camera.fov+=6.22*Math.min(1,cue.rail-23,28.48-cue.rail);camera.updateProjectionMatrix()}
  }else if(cue.view)pose(cue.room?roomView(cue.room,cue.view):cue.view)
  if(cue.aim){
    const [pitch,yaw,roll]=cue.aim,deg=Math.PI/180
    camera.rotation.set(pitch*deg,yaw*deg,roll*deg,'YXZ')
    camera.updateMatrixWorld()
  }
  if(!manual&&camera.aspect<1.44&&!state.walking){
    camera.fov+=Math.min(23,(1.44-camera.aspect)*25)
    camera.updateProjectionMatrix()
  }
  state.cue=cue
  if(inTown&&panorama.simulation.year!==cue.year)panorama.simulation.seekTimeline(cue.year)
  const set=inTown?interior:panorama
  set.draw(cue,sample,samples)
  if(manual){
    const err=gl.getError()
    if(err){state.errors.push([cue.time,err]);throw Error('WebGL '+err+' at '+cue.time)}
    return [err,renderer.info.render.calls,renderer.info.render.triangles]
  }
}

function render(t){
  state.time=clamp(Number.isFinite(t)?t:0,0,duration-1/600)
  camera.clearViewOffset()
  const result=draw(at(state.time))
  hud?.redraw()
  return result
}

function expose(t,fps=60){
  state.time=t
  const high=fast(t)
  const taps=high?[-4,-3,-2,-1,1,2,3,4,0]:[-1,1,0]
  const points=high?.679:.537
  for(const [i,n] of taps.entries()){
    const x=high?n*.098:n*.321
    const y=high?(((n*4+22)%9)-4)*.096:-n*.243
    let time=Math.max(0,t+n*points/(fps*taps.length))
    if(cuts.some(cut=>(time<cut)!==(t<cut)))time=t
    if(!n)camera.clearViewOffset()
    else camera.setViewOffset(canvas.width,canvas.height,x,y,canvas.width,canvas.height)
    draw(at(time),i,taps.length)
  }
}

function slow(dt){
  if(!hud?.guide.open)walk.update(dt)
  state.seconds+=dt
  const y=walk.position.y
  const roof=smooth(37,39,y)
  camera.fov=65.7+Math.max(0,1.38-camera.aspect)*11
  camera.near=.042;camera.far=1600
  camera.updateProjectionMatrix()
  const local=state.seconds+roof*(93-29.25)
  draw({inside:true,time:state.seconds,local,old:42.17,path:roof>.5?97:7,year:1989})
  sound?.step(walk.position)
  hud?.redraw()
}

function enter(id='street'){
  if(!state.walking)state.titles=true
  state.walking=interior.state.walking=true
  walk.place(id)
  camera.clearViewOffset()
  slow(0)
  sound?.sync()
  hud?.show()
}
function leave(){
  if(!state.walking)return
  state.walking=interior.state.walking=false
  walk.reset()
  for(const item of plan.hotspots)item.reset()
  render(state.time)
  sound?.sync()
  hud?.show()
}

function seek(t){
  if(state.walking)leave()
  render(t)
  sound?.seek(state.time)
  hud?.show()
}
function pause(){
  state.paused=!state.paused
  sound?.sync();hud?.show()
}
function titles(){state.titles=!state.titles;hud?.show()}
function toggleSound(){state.muted=!state.muted;sound?.sync();hud?.show()}
function action(){
  const a=walk.action()
  if(!a)return
  a.onUse();sound?.interact(a.room)
  hud?.show()
}
function status(){
  return {
    t:state.time,paused:state.paused,muted:state.muted,titles:state.titles,
    walking:state.walking,where:state.walking?{...walk.position}:undefined,
    timeWalking:state.seconds,action:state.walking?walk.action()?.label():null,
    position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),lens:camera.fov,
    size:[canvas.width,canvas.height],year:panorama.simulation.year,inside:state.cue?.inside,
    webgl:gl.getError(),errors:state.errors,sound:sound?.status(),...renderer.info.render,
    gpu:gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL??gl.RENDERER)
  }
}
let last
function tick(now){
  const dt=last?Math.min(.087,(now-last)/1000):0
  last=now
  if(state.walking)slow(dt)
  else if(!state.paused){
    const t=(state.time+dt)%duration
    state.time=sound.tick(t)
    draw(at(state.time));hud.redraw()
  }
  requestAnimationFrame(tick)
}
function frame(){
  return new Promise(resolve=>requestAnimationFrame(resolve))
}
async function prepare(){
  renderer.setSize(448,252,false)
  panorama.resize(448,252)
  interior.resize(448,252)
  const steps=[
    ['Lighting the market',25.54],['Lighting the market',26.291],['Lighting the market',28.43],
    ['Opening the shops',35.5],['Opening the shops',41.573],['Preparing the galleries',53.1],
    ['Filling the light well',77.19],['Filling the light well',85.21],['Crossing the roofs',87.31],['Approach to Kai Tak',95.92]
  ]
  if(!args.has('walk'))steps.push(['Laying out the district',1.62],['Preparing the work site',106.34],['Planting the garden',119.82])
  const phase=document.querySelector('#phase')
  for(const [name,time] of steps){
    phase.textContent=name
    await frame()
    draw(at(time))
  }
  gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
  await frame()
}
async function begin(){
  if(!manual)await prepare()
  resize()
  window.addEventListener('resize',resize)
  window.kowloon={duration,render,expose,status,simulation:panorama.simulation,enter,leave,seek,action}
  if(manual)window.inspectWorld={renderer,panorama,interior,materials,camera,draw,walk,plan,slow}
  if(!manual){
    hud=viewer({enter,leave,seek,pause,sound:toggleSound,action,titles},state,walk)
    sound=music(state)
    if(args.has('walk'))enter(args.get('walk')||'street')
    else render(state.time)
    requestAnimationFrame(tick)
  }else render(state.time)
  document.querySelector('#loading').remove()
}
begin().catch(e=>{
  window.r3error=e.message
  document.querySelector('#phase').textContent='Use a WebGL2 browser and reload to try again.'
  console.error(e)
})
