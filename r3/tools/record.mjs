import { openBrowser } from '../../tools/browser.mjs'
import {duration} from '../film/cut.js'
import { stat, mkdir, open, rename, readFile, readdir, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { performance } from 'node:perf_hooks'

const site=process.env.SITE??'http://127.0.0.1:52189/r3/'
const fps=Number(process.env.FPS??60)
const start=Number(process.env.START??0)
const length=Number(process.env.LENGTH??duration)
const bitrate=Number(process.env.MBPS??128)*1000000
const width=Number(process.env.WIDTH??2560),height=width*9/16
const partial=start!==0||length!==duration||width<1920||fps!==60
const samples=Number(process.env.SAMPLES??3)
const begin=Math.round(start*fps),end=begin+Math.round(length*fps)
if(![12,15,20,24,30,60].includes(fps)||![1,3].includes(samples)||!(begin>=0&&end<=fps*duration&&end>begin))throw Error('Invalid capture settings')
if(!['127.0.0.1','localhost'].includes(new URL(site).hostname))throw Error('Loopback preview required')
const files=(await readdir('public/r3/assets')).filter(f=>f.endsWith('.js')).sort()
const response=await fetch(site,{redirect:'error'})
const source=await response.text()
if(!response.ok||!source.includes('Kowloon Walled City')||!files.some(f=>f.startsWith('index-')&&source.includes(f)))throw Error('Incorrect preview address or build')
const digest=createHash('sha256').update(JSON.stringify([files,fps,width,bitrate,samples,begin,end,site])).digest('hex').slice(0,14)
const folder='.cache/r3/reel-'+digest
const name='.cache/r3/'+(partial?'proof-'+width+'-'+start:'plate')
await mkdir(folder,{recursive:true})
await mkdir('demo',{recursive:true})
const report={fps,width,height,start,length,bitrate,samples,build:files,errors:[],warnings:[],segments:[]}
const browser=await openBrowser()
const started=performance.now()

async function encode(page,{first,stop,path}){
  const before=performance.now()
  const file=await open(path+'.partial','w')
  let bytes=0,count=0
  let chain=Promise.resolve()
  const accept=({pts,encoded})=>{
    if(pts!==Math.round((first+count)*1e6/fps))throw Error('Nonlinear video timestamp at '+pts)
    count++
    const data=Buffer.from(encoded,'base64')
    bytes+=data.byteLength
    chain=chain.then(()=>file.writeFile(data))
    return chain
  }
  try{
    page.packet=accept
    const result=await page.evaluate(async({first,stop,width,height,fps,bitrate,samples})=>{
      const canvas=document.querySelector('canvas')
      if(canvas.width!==width||canvas.height!==height)throw Error('Incorrect backing size')
      const gl=window.inspectWorld.renderer.getContext()
      const queue=new Set()
      let failed
      const config={codec:width>2560?'avc1.640034':width>1920?'avc1.640033':'avc1.64002a',avc:{format:'annexb'},width,height,framerate:fps,bitrate,bitrateMode:'variable',latencyMode:'realtime'}
      const support=await VideoEncoder.isConfigSupported(config)
      if(!support.supported)throw Error('This Chromium build has no AVC encoder')
      const encoder=new VideoEncoder({
        output(chunk){
          const bytes=new Uint8Array(chunk.byteLength)
          chunk.copyTo(bytes)
          const encoded=bytes.toBase64()
          const request=window.passFrame({encoded,pts:chunk.timestamp})
          queue.add(request)
          request.then(()=>queue.delete(request),error=>{queue.delete(request);failed=error})
        },
        error(err){failed=err}
      })
      encoder.configure(config)
      for(let f=first;f<stop;f++){
        if(failed)throw failed
        if(samples===3)window.kowloon.expose(f/fps,fps,true)
        else window.kowloon.render(f/fps,true)
        const err=gl.getError()
        if(err||gl.isContextLost())throw Error('WebGL '+err+' at '+f)
        const timestamp=Math.round(f*1e6/fps)
        const frame=new VideoFrame(canvas,{timestamp,duration:Math.round((f+1)*1e6/fps)-timestamp})
        encoder.encode(frame,{keyFrame:f===first||(f-first)%(fps*2)===0})
        frame.close()
        if(encoder.encodeQueueSize>4)await new Promise(resolve=>encoder.addEventListener('dequeue',resolve,{once:true}))
        if(queue.size>5)await Promise.race(queue)
        if(f%30===0)await new Promise(resolve=>setTimeout(resolve,0))
      }
      await encoder.flush()
      encoder.close()
      await Promise.all(queue)
      if(failed)throw failed
      return {webgl:gl.getError(),end:window.kowloon.status().t}
    },{first,stop,width,height,fps,bitrate,samples})
    await chain
    if(result.webgl||report.errors.length||count!==stop-first||bytes!==(await file.stat()).size){
      throw Error('Capture verification failed '+JSON.stringify({result,count,bytes,errors:report.errors}))
    }
  }finally{await file.close()}
  await rename(path+'.partial',path)
  const segment={first,stop,bytes,count,milliseconds:Math.round(performance.now()-before)}
  await writeFile(path+'.json',JSON.stringify(segment))
  console.log(first/fps+'–'+stop/fps+'s',count+' frames',Math.round(bytes/1024)+' KiB',segment.milliseconds+' ms')
  return segment
}

try{
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
  page.on('console',m=>{
    if(m.type()==='error')report.errors.push(m.text())
    if(m.type()==='warning')report.warnings.push(m.text())
  })
  page.on('pageerror',err=>{report.errors.push(err.message);console.error(err.stack)})
  await page.exposeFunction('passFrame',packet=>page.packet(packet))
  await page.route('**/*',route=>{
    const url=new URL(route.request().url())
    if(url.protocol==='data:'||url.origin===new URL(site).origin)return route.continue()
    report.errors.push('Unexpected request '+url.origin)
    return route.abort()
  })
  await page.goto(site+'?capture',{timeout:150000})
  await page.waitForFunction(()=>window.inspectWorld,null,{timeout:150000})
  const sources=await page.evaluate(()=>[window.kowloon.duration,...Array.from(document.scripts,s=>s.src.split('/').pop())])
  if(sources[0]!==duration||!files.includes(sources[1]))throw Error('Served build mismatch '+sources.join(','))
  report.browser=browser.version()
  report.gpu=await page.evaluate(()=>window.kowloon.status().gpu)
  console.log(folder,report.browser,report.gpu)
  for(let first=begin;first<end;first+=fps*4){
    const stop=Math.min(end,first+fps*4)
    const path=folder+'/'+first+'.h264'
    let segment
    try{
      const data=JSON.parse(await readFile(path+'.json','utf8'))
      if(data.count===stop-first&&data.bytes===(await stat(path)).size)segment=data
    }catch(error){if(error.code!=='ENOENT')throw error}
    segment??=await encode(page,{first,stop,path})
    report.segments.push(segment)
  }
}finally{await browser.close()}
if(report.errors.length)throw Error(report.errors.join('\n'))
const paths=report.segments.map(s=>folder+'/'+s.first+'.h264')
const ffmpeg=spawn('ffmpeg',[
  '-hide_banner','-loglevel','error','-y','-r',String(fps),'-f','h264','-i','concat:'+paths.join('|'),
  '-map','0:v:0','-an','-c:v','copy','-bsf:v','setts=pts=N:dts=N:duration=1:time_base=1/'+fps,
  '-video_track_timescale','60000','-tag:v','avc1',
  '-metadata','title=Kowloon Walled City · 1989 / 九龍城寨','-movflags','+faststart',name+'.partial.mp4'
],{stdio:['ignore','inherit','inherit']})
const [code]=await once(ffmpeg,'exit')
if(code!==0)throw Error('Mux failed with '+code)
report.ms=Math.round(performance.now()-started)
report.frames=report.segments.reduce((count,row)=>count+row.count,0)
report.bytes=(await stat(name+'.partial.mp4')).size
if(report.frames!==end-begin)throw Error('Frame count failed')
const probe=(args)=>execFileSync('ffprobe',['-v','error',...args,name+'.partial.mp4'],{encoding:'utf8',maxBuffer:8000000})
const [movie]=JSON.parse(probe(['-show_streams','-of','json'])).streams
if(movie.width!==width||movie.height!==height||Number(movie.nb_frames)!==report.frames||
  movie.avg_frame_rate!==fps+'/1'||movie.r_frame_rate!==fps+'/1'||movie.codec_name!=='h264'||
  Math.abs(Number(movie.duration)-length)>.0001)throw Error('Mux validation failed')
const packets=probe(['-select_streams','v','-show_entries','packet=pts,dts,duration','-of','csv=p=0']).trim().split('\n')
if(packets.length!==report.frames)throw Error('Incomplete video')
for(const [i,row] of packets.entries()){
  const [pts,dts,span]=row.split(',').map(Number)
  if(pts!==i*60000/fps||pts!==dts||span!==60000/fps)throw Error('Frame timing failed at '+i)
}
await rename(name+'.partial.mp4',name+'.mp4')
await writeFile(folder+'/render.json',JSON.stringify(report,null,2))
await writeFile(name+'.json',JSON.stringify({...report,digest},null,2))
console.log(name+'.mp4',report.frames,report.bytes,report.ms,'ms',report.errors.length,'errors',report.warnings.length,'warnings')
if(report.warnings.length)console.log(report.warnings.slice(0,4))
