import {Composition} from 'remotion'
import {DocumentaryTitles} from './Composition'

export const RemotionRoot=()=>(
  <Composition id="Kowloon" component={DocumentaryTitles} durationInFrames={4320}
    fps={60} width={1920} height={1080}/>
)
