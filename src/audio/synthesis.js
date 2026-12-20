import { TAU, rand, smooth } from '../worldState.js'

export function mono(ctx,length,sample){
  const audio=ctx.createBuffer(1,Math.ceil(length*ctx.sampleRate),ctx.sampleRate)
  const out=audio.getChannelData(0)
  for(let i=0;i<out.length;i++)out[i]=sample(i/ctx.sampleRate,i)
  return audio
}

export function impulse(ctx,seed,length,decay){
  const room=ctx.createBuffer(2,Math.ceil(ctx.sampleRate*length),ctx.sampleRate)
  for(let channel=0;channel<2;channel++){
    const rng=rand(seed+channel*887)
    const ir=room.getChannelData(channel)
    let low=0
    for(let i=0;i<ir.length;i++){
      const t=i/ctx.sampleRate
      low+=.35*(rng(-1,1)-low)
      ir[i]=low*Math.exp(-t*decay)*smooth(.007,.039,t)
    }
    for(let i=0;i<15;i++){
      const time=.008+i*.011+rng(-.004,.005)
      ir[Math.floor(time*ctx.sampleRate)]+=rng(.69,2.1)*Math.exp(-time*12)
    }
  }
  return room
}

export function hiss(ctx,seed,length=6){
  const rng=rand(seed)
  return mono(ctx,length,()=>rng(-1,1))
}

export function droplet(ctx,seed){
  const rng=rand(seed)
  const center=rng(509,1750),splash=rng(.006,.021)
  const speed=rng(.151,.438)
  let white=0,under=0
  return mono(ctx,.213,t=>{
    const noise=rng(-1,1)
    white+=.57*(noise-white)
    under+=.17*(white-under)
    const water=(white-under)*Math.exp(-112*t)
    const u=Math.max(0,t-splash),v=Math.max(0,u-.023)
    const pitch=center*TAU*(u+speed*(u+.034*(Math.exp(-u/.034)-1)))
    const pop=Math.sin(pitch)*.29*Math.exp(-64*u)
    const ring=Math.sin(center*1.626*TAU*(v+v*v*2.17))*.097*Math.exp(-93*v)
    return (water+pop+ring)*smooth(0,.00036,t)
  })
}

export function impact(ctx,seed,material){
  const rng=rand(seed)
  const frequencies={
    ceramic:[668,1321,2734,3278,6041],
    steel:[472,995,1705,2818,4801],
    tile:[526,1142,1891,2881,4626],
    shoe:[84,137,281,421,981],
    board:[107,234,476,671,1309]
  }[material]
  const decay={ceramic:15,steel:7,tile:62,shoe:33,board:31}[material]
  const q=rng(.91,1.09)
  const foot=material==='board'||material==='shoe'
  let lp=0,lp2=0
  return mono(ctx,Math.min(.94,9/decay),t=>{
    const n=rng(-1,1)
    lp+=.37*(n-lp)
    lp2+=.12*(lp-lp2)
    const touch=foot?lp2*1.155+(lp-lp2)*.391:n-lp*.621
    let x=0
    for(const [k,f] of frequencies.entries()){
      x+=Math.sin(t*TAU*f*q)*Math.exp(-t*decay*(.75+.27*k))*(.223-.028*k)
    }
    return (.625*x+touch*Math.exp(-t*(foot?35:188)))*smooth(0,foot?.003:.00048,t)
  })
}

export function call(ctx,seed,pigeon){
  const rng=rand(seed),hz=pigeon?rng(358,479):rng(2183,2878)
  let phase=0
  return mono(ctx,pigeon?.502:.219,t=>{
    const v=t/(pigeon?.502:.219)
    const mod=pigeon?.971+.131*Math.sin(v*4.667):.992+.129*Math.sin(v*12.01)+.252*v
    phase+=TAU*hz*mod/ctx.sampleRate
    const gate=smooth(0,.071,v)*(1-smooth(.51,1,v))
    const trill=pigeon?.753+.198*Math.sin(v*18):.769+.173*Math.sin(v*34)
    return gate*(Math.sin(phase)+.188*Math.sin(phase*2)+.048*rng(-1,1))*trill
  })
}

export function ballast(ctx){
  return mono(ctx,12,t=>{
    const phi=TAU*50*t
    const drift=.168*Math.sin(TAU*.25*t)+.087*Math.sin(TAU*.75*t)
    const buzz=Math.sin(phi)*.34+Math.sin(2*phi+drift)*.32+Math.sin(4*phi)*.152
    const filament=Math.sin(6*phi)*.081+Math.sin(8*phi+.065)*.068+Math.sin(14*phi+drift)*.034
    return (buzz+filament)*(.78+.14*Math.sin(TAU*.5*t)+.08*Math.sin(TAU*2*t))
  })
}
