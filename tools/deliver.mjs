import { mkdir,writeFile,rename,stat,open } from 'node:fs/promises'
import { spawn,execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { chapters, duration, frameRate } from '../src/camera/sequence.js'

const cache='.cache/r2'
const output='demo'
const master=output+'/demo_r2.mp4'
const phone=output+'/demo_r2_mobile.mp4'
const titles=cache+'/titles'
const chapterFile=cache+'/chapters.txt'
const soundtrack=cache+'/documentary.wav'
const compose=[
  '[0:v]scale=iw:ih:flags=bicubic+accurate_rnd:in_color_matrix=bt709:out_color_matrix=bt709,format=yuv444p[plate]',
  '[1:v]scale=iw:ih:flags=bicubic+accurate_rnd:in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuva444p[title]',
  '[plate][title]overlay=eof_action=repeat:format=yuv444:alpha=straight,scale=iw:ih:flags=lanczos+accurate_rnd:in_color_matrix=bt709:out_color_matrix=bt709,format=yuv420p,setsar=1[v]'
].join(';')
const delivery=[
  '-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv',
  '-video_track_timescale','60000','-movflags','+faststart','-tag:v','avc1','-metadata','title=Kowloon Walled City · 九龍城寨 · 1950–1989',
  '-metadata','comment=A historical reconstruction of Hong Kong. Buildings, interiors and growth dates are approximate.'
]

async function encode(args,log){
  const ff=spawn('ffmpeg',['-hide_banner','-nostdin','-v','warning','-y','-progress',cache+'/'+log+'.progress',...args],{stdio:['ignore','ignore','inherit']})
  const [code]=await once(ff,'exit')
  if(code!==0)throw Error(log+' failed: '+code)
}

function probe(path,args){
  return execFileSync('ffprobe',['-v','error',...args,path],{encoding:'utf8',maxBuffer:4000000})
}

async function verify(path,fps){
  const meta=JSON.parse(probe(path,['-show_streams','-show_format','-show_chapters','-of','json']))
  const video=meta.streams.find(s=>s.codec_type==='video')
  const audio=meta.streams.find(s=>s.codec_type==='audio')
  const bytes=(await stat(path)).size
  console.log(path, video.nb_frames,video.avg_frame_rate,video.duration,audio.duration,meta.chapters.length)
  const frames=fps*duration
  if(video.codec_name!=='h264'||video.width!==1920||video.height!==1080||video.pix_fmt!=='yuv420p'||
    video.avg_frame_rate!==fps+'/1'||video.r_frame_rate!==fps+'/1'||Number(video.nb_frames)!==frames||
    Math.abs(Number(video.duration)-duration)>.0001||audio.codec_name!=='aac'||audio.channels!==2||
    Number(audio.sample_rate)!==48000||Math.abs(Number(audio.duration)-duration)>.001||
    meta.chapters.length!==chapters.length)throw Error('Incorrect export settings for '+path)
  if(fps===30&&(bytes<20000000||bytes>40000000))throw Error('Mobile file outside required size')
  const pts=probe(path,['-select_streams','v:0','-show_entries','packet=pts','-of','csv=p=0']).trim().split('\n').map(Number).sort((a,b)=>a-b)
  if(pts.length!==frames||pts.some((v,i)=>v!==i*60000/fps))throw Error('Discontinuous frames in '+path)
  execFileSync('ffmpeg',['-v','error','-xerror','-nostdin','-i',path,'-map','0:v:0','-map','0:a:0','-f','null','-'],{stdio:['ignore','ignore','inherit']})
  console.log(path,frames+' frames',bytes+' bytes',meta.chapters.length+' chapters',audio.sample_rate+' Hz')
}

async function prepareTitles(){
  const scan=()=>execFileSync('python3',['tools/overlay.py',String(duration*frameRate)],{encoding:'utf8'}).trim()
  const faulty=scan()
  if(faulty){
    console.log('Re-rendering titles',faulty)
    execFileSync('sh',['tools/titles.sh',faulty],{stdio:'inherit'})
    const remaining=scan()
    if(remaining)throw Error('Invalid transparency on title frames '+remaining)
  }
  console.log('Checked title coverage for',duration*frameRate,'frames')
  const header=Buffer.alloc(26)
  for(let i=0;i<duration*frameRate;i++){
    const name=titles+'/element-'+String(i).padStart(4,'0')+'.png'
    const handle=await open(name,'r')
    try{
      await handle.read(header,0,26,0)
    }finally{await handle.close()}
    if(header.readUInt32BE(16)!==1920||header.readUInt32BE(20)!==1080||header[24]!==8)throw Error('Incorrect title dimensions '+name)
    if(header[25]===6)continue
    if(header[25]!==2)throw Error('Unexpected image type '+name)
    const converted=cache+'/opaque-title.png'
    execFileSync('ffmpeg',['-hide_banner','-v','error','-y','-i',name,'-vf','format=rgba','-frames:v','1','-update','1',converted])
    await rename(converted,name)
    console.log('Normalised opaque title',i)
  }
}

async function finish(){
  const entries=chapters.map(([at,name],i)=>{
    const end=chapters[i+1]?.[0]??duration
    return '[CHAPTER]\nTIMEBASE=1/1000\nSTART='+Math.round(at*1000)+'\nEND='+Math.round(end*1000)+'\ntitle='+name
  })
  await mkdir(output,{recursive:true})
  await writeFile(chapterFile,';FFMETADATA1\n'+entries.join('\n')+'\n')
  await prepareTitles()
  const intermediate=cache+'/master.partial.mp4'
  await encode(['-filter_complex_threads','6','-i',cache+'/plate.mp4','-framerate',String(frameRate),'-start_number','0',
    '-i',titles+'/element-%04d.png','-i',soundtrack,'-f','ffmetadata','-i',chapterFile,
    '-filter_complex',compose,'-map','[v]','-map','2:a:0','-map_chapters','3',
    '-c:v','libx264','-preset','slow','-threads','12','-crf','14','-g','120','-profile:v','high','-level:v','4.2',
    '-maxrate','58M','-bufsize','78M','-x264-params','aq-mode=3:aq-strength=0.82:deblock=-1,-1',
    '-c:a','aac','-b:a','256k',...delivery,intermediate],'master')
  await verify(intermediate,frameRate)
  await rename(intermediate,master)
}

async function mobile(){
  const intermediate=cache+'/phone.partial.mp4'
  for(const pass of [1,2]){
    const args=['-i',master,...(pass===2?['-i',soundtrack]:[]),'-map','0:v:0','-vf','select=not(mod(n\\,2)),setpts=N/(30*TB)','-r','30',
      '-c:v','libx264','-threads','12','-preset','slow','-profile:v','high','-level:v','4.1','-g','60',
      '-b:v','4000k','-maxrate','7600k','-bufsize','11200k','-pass',String(pass),'-passlogfile',cache+'/phone',
      '-x264-params','aq-mode=3:aq-strength=0.82:ref=4:subme=9:deblock=-1,-1:zones=1560,1769,b=1.24']
    const tail=pass===1?['-an','-f','null','-']:['-map','1:a:0','-map_chapters','0','-c:a','aac','-b:a','160k',...delivery,intermediate]
    await encode([...args,...tail],'mobile'+pass)
    console.log('Mobile pass',pass)
  }
  await verify(intermediate,30)
  await rename(intermediate,phone)
}

if(process.argv.includes('--verify')){
  await verify(master,60)
  await verify(phone,30)
}else{
  if(!process.argv.includes('--mobile-only'))await finish()
  await mobile()
}
