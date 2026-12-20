import React from 'react'
import type {Caption} from '@remotion/captions'
import notes from './captions.json'
import {chapters, yearAt} from '../../src/camera/sequence.js'

const captions: Caption[]=notes
const stops=chapters as [number,string][]
const serif='Georgia,"Times New Roman",serif'
const sans='"Helvetica Neue",Arial,sans-serif'
const gold='#f5cb91'
const ink='rgba(8,15,19,.78)'
const shadow='0 2px 6px #05080bc9, 0 0 22px #03060783'
const smooth=(a:number,b:number,t:number)=>{
  const x=Math.min(1,Math.max(0,(t-a)/(b-a)))
  return x*x*(3-2*x)
}
const interval=(t:number,a:number,b:number,d=.29)=>smooth(a,a+d,t)*(1-smooth(b-d,b,t))
type Props={time:number;seek?:(second:number)=>void}

function Title(){
  return <div style={{position:'absolute',top:46,left:56,display:'flex',gap:20,alignItems:'center',textShadow:shadow}}>
    <div style={{display:'grid',gridTemplateColumns:'28px 28px',gridTemplateRows:'28px 28px',border:'2px solid #ffd1a6',boxShadow:'0 2px 8px #0005, inset 0 0 0 3px #a23524',background:'#a73c29ed',borderRadius:5,padding:4,textShadow:'none',color:'#ffe4bf',font:'600 26px/28px "Kaiti TC","Songti TC","PingFang TC",serif',textAlign:'center'}}>
      <span>城</span><span>九</span><span>寨</span><span>龍</span>
    </div>
    <div>
      <div style={{font:'400 34px/1.12 '+serif,letterSpacing:5.7}}>KOWLOON WALLED CITY</div>
      <div style={{marginTop:6,font:'italic 23px/1.17 '+serif,letterSpacing:.7,color:'#ffebcd'}}>Hong Kong &nbsp;·&nbsp; A reconstruction, 1950–1989</div>
    </div>
  </div>
}

function TimeScale({time}:Props){
  const year=yearAt(time)
  const opacity=interval(time,4.94,24.38,.49)
  if(!opacity)return null
  const x=(year-1950)/39*320
  return <div style={{position:'absolute',top:45,right:57,opacity,width:320,boxSizing:'content-box',background:'linear-gradient(112deg,rgba(8,15,19,.61),rgba(8,15,19,.79))',borderTop:'1px solid #ffebc557',padding:'12px 24px 16px',borderRadius:6}}>
    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:2}}>
      <div style={{font:'500 15px/1.45 '+sans,letterSpacing:3.2,color:gold}}>{time<7.1?'BACK TO 1950':'CITY GROWTH'}</div>
      <div style={{font:'400 56px/1.05 '+serif,letterSpacing:2,fontVariantNumeric:'tabular-nums'}}>{Math.round(year)}</div>
    </div>
    <svg viewBox="0 0 320 25" width={320} height={25} style={{display:'block',overflow:'visible'}}>
      <path d="M0 20 H320" stroke="#fff4"/>
      <path d={'M0 20 H'+x} stroke={gold} strokeWidth={2}/>
      {Array.from({length:40},(_,i)=><path key={i} d={'M'+i*320/39+' 20 v-'+([0,15,28,39].includes(i)?13:5)} stroke={i<=year-1950?gold:'#fff7'} strokeWidth={1.6}/>)}
      <circle cx={x} cy={20} r={4.25} fill={gold}/>
    </svg>
    <div style={{font:'400 15px/1 '+sans,letterSpacing:1,marginTop:7,display:'flex',justifyContent:'space-between',color:'#eee3cd'}}><span>1950</span><span>1989</span></div>
  </div>
}

function Navigation({time,seek}:Props){
  const active=stops.findLastIndex(([start])=>time>=start)
  return <div style={{display:'flex',alignItems:'center',borderRadius:9,padding:'6px 9px',position:'absolute',bottom:34,left:'50%',translate:'-50% 0',background:'rgba(8,15,19,.74)',border:'1px solid #ffe7c42b',boxShadow:'0 4px 14px #0002',pointerEvents:seek?'auto':'none'}}>
    {stops.map(([start,name],i)=>{
      const selected=i===active
      return <React.Fragment key={name}>
        {(i===1||i===5)&&<div style={{width:1,height:17,margin:'0 7px',background:'#ffe7c455'}}/>}
        <button type="button" aria-current={selected?'step':undefined} onClick={()=>seek?.(start)} style={{appearance:'none',padding:'9px 13px 8px',border:0,borderRadius:5,background:selected?'#f7d8a629':'transparent',font:'400 16px/1.17 '+sans,letterSpacing:1.42,whiteSpace:'nowrap',textTransform:'uppercase',color:selected?'#ffdda0':'#ede7dd',cursor:seek?'pointer':'default',boxShadow:selected?'inset 0 -2px 0 #f7c282':'none'}}>{name}</button>
      </React.Fragment>
    })}
  </div>
}

function Annotation({time}:Props){
  const ms=time*1000
  const cue=captions.find(s=>ms>=s.startMs&&ms<s.endMs)
  if(!cue)return null
  const opacity=interval(ms,cue.startMs,cue.endMs,245)
  const y=5*(1-smooth(cue.startMs,cue.startMs+302,ms))
  return <div style={{position:'absolute',top:139,left:56,translate:'0 '+y+'px',opacity,padding:'12px 20px 14px 19px',maxWidth:1140,background:'linear-gradient(100deg,rgba(7,14,18,.83),rgba(7,14,18,.67))',borderRadius:'2px 6px 6px 2px',borderLeft:'3px solid '+gold,font:'400 29px/1.24 '+serif,textShadow:'0 1px 3px #070d1280',letterSpacing:.13}}>
    {cue.text}
  </div>
}

function Archive({time}:Props){
  const opacity=interval(time,65.53,71.69,.44)
  if(!opacity)return null
  return <div style={{position:'absolute',top:52,right:56,width:450,boxSizing:'content-box',padding:'24px 29px 27px',background:ink,border:'1px solid #ffffff25',borderRadius:8,opacity,translate:'0 '+9*(1-opacity)+'px',font:'400 23px/1.42 '+serif}}>
    <div style={{font:'500 16px/1.3 '+sans,letterSpacing:3.3,color:gold,marginBottom:14,paddingBottom:14,borderBottom:'1px solid #ffffff38'}}>RECONSTRUCTION NOTES</div>
    <div><span style={{color:gold,marginRight:22}}>1847</span>The Qing garrison was built.</div>
    <div><span style={{color:gold,marginRight:22}}>1995</span>The new park opened here.</div>
    <div style={{marginTop:14,color:'#e6dfd3'}}>Street layouts, interiors and individual construction dates are approximate.</div>
  </div>
}

export function Legend({time,seek}:Props){
  return <div style={{position:'absolute',width:1920,height:1080,left:0,top:0,overflow:'hidden',color:'#fff8eb',pointerEvents:'none',userSelect:'none',opacity:1-smooth(71.37,71.95,time)}}>
    <div style={{position:'absolute',inset:0,background:'radial-gradient(ellipse 50% 27% at 9% 1%,rgba(0,7,13,.42),transparent)'}}/>
    <Title/>
    <Annotation time={time}/>
    <TimeScale time={time}/>
    <Navigation time={time} seek={seek}/>
    <Archive time={time}/>
  </div>
}
