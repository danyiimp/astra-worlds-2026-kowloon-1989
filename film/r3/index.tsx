import React from 'react'
import {AbsoluteFill,Composition,registerRoot,useCurrentFrame,useVideoConfig,interpolate} from 'remotion'
import {Lettering} from './Lettering'
import {duration,frameRate} from '../../r3/film/cut'

const Titles=():React.ReactElement=>{
  const frame=useCurrentFrame()
  const {fps,durationInFrames}=useVideoConfig()
  return <AbsoluteFill>
    <Lettering time={frame/fps}/>
    <AbsoluteFill style={{background:'black',opacity:interpolate(frame,[durationInFrames-49,durationInFrames-1],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})}}/>
  </AbsoluteFill>
}

const Root=()=><Composition id="Windows" component={Titles} fps={frameRate} durationInFrames={duration*frameRate} width={1920} height={1080}/>
registerRoot(Root)
