import React from 'react'
import type {Caption} from '@remotion/captions'
import {yearAt} from '../../r3/film/cut.js'
import observations from './notes.json'

const captions:Caption[]=observations
const sans='"Helvetica Neue",Arial,sans-serif'
const serif='Georgia,"Times New Roman",serif'
const cream='#f9edd4',gold='#ffd099'
const shadow='0 2px 6px #000b, 0 0 19px #0006'
const frame=(a:number,b:number,t:number)=>{
  const v=Math.max(0,Math.min(1,(t-a)/(b-a)))
  return v*v*(3-2*v)
}
const span=(t:number,a:number,b:number,k=.32)=>frame(a,a+k,t)*(1-frame(b-k,b,t))

export function Seal({size=63}:{size?:number}){
  return <div style={{width:size,height:size,padding:size*.061,boxSizing:'border-box',border:Math.max(1,size*.031)+'px solid #ffdfad',outline:'1px solid #a13220',background:'#a93222',color:'#ffe5bf',font:'800 '+size*.407+'px/1 "Kaiti TC","Songti TC","PingFang TC",serif',display:'grid',gridTemplateColumns:'1fr 1fr',gridTemplateRows:'1fr 1fr',alignItems:'center',justifyItems:'center',textShadow:'none',boxShadow:'0 2px 12px #100a0445',rotate:'-2deg'}}>
    <span>城</span><span>九</span><span>寨</span><span>龍</span>
  </div>
}

function Calendar({time}:{time:number}){
  const first=time<40
  const year=yearAt(time)
  const opacity=first?span(time,4.89,25.23,.42):span(time,98.78,118.71,.42)
  if(!opacity)return null
  const [a,b]=first?[1950,1989]:[1989,1995]
  const yearLabel=Math.min(b,Math.floor(year+.00001))
  const width=241
  const phase=Math.min(1,(year-a)/(b-a))
  return <div style={{position:'absolute',top:57,right:72,opacity,width,color:cream,textShadow:shadow}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',paddingBottom:5}}>
      <span style={{font:'500 16px '+sans,letterSpacing:2.6,color:gold}}>HONG KONG</span>
      <span style={{font:'400 49px/1 '+serif,fontVariantNumeric:'tabular-nums'}}>{yearLabel}</span>
    </div>
    <svg width={width} height={21} style={{display:'block',overflow:'visible',filter:'drop-shadow(0 1px 3px #0008)'}}>
      <path d={'M0 16 H'+width} stroke="#fff9e6a8"/>
      {Array.from({length:b-a+1},(_,i)=><path key={i} d={'M'+width*i/(b-a)+' 16 v-'+(i%5===0||!first?11:5)} stroke={i<=year-a?gold:'#fff9e699'} strokeWidth={1.65}/>)}
      <path d={'M0 16 H'+phase*width} stroke={gold} strokeWidth={2}/>
      <circle cx={phase*width} cy="16" r="4" fill={gold}/>
    </svg>
  </div>
}

export function Lettering({time}:{time:number}):React.ReactElement{
  const intro=span(time,.11,4.921,.737)
  const outro=span(time,118.78,123.51,.578)
  const cue=captions.find(e=>e.startMs<=time*1000&&e.endMs>time*1000)
  const alpha=cue?span(time*1000,cue.startMs,cue.endMs,248):0
  const calendar=span(time,4.89,25.23,.4)+span(time,98.78,118.71,.4)
  const tint=Math.max(alpha,calendar)
  return <div style={{position:'absolute',inset:0,pointerEvents:'none',color:cream,overflow:'hidden'}}>
    {intro>0&&<div style={{opacity:intro,textShadow:shadow}}>
      <div style={{position:'absolute',inset:'0 0 auto',height:393,background:'linear-gradient(180deg,rgba(7,15,19,.52),transparent)'}}/>
      <div style={{position:'absolute',top:72,left:80,display:'flex',alignItems:'center',gap:23,translate:'0 '+(9*(1-intro))+'px'}}>
        <Seal size={88}/>
        <div>
          <div style={{font:'400 52px/1.05 '+serif,letterSpacing:6.23}}>KOWLOON WALLED CITY</div>
          <div style={{font:'italic 28px/1.16 '+serif,color:'#ffe7c0',marginTop:11,letterSpacing:.6}}>Hong Kong, 1989</div>
        </div>
      </div>
    </div>}
    {tint>0&&<div style={{position:'absolute',inset:'0 0 auto',height:232,background:'linear-gradient(180deg,rgba(3,8,11,.5),rgba(4,11,15,.21) 49%,transparent)',opacity:tint}}/>}
    {cue&&<div style={{position:'absolute',top:62,left:71,display:'flex',alignItems:'center',gap:19,opacity:alpha,translate:'0 '+5*(1-alpha)+'px',textShadow:shadow}}>
      <Seal size={55}/>
      <div style={{font:'400 32px/1.27 '+serif,color:'#fff6e3',letterSpacing:.09,background:'linear-gradient(90deg,rgba(5,14,17,.67),rgba(6,14,16,.47) 91%,transparent)',padding:'9px 41px 10px 19px',borderLeft:'2px solid #edc990',maxWidth:1136}}>{cue.text}</div>
    </div>}
    <Calendar time={time}/>
    {outro>0&&<div style={{position:'absolute',inset:0,opacity:outro,background:'linear-gradient(90deg,rgba(4,13,16,.8),rgba(4,13,16,.52) 29%,transparent 67%)',textShadow:shadow}}>
      <div style={{position:'absolute',left:98,top:356,translate:'0 '+(13*(1-outro))+'px'}}>
        <div style={{display:'flex',gap:25,alignItems:'center'}}>
          <Seal size={78}/>
          <div>
            <div style={{font:'400 45px/1.12 '+serif,letterSpacing:3.71}}>KOWLOON WALLED CITY</div>
            <div style={{marginTop:7,color:gold,font:'500 20px/1.36 '+sans,letterSpacing:4.7}}>HONG KONG &nbsp;·&nbsp; 1950–1995</div>
          </div>
        </div>
        <div style={{marginTop:39,width:75,height:2,background:gold}}/>
        <div style={{marginTop:28,font:'italic 33px/1.33 '+serif}}>An artistic reconstruction</div>
        <div style={{marginTop:12,font:'400 26px/1.45 '+serif,color:'#efe4cf',letterSpacing:.18}}>The rooms and their occupants are imagined.<br/>The building dates and layout are approximate.</div>
      </div>
    </div>}
  </div>
}
