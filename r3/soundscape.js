import {playbackTrack,liveSound} from '../src/audio/soundscape.js'
import {duration} from './film/cut.js'
import {rand,smooth} from '../src/worldState.js'

export function music(state){
  let track,room,master,air,filter,steps,thunder,beat,last=0,mode=false
  const rng=rand(99137)
  function startListener(){
    if(room)return
    room=new AudioContext({sampleRate:48000})
    master=new GainNode(room,{gain:0});master.connect(room.destination)
    air=room.createBuffer(1,room.sampleRate*5,room.sampleRate)
    const field=air.getChannelData(0)
    for(let i=0;i<field.length;i++)field[i]=rng(-1,1)
    const hiss=new AudioBufferSourceNode(room,{buffer:air,loop:true})
    filter=new BiquadFilterNode(room,{type:'lowpass',frequency:560,Q:.57})
    thunder=new BiquadFilterNode(room,{type:'lowpass',frequency:111,Q:.44})
    const weather=new GainNode(room,{gain:.124})
    hiss.connect(filter);filter.connect(weather);weather.connect(master)
    const bass=new GainNode(room,{gain:.163})
    hiss.connect(thunder);thunder.connect(bass);bass.connect(master)
    hiss.start()
    beat=room.createOscillator()
    beat.type='sine';beat.frequency.value=56
    const motor=new GainNode(room,{gain:.0051});beat.connect(motor);motor.connect(master)
    beat.start()
    const foot=new AudioBufferSourceNode(room,{buffer:air,loop:true})
    steps=new GainNode(room,{gain:0})
    const cut=new BiquadFilterNode(room,{type:'bandpass',frequency:710,Q:.566})
    foot.connect(cut);cut.connect(steps);steps.connect(master);foot.start()
    playbackTrack('streets.opus',32).then(buffer=>{
      const source=new AudioBufferSourceNode(room,{buffer,loop:true})
      const gain=new GainNode(room,{gain:.394})
      source.connect(gain);gain.connect(master);source.start()
    }).catch(()=>{})
  }
  function tone(f,length,level,del=0,slide=1){
    if(!room)return
    const t=room.currentTime+del
    const source=room.createOscillator(),gain=room.createGain()
    source.type='sine';source.frequency.value=f
    source.frequency.exponentialRampToValueAtTime(f*slide,t+length)
    gain.gain.value=.00001
    gain.gain.exponentialRampToValueAtTime(level,t+.004)
    gain.gain.exponentialRampToValueAtTime(.00001,t+length)
    source.connect(gain);gain.connect(master);source.start(t);source.stop(t+length+.02)
  }
  function interact(id){
    if(!room||state.muted)return
    if(id==='office'){tone(371,.357,.043);tone(458,.347,.032,.03)}
    else if(id==='fish')for(let k=0;k<8;k++)tone(rng(336,701),.17,.029,rng(0,.558),1.71)
    else if(id==='arcade'||id==='records'||id==='repair'){
      for(const [j,n] of [392,494,587,784,880,587,494,587].entries())tone(n,.573,.041,j*.167)
    }else{
      tone(517,.104,.046,.006,.61)
      tone(339,.113,.063,.071,.357)
      tone(1367,.063,.019,.073,.557)
    }
  }
  function resume(){
    if(room&&state.walking&&!document.hidden)room.resume()
  }
  function sync(){
    if(state.walking){
      if(!mode){
        startListener();resume()
        mode=true
        last=0
      }
      master.gain.setTargetAtTime(state.muted?0:.914,room.currentTime,.037)
      track?.pause(true)
    }else{
      if(mode){
        mode=false
        master.gain.setTargetAtTime(0,room.currentTime,.024)
        track?.seek(state.time)
      }
      track?.pause(state.paused)
    }
    track?.mute(state.muted)
  }
  function step(pos){
    if(!room||!state.walking)return
    const t=room.currentTime
    const rain=smooth(7,11,pos.z)*(1-smooth(2,7,Math.abs(pos.x)))
    filter.frequency.setTargetAtTime(438+rain*5277+smooth(32,40,pos.y)*637,t,.339)
    thunder.frequency.setTargetAtTime(91+71*rain,t,.19)
    if(pos.walked<last)last=pos.walked
    if(pos.walked-last<.663||state.muted)return
    last=pos.walked
    steps.gain.cancelScheduledValues(t)
    steps.gain.setValueAtTime(.007,t)
    steps.gain.exponentialRampToValueAtTime(.17+rain*.041,t+.014)
    steps.gain.exponentialRampToValueAtTime(.00001,t+.243)
    tone(rng(126,153),.222,.063,.01,.46)
    if(rain>.43)tone(rng(848,1268),.111,.016,.073,1.3)
  }
  window.addEventListener('keydown',resume)
  window.addEventListener('pointerdown',resume)
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&room)room.suspend()
    else resume()
  })
  playbackTrack('windows.opus',duration).then(buffer=>{
    track=liveSound(buffer)
    track.start(state.time)
    sync()
  }).catch(err=>console.warn('Film audio',err.message))
  return {sync,step,interact,seek:t=>track?.seek(t),tick:t=>track?.tick(t)??t,status:()=>({score:track?.status(),ambience:room?.state})}
}
