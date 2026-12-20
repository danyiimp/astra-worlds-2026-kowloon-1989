import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion'
import {Legend} from './Legend'

export const DocumentaryTitles=()=>{
  const frame=useCurrentFrame()
  const {fps,durationInFrames}=useVideoConfig()
  const fade=interpolate(frame,[durationInFrames-33,durationInFrames-1],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})
  return <AbsoluteFill>
    <Legend time={frame/fps}/>
    <AbsoluteFill style={{background:'black',opacity:fade}}/>
  </AbsoluteFill>
}
