import { Color, DoubleSide } from 'three'
import { pi, rand, TAU } from '../worldState.js'
import { paint } from './textures.js'
import { basic, face, solid } from './geometry.js'
import { light, flicker } from '../lighting/lightingRig.js'

const inks={
  jade:['#07342d','#19ffad','#eaffdf',0x45ffb3],
  pearl:['#f6edd1','#141a1d','#b8101c',0xffdaae],
  red:['#650712','#ff1224','#ffd87d',0xff2736],
  ivory:['#e8e9dc','#ca0017','#0941ab',0xffd5cd],
  azure:['#061f44','#70efff','#ffecda',0x30ddff],
  gold:['#401209','#ffb43c','#ffead2',0xff8e26],
  pink:['#4b0d27','#ff5088','#ffcb8f',0xff3262],
  cinnabar:['#aa2111','#ffeaa4','#ffcb41',0xff5523],
  jadePaper:['#f4ecc7','#104a3f','#a11013',0xe8c785]
}
const signCache=new Map()
const font='"PingFang TC","Heiti TC","Noto Sans CJK TC","Microsoft JhengHei",sans-serif'
const brush='"Kaiti TC","STKaiti","BiauKai","Songti TC",'+font

function typography(text,latin,theme,aspect,vertical,neon,hand=false){
  const key=[text,latin,theme,aspect,vertical,neon,hand].join('/')
  if(signCache.has(key))return signCache.get(key)
  const [bg,ink,trim]=inks[theme],rng=rand(117+text.charCodeAt(0))
  const w=Math.round(aspect<1?1024*aspect:1024),h=Math.round(aspect<1?1024:1024/aspect)
  const map=paint(w,h,ctx=>{
    const d=Math.min(w,h)
    ctx.fillStyle=neon?'#100f11':bg
    ctx.fillRect(0,0,w,h)
    ctx.strokeStyle=trim
    ctx.lineWidth=d*.024
    ctx.strokeRect(d*.048,d*.048,w-d*.096,h-d*.096)
    if(!neon){
      ctx.lineWidth=d*.009
      ctx.strokeRect(d*.084,d*.084,w-d*.168,h-d*.168)
    }
    const letters=Array.from(text)
    const length=letters.length
    const cap=latin?(vertical?.36:.19):0
    const colWidth=vertical?w*.84:w*.9/length
    const rowHeight=vertical?(h-d*(cap+.18))/length:h*(.86-cap)
    const size=Math.min(colWidth*.98,rowHeight*.97)
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    ctx.font=(hand?'900 ':'800 ')+size+'px '+(hand?brush:font)
    letters.forEach((letter,i)=>{
      const x=vertical?w/2:w*.05+colWidth*(i+.5)
      const y=vertical?d*.09+rowHeight*(i+.52):h*(.53-cap*.5)
      if(neon){
        ctx.strokeStyle=ink
        ctx.lineWidth=size*.024
        ctx.shadowColor=ink;ctx.shadowBlur=size*.091
        ctx.strokeText(letter,x,y)
        ctx.shadowBlur=size*.041
        ctx.lineWidth=size*.016
        ctx.strokeStyle=theme==='red'?'#ff8b67':theme==='jade'?'#7bffed':'#ffdcac'
        ctx.strokeText(letter,x,y)
        ctx.shadowBlur=0
      }else{
        ctx.fillStyle=ink
        ctx.fillText(letter,x,y)
      }
    })
    if(latin){
      ctx.fillStyle=trim
      ctx.font='bold '+Math.min(d*.127,w*1.35/latin.length)+'px Arial,sans-serif'
      ctx.letterSpacing=d*.008+'px'
      ctx.fillText(latin,w*.5,h-d*(vertical?.235:.185),w*.84)
    }
    for(let i=0;i<1500;i++){
      ctx.fillStyle='rgba(12,9,4,'+rng(0,.27)+')'
      ctx.fillRect(rng(0,w),rng(0,h),rng(.25,2.4),rng(.4,2.4))
    }
    for(let i=0;i<45;i++){
      ctx.fillStyle='rgba(47,22,2,'+rng(0,.09)+')'
      ctx.fillRect(rng(0,w),0,rng(.3,5),rng(0,h))
    }
    const gradient=ctx.createRadialGradient(w/2,h/2,.01,w/2,h/2,Math.hypot(w,h)*.52)
    gradient.addColorStop(0,'#0000')
    gradient.addColorStop(.8,'#180b071b')
    gradient.addColorStop(1,'#0d0a064d')
    ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h)
    for(const x of [.026*d,w-.026*d])for(const y of [.028*d,h-.028*d]){
      ctx.fillStyle='#242117'
      ctx.beginPath();ctx.arc(x,y,d*.012,0,TAU);ctx.fill()
    }
  })
  signCache.set(key,map)
  return map
}

export function print(b,text,x,y,z,w,h,theme='pearl',ry=0,latin='',lit=.04,hand=false){
  const map=typography(text,latin,theme,w/h,h>w,false,hand)
  const mat=solid(0xf7eed9,.58,.08,{map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:lit})
  const obj=face(b.parent,mat,x,y,z,w,h,ry)
  return obj
}

export function sign(b,state,{text,latin='',x,y,z,w,h,ry=0,theme='red',power=2,neon=false,hand=false,bulb=1.6}){
  const map=typography(text,latin,theme,w/h,h>w,neon,hand)
  const mat=solid(0x605854,.69,.01,{map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:power*(neon?.57:.84),side:DoubleSide})
  const d=.135
  b.frame([x,y,z],[0,ry,0],()=>{
    b.box('metal',0,0,0,w+.058,h+.058,d,0x775f4d)
    for(const t of [-1,1]){
      b.box('steel',t*(w*.5+.014),0,0,.022,h+.035,d+.019,0x95816f)
      b.box('steel',0,t*(h*.5+.014),0,w+.045,.022,d+.019,0xb0926b)
    }
  })
  for(const s of [-1,1]){
    face(b.parent,mat,x+s*.071*Math.sin(ry),y,z+s*.071*Math.cos(ry),w,h,ry+(s===1?0:pi))
  }
  if(bulb)light(state,[x+.18*Math.sin(ry),y,z+.18*Math.cos(ry)],inks[theme][3],bulb,3.8,.23)
  return mat
}

export function fluorescent(b,state,x,y,z,width=1.35,angle=0,color=0xc9fff4,power=3.5,stutter=.47){
  const mat=basic(color,7)
  const dx=Math.cos(angle)*width/2,dz=-Math.sin(angle)*width/2
  b.box('metal',x,y+.055,z,width+.09,.052,.13,0xcac8c0,[0,angle,0])
  for(const s of [-1,1])b.box('pvc',x+s*dx,y,z+s*dz,.05,.092,.102,0xdbddca,[0,angle,0])
  const part=new b.constructor(b.parent,b.materials,'fluorescent',false)
  part.rod(mat,[x-dx,y,z-dz],[x+dx,y,z+dz],.024,0xffffff,12)
  part.finish()
  light(state,[x,y-.21,z],color,power,5.8,stutter)
  const base=new Color(color)
  state.update(t=>{mat.userData.vertexVariant.color.copy(base).multiplyScalar(5.3*(1-stutter+stutter*flicker(t,z*2.71+x)))})
}

export function poster(b,title,x,y,z,w,h,ry=0,variant=0,tilt=0){
  const rng=rand(229+variant*71)
  const map=paint(320,480,(ctx,W,H)=>{
    ctx.fillStyle=['#e1cda8','#b9cebb','#dab265','#e2d6c6'][variant%4]
    ctx.fillRect(0,0,W,H)
    ctx.fillStyle=variant%3===0?'#802817':'#253536'
    ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.font='900 62px '+brush
    ctx.fillText(title,160,63,295)
    ctx.fillRect(16,111,288,4)
    for(let i=0;i<8;i++){
      ctx.font=(i===0?'bold 25':'21')+'px '+font
      const notices=[
        ['龍津路近街市','兩房一廳','獨立廚房與浴室','水電齊備','交通方便','有意請親臨洽談','每日早上九時','至晚上八時'],
        ['光明街麵家','誠聘熟手師傅','全職或半日均可','包兩餐及住宿','月薪面議','有意者請親臨','光明街十二號','陳先生洽'],
        ['九龍城寨街坊會','清潔街道','愛護公物','切勿隨地棄置垃圾','請各住戶合作','保持樓梯暢通','注意防火','街坊會謹啟'],
        ['牙科診所','洗牙補牙','無痛脫牙','鑲配假牙','每日應診時間','早上九時正','至下午六時正','星期日休息']
      ]
      const text=notices[title==='牙科'?3:title==='招工'?1:title==='出租'?0:2][i]
      ctx.fillText(text,160,148+i*32,280)
    }
    ctx.font='bold 31px Arial';ctx.fillText('3 - '+rng.int(212000,999999),160,432)
    for(let i=0;i<2500;i++){
      ctx.fillStyle='rgba(41,32,14,'+rng(.05,.4)+')'
      ctx.fillRect(rng(0,320),rng(0,480),rng(1,4),rng(1,3))
    }
    for(let i=0;i<60;i++)ctx.clearRect(rng(0,320),480-rng(1,14),rng(1,18),16)
  })
  const mat=solid(0xffffff,.89,0,{map,alphaTest:.5})
  const obj=face(b.parent,mat,x,y,z,w,h,ry)
  obj.rotateZ(tilt)
}
