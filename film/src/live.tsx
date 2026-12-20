import React from 'react'
import { createRoot } from 'react-dom/client'
import { Legend } from './Legend'

export function liveLegend(seek:(seconds:number)=>void){
  const host=document.createElement('div')
  host.id='legend'
  Object.assign(host.style,{position:'fixed',width:'1920px',height:'1080px',top:'50%',left:'50%',pointerEvents:'none',transformOrigin:'50% 50%'})
  document.body.appendChild(host)
  const root=createRoot(host)
  let previous=-1
  const resize=()=>{
    host.style.transform='translate(-50%,-50%) scale('+Math.min(innerWidth/1920,innerHeight/1080)+')'
  }
  const draw=(time:number,visible:boolean)=>{
    const f=Math.floor(time*60)
    host.style.display=visible?'block':'none'
    if(f===previous||!visible)return
    previous=f
    root.render(React.createElement(Legend,{time:f/60,seek}))
  }
  resize()
  return {draw,resize}
}
