import { mkdir,readFile,rename,writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { frameRate } from '../src/camera/sequence.js'

const file='demo/demo_r2.mp4'
const target='screenshots_r2'
const plates=[
  [144,'01_panorama_1989'],
  [510,'02_settlement_1950'],
  [882,'03_building_up_1970'],
  [1908,'04_kwong_ming_street'],
  [3456,'05_rooftops_at_sunset'],
  [4026,'06_nightfall']
]
const cache='.cache/r2/stills'
await mkdir(cache,{recursive:true})
await mkdir(target,{recursive:true})
const manifest=[]
for(const [frame,name] of plates){
  const time=frame/frameRate
  const path=target+'/'+name+'.png'
  const temp=cache+'/'+name+'.png'
  execFileSync('ffmpeg',['-hide_banner','-v','error','-y','-threads','6','-ss',String(time),'-i',file,
    '-map','0:v:0','-frames:v','1','-vf','scale=iw:ih:in_color_matrix=bt709:out_range=pc:flags=lanczos+accurate_rnd,format=rgb24',
    '-compression_level','5','-update','1',temp])
  const data=await readFile(temp)
  if(data.readUInt32BE(16)!==1920||data.readUInt32BE(20)!==1080||data[25]!==2)throw Error('Incorrect still '+name)
  await rename(temp,path)
  manifest.push({frame,time,path,bytes:data.length})
  console.log(path,frame,time,data.length)
}
await writeFile(cache+'/frames.json',JSON.stringify(manifest,null,2))
