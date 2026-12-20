import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'
import { rand } from '../worldState.js'

const W=512,H=256
const names=['大華餅家','永興五金','同仁藥房','光明街','無痛脫牙','龍津茶室','香港涼茶','陳記麵家']
const paper=['#9f281a','#1a5a55','#c0a472','#213738','#ded2a0','#902921','#056c5b','#a84d24']
const ink=['#ffde87','#e0f6da','#57201d','#d5ffd9','#a33228','#fff09e','#fcde96','#ffe7ba']
const frames=['#867667','#786344','#728382','#4a433a','#635445','#665248','#3b584e','#78756b']
const glass=['#1b2c2e','#39484a','#343234','#4c5757','#1b2529','#18282f','#565859']
const fabric=['#4f726c','#763531','#817860','#9d4846','#414763','#9da19a','#617779','#ae8759']
const rgb=(tone,a)=>'rgba('+tone+','+a+')'
function rect(c,color,x,y,w,h){
  c.fillStyle=color
  c.fillRect(x,y,w,h)
}

function grime(c,rng,amount){
  for(let i=0;i<amount;i++){
    const x=rng(-19,530),y=rng(-74,280),w=rng(.4,12)
    rect(c,rgb('35,28,21',rng(.016,.095)),x,y,w,rng(13,157))
    rect(c,rgb('248,232,189',rng(.011,.096)),x+w,y+7,.9,rng(12,91))
  }
}

function bay(c,l,x,y,w,h,rng,kind){
  rect(c,'#494741',x-4,y-8,w+8,h+17)
  rect(c,'#202323',x-2,y-2,w+4,h+10)
  const frame=rng.pick(frames)
  const lamps=rng.pick(['#ffd293','#ffc088','#ecac64','#c5eee0','#ffdea0','#f39156'])
  const n=kind>5?3:4
  const windows=rng.pick(glass)
  const drapes=rng(.1,.77)
  const open=rng()>.67,slat=rng()<.27
  for(let j=0;j<n;j++){
    const X=x+j*w/n,d=w/n-3
    rect(c,frame,X,y,w/n,h)
    rect(c,j===0&&open?'#1e2224':windows,X+2,y+3,d,h-7)
    rect(l,lamps,X+2,y+3,d,h-7)
    const pane=rgb('170,206,206',rng(.05,.21))
    rect(c,pane,X+3,y+3,d-1,h*.31)
    rect(c,'#1c2729',X+2,y+h*.32,d,4)
    rect(l,'#0e1114',X+2,y+h*.32,d,4)
    rect(c,'#e1d4ae55',X+1,y+1,1.7,h-1)
    if(slat)for(let k=0;k<8;k++){
      rect(c,'#9b8b6959',X+2,y+h*(.37+k*.076),d,4)
      rect(l,'#0e12167a',X+2,y+h*(.37+k*.076),d,3)
    }
    const cut=rng(.11,.35)*h
    rect(l,'#21160f92',X+1,y+h-cut,d,cut)
    if(!open&&j/n<drapes){
      rect(c,'#c7ae8b38',X+3,y+h*.37,d-1,h*.58)
      for(let k=0;k<6;k++){
        rect(c,'#16161755',X+d*k/6+1,y+h*.37,rng(.3,2.1),h*.58)
        rect(l,'#3f272055',X+d*k/6+1,y+h*.37,2,h*.58)
      }
    }
  }
  rect(c,'#2d2424aa',x-8,y+h,w+19,14)
  rect(c,'#a59882',x-7,y+h-1,w+14,6)
  rect(c,'#ded1b2',x-7,y+h-1,w+14,2)
  if(kind<6&&rng()<.66){
    const Y=y+h*rng(.44,.67)
    if(rng()<.33)for(let q=0;q<4;q++){
      const left=x+q*w/4
      rect(c,rng.pick(fabric),left,Y-3,w*rng(.12,.22),rng(16,54))
      rect(l,'#131214',left,Y,w*.17,32)
    }
    for(const canvas of [c,l]){
      const color=canvas===c?'#282628':'#070a0d'
      rect(canvas,color,x,Y,w,4)
      rect(canvas,color,x,Y+9,w,1.6)
      const bars=Math.floor(w/11)
      for(let b=0;b<=bars;b++)rect(canvas,color,x+w*b/bars,Y,1.9,h+y-Y)
    }
  }
  if(rng()<.48){
    const X=x+rng(1,w-54),Y=y+h-12
    rect(c,'#15161696',X-1,Y+5,58,39)
    rect(c,'#cbc7b0',X,Y,54,34)
    rect(c,'#4e4a42',X+2,Y+2,29,30)
    for(let b=0;b<8;b++)rect(c,'#9c9788',X+34,Y+4+3*b,17,1.6)
    for(let b=0;b<11;b++)rect(c,'#aba491',X+3,Y+3+2.6*b,26,.7)
    rect(l,'black',X,Y,54,34)
  }
}

function facade(c,l,tile,rng,estate){
  const kind=tile%8
  const n=estate?4:kind===7?1:kind%2===0?2:3
  const wall=estate?'#ecdfca':rng.pick(['#beac95','#c7c5b3','#e9d7af','#d8caba','#b8b4a4','#d4c7b2'])
  rect(c,wall,0,0,W,H)
  grime(c,rng,300)
  rect(c,'#130d095b',0,0,W,16)
  rect(c,'#55483c',0,0,W,3)
  for(let i=0;i<n;i++){
    const step=(W-24)/n
    const width=step*(estate?.67:rng(.76,.97))
    const y=estate?36:rng(22,51),h=estate?148:rng(124,155)
    bay(c,l,12+(step-width)/2+i*step,y,width,h,rng,kind)
  }
  rect(c,'#6a5a4d',0,H-15,W,14)
  rect(c,'#dcc9a9',0,H-15,W,4)
  if(!estate){
    for(let x of [1,502]){
      rect(c,'#3e2e2685',x+5,0,8,H)
      rect(c,'#726351',x,0,6,H)
      rect(c,'#b7b09c',x+2,0,2,H)
      rect(c,'#443933',x-1,199,9,7)
    }
    grime(c,rng,128)
  }
}

function lettering(c,l,i,vertical){
  const n=names[i].length
  for(const canvas of [c,l]){
    canvas.save()
    if(vertical)canvas.scale(1,.125)
    const h=vertical?H*8:H
    rect(canvas,canvas===l?'#090709':paper[i],0,0,W,h)
    canvas.strokeStyle=canvas===l?'#dab779':ink[i]
    canvas.lineWidth=vertical?12:4
    canvas.strokeRect(12,vertical?33:14,W-24,h-(vertical?66:28))
    canvas.textAlign='center'
    canvas.textBaseline='middle'
    canvas.font='900 '+(vertical?394:109)+'px "Kaiti TC","Songti TC","PingFang TC",sans-serif'
    canvas.fillStyle=canvas===l?(i%2?'#9df4da':'#ffb064'):ink[i]
    Array.from(names[i]).forEach((ch,j)=>{
      const u=(j+.5)/n
      canvas.fillText(ch,vertical?256:27+u*458,vertical?52+u*(h-108):134)
    })
    canvas.restore()
  }
}

function tileSurface(c,k,rng){
  rect(c,k===49?'#ccc5b4':k===51?'#c3c4b8':'#cfccc0',0,0,W,H)
  if([49,50,51].includes(k)){
    const spacing=[14,23,9][k-49]
    for(let i=0;i<W;i+=spacing){
      rect(c,'#342c295b',i,0,spacing*.36,256)
      rect(c,'#fff6dc65',i,0,1.8,256)
      if(k===50)for(let y=0;y<H;y+=37)rect(c,'#3d362f77',i+1,y,spacing-2,4)
    }
  }
  if(k===52)for(let y=0;y<256;y+=16){
    rect(c,'#41393377',0,y,512,2)
    for(let x=-(y%32);x<512;x+=37)rect(c,'#302f2e55',x,y,1,16)
  }
  if(k===53)for(let y=0;y<256;y+=9)rect(c,'#2729258a',0,y,512,2.4)
  if(k===54)for(let y=0;y<256;y+=32)for(let x=0;x<512;x+=64){
    rect(c,'#433c35a1',x,y,64,32)
    rect(c,rng.pick(['#6e746d','#81756b','#7c7976','#525253']),x+2,y+3,60,27)
  }
  for(let i=0;i<1100;i++){
    rect(c,rgb('46,45,33',rng(.008,.11)),rng(-80,512),rng(-64,256),rng(.1,63),rng(.4,37))
  }
  grime(c,rng,80)
}

export function districtAtlas(){
  const create=()=>{
    const canvas=document.createElement('canvas')
    canvas.width=W*8;canvas.height=H*8
    return canvas.getContext('2d',{alpha:false})
  }
  const c=create(),l=create(),rng=rand(18542)
  for(let i=0;i<64;i++){
    for(const ctx of [c,l]){
      ctx.save()
      ctx.translate(i%8*W,Math.floor(i/8)*H)
      ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip()
    }
    if(i<32||i>=56)facade(c,l,i,rng,i>=56)
    else if(i<48)lettering(c,l,i%8,i>=40)
    else tileSurface(c,i,rng)
    c.restore();l.restore()
  }
  const buffer=c.getImageData(0,0,W*8,H*8)
  const v=buffer.data
  for(let i=0;i<v.length;i+=4){
    const r=(rng()-.5)*24
    for(let j=0;j<3;j++)v[i+j]+=r
  }
  c.putImageData(buffer,0,0)
  return [c,l].map(ctx=>{
    const texture=new CanvasTexture(ctx.canvas)
    texture.colorSpace=SRGBColorSpace
    texture.wrapS=texture.wrapT=RepeatWrapping
    texture.anisotropy=4
    return texture
  })
}
