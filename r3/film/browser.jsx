import React from 'react'
import {createRoot} from 'react-dom/client'
import {Lettering} from '../../film/r3/Lettering.tsx'
import captions from '../../film/r3/notes.json'
import {chapters,duration,yearAt} from './cut.js'
import {names,places} from '../settings/routes.js'
import {rooms,roomById} from '../settings/tenement.js'
import './viewer.css'

const digits=n=>String(n).padStart(2,'0')
const clock=t=>digits(Math.floor(t/60))+':'+digits(Math.floor(t%60))
const portions=[[0,'The city'],[25.5,'Market'],[45.5,'Windows'],[59,'Back rooms'],[76,'The lanes'],[93,'Roofs'],[104.5,'Demolition'],[114,'Park']]
const stamp='<span class="stamp" lang="zh-Hant">城九<br>寨龍</span>'
const get=id=>document.getElementById(id)
const rows=level=>rooms.filter(r=>r.level===level).sort((a,b)=>a.bay-b.bay||a.hand-b.hand)
const area=(title,entries)=>'<section><h3>'+title+'</h3><div class="stops">'+entries.map(id=>'<button data-place="'+id+'">'+(roomById(id)?'<span class="han" lang="zh-Hant">'+roomById(id).han+'</span>':'')+names[id]+'</button>').join('')+'</div></section>'
const icon=(d,v='0 0 24 24')=>'<svg width="20" height="20" viewBox="'+v+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
const mapIcon=icon('M3 5L9 3L15 5L21 3V19L15 21L9 19L3 21ZM9 3V19M15 5V21')
const soundIcon=icon('M3 9H7L12 5V19L7 15H3ZM15 9Q18 12 15 15M18 6Q24 12 18 18')
const silent=icon('M3 9H7L12 5V19L7 15H3ZM16 9L22 15M16 15L22 9')
const boot=icon('M13 4a1.8 1.8 0 1 1 .01 0M5 11L7 7L12 7L16 11L20 11M12 7L10 14L15 17L15 22M10 14L8 19L4 22')
export function viewer(api,state,walk){
  const ui=get('interface')
  ui.innerHTML=`
    <div id="legend"></div>
    <div id="portable"><small></small><span></span></div>
    <div id="filmtools" class="glass tools">
      <button id="toggle" aria-label="Pause"></button>
      <span class="clock" id="clock"></span>
      <div id="timebar">
        <input aria-label="Film position" type="range" min="0" max="${duration-.01}" step="0.01" value="0" id="scrub"/>
        <div class="jumps">${portions.map(([t,label])=>'<button data-time="'+t+'">'+label+'</button>').join('')}</div>
      </div>
      <button id="captions" title="Annotations · Q" aria-label="Annotations">CC</button>
      <button id="audio" aria-label="Sound" title="Sound · M">${soundIcon}</button>
      <button class="enter" id="enter" title="Walk in 1989 · E">${boot}<span>Walk</span><kbd>E</kbd></button>
    </div>
    <div id="walktools">
      <div class="location glass">${stamp}<div><small id="district"></small><strong id="place"></strong></div></div>
      <nav class="glass">
        <button id="map">${mapIcon} <span>Places</span><kbd>G</kbd></button>
        <button id="walkAudio" title="Sound · M" aria-label="Sound">${soundIcon}</button>
        <button id="return" title="Return to the film · Esc">${icon('M11 5L4 12L11 19M4 12H20')}<span>Film</span></button>
      </nav>
      <div id="aim"></div>
      <button id="action" class="glass"><kbd>E</kbd><span></span></button>
      <div class="legendKeys glass"><div class="desktopKeys"><kbd>W A S D</kbd> Walk <i></i>Drag to look <i></i><kbd>Shift</kbd> Hurry <i></i><kbd>Q</kbd> Hide</div><div class="mobileKeys">Move on the left · Look on the right</div></div>
      <div id="stick" aria-label="Thumbstick"><span></span></div>
    </div>
    <dialog id="guide" class="glass">
      <div class="guide-head">${stamp}<div><small>九龍城寨 &nbsp; / &nbsp; 1989</small><h2>Explore Kowloon</h2></div><button id="close" aria-label="Close">${icon('M5 5L19 19M19 5L5 19')}</button></div>
      <p>Pick a starting point or follow the stairs. The upper gallery runs behind the rooms.</p>
      ${area('Street & courtyard',['street','alley','clinic','counter','steps','court'])}
      ${area('Ground floor',rows(0).map(k=>k.id))}
      ${area('First floor',rows(1).map(k=>k.id))}
      ${area('Above the lanes',['balcony','landing','staircase','crossing','roof'])}
    </dialog>
  `
  const host=get('legend'),captionRoot=createRoot(host)
  const guide=get('guide'),stick=get('stick'),canvas=document.querySelector('canvas'),scrub=get('scrub')
  const volume=()=>{
    for(const id of ['audio','walkAudio']){
      const button=get(id)
      button.innerHTML=state.muted?silent:soundIcon
      button.setAttribute('aria-pressed',String(!state.muted))
      button.setAttribute('aria-label',state.muted?'Unmute':'Mute')
    }
  }
  let prevTime=-1,previousKey='',visible=true,current='',active='',paused
  function redraw(){
    const t=state.time,onFoot=state.walking,p=walk.position
    if(visible!==state.titles||onFoot!==ui.classList.contains('walking')){
      ui.classList.toggle('walking',onFoot)
      ui.classList.toggle('titleless',!state.titles)
      visible=state.titles
    }
    if(!onFoot){
      if(state.paused!==paused){
        get('toggle').innerHTML=state.paused?icon('M7 4L20 12L7 20Z'):icon('M7 5V19M17 5V19')
        get('toggle').setAttribute('aria-label',state.paused?'Play':'Pause')
        ui.classList.toggle('paused',state.paused)
        paused=state.paused
      }
      get('captions').setAttribute('aria-pressed',String(visible))
      const n=Math.floor(t*60)
      if(n!==prevTime){
        if(state.titles){
          if(innerWidth>=761)captionRoot.render(<Lettering time={n/60}/>)
          else{
            const line=captions.find(s=>t*1000>=s.startMs&&t*1000<=s.endMs)
            const f=get('portable')
            const text=t<4.96?'Kowloon Walled City':t>118.78?'An artistic reconstruction':line?.text??''
            const top='九龍城寨  /  '+Math.floor(yearAt(t))+'  /  Hong Kong'
            if(f.firstElementChild.textContent!==top)f.firstElementChild.textContent=top
            if(f.lastElementChild.textContent!==text)f.lastElementChild.textContent=text
            f.hidden=!text
          }
        }
        scrub.style.setProperty('--pos',t/duration*100+'%')
        scrub.value=t
        const part=portions.findLastIndex(([start])=>start<=t)
        if(part!==current){
          current=part
          ui.querySelectorAll('[data-time]').forEach((el,i)=>el.classList.toggle('here',i===part))
        }
        get('clock').textContent=clock(t)
        prevTime=n
      }
      return
    }
    const room=roomById(p.id)
    const floor=p.id==='staircase'?(Math.max(1,Math.min(12,1+Math.round((p.y-3.094)/2.886)))+'/F'):p.y>34?'Roof':p.y>2.91?'1/F':'G/F'
    const zone=['street','alley','roof','staircase'].includes(p.id)?'Hong Kong · 1989':room?(room.level?'Upper gallery':'Market street'):p.z>7.5?'Lantern market':p.y>34?'Water towers':p.x>6?'Light well':'Kwong Ming St'
    const key=p.id+floor
    if(key!==previousKey){
      previousKey=key
      get('district').textContent=floor+'   /   '+zone
      get('place').textContent=names[p.id]
      guide.querySelectorAll('[data-place]').forEach(el=>el.classList.toggle('here',el.dataset.place===p.id))
    }
    const action=walk.action(),label=action?.label()??''
    if(active!==label){
      active=label
      get('action').querySelector('span').textContent=label
      get('action').classList.toggle('live',!!label)
    }
  }
  function resize(){
    prevTime=-1
    host.style.transform='translate(-50%, -50%) scale('+Math.min(innerWidth/1920,innerHeight/1080)+')'
  }
  function bind(id,func){
    const button=get(id)
    button.onclick=e=>{e.preventDefault();func();button.blur()}
  }
  function toggleGuide(){
    walk.reset()
    if(guide.open)guide.close()
    else{guide.showModal();guide.scrollTop=0}
  }
  function show(){
    prevTime=-1
    redraw()
    volume()
  }
  get('map').setAttribute('aria-label','Places')
  get('return').setAttribute('aria-label','Return to film')
  bind('toggle',api.pause)
  bind('return',api.leave)
  bind('enter',()=>api.enter())
  bind('audio',api.sound)
  bind('walkAudio',api.sound)
  bind('captions',api.titles)
  bind('map',toggleGuide)
  bind('action',api.action)
  bind('close',toggleGuide)
  guide.addEventListener('pointerdown',e=>{if(e.target===guide){const box=guide.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)guide.close()}})
  guide.querySelectorAll('[data-place]').forEach(el=>el.onclick=()=>{
    guide.close();api.enter(el.dataset.place)
  })
  ui.querySelectorAll('[data-time]').forEach(el=>el.onclick=()=>{api.seek(Number(el.dataset.time));el.blur()})
  scrub.addEventListener('input',()=>api.seek(Number(scrub.value)))
  scrub.addEventListener('change',()=>scrub.blur())
  let look=null,move=null
  canvas.addEventListener('pointerdown',e=>{
    if(!state.walking){if(!state.titles)api.titles();return}
    if(guide.open)return
    e.preventDefault()
    canvas.setPointerCapture(e.pointerId)
    look={id:e.pointerId,x:e.clientX,y:e.clientY}
  })
  canvas.addEventListener('pointermove',e=>{
    if(!state.walking||!look||e.pointerId!==look.id)return
    const scale=3.277/Math.max(482,Math.min(1120,innerWidth))
    walk.turn((e.clientX-look.x)*scale,(e.clientY-look.y)*scale)
    look.x=e.clientX;look.y=e.clientY
  })
  function end(e){
    if(look?.id===e.pointerId)look=null
    if(move===e.pointerId){
      move=null
      stick.firstElementChild.style.translate='0px 0px'
      walk.stick.forward=walk.stick.right=0
    }
  }
  function aim(e){
    if(e.pointerId!==move)return
    const b=stick.getBoundingClientRect()
    const dx=e.clientX-(b.x+b.width/2),dy=e.clientY-(b.y+b.height/2)
    const distance=Math.max(Math.hypot(dx,dy),b.width*.37)
    const x=dx/distance,y=dy/distance
    stick.firstElementChild.style.translate=(x*b.width*.31)+'px '+(y*b.width*.31)+'px'
    walk.stick.forward=-y;walk.stick.right=x
  }
  stick.addEventListener('pointerdown',e=>{
    e.preventDefault();stick.setPointerCapture(e.pointerId);move=e.pointerId;aim(e)
  })
  stick.addEventListener('pointermove',aim)
  for(const name of ['pointerup','pointercancel','lostpointercapture']){
    stick.addEventListener(name,end);canvas.addEventListener(name,end)
  }
  window.addEventListener('blur',()=>{walk.reset();look=null;move=null})
  window.addEventListener('keyup',e=>walk.keys.delete(e.code))
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return
    if(guide.open){
      if(e.code==='KeyG')toggleGuide()
      return
    }
    if(e.target.tagName==='BUTTON'&&(e.code==='Space'||e.code==='Enter'))return
    if(state.walking&&/^(Key[WASD]|Shift(Left|Right)|Arrow(Up|Down|Left|Right))$/.test(e.code)){
      e.preventDefault()
      walk.keys.add(e.code)
      return
    }
    if(e.repeat)return
    if(e.code==='KeyM')api.sound()
    if(e.code==='KeyQ')api.titles()
    if(e.code==='KeyR')state.walking?api.enter('street'):api.seek(0)
    if(e.code==='KeyC')state.walking?api.leave():api.enter()
    if(e.code==='KeyE')state.walking?api.action():api.enter()
    if(e.code==='Escape'&&state.walking)api.leave()
    if(e.code==='KeyG'&&state.walking)toggleGuide()
    if(!state.walking){
      if(e.code==='Space'){e.preventDefault();api.pause()}
      if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
        e.preventDefault()
        api.seek(state.time+(e.code==='ArrowRight'?2:-2))
      }
      if(e.code==='BracketRight'||e.code==='BracketLeft'){
        const step=e.code==='BracketRight'?1:-1
        const k=chapters.findLastIndex(([t])=>t<=state.time)
        api.seek(chapters[(k+step+chapters.length)%chapters.length][0])
      }
    }
  })
  resize();show()
  return {redraw,resize,show,guide}
}
