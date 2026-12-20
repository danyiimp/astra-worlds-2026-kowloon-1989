import { openBrowser } from './browser.mjs'
import { writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'

const custom=process.argv.slice(2)
const plates=[
  '0=m1_alley_bottom',
  '64.15=m2_stairwell_shaft',
  '92.4=m3_rooftop_golden_hour',
  '120.5=m4_747_flyover',
  '131.03=m5_final_hero'
]
const argv=custom.length?custom:plates
const width=Number(process.env.WIDTH??1920),height=width*9/16
const origin=process.env.SITE??'http://127.0.0.1:5189/'
const out=process.env.OUT??(custom.length?'output/playwright':'screenshots')
if(!['127.0.0.1','localhost'].includes(new URL(origin).hostname))throw Error('Loopback preview required')
if(!custom.length&&width!==1920)throw Error('1920×1080 required for stills')
const browser=await openBrowser()
try{
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
  const errors=[]
  page.on('console',msg=>{
    if(['warning','error'].includes(msg.type()))console.log(msg.type(),msg.text().slice(0,2000))
    if(msg.type()==='error')errors.push(msg.text())
  })
  page.on('pageerror',err=>{errors.push(err.message);console.error(err.stack)})
  await page.goto(origin+'?round=1&capture',{waitUntil:'load',timeout:150000})
  if(errors.length)throw Error(errors[0])
  await page.waitForFunction(()=>window.kowloon, null,{timeout:35000})
  await mkdir(out,{recursive:true})
  for(const arg of argv){
    const [ts,name]=arg.split('=')
    const t=Number(ts)
    const status=await page.evaluate(({t,show,hero})=>{
      const {state,camera}=window.inspectWorld
      state.free=hero
      if(hero){
        camera.position.set(-67,40,70)
        camera.fov=41
        camera.lookAt(-66,42.5,-16)
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld()
      }
      window.kowloon.expose(t,Infinity,show)
      return window.kowloon.status()
    },{t,show:!!process.env.TITLE,hero:name==='m5_final_hero'})
    if(status.webgl!==0)throw Error('WebGL '+status.webgl)
    if(errors.length)throw Error(errors[0])
    console.log(JSON.stringify(status))
    await page.screenshot({path:path.join(out,(name??'t'+ts)+'.png'),timeout:60000})
    if(process.env.POSTER&&t===0)await page.screenshot({path:'public/opening.jpg',type:'jpeg',quality:94})
  }
  if(errors.length)throw Error(errors[0])
}finally{await browser.close()}
