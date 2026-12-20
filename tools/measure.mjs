import { openBrowser } from './browser.mjs'
const browser=await openBrowser()
const width=Number(process.env.WIDTH??1920)
const seconds=Number(process.env.SECONDS_PER_SAMPLE??4)
const site=process.env.SITE??'http://127.0.0.1:5189/'
if(!['127.0.0.1','localhost'].includes(new URL(site).hostname))throw Error('Loopback preview required')
const args=process.argv.slice(2)
try{
  const page=await browser.newPage({viewport:{width,height:width*9/16},deviceScaleFactor:1})
  const errors=[],warnings=[]
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text()); if(m.type()==='warning')warnings.push(m.text())})
  page.on('pageerror',err=>errors.push(err.message))
  await page.goto(site+'?time='+(args[0]??0),{timeout:90000})
  await page.waitForFunction(()=>window.kowloon,null,{timeout:35000})
  await page.waitForFunction(()=>window.kowloon.status().sound?.context==='running',null,{timeout:40000})
  const info=await page.evaluate(()=>window.kowloon.status())
  console.log(browser.version(),info.gpu,info.size)
  for(const sample of args){
    const sampleData=await page.evaluate(async({start,seconds})=>{
      const app=window.kowloon
      app.render(start)
      const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
      let a=await frame(),b=a
      while(b-a<800)b=await frame()
      const initial=app.status()
      const deltas=[]
      a=b
      while(b-a<seconds*1000){
        const c=await frame()
        deltas.push(c-b);b=c
      }
      const end=app.status()
      const sorted=deltas.slice().sort((x,y)=>x-y)
      return {from:initial.t.toFixed(2),to:end.t.toFixed(2),frames:deltas.length,ms:Math.round(b-a),fps:+(1000*deltas.length/(b-a)).toFixed(2),p95_ms:+sorted[Math.floor(sorted.length*.95)].toFixed(2),draws:end.calls,triangles:end.triangles,webgl:[initial.webgl,end.webgl]}
    },{start:Number(sample),seconds})
    if(sampleData.webgl.some(Boolean))errors.push('WebGL '+sampleData.webgl.join(','))
    console.log(JSON.stringify(sampleData))
  }
  console.log('console errors:',errors.length,'warnings:',warnings.length)
  if(errors.length||warnings.length)console.log([...errors,...warnings].slice(0,4))
  if(errors.length)process.exitCode=1
}finally{await browser.close()}
