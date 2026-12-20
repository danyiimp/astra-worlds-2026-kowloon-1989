import { openBrowser } from './browser.mjs'
import { mkdir, open, rename } from 'node:fs/promises'

const site=process.env.SITE??'http://127.0.0.1:5189/'
if(!['127.0.0.1','localhost'].includes(new URL(site).hostname))throw Error('Loopback preview required')
const target='.cache/score.f32'
await mkdir('.cache',{recursive:true})
const browser=await openBrowser()
const errors=[]
try{
  const page=await browser.newPage({viewport:{width:640,height:360}})
  page.on('console',message=>{
    if(message.type()==='error')errors.push(message.text())
    if(message.type()==='warning')console.warn(message.text())
  })
  page.on('pageerror',err=>{errors.push(err.message);console.error(err.stack)})
  await page.goto(site+'?round=1&capture',{timeout:120000})
  await page.waitForFunction(()=>window.kowloon,null,{timeout:120000})
  const info=await page.evaluate(async()=>{
    const start=performance.now()
    const audio=await window.kowloon.soundtrack()
    window.score=audio
    return {duration:audio.duration,samples:audio.length,rate:audio.sampleRate,channels:audio.numberOfChannels,synthesisMs:Math.round(performance.now()-start)}
  })
  console.log(JSON.stringify(info))
  if(info.rate!==48000||info.channels!==2||info.duration!==140)throw Error('Incorrect stereo buffer')
  const file=await open(target+'.partial','w')
  try{
    const stride=144000
    for(let i=0;i<info.samples;i+=stride){
      const encoded=await page.evaluate(({i,stride})=>{
        const n=Math.min(stride,window.score.length-i)
        const left=window.score.getChannelData(0),right=window.score.getChannelData(1)
        const pcm=new Float32Array(2*n)
        for(let j=0;j<n;j++){
          pcm[j*2]=left[i+j]
          pcm[j*2+1]=right[i+j]
        }
        const data=new Uint8Array(pcm.buffer)
        let raw=''
        for(let k=0;k<data.byteLength;k+=32768)raw+=String.fromCharCode(...data.subarray(k,k+32768))
        return btoa(raw)
      },{i,stride})
      await file.writeFile(Buffer.from(encoded,'base64'))
    }
    const size=(await file.stat()).size
    if(size!==info.samples*8)throw Error('Incomplete PCM '+size)
    if(errors.length)throw Error(errors.join('\n'))
  }finally{await file.close()}
  await rename(target+'.partial',target)
  console.log(target,'verified, zero console errors')
}finally{await browser.close()}
