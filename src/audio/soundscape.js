import { duration, rand, smooth, clamp } from '../worldState.js'
import { planeAt } from '../world/boeing747.js'
import { observerAt } from '../camera/cinematicRail.js'
import { ballast, call, droplet, hiss, impact, impulse } from './synthesis.js'

const rate=48000

function envelope(param,points){
  param.setValueAtTime(points[0][1],points[0][0])
  for(let i=1;i<points.length;i++)param.linearRampToValueAtTime(points[i][1],points[i][0])
}

function gain(ctx,dest,volume=1){
  const node=ctx.createGain()
  if(Array.isArray(volume))envelope(node.gain,volume)
  else node.gain.value=volume
  node.connect(dest)
  return node
}

function band(ctx,dest,hz,q=.707,type='lowpass'){
  const node=ctx.createBiquadFilter()
  node.type=type
  node.frequency.value=hz
  node.Q.value=q
  node.connect(dest)
  return node
}

function stereo(ctx,dest,pan){
  const p=ctx.createStereoPanner()
  if(Array.isArray(pan))envelope(p.pan,pan)
  else p.pan.value=pan
  p.connect(dest)
  return p
}

function room(ctx,dest,seed,seconds,decay,mix){
  const entry=gain(ctx,dest)
  const reflections=ctx.createConvolver()
  reflections.buffer=impulse(ctx,seed,seconds,decay)
  reflections.connect(band(ctx,gain(ctx,dest,mix),4510))
  entry.connect(reflections)
  return entry
}

function play(ctx,bus,buffer,at,level,pan=0,pitch=1,stop){
  const node=ctx.createBufferSource()
  node.buffer=buffer
  node.playbackRate.value=pitch
  node.connect(gain(ctx,stereo(ctx,bus,pan),level))
  node.loop=stop!==undefined
  node.start(at)
  if(stop!==undefined)node.stop(stop)
  return node
}

function indoors(ctx,bus,well,leaks){
  const rng=rand(20153)
  for(const s of [-1,1]){
    const water=band(ctx,band(ctx,bus,5370),471,.7,'highpass')
    play(ctx,water,hiss(ctx,110+s,7.88),0,[[0,.049],[12,.041],[29,.029],[40,.047],[48,.041],[54,.008],[61,0]],s*.81,1,61)
    const drain=band(ctx,bus,294,1.1,'bandpass')
    play(ctx,drain,hiss(ctx,710+s,6.7),0,[[0,.31],[7,.18],[16,.099],[34,.12],[43,.173],[55,0]],s*.61,1,55)
    const whirr=band(ctx,well,141,1.53,'bandpass')
    play(ctx,whirr,hiss(ctx,321+s,12.8),44,[[44,0],[56,.211],[63,.161],[75,.289],[81,.213],[89,.041],[92,0]],s*.72,1,92)
  }
  const hum=ballast(ctx)
  play(ctx,bus,hum,0,[[0,.047],[9,.075],[14,.102],[19,.041],[23,.068],[36,.047],[40,.087],[48,.054],[54,.115],[58,.024],[62,0]],-.178,1,62)
  play(ctx,well,hum,54,[[54,0],[59,.029],[74,.012],[81,.026],[85.1,.105],[87.8,.061],[89.64,0]],.388,1,90)
  const drops=Array.from({length:21},(_,i)=>droplet(ctx,753*i+16))
  for(const leak of leaks){
    for(let t=(1-leak.z)/1.12;t<53;t+=1/1.12){
      const eye=observerAt(t)
      const dx=leak.x-eye.x,dz=leak.y-eye.z
      const d=Math.hypot(dx,dz,eye.y*.543)
      if(d>4.49)continue
      const pan=clamp(dx/(.23+.485*d),-.932,.932)
      const level=rng(.158,.419)/(.652+d*d*.688)
      play(ctx,bus,rng.pick(drops),t,level,pan,rng(.905,1.146))
    }
  }
  for(let t=.15;t<86;t+=rng(.097,.527)){
    const volume=t<50?.049:t<60?.102:.034
    play(ctx,t<50?bus:well,rng.pick(drops),t,rng(.131,1.12)*volume,rng(-.93,.93),rng(.68,1.36))
  }
  const shoes=Array.from({length:6},(_,i)=>impact(ctx,478+i,'shoe'))
  for(const [a,b,step,amp] of [[3,20,.691,.082],[21,47,.729,.076],[49.9,57.22,.47,.176],[85,89.41,.335,.164]]){
    let s=-1
    for(let t=a;t<b;t+=rng(.9,1.1)*step){
      const zone=t<49?bus:well
      play(ctx,zone,rng.pick(shoes),t,rng(.52,1.1)*amp,s*.152,rng(.824,1.04))
      if(t<50&&rng()>.52)play(ctx,zone,rng.pick(drops),t+.038,amp*.94,s*.35,rng(.54,.91))
      s=-s
    }
  }
  for(const [start,pan] of [[20.72,.779],[31,-.638]]){
    const kettle=band(ctx,band(ctx,bus,6551),1396,.771,'highpass')
    play(ctx,kettle,hiss(ctx,451+Math.floor(start),4.56),start,[[start,0],[start+3,.043],[start+4.9,.09],[start+6.21,.067],[start+9.56,0]],pan,1,start+9.57)
    for(let j=0;j<52;j++)play(ctx,bus,rng.pick(drops),start+rng(2,7.9),rng(.009,.051),pan+rng(-.093,.138),rng(.23,.717))
  }
  const ceramic=impact(ctx,326,'ceramic'),metal=impact(ctx,656,'steel')
  for(const [t,p] of [[12.13,-.65],[15.4,-.54],[22.3,.73],[24.35,.361],[25.13,.14],[26.8,.41],[29.24,.729],[34.72,-.671],[35.42,-.782],[37.16,-.71],[61.3,.367]]){
    play(ctx,t<48?bus:well,ceramic,t,.094,p,rng(.793,1.31))
    play(ctx,t<48?bus:well,metal,t+.127,.054,p,rng(.947,1.309))
  }
  const tileSamples=Array.from({length:5},(_,i)=>impact(ctx,822+i,'tile'))
  for(const [t,n,p] of [[6.2,11,-.22],[16.65,7,.6],[29.1,14,.693],[30.44,31,.853],[32.02,6,.687],[39.6,35,.793],[41.93,8,.433],[53.61,8,-.4],[67.42,19,.49],[73.91,11,-.581]]){
    let at=t
    for(let k=0;k<n;k++){
      play(ctx,at<48?bus:well,rng.pick(tileSamples),at,rng(.066,.234)*(at>48?.36:1),p+rng(-.137,.134),rng(.67,1.13))
      at+=rng(.01,.114)
    }
  }
}

async function chatter(ctx,alley,shaft){
  const rng=rand(1447)
  const voices=await Promise.all(Array.from({length:8},async(_,i)=>{
    const response=await fetch(import.meta.env.BASE_URL+'audio/voice-'+(i+1)+'.opus',{mode:'same-origin'})
    if(!response.ok)throw Error('Missing local voice '+(i+1))
    return ctx.decodeAudioData(await response.arrayBuffer())
  }))
  const booth=band(ctx,band(ctx,alley,2480),218,.74,'highpass')
  const far=band(ctx,band(ctx,alley,970),182,.84,'highpass')
  const above=band(ctx,band(ctx,shaft,1285),232,.65,'highpass')
  for(let i=0;i<5;i++){
    for(let t=rng(.1,2.1);t<48;t+=rng(2.884,6.316)){
      play(ctx,far,rng.pick(voices),t,rng(.036,.124),rng(-.91,.91),rng(.734,1.151))
    }
  }
  for(const [at,n,pan,pitch,level] of [
    [1.71,2,-.55,.891,.19],[7.914,5,.671,.957,.26],[17.31,6,.492,.754,.241],
    [22.361,1,.463,1.008,.397],[26.417,3,.112,.837,.32],[30.726,8,.701,.783,.414],
    [34.89,4,-.659,1.049,.397],[41.062,8,.824,.933,.314],[46.74,2,-.633,.819,.249],
    [53.211,5,-.621,.86,.216],[57.197,7,.349,1.043,.184],[61.227,4,.787,.881,.136],
    [68.419,8,-.641,.747,.176],[72.889,6,.763,1.051,.193],[78.613,7,-.341,.941,.16],
    [82.149,5,.541,.87,.151]
  ])play(ctx,at<50?booth:above,voices[n-1],at,level*(at<50?.53:.394),pan,.55*pitch+.46)
}

function openAir(ctx,bus){
  const rng=rand(711)
  for(const s of [-1,1]){
    const wind=band(ctx,band(ctx,bus,271),39,.7,'highpass')
    envelope(wind.frequency,[[63,40],[77,94],[86,69],[90,69],[93,41],[119,53],[140,42]])
    const level=[]
    for(let t=61;t<=140;t++){
      const gust=.77+.135*Math.sin(t*.538)+.057*Math.cos(t*2.08)+rng(-.12,.15)
      const fade=.13*smooth(61,74,t)*(1-smooth(81,85,t))+smooth(87.84,92.4,t)
      level.push([t,fade*gust*.595])
    }
    play(ctx,wind,hiss(ctx,7217+s,10.597),61,level,s*.843,1,140)
    const whistle=band(ctx,bus,1101,.84,'bandpass')
    const source=play(ctx,whistle,hiss(ctx,6142+s,7.481),85,[[85,0],[89,.017],[92,.076],[97,.049],[105,.08],[113,.043],[121,.057],[132,.079],[140,.061]],s*.791,1,140)
    envelope(source.playbackRate,[[85,.866],[99,1.061],[108,.977],[121,1.147],[140,.859]])
    const street=band(ctx,bus,431,1.12,'bandpass')
    play(ctx,street,hiss(ctx,8871+s,11.38),82,[[82,0],[90,.12],[103,.091],[112,.16],[125,.092],[139,.14]],s*.394,1,140)
  }
  for(let t=90;t<97;t+=rng(.424,.63)){
    play(ctx,bus,impact(ctx,Math.floor(t*41),'board'),t,rng(.107,.193),rng(-.221,.221),rng(.873,1.218))
  }
  for(const [start,pan,num] of [[62.14,-.663,2],[77.382,.649,3],[91.624,-.397,2],[96.243,-.67,4],[101.237,-.181,3],[110.18,.786,2],[136.6,-.65,2]]){
    for(let i=0;i<num;i++){
      const pigeon=start>85
      play(ctx,bus,call(ctx,rng.int(11,1701),pigeon),start+i*(pigeon?.473:.236),rng(.011,.026)*(pigeon?1.875:.851),pan,rng(.87,1.053))
    }
  }
  for(let i=0;i<7;i++){
    const flap=band(ctx,bus,rng(478,886),.84,'bandpass')
    const cloud=hiss(ctx,4874+i,.131)
    for(let t=rng(98.924,102.62);t<106.4;t+=rng(.181,.267)){
      const k=.128*Math.sin((t-98.8)/7.6*Math.PI)
      play(ctx,flap,cloud,t,[[t,0],[t+.026,k],[t+.067,k*.391],[t+.103,0]],clamp((t-102.663)*.196,-.812,.812),1)
    }
  }
  for(const t of [85.162,89.74,94.712,103.68,116.4,129.54,131.148,133.019]){
    const metal=impact(ctx,3467,'steel')
    play(ctx,bus,metal,t,rng(.023,.081),rng(-.75,.72),rng(.384,.711))
  }
}

function approach(ctx,bus){
  const rng=rand(3987)
  const start=99
  const spread=[[start,.24],[113,.368],[118,.252],[121,.157],[124,-.124],[127.94,-.722],[130,-.419],[132,.245],[135,.159],[140,-.292]]
  const roar=gain(ctx,bus)
  const pass=stereo(ctx,roar,spread)
  const distance=t=>observerAt(t).distanceTo(planeAt(t))
  const level=[],shift=[],body=[],treble=[]
  for(let i=0;i<=(duration-start)*8;i++){
    const t=start+i/8
    const meters=distance(t)
    const velocity=(distance(t+.125)-distance(t-.125))/.25
    const radial=Math.tanh(velocity/4.83)*74
    const ratio=343/(343+radial)
    const proximity=smooth(101.6,111.4,t)*Math.pow(47.7/meters,1.39)
    const trail=smooth(126,131,t)
    const flutter=1+.026*Math.sin(t*7.32)+.047*Math.sin(t*3.1)+.019*Math.sin(t*13.9)
    level.push([t,proximity*flutter])
    shift.push([t,ratio])
    body.push([t,proximity*(.693+trail*1.873)])
    treble.push([t,(1756+7800*proximity)*(1-.67*trail)])
  }
  const main=band(ctx,gain(ctx,pass,level),1800,.57)
  envelope(main.frequency,treble)
  const thrust=gain(ctx,roar,body)
  for(const s of [-1,1]){
    for(const [center,q,volume,pan] of [[74,.721,1.539,.22],[176,1.229,.924,.41],[511,.757,.366,.51],[1211,.641,.188,.46],[2586,.867,.093,.69],[5443,.792,.051,.723]]){
      const shape=band(ctx,center<150?thrust:main,center,q,'bandpass')
      envelope(shape.frequency,shift.map(([time,r])=>[time,r*center]))
      play(ctx,shape,hiss(ctx,rng.int(121,50011),8.09),start,volume,s*pan,1,140)
    }
    const rush=band(ctx,thrust,391,.741,'bandpass')
    play(ctx,rush,hiss(ctx,5311+s,7.63),start,.219,s*.813,1,140)
    for(let i=0;i<2;i++){
      const side=stereo(ctx,main,s*(.152+i*.213))
      const percent=1+.0033*s+i*.0098
      for(const [base,volume] of [[41.7,.028],[83.4,.018],[122.3,.034],[167.1,.016],[386.3,.021],[788.7,.0213],[1577.4,.0102],[2366.1,.0036]]){
        const osc=ctx.createOscillator()
        osc.type='sine'
        const freq=base*percent
        envelope(osc.frequency,shift.map(([time,r])=>[time,r*freq*(1+.0021*Math.sin(time*(i+1)*1.47+s*.632)+.0008*Math.sin(time*8.15))]))
        const volumeNode=gain(ctx,side,[[start,.62*volume],[116,1.4*volume],[124,volume],[130,volume*.647],[140,volume*.723]])
        osc.connect(volumeNode)
        osc.start(start+rng(.014,.117));osc.stop(140)
      }
    }
  }
  for(const [seconds,vol,p] of [[.257,.33,.567],[.537,.27,-.452],[1.281,.173,-.181],[1.68,.083,.614],[2.354,.043,-.341]]){
    const delay=ctx.createDelay(3)
    delay.delayTime.value=seconds
    const fade=gain(ctx,stereo(ctx,bus,p),vol)
    roar.connect(delay);delay.connect(band(ctx,fade,1386/Math.sqrt(seconds+1),.573))
  }
}

export async function renderSoundscape(leaks){
  const ctx=new OfflineAudioContext(2,duration*rate,rate)
  const trim=gain(ctx,ctx.destination,[[0,0],[.071,1],[138.07,1],[139.531,.32],[139.968,0]])
  const compressor=ctx.createDynamicsCompressor()
  compressor.threshold.value=-10.7
  compressor.knee.value=6.4
  compressor.ratio.value=5.1
  compressor.attack.value=.0047
  compressor.release.value=.24
  compressor.connect(trim)
  const master=band(ctx,compressor,29,.7,'highpass')
  const alley=room(ctx,master,5341,.714,11.331,1.831)
  const shaft=room(ctx,master,6152,2.38,3.319,2.069)
  const roof=gain(ctx,master,.879)
  const lines=chatter(ctx,alley,shaft)
  indoors(ctx,alley,shaft,leaks)
  openAir(ctx,roof)
  approach(ctx,roof)
  await lines
  const mix=await ctx.startRendering()
  let peak=0
  for(let c=0;c<2;c++){
    const signal=mix.getChannelData(c)
    for(let i=0;i<signal.length;i++)peak=Math.max(peak,Math.abs(signal[i]))
  }
  if(!(peak>0&&Number.isFinite(peak)))throw Error('Audio synthesis returned invalid PCM')
  const multiplier=.855/peak
  for(let c=0;c<2;c++){
    const signal=mix.getChannelData(c)
    for(let i=0;i<signal.length;i++)signal[i]*=multiplier
  }
  return mix
}

export async function playbackTrack(file='audio/city.opus',length=duration){
  const ctx=new OfflineAudioContext(2,1,rate)
  const response=await fetch(import.meta.env.BASE_URL+file,{mode:'same-origin'})
  if(!response.ok)throw Error('Missing local audio mix')
  const buffer=await ctx.decodeAudioData(await response.arrayBuffer())
  if(buffer.numberOfChannels!==2||Math.abs(buffer.duration-length)>.05)throw Error('Incomplete soundtrack')
  return buffer
}

export function liveSound(buffer){
  const ctx=new AudioContext({sampleRate:rate,latencyHint:'interactive'})
  const output=gain(ctx,ctx.destination)
  let source,base=0,latest=0,paused=false
  const duration=buffer.duration
  function seek(t){
    if(source){source.stop();source.disconnect()}
    latest=t
    source=ctx.createBufferSource()
    source.buffer=buffer
    source.loop=true
    source.connect(output)
    base=ctx.currentTime-t
    source.start(0,t)
  }
  function resume(){
    if(!paused&&ctx.state==='suspended'&&!document.hidden)ctx.resume().then(()=>seek(latest))
  }
  window.addEventListener('keydown',resume)
  window.addEventListener('pointerdown',resume)
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&ctx.state==='running')ctx.suspend()
    else if(!document.hidden)resume()
  })
  return {
    seek,
    start(t){seek(t);resume()},
    pause(value){paused=value;if(paused)ctx.suspend();else resume()},
    tick(t){
      latest=t
      if(ctx.state!=='running')return t
      const current=(ctx.currentTime-base)%duration
      const diff=(current-t+duration*1.5)%duration-duration*.5
      if(Math.abs(diff)>.089)return current
      return (duration+t+diff*.057)%duration
    },
    mute(muted){
      output.gain.setTargetAtTime(muted?0:1,ctx.currentTime,.018)
      resume()
    },
    status(){return {context:ctx.state,gain:output.gain.value,rate:ctx.sampleRate,time:ctx.currentTime-base}}
  }
}

