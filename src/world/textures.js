import {
  DataTexture, CanvasTexture, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter,
  SRGBColorSpace, Vector2, DoubleSide, RGBAFormat, UnsignedByteType, MeshBasicMaterial
} from 'three'
import { rand, clamp, smooth, mix, TAU } from '../worldState.js'
import { solid, basic } from './geometry.js'

export function paint(w,h,draw,srgb=true){
  const canvas = document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  draw(canvas.getContext('2d'),w,h)
  const map=new CanvasTexture(canvas)
  map.anisotropy=8
  if(srgb)map.colorSpace=SRGBColorSpace
  return map
}

function mapData(data,n,srgb){
  const map=new DataTexture(data,n,n,RGBAFormat,UnsignedByteType)
  map.wrapS=map.wrapT=RepeatWrapping
  map.generateMipmaps=true
  map.minFilter=LinearMipmapLinearFilter
  map.magFilter=LinearFilter
  map.anisotropy=8
  if(srgb)map.colorSpace=SRGBColorSpace
  map.needsUpdate=true
  return map
}

function octave(n,nx,ny,rng,field,gain){
  const grid=Float32Array.from({length:nx*ny},()=>rng(-1,1))
  for(let y=0;y<n;y++){
    const fy=y*ny/n, y0=fy|0, y1=(y0+1)%ny
    const sy=smooth(0,1,fy-y0)
    for(let x=0;x<n;x++){
      const fx=x*nx/n,x0=fx|0,x1=(x0+1)%nx
      const sx=smooth(0,1,fx-x0)
      field[y*n+x]+=gain*mix(
        mix(grid[y0*nx+x0],grid[y0*nx+x1],sx),
        mix(grid[y1*nx+x0],grid[y1*nx+x1],sx),sy)
    }
  }
}

function weather(n){
  const rng=rand(1989)
  const make=()=>new Float32Array(n*n)
  const fields={base:make(),fines:make(),leak:make(),oxide:make(),grit:make(),seams:make()}
  for(let i=0;i<8;i++){
    const cells=4<<i
    octave(n,cells,cells,rng,fields.base,.65**i)
    octave(n,cells,cells,rng,fields.oxide,.71**i)
    if(i>2)octave(n,cells,cells,rng,fields.fines,.65**(i-3))
    if(i>0)octave(n,cells,Math.max(2,cells>>4),rng,fields.leak,.82**(i-1))
  }
  for(let i=0;i<n*n;i++)fields.grit[i]=rng(-1,1)
  const cracks=paint(n,n,ctx=>{
    ctx.strokeStyle='#fff'
    ctx.lineJoin='round'
    for(let i=0;i<28;i++){
      let x=rng(0,n),y=rng(0,n),angle=rng(0,TAU)
      const steps=rng(12,65)
      for(let j=0;j<steps;j++){
        ctx.lineWidth=rng(.3,2.4)*(1-j/steps)
        ctx.beginPath()
        ctx.moveTo(x,y)
        angle+=rng(-.68,.68)
        x+=Math.cos(angle)*rng(2,8)
        y+=Math.sin(angle)*rng(2,8)
        ctx.lineTo(x,y)
        ctx.stroke()
      }
    }
  }).image.getContext('2d').getImageData(0,0,n,n).data
  for(let i=0;i<n*n;i++)fields.seams[i]=cracks[i*4+3]/255
  return fields
}

const distEdge=t=>Math.abs(t-Math.round(t))
const byte=x=>clamp(x,0,255)
function materialSet(kind,f,n,strength){
  const rgb=new Uint8Array(4*n*n), nr=new Uint8Array(4*n*n), rough=new Uint8Array(4*n*n)
  const height=new Float32Array(n*n)
  const rng=rand(132)
  const slabs=Float32Array.from({length:256},()=>rng(-1,1))
  for(let i=0;i<n*n;i++){
    const u=(i%n)/n,v=(i/n|0)/n
    const a=f.base[i],b=f.oxide[i],g=f.grit[i],grain=f.fines[i],crack=f.seams[i]
    const streak=f.leak[i], stain=smooth(.15,1.3,streak+a*.45+grain*.14)
    const dirt=smooth(.18,1.3,b+g*.14)
    const pock=smooth(.65,1.12,g+grain*.43)
    let l=161+25*a+14*grain+17*g-33*pock-38*stain-55*crack
    let r=l, green=l, blue=l, h=grain*.22+g*.115-pock*.32-crack*.55, roughness=188+g*35+a*17
    if(kind==='stucco'||kind==='concrete'){
      const paint=kind==='stucco'
      const mould=smooth(.5,1.18,b+streak*.32+grain*.22)
      const chip=smooth(.4,.51,-a+grain*.26+g*.118+streak*.4+crack)
      const crust=smooth(.18,.36,Math.abs(b+grain*.21))
      l-=dirt*36+stain*24+mould*47
      l+=crust*6
      r=l+(paint?-49:2)
      green=l+(paint?23:0)
      blue=l+(paint?7:-9)
      if(paint){
        const bare=125+b*37+grain*21-stain*39+18*g
        r=mix(r,bare+17,chip)
        green=mix(green,bare+4,chip)
        blue=mix(blue,bare-12,chip)
        h-=chip*.65
      }
      r-=mould*14
      blue-=mould*23
      roughness-=stain*95
    }else if(kind==='tile'){
      const u1=u*12,v1=v*12
      const joint=smooth(.009,.044,Math.min(distEdge(u1),distEdge(v1))+g*.006)
      const k=slabs[(u1|0)+(v1|0)*12]
      const stain2=smooth(.25,1.43,b*.5+streak+grain*.16)
      l=195+k*18+a*9+g*6-71*stain2-34*crack-24*dirt
      const grout=69+23*grain+g*34-29*stain2
      r=mix(grout,l-19-9*k,joint)
      green=mix(grout,l+8,joint)
      blue=mix(grout-12,l-5+11*k,joint)
      h=joint*1.1+k*.11+.022*grain+.012*g-.14*crack
      roughness=68+stain2*107+(1-joint)*140+g*12
    }else if(kind==='sheet'||kind==='metal'||kind==='shutter'){
      const iron=kind==='sheet',roll=kind==='shutter'
      const groove=iron ? Math.sin(u*TAU*20) : roll? 1-smooth(.012,.148,distEdge(v*29)) : 0
      const rust=smooth(.17,.61,b+streak*.27+g*.145+grain*.21+(iron?.16:-.31))
      const steel=169+13*g+16*grain+14*a-29*stain-(roll?90*groove:0)
      const red=125+g*22+27*a+31*grain-22*dirt
      r=mix(steel,red+15,rust)
      green=mix(steel+4,red*.58,rust)
      blue=mix(steel+6,red*.29,rust)
      h=h*.32+rust*(grain*.27+g*.21)+groove*(iron?2.16:-1.6)
      roughness=88+rust*143+17*grain+g*12
    }else if(kind==='ground'){
      const pool=smooth(-.32,.42,a+grain*.21-streak*.18)
      const slits=smooth(.001,.005,Math.min(distEdge(u*3),distEdge(v*2))+grain*.001)
      r=l-29;green=l-26;blue=l-22
      h=h*(.84-.68*pool)+.4*slits+.24*a
      r*=.54+.46*slits;green*=.54+.46*slits;blue*=.54+.46*slits
      roughness=201-pool*177+g*7
    }else if(kind==='wood'){
      const fibre=Math.sin((u*120+streak*.21+a*.3)*TAU)
      const seam=smooth(.025,.037,distEdge(u*7)+grain*.014)
      l=142+28*a+streak*31+grain*10+12*g+fibre*11-54*(1-seam)
      r=l+11;green=l*.78;blue=l*.52
      h=h*.4+.54*seam+streak*.28+fibre*.09
    }
    const j=i*4
    rgb[j]=byte(r);rgb[j+1]=byte(green);rgb[j+2]=byte(blue);rgb[j+3]=255
    rough[j]=rough[j+1]=rough[j+2]=byte(roughness)
    rough[j+3]=255
    height[i]=h
  }
  for(let i=0;i<n*n;i++){
    const x=i%n,y=i-x
    const dx=strength*(height[y+(x+n-1)%n]-height[y+(x+1)%n])
    const dy=strength*(height[(i+n*n-n)%(n*n)]-height[(i+n)%(n*n)])
    const z=127/Math.sqrt(1+dx*dx+dy*dy)
    nr[i*4]=128+dx*z
    nr[i*4+1]=128+dy*z
    nr[i*4+2]=128+z
    nr[i*4+3]=255
  }
  return {map:mapData(rgb,n,true),normalMap:mapData(nr,n,false),roughnessMap:mapData(rough,n,false)}
}

export function buildMaterials(){
  const n=1024,fields=weather(n)
  const specs={
    concrete:[[3.9,3.9],0,1.38],stucco:[[3.6,3.6],.01,1.35],tile:[[1.8,1.8,true],.08,1.18],
    sheet:[[2.1,2.55,true],.42,1.44],metal:[[1.25,1.6],.58,1.16],shutter:[[2.7,1.7,true],.42,.84],
    ground:[[3.15,3.15],.05,1.6],wood:[[1.4,2.8],0,.95]
  }
  const m={}
  for(const [name,[scale,metal,strength]] of Object.entries(specs)){
    const maps=materialSet(name,fields,n,strength)
    const mat=solid(0xffffff,1,metal,{...maps,normalScale:new Vector2(.84,.84)})
    mat.name=name
    mat.userData.scale=scale
    m[name]=mat
  }
  const fabricNoise=paint(512,512,(ctx,w,h)=>{
    const rng=rand(577)
    ctx.fillStyle='#dedbd4';ctx.fillRect(0,0,w,h)
    for(let i=0;i<512;i++){
      ctx.fillStyle='rgba(42,36,23,'+rng(0,.14)+')'
      ctx.fillRect(i,0,1,h);ctx.fillRect(0,i,w,1)
    }
    for(let i=0;i<26;i++){
      const x=rng(0,w),k=rng(5,34)
      const gr=ctx.createLinearGradient(x-k,0,x+k,0)
      gr.addColorStop(0,'#0000');gr.addColorStop(.4,'#10141636');gr.addColorStop(.7,'#ffffe926');gr.addColorStop(1,'#0000')
      ctx.fillStyle=gr;ctx.fillRect(x-k,0,k*2,h)
    }
  })
  Object.assign(m,{
    paint:solid(0xffffff,.53,.14),
    rubber:solid(0x171918,.58,.12),
    iron:solid(0x524c42,.61,.52),
    pvc:solid(0xa6a292,.42,.12),
    steel:solid(0xffffff,.28,.67),
    vinyl:solid(0xffffff,.37,.11),
    enamel:solid(0xffffff,.36,.25),
    cloth:solid(0xffffff,.93,0,{map:fabricNoise,side:DoubleSide}),
    flat:solid(0xffffff,.89,0),
    glass:solid(0x3c5556,.15,.39,{emissive:0x061013}),
    black:solid(0x0d1112),
    glow:basic(0xffffff,4),
    light:basic(0xffffff,1.2),
    dark:basic(0x081318),
    tube:basic(0xd0fff4,5.5)
  })
  const contact=paint(128,128,(ctx,w,h)=>{
    const grad=ctx.createRadialGradient(64,64,0,64,64,64)
    grad.addColorStop(0,'#000a')
    grad.addColorStop(.38,'#0007')
    grad.addColorStop(1,'#0000')
    ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
  })
  m.occlusion=new MeshBasicMaterial({map:contact,transparent:true,opacity:.93,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})
  return m
}
