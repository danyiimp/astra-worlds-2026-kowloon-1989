import { Batch, group, basic } from './geometry.js'
import { rand, pi } from '../worldState.js'
import { paint } from './textures.js'
import { clothesline } from './domestic.js'
import { acUnit } from './fixtures.js'

function enamel(text,vertical,i){
  const tone=['#c62a16','#d4c398','#113b44','#437365','#91371b'][i%5]
  const ink=['#ffda79','#6c1918','#e6f4f4','#ffcb86','#f9d79c'][i%5]
  const map=paint(vertical?224:800,vertical?800:224,(ctx,w,h)=>{
    ctx.fillStyle=tone;ctx.fillRect(0,0,w,h)
    ctx.strokeStyle=ink;ctx.lineWidth=4;ctx.strokeRect(12,12,w-24,h-24)
    ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.font='900 151px "Kaiti TC","Songti TC","PingFang TC",sans-serif'
    ctx.fillStyle=ink
    const n=text.length
    Array.from(text).forEach((ch,j)=>{
      const u=(j+.5)/n
      ctx.fillText(ch,vertical?w*.5:41+u*(w-82),vertical?44+u*(h-82):h*.525)
    })
  })
  return basic(0xffe6c6,i%2?1.091:1.55,{map})
}

function storefront(b,w,c,rng,signs){
  b.box('concrete',0,1.58,.087,w-.017,3.187,.237,c)
  for(const s of [-1,1]){
    const x=s*w*.244
    b.box('shutter',x,1.226,.202,w*.459,2.503,.242,rng.pick([0xbdcabd,0x535756,0x727c70,0xb7af97]))
    b.box('wood',x,2.778,.396,w*.49,.643,.256,0x654e3a)
    b.panel(rng.pick(signs.horizontal),x,2.774,.527,w*.45,.567,0xffffff)
    b.box('sheet',x,2.412,.863,w*.486,.079,1.37,c,[.162,0,0])
    b.box('metal',x,2.298,1.54,w*.479,.102,.069,0x453e37)
    b.box('stucco',s*w*.49,1.439,.222,.237,2.955,.498,c)
    if(rng()<.23){
      b.box('dark',x,1.013,.354,w*.409,2.114,.061)
      b.panel(rng.pick(b.materials.rooms),x,1.138,.393,w*.38,1.796,0xdf9a46)
      for(let j=0;j<7;j++)b.box('iron',x+w*.06*(j-3),1.167,.436,.034,1.87,.031)
    }
  }
  if(rng()<.49){
    const x=w*.361
    b.box('iron',x,5.537,1.394,1.07,3.551,.258)
    b.panel(rng.pick(signs.vertical),x,5.541,1.528,.993,3.421)
    for(const dy of [-1,1])b.box('iron',x,5.52+dy*1.214,.65,.082,.083,1.43)
  }
}

function windowBay(b,x,y,z,w,h,rng){
  const paint=rng.pick([0x7e7460,0x547068,0x978c78,0x727667,0x795742])
  const lit=rng()<.251
  b.box('iron',x,y,z,w+.093,h+.152,.116)
  b.panel(rng.pick(b.materials.rooms),x,y,z+.064,w,h,
    lit?rng.pick([0xffab59,0xffd690,0x97e2df,0xeccd8e]):rng.pick([0x2a3338,0x3f3d37,0x4c514d,0x233434,0x1d1a18]))
  b.box('concrete',x,y-h*.5-.088,z+.19,w+.149,.136,.54,0xadada1)
  for(let i=0;i<5;i++)b.box('paint',x+w*(i*.25-.5),y,z+.123,.046,h+.053,.089,paint)
  b.box('paint',x,y+.227*h,z+.117,w,.043,.071,paint)
  if(rng()<.653){
    const d=rng(.475,.981),P=z+d
    b.box('metal',x,y-.5*h-.063,z+d*.52,w+.187,.105,d,paint)
    b.box('sheet',x,y+.5*h+.119,z+d*.541,w+.245,.079,d+.178,paint,[.169,0,0])
    for(let i=0;i<12;i++)b.box('iron',x+(w+.097)*(i/11-.5),y,P,.018,h,.016)
    for(const j of [-1,0,1])b.box('iron',x,y+j*h*.379,P,w+.151,.026,.035)
    for(const s of [-1,1])b.box('iron',x+s*w*.5,y,z+d*.5,.035,.038,d)
    if(rng()<.356)clothesline(b,[x-w*.49,y+h*.291,P+.081],[x+w*.49,y+h*.326,P+.109],.09,rng.int(3,5),rng)
  }
  if(rng()<.487)acUnit(b,x+rng(-.289,.279)*w,y-h*.5-.417,z+.313,rng(.64,.913),false)
}

function face(b,edge,signs,rng){
  const {center,side,width:w,y:height}=edge
  const floors=height<39.65?13:14
  const step=(height-3.117)/(floors-1)
  const c=rng.pick([0xb0a280,0xe3cea3,0x7aa498,0x9dabaa,0x9c9081,0xc0ad8e,0x798986])
  const stucco=rng.pick(['stucco','concrete','concrete'])
  const bays=rng.int(2,3)
  const protrusion=rng(.082,.573)
  b.frame(center,[0,side*pi*.5,0],()=>{
    storefront(b,w,c,rng,signs)
    for(let i=1;i<floors;i++){
      const y=3.117+(i-.5)*step
      const d=protrusion+rng(.024,.283)
      b.box(stucco,0,y,d*.498,w-.018,step+.011,d,c)
      b.box('concrete',0,y-step*.5+.074,d*.637,w-.028,.156,d+.365,0x908679)
      const n=rng()<.823?bays:5-bays
      const width=(w-.241)/n
      for(let j=0;j<n;j++){
        const X=width*(j+.5-n*.5)
        windowBay(b,X,y+.199+rng(-.098,.097),d+.045,width*rng(.731,.94),rng(1.379,1.684),rng)
      }
    }
    for(const s of [-1,1]){
      const x=s*(w*.5-.178),z=protrusion+.474
      b.box('concrete',x,height*.5,z-.356,.173,height,.67,0x7a736d)
      for(const q of [-1,1]){
        b.rod(q<0?'pvc':'metal',[x+.061*q,.04,z],[x+.061*q,height+.137,z],q>0?.068:.046,0x929184,8)
      }
      for(let i=1;i<floors;i++)b.box('iron',x,3.346+(i-1)*step,z,.332,.067,.196)
    }
    for(let i=0;i<4;i++){
      const y=rng(5,36)
      b.sag('rubber',[-w*.49,y,1.71],[w*.49,y+rng(-.214,.218),1.727],rng(.229,.817),rng(.016,.039),0xffffff,12)
    }
  })
}

function kerb(b,side,center,length){
  b.frame(center,[0,side*pi*.5,0],()=>{
    b.box('concrete',0,-.071,2.331,length+8.41,.131,4.658,0x8e897e)
    b.box('ground',0,-.159,9.854,length+16,.062,10.36,0x545353)
    b.box('paint',0,-.117,4.843,length,.011,.079,0xcf991c)
    for(let k=0;k<length/6;k++)b.box('flat',-length*.5+3+6*k,-.119,8.799,3.215,.011,.154,0xcac1aa)
    for(let x=-length*.5+5;x<length*.5;x+=16.3){
      b.cyl('iron',x,2.824,4.13,.089,5.678,0xffffff,null,12,.14)
      b.curve('iron',[[x,5.644,4.13],[x,6.16,4.19],[x,6.337,4.416],[x,6.371,5.154]],.079,0xffffff,11)
      b.box('metal',x,6.291,5.387,.362,.266,.871,0x897761)
      b.panel('glow',x,6.147,5.394,.284,.783,0xff9543,0,pi/2)
      if(x+16.3>=length*.5)continue
      for(let j=0;j<3;j++)b.sag('rubber',[x,5.116+j*.112,4.13],[x+16.3,5.116+j*.112,4.13],.74+j*.17,.019)
    }
  })
}

export function buildPerimeter(state,m,edges){
  const districts=[
    [0,[0,0,38],210],[2,[0,0,-82],210],[-1,[-105,0,-22],120],[1,[105,0,-22],120]
  ]
  const base=group(state.regions.roof)
  const blocks=new Map()
  const signs={horizontal:[],vertical:[]}
  const ground=new Batch(base,m,'Kowloon ground',false)
  ground.box('concrete',0,-.339,-22,720,.201,720,0x62584d)
  for(const d of districts)kerb(ground,...d)
  ground.finish()
  const load=(side)=>{
    if(!signs.horizontal.length){
      const names=['廣記五金','大華麵家','光明理髮','龍津茶室','無痛脫牙','香港涼茶','街坊藥房','天成餅家']
      for(const [i,name] of names.entries()){
        signs.horizontal.push(enamel(name,false,i))
        signs.vertical.push(enamel(name,true,i+3))
      }
    }
    const root=group(base)
    let k=0
    const rng=rand(9116+side)
    for(const edge of edges.filter(e=>e.side===side)){
      const b=new Batch(root,m,'cantilever '+side+' '+k++,true)
      face(b,edge,signs,rng)
      b.finish()
    }
    blocks.set(side,root)
  }
  state.update((t,camera)=>{
    base.visible=state.free&&state.regions.roof.visible
    if(!base.visible)return
    const {x,z}=camera.position
    for(const [side] of districts){
      const visible=side===0?z>32:side===2?z< -76:side*x>98
      if(visible&&!blocks.has(side))load(side)
      if(blocks.has(side))blocks.get(side).visible=visible
    }
  })
}
