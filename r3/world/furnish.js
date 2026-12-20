import {Batch,group,solid,face} from '../../src/world/geometry.js'
import {paint} from '../../src/world/textures.js'
import {pi,TAU,rand} from '../../src/worldState.js'

import {light} from '../../src/lighting/lightingRig.js'
import {steam,beamLight} from '../../src/lighting/atmosphere.js'
import {actor} from './people.js'

export const brush='"Kaiti TC","Songti TC","PingFang TC",serif'
export const song='"Songti TC","PingFang TC","Noto Serif CJK TC",serif'
export const palette=[0xac453e,0x2b7061,0x2d4556,0xc0ad8e,0xc78741,0x9a675c,0x483e35,0xefd6a4,0x47654c,0x656571]

export function roomKit(state,m,root,room){
  const b=new Batch(root,m,room.name),r=rand(room.index*61594+room.hand*223+68)
  const blocks=[],uses=[],spots=[]
  const block=(x,z,w,d)=>blocks.push([x-w*.5,z-d*.5,x+w*.5,z+d*.5])
  const resident=opts=>{
    const model=actor(state,root,m,opts)
    block(opts.x,opts.z,.48,.46)
    return model
  }
  const lamp=(x,y,z,tint,power,range=4.5,fluctuation=0)=>light(state,room.point([x,y,z]),tint,power,range,fluctuation)
  const haze=(pos,w,h,color,n=12)=>steam(state,...room.point(pos),w,h,color,n,room.id)
  const beam=(from,to,cone,hue,intensity)=>beamLight(state,room.id,room.point(from),room.point(to),cone,hue,intensity)
  const use=(x,y,z,label,onUse,reset=()=>{})=>uses.push({pos:room.point([x,y,z]),label,onUse,reset})
  const spot=(from,to,color,power,angle=.91)=>spots.push({from:room.point(from),to:room.point(to),color,power,angle})
  const update=fn=>state.update((t,c)=>{if(root.visible)fn(t,c)})
  return {state,room,root,b,m,r,block,blocks,resident,lamp,haze,beam,use,uses,spots,spot,update}
}

export function table(ctx,x,z,w,d,h=.76,wood=0x9e643c,metal=false){
  const {b,block}=ctx
  block(x,z,w,d)
  const mat=metal?'metal':'wood'
  b.rounded(mat,x,h-.046,z,w,.089,d,.029,wood)
  b.box(mat,x,h-.134,z,w-.093,.133,d-.105,wood)
  for(const s of [-1,1])for(const q of [-1,1]){
    b.box(mat,x+s*(w*.5-.089),h*.49,z+q*(d*.5-.09),.069,h*.98,.068,wood)
    b.box('metal',x+s*(w*.5-.089),.035,z+q*(d*.5-.09),.074,.069,.073,0x493724)
  }
  b.panel('occlusion',x,.006,z,w*1.72,d*1.86,0xffffff,0,-pi/2)
}

export function seat(ctx,x,z,ry=0,style=0,color=0x83573c){
  const {b,block}=ctx
  block(x,z,.43,.423)
  b.frame([x,0,z],[0,ry,0],()=>{
    for(const s of [-1,1]){
      for(const q of [-1,1])b.beam(style?'wood':'paint',[s*.2,.016,q*.186],[s*.154,.416,q*.142],.045,.047,color)
      b.box('wood',s*.173,.212,0,.032,.031,.351,color)
      if(style)b.box('wood',s*.194,.655,-.196,.043,.531,.036,color,[-.072,0,0])
    }
    if(style){
      b.rounded('wood',0,.432,0,.455,.072,.428,.035,color)
      b.rounded('wood',0,.857,-.208,.45,.135,.037,.016,color)
      for(let j=-2;j<3;j++)b.box('wood',.066*j,.648,-.195,.021,.339,.022,color,[-.07,0,0])
    }else{
      b.cyl('paint',0,.418,0,.233,.061,color,null,20)
      b.cyl('vinyl',0,.453,0,.21,.036,color,null,20)
    }
    b.panel('occlusion',0,.009,0,.79,.74,0xffffff,0,-pi/2)
  })
}

export function dresser(ctx,x,z,w,d,h,ry=0,wood=0x815338,rows=3,columns=3){
  const {b,block}=ctx
  block(x,z,ry?d:w,ry?w:d)
  b.frame([x,0,z],[0,ry,0],()=>{
    b.box('wood',0,h*.5,0,w,h-.04,d,wood)
    b.box('wood',0,h-.021,0,w+.047,.043,d+.054,wood)
    b.box('wood',0,.046,0,w+.023,.09,d+.018,0x503926)
    for(let i=0;i<rows;i++)for(let j=0;j<columns;j++){
      const W=(w-.08)/columns,H=(h-.13)/rows,X=W*(j-(columns-1)/2),Y=.081+(i+.5)*H
      b.box('wood',X,Y,d/2+.011,W-.016,H-.016,.039,wood)
      b.box('steel',X,Y+.03,d/2+.037,Math.min(W*.48,.139),.014,.028,0xddb36b)
      b.cyl('metal',X,Y-.018,d/2+.043,.016,.034,0xc89c54,[pi/2,0,0])
    }
    b.panel('occlusion',0,.005,0,w*1.62,d*1.95,0xffffff,0,-pi/2)
  })
}

export function china(b,x,y,z,s=1,color=0xead8b2,liquid=0x673818){
  b.frame([x,y,z],[0,0,0],()=>{
    b.cyl('enamel',0,.046*s,0,.061*s,.093*s,color,null,23,.037*s)
    b.ring('paint',0,.093*s,0,.061*s,.004*s,0x395e79,[pi/2,0,0],24)
    b.cyl('flat',0,.09*s,0,.056*s,.002*s,liquid,null,21)
    for(const a of [.026,.067])b.cyl('enamel',0,a*s,0,(.039+a*.261)*s,.007*s,0x36557b,null,24)
    b.cyl('enamel',0,.006*s,0,.045*s,.012*s,color)
  })
}

export function bottle(b,x,y,z,s,col,filled=0xf6d8af){
  b.cyl('vinyl',x,y+.129*s,z,.076*s,.252*s,col,null,16)
  b.cyl('enamel',x,y+.271*s,z,.035*s,.039*s,col,null,16,.077*s)
  b.cyl('vinyl',x,y+.334*s,z,.031*s,.092*s,col,null,16)
  b.cyl('paint',x,y+.382*s,z,.035*s,.021*s,0xbf995e,null,16)
  b.cyl('flat',x,y+.122*s,z,.077*s,.101*s,filled,null,16)
  b.cyl('paint',x,y+.106*s,z,.078*s,.016*s,0xa3362e,null,16)
}

export function paper(b,x,y,z,rng,tilt=0,scale=1){
  const tint=rng.pick([0xe3d3ab,0xebd2a2,0xdccda4,0xe8c08f])
  b.frame([x,y,z],[0,tilt,0],()=>{
    b.box('flat',0,.005,0,.222*scale,.009,.308*scale,tint)
    b.box('paint',-.057*scale,.011,-.107*scale,.088*scale,.003,.021*scale,0xb04025)
    for(let j=0;j<16;j++){
      const w=rng(.081,.187)*scale
      b.box('flat',-.097*scale+w/2,.01,(-.072+j*.011)*scale,w,.002,.003*scale,0x453526)
    }
  })
}

export function picture(b,map,x,y,z,w,h,ry=0,lit=.051,trim=0x50301f,tilt=0){
  const material=solid(0xfff8e9,.85,.03,{map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:lit})
  b.box('wood',x,y,z,w+.055,h+.049,.031,trim,[0,ry,tilt,'YXZ'])
  const art=face(b.parent,material,x+.018*Math.sin(ry),y,z+.018*Math.cos(ry),w,h,ry)
  art.rotateZ(tilt)
  return art
}

export function illustration(seed,text='',mode='hills'){
  const r=rand(seed*2531+621)
  return paint(512,714,(c,w,h)=>{
    const mono=mode==='photo',poster=mode==='ad',cover=mode==='disc'
    const ink=mono?'#2a2520':r.pick(['#142f35','#344839','#244552','#7e372e'])
    const color=mono?'#514c4b':r.pick(['#b02a21','#ca6c34','#297064','#2e5258','#8d2a31'])
    const pale=mono?'#ded4be':'#e6d6ad'
    const top=mono?'#888888':r.pick(['#9bbab2','#e1b993','#e9c390','#dbd7b4','#668e94'])
    c.fillStyle=pale;c.fillRect(0,0,w,h)
    c.save();c.beginPath();c.rect(17,19,478,670);c.clip()
    const bg=c.createLinearGradient(0,0,0,580)
    bg.addColorStop(0,top);bg.addColorStop(.63,pale);bg.addColorStop(1,color)
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    const X=r(141,385)
    c.fillStyle=mono?'#d4cfc5':cover?color:'#bc3c2b'
    c.beginPath();c.arc(X,241,r(43,94),0,TAU);c.fill()
    for(let j=0;j<5;j++){
      c.globalAlpha=.16+j*.116
      c.fillStyle=ink;c.beginPath();c.moveTo(0,h)
      let y=392
      for(let x=0;x<=w+7;x+=4){
        y=y*.89+.11*(297+j*62+62*Math.sin(x*.021+seed+j)+r(-67,66))+r(-8,8)
        c.lineTo(x,y)
      }
      c.lineTo(w,h);c.fill()
    }
    if(mono||cover||poster){
      for(let j=0;j<25;j++){
        const w=r(16,54),x=r(0,500),y=r(286,577)
        c.fillStyle=ink;c.fillRect(x,y,w,700-y)
        c.fillRect(x+5,y-11,w*.39,11);c.fillRect(x+5,y-46,2,46)
        for(let l=y+5;l<641;l+=13)for(let k=x+3;k<x+w-5;k+=9){
          c.fillStyle=r()<.27?pale:'#0000006a';c.fillRect(k,l,5,7)
        }
      }
    }else{
      for(let k=0;k<8;k++){
        const x=r(0,430),y=r(476,601)
        c.fillStyle=ink;c.fillRect(x,y,38,19)
        c.beginPath();c.moveTo(x-9,y+3);c.lineTo(x+17,y-14);c.lineTo(x+46,y+3);c.fill()
        c.fillStyle=pale;c.fillRect(x+12,y+5,9,10)
      }
      for(let k=0;k<13;k++){
        const x=r(65,357),y=r(152,286)
        c.beginPath();c.moveTo(x-13,y);c.quadraticCurveTo(x-5,y-3,x,y+7);c.quadraticCurveTo(x+7,y-4,x+14,y);c.strokeStyle=ink;c.lineWidth=2;c.stroke()
      }
    }
    c.globalAlpha=1
    if(poster||cover){
      c.fillStyle=color;c.fillRect(0,523,512,180)
      c.fillStyle=pale;c.font='900 88px '+brush;c.textAlign='center'
      c.fillText(text,256,625,426)
      c.font='700 18px Georgia';c.fillText(cover?'H O N G   K O N G    •    S T E R E O':'香 港   ·   九 龍    一 九 八 九',256,664,390)
      c.fillStyle=color
      for(let i=0;i<4;i++)c.fillRect(19,31+i*11,474,4)
    }else if(!mono){
      c.fillStyle=ink;c.textAlign='center';c.font='900 57px '+brush
      Array.from(text).forEach((a,i)=>c.fillText(a,427,99+i*66))
      c.fillStyle='#be3024';c.fillRect(409,63+text.length*66,31,34)
      c.fillStyle=pale;c.font='23px '+brush;c.fillText('印',425,91+text.length*66)
    }
    c.restore()
    for(let k=0;k<12000;k++){
      c.fillStyle=r()>.5?'#5c32262d':'#fff4c333'
      c.fillRect(r(0,w),r(0,h),r(.51,2.4),r(1,3))
    }
  })
}

export function almanac(b,x,y,z,ry,day=15){
  const map=paint(360,505,(c,w,h)=>{
    c.fillStyle='#e7e0c6';c.fillRect(0,0,w,h)
    c.fillStyle='#ae281c';c.fillRect(0,0,w,85)
    c.textAlign='center';c.fillStyle='#fff4c4'
    c.font='700 37px '+song;c.fillText('一九八九年',180,55)
    c.fillStyle='#32352a';c.font='28px '+song;c.fillText('九 月     •     星 期 五',180,131)
    c.fillStyle='#b1261b';c.font='bold 225px Georgia';c.fillText(String(day),180,332)
    c.fillStyle='#32352a';c.font='34px '+brush;c.fillText('八月十六   秋',180,401)
    c.font='bold 23px Georgia';c.fillText('15  SEPTEMBER  1989',180,466)
    for(let j=0;j<2;j++){c.fillStyle='#292622';c.fillRect(43+j*261,9,12,17)}
  })
  picture(b,map,x,y,z,.389,.526,ry,.091,0x954129,-.034)
}

export function pendant(ctx,x,y,z,tint=0xfab267,radius=.291,shade=0x236657,power=5){
  const {b,lamp,spot,beam}=ctx
  b.cyl('paint',x,3.015,z,.077,.081,0x5b483e)
  b.rod('rubber',[x,y+.067,z],[x,3.031,z],.011)
  b.cyl('metal',x,y+.1,z,.061,.254,shade,null,28,radius)
  b.ring('enamel',x,y-.024,z,radius,.012,0xf5c584,[pi/2,0,0],36)
  b.cyl('light',x,y-.031,z,radius-.019,.015,tint,null,36)
  b.ball('glow',x,y-.047,z,.14,.141,.14,tint,null,18)
  b.cyl('paint',x,y+.235,z,.053,.133,0x383531)
  lamp(x,y-.182,z,tint,power*.677,4.36)
  spot([x,y-.13,z],[x,.38,z-.072],tint,power*2.39,1.083)
  beam([x,y-.125,z],[x,.251,z],1.034,tint,.099)
}

export function fan(ctx,x,h,z,rad=.53,controlled=false){
  const {b,root,m,update,use}=ctx
  b.rod('metal',[x,h,z],[x,3.05,z],.023,0x887763)
  b.cyl('metal',x,h+.064,z,.113,.18,0x817c68,null,19)
  b.cyl('enamel',x,h,z,.129,.054,0xf2e5b4,null,24)
  const spindle=group(root,[x,h-.044,z]),blades=new Batch(spindle,m,'sweep')
  for(let i=0;i<3;i++)blades.frame([0,0,0],[0,i*TAU/3,0],()=>{
    blades.rounded('paint',rad*.59,0,0,rad*.94,.032,.146,.016,0xb0a993,[.166,0,0])
    blades.box('metal',rad*.2,0,0,.14,.044,.061,0x473927)
  })
  blades.finish()
  let still=false
  update(t=>{if(!still||!ctx.state.walking)spindle.rotation.y=t*4.697})
  if(controlled)use(x,h-.41,z,()=>still?'Start the fan':'Stop the fan',()=>{still=!still},()=>{still=false})
}

export function flowerpot(b,x,y,z,size,r){
  const col=r.pick([0x95452f,0x796f51,0x48664c,0x8e552b])
  b.cyl('paint',x,y+.158*size,z,.191*size,.315*size,col,null,16,.122*size)
  b.cyl('paint',x,y+.292*size,z,.212*size,.052*size,col,null,16)
  b.cyl('flat',x,y+.32*size,z,.175*size,.015*size,0x463222)
  for(let i=0;i<24;i++){
    const a=2.398*i,L=r(.28,.65),dx=Math.sin(a)*size,dz=Math.cos(a)*size
    b.ball('cloth',x+dx*.185,y+(.361+L*.176)*size,z+dz*.185,size*.131,size*L,size*.038,r.pick([0x28482e,0x637439,0x365b28,0x74a04a]),[r(.18,1.436),a,0,'YXZ'],8)
  }
}

export function clock(b,x,y,z,ry=0,scale=.24){
  b.frame([x,y,z],[0,ry,0],()=>{
    b.cyl('wood',0,0,0,scale,.034,0x613a28,[pi/2,0,0],36)
    b.cyl('enamel',0,0,.023,scale*.917,.016,0xeee1c4,[pi/2,0,0],36)
    b.ring('steel',0,0,.033,scale*.92,.012,0xbf9a5d,null,36)
    for(let i=0;i<12;i++){
      const a=i*pi/6
      b.box('paint',scale*.77*Math.sin(a),scale*.77*Math.cos(a),.037,.013,.041,.005,0x22221e,[0,0,-a])
    }
    b.rod('paint',[0,0,.042],[scale*.36,-scale*.36,.042],.009,0x1c1513)
    b.rod('paint',[0,0,.043],[scale*.71,scale*.293,.043],.007,0x221f1a)
    b.rod('paint',[0,0,.044],[-scale*.39,scale*.658,.044],.004,0xbb2c21)
  })
}

export function bookcase(ctx,x,z,w,h,d,ry=0,tiers=5){
  const {b,block,r}=ctx
  block(x,z,ry?d:w,ry?w:d)
  b.frame([x,0,z],[0,ry,0],()=>{
    for(const s of [-1,1])b.box('wood',s*w*.49,h/2,0,.069,h,d,0x79502e)
    b.box('wood',0,h/2,-d*.47,w,h,.051,0x472d1c)
    for(let j=0;j<=tiers;j++){
      const y=j*(h-.17)/tiers+.132
      b.box('wood',0,y,0,w,.043,d+.008,0x996c49)
      if(j===tiers)break
      let u=-w*.5+.068
      while(u<w*.5-.113){
        const W=r(.031,.119),H=r(.221,Math.min(.39,(h-.127)/tiers-.056))
        u+=W/2
        const hue=r.pick(palette),Z=r(.008,.04)
        b.box('flat',u,y+H/2+.021,Z,W-.003,H,d*.722,hue)
        b.box('flat',u,y+H*.5,Z+d*.364,W*.49,H*.479,.009,0xe9ddb2)
        b.box('metal',u,y+.062,Z+d*.366,W,.011,.01,0xbb9346)
        u+=W/2
      }
    }
  })
}

export function switchLight(ctx,pos,tone,energy,reach,name,create,initial=true){
  const flag=group(ctx.root)
  create(new Batch(flag,ctx.m,name,false))
  ctx.lamp(...pos,tone,energy,reach)
  const source=ctx.state.lights.at(-1)
  let lit=initial
  function apply(value){
    lit=value
    source.power=lit?energy:0
    flag.visible=lit
  }
  ctx.use(...pos,()=>(lit?'Turn off ':'Turn on ')+name,()=>apply(!lit),()=>apply(initial))
  apply(initial)
}
