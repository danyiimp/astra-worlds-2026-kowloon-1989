import {mkdir,readFile,rename,writeFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {frameRate} from '../film/cut.js'
const input='.cache/r3/plate.mp4'
const target='screenshots_r3'
const frames=[
  [87,'district_at_dusk'],
  [481,'settlement_1950'],
  [812,'concrete_and_bamboo'],
  [1454,'south_frontage'],
  [1664,'market_descent'],
  [1758,'umbrellas'],
  [2007,'lantern_maker'],
  [2208,'goldfish'],
  [2367,'herbalist'],
  [2627,'arcade'],
  [2907,'across_the_lane'],
  [3076,'supper'],
  [3344,'darkroom'],
  [3688,'mahjong'],
  [3932,'back_office'],
  [4598,'kwong_ming_street'],
  [5092,'tin_hau'],
  [5423,'roof_stair'],
  [5781,'kai_tak'],
  [6019,'nightfall'],
  [6258,'vacant_flat'],
  [6341,'demolition'],
  [6614,'clearance'],
  [6812,'yamen'],
  [7047,'park_1995'],
  [7184,'pavilion']
]
const out='.cache/r3/stills'
await mkdir(out,{recursive:true})
await mkdir(target,{recursive:true})
const manifest=[]
for(const [i,[frame,label]] of frames.entries()){
  const time=frame/frameRate
  const name=String(i+1).padStart(2,'0')+'_'+label+'.png'
  const path=target+'/'+name,tmp=out+'/'+name
  execFileSync('ffmpeg',['-hide_banner','-nostdin','-v','error','-y','-threads','4','-filter_threads','3','-ss',String(time),'-i',input,
    '-map','0:v:0','-frames:v','1','-vf','scale=1920:1080:in_color_matrix=bt709:out_range=pc:flags=lanczos+accurate_rnd+full_chroma_int,format=rgb24',
    '-compression_level','5','-update','1',tmp])
  const data=await readFile(tmp)
  if(data.readUInt32BE(16)!==1920||data.readUInt32BE(20)!==1080||data[25]!==2)throw Error('Incorrect still '+name)
  await rename(tmp,path)
  manifest.push({frame,time,path,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')})
  console.log(frame,path)
}
await mkdir('output',{recursive:true})
await writeFile('output/stills_r3.json',JSON.stringify(manifest,null,2)+'\n')
