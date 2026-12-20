import {mkdir,readFile,writeFile,rename,stat,open} from 'node:fs/promises'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {createHash} from 'node:crypto'
import {chapters,duration,frameRate} from '../film/cut.js'

const cache='.cache/r3'
const master='demo/demo_r3.mp4'
const mobile='demo/demo_r3_mobile.mp4'
const plate=cache+'/plate.mp4',score=cache+'/windows.wav'
const chapterFile=cache+'/chapters.txt'
const common=[
  '-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv',
  '-video_track_timescale','60000','-movflags','+faststart','-tag:v','avc1',
  '-metadata','title=Kowloon Walled City · 九龍城寨 · 1950–1995',
  '-metadata','comment=A city of windows. An artistic reconstruction of Hong Kong. Rooms and people are imagined.',
  '-metadata:s:a:0','language=zho'
]
const force=chapters.map(k=>k[0]).join(',')
const composite=[
  '[0:v]scale=1920:1080:flags=lanczos+accurate_rnd+full_chroma_int:in_color_matrix=bt709:out_color_matrix=bt709,format=yuv444p[picture]',
  '[1:v]scale=1920:1080:flags=bicubic+accurate_rnd:in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuva444p[graphics]',
  '[picture][graphics]overlay=format=yuv444:alpha=straight:shortest=1,scale=iw:ih:flags=lanczos+accurate_rnd:in_color_matrix=bt709:out_color_matrix=bt709,format=yuv420p,setsar=1[v]'
].join(';')

async function encode(args,stage){
  const ff=spawn('ffmpeg',['-hide_banner','-nostdin','-v','warning','-y','-progress',cache+'/'+stage+'.progress',...args],{stdio:['ignore','ignore','inherit']})
  console.log(stage,ff.pid)
  const [code]=await once(ff,'exit')
  if(code!==0)throw Error(stage+' failed with '+code)
}

function probe(file,args){
  return execFileSync('ffprobe',['-v','error',...args,file],{encoding:'utf8',maxBuffer:8000000})
}

async function hash(file){
  const sha=createHash('sha256')
  const input=await open(file)
  for await(const buf of input.createReadStream())sha.update(buf)
  return sha.digest('hex')
}

async function verify(file,fps){
  const meta=JSON.parse(probe(file,['-show_streams','-show_format','-show_chapters','-of','json']))
  const video=meta.streams.find(s=>s.codec_type==='video')
  const audio=meta.streams.find(s=>s.codec_type==='audio')
  const bytes=(await stat(file)).size
  const frames=fps*duration
  const streams=meta.streams.filter(s=>['video','audio'].includes(s.codec_type))
  if(streams.length!==2||video.codec_name!=='h264'||video.profile!=='High'||video.width!==1920||video.height!==1080||
    video.pix_fmt!=='yuv420p'||video.avg_frame_rate!==fps+'/1'||video.r_frame_rate!==fps+'/1'||
    video.color_space!=='bt709'||video.color_transfer!=='bt709'||video.color_primaries!=='bt709'||
    video.time_base!=='1/60000'||Number(video.nb_frames)!==frames||Number(video.start_time)!==0||
    Math.abs(Number(video.duration)-duration)>.0001||audio.codec_name!=='aac'||audio.channels!==2||
    Number(audio.sample_rate)!==48000||Math.abs(Number(audio.duration)-duration)>.001||Number(audio.start_time)!==0||
    meta.chapters.length!==chapters.length)throw Error('Incorrect export settings for '+file)
  if(fps===30&&(bytes<20000000||bytes>40000000))throw Error('Mobile file outside required size')
  for(const [i,[start,title]] of chapters.entries()){
    if(Math.abs(meta.chapters[i].start_time-start)>.00001||meta.chapters[i].tags.title!==title)throw Error('Chapter '+i+' mismatch')
  }
  const pts=probe(file,['-select_streams','v:0','-show_entries','packet=pts','-of','csv=p=0']).trim().split('\n').map(Number).sort((a,b)=>a-b)
  if(pts.length!==frames||pts.some((v,i)=>v!==i*60000/fps))throw Error('Discontinuous frames in '+file)
  execFileSync('ffmpeg',['-threads','8','-v','error','-xerror','-nostdin','-i',file,'-map','0:v:0','-map','0:a:0','-f','null','-'],{stdio:['ignore','ignore','inherit']})
  const result={bytes,duration,frames,fps,width:video.width,height:video.height,codec:video.codec_name,profile:video.profile,pixelFormat:video.pix_fmt,colorSpace:video.color_space,audio:audio.codec_name,sampleRate:audio.sample_rate,channels:audio.channels,chapters:meta.chapters.length,timeBase:video.time_base,continuousPTS:true,decoded:true,sha256:await hash(file)}
  console.log(file,JSON.stringify(result))
  return result
}

async function prepare(){
  await mkdir('demo',{recursive:true})
  const capture=JSON.parse(await readFile(cache+'/plate.json','utf8'))
  if(capture.frames!==frameRate*duration||capture.errors.length||capture.bytes!==(await stat(plate)).size)throw Error('Incomplete picture')
  const scan=()=>execFileSync('python3',['r3/tools/check-titles.py',String(duration*frameRate)],{encoding:'utf8'}).trim()
  const faulty=scan()
  if(faulty){
    console.log('Re-rendering frames',faulty)
    execFileSync('sh',['r3/tools/titles.sh',faulty],{stdio:'inherit'})
    if(scan())throw Error('Incorrect title coverage')
  }
  const entries=chapters.map(([at,name],i)=>{
    const end=chapters[i+1]?.[0]??duration
    return '[CHAPTER]\nTIMEBASE=1/1000\nSTART='+Math.round(at*1000)+'\nEND='+Math.round(end*1000)+'\ntitle='+name
  })
  await writeFile(chapterFile,';FFMETADATA1\n'+entries.join('\n')+'\n')
}

async function finish(){
  await prepare()
  const intermediate=cache+'/feature.partial.mp4'
  await encode(['-filter_complex_threads','6','-threads','6','-i',plate,'-framerate',String(frameRate),'-start_number','0',
    '-i',cache+'/titles/element-%04d.png','-i',score,'-f','ffmetadata','-i',chapterFile,
    '-filter_complex',composite,'-map','[v]','-map','2:a:0','-map_chapters','3',
    '-c:v','libx264','-preset','slow','-threads','12','-crf','14','-g','120','-profile:v','high','-level:v','4.2',
    '-force_key_frames',force,'-maxrate','58M','-bufsize','76M','-x264-params','aq-mode=3:aq-strength=0.82:ref=4:deblock=-1,-1',
    '-c:a','aac','-b:a','256k',...common,intermediate],'master')
  const report=await verify(intermediate,frameRate)
  await rename(intermediate,master)
  return report
}

async function phone(){
  const intermediate=cache+'/mobile.partial.mp4'
  for(const pass of [1,2]){
    const args=['-threads','6','-i',master,...(pass===2?['-i',score]:[]),'-map','0:v:0','-vf','select=not(mod(n\\,2)),setpts=N/(30*TB)','-r','30',
      '-c:v','libx264','-threads','12','-preset','slower','-profile:v','high','-level:v','4.1','-g','60',
      '-b:v','2350k','-maxrate','5500k','-bufsize','8200k','-pass',String(pass),'-passlogfile',cache+'/phone',
      '-force_key_frames',force,'-x264-params','aq-mode=3:aq-strength=0.799:ref=4:subme=10:bframes=6:deblock=-1,-1:qcomp=0.68']
    const tail=pass===1?['-an','-f','null','-']:['-map','1:a:0','-map_chapters','0','-c:a','aac','-b:a','144k',...common,intermediate]
    await encode([...args,...tail],'mobile'+pass)
    console.log('Mobile pass',pass)
  }
  const report=await verify(intermediate,30)
  await rename(intermediate,mobile)
  return report
}

const readOnly=process.argv.includes('--verify')
const feature=readOnly||process.argv.includes('--mobile-only')?await verify(master,60):await finish()
const compact=readOnly?await verify(mobile,30):await phone()
await mkdir('output',{recursive:true})
await writeFile('output/media_r3.json',JSON.stringify({master:{file:master,...feature},mobile:{file:mobile,...compact},chapters},null,2)+'\n')
