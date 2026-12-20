import {Color,CanvasTexture,SRGBColorSpace,MeshBasicMaterial,PlaneGeometry} from 'three'
import {pi,TAU,rand} from '../../src/worldState.js'
import {face} from '../../src/world/geometry.js'
import {paint} from '../../src/world/textures.js'
import {brush} from './furnish.js'

function tube(ctx,x,y,z,w,h,angle,program,enabled){
  const c=document.createElement('canvas'),p=c.getContext('2d')
  const W=c.width=384,H=c.height=288
  const screen=new CanvasTexture(c)
  screen.colorSpace=SRGBColorSpace
  const mat=new MeshBasicMaterial({map:screen,color:new Color(1.65,1.71,1.922)})
  const crt=face(ctx.root,mat,x,y,z,w,h,angle)
  const geo=crt.geometry=new PlaneGeometry(w,h,16,14)
  crt.scale.setScalar(1)
  const a=geo.attributes.position
  for(let i=0;i<a.count;i++){
    const u=a.getX(i)/(w*.5),v=a.getY(i)/(h*.5)
    a.setXYZ(i,a.getX(i)*(1-.066*v**6),a.getY(i)*(1-.064*u**6),.022*(1-u*u)*(1-v*v))
  }
  const r=rand(6182+program),art=Array.from({length:37},(_,i)=>[i*12,r(96,198),r(15,35),r(.63,1)])
  const stars=Array.from({length:124},()=>[r(0,384),r(0,288),r(6,23)])
  let prev
  function redraw(t){
    const frame=Math.floor(23.976*t)
    const on=enabled()
    if(frame===prev&&on===crt.visible)return
    prev=frame;crt.visible=on
    if(!on)return
    const f=frame/23.976
    const col=['#f76345','#54eae3','#eec565','#bb74f6']
    const cyan=col[(program+1)%4]
    p.fillStyle='#061728';p.fillRect(0,0,W,H)
    if(!program){
      const gr=p.createLinearGradient(0,0,0,H)
      gr.addColorStop(0,'#1f5ca3');gr.addColorStop(.71,'#a8c1d1');gr.addColorStop(1,'#385e8a')
      p.fillStyle=gr;p.fillRect(0,0,W,H)
      p.fillStyle='#254362'
      for(const [x,y,w,alpha] of art){
        const X=(x+f*10)%442-44
        p.globalAlpha=alpha
        p.fillStyle='#164368';p.fillRect(X,y,w,205-y)
        p.fillRect(X+5,y-12,9,13)
        for(let i=y+6;i<202;i+=9){
          p.fillStyle=i%3>1?'#10508b':'#9ec2d2'
          p.fillRect(X+4,i,w-8,3)
        }
      }
      p.globalAlpha=1
      p.fillStyle='#d5dad3';p.fillRect(0,207,W,3)
      p.fillStyle='#113c74';p.fillRect(17,221,348,42)
      p.fillStyle='#ebefcd';p.font='800 29px '+brush;p.textAlign='left'
      p.fillText('港島夜景    九龍  27°C',32,251)
      p.font='bold 20px Georgia';p.fillText('19:4'+Math.floor(f/60%10),24,37)
      p.fillStyle='#fc705b';p.beginPath();p.arc(340,32,14,0,TAU);p.fill()
      p.fillStyle='#ffd476';p.fillRect(326,30,28,5)
    }else{
      for(const [x,y,s] of stars){
        p.fillStyle='#d3e2f2aa';p.fillRect(x,(y+f*s*4)%H,s*.096,s*.106)
      }
      p.fillStyle=cyan;p.textAlign='center';p.font='900 22px monospace'
      p.fillText('1UP  '+String((Math.floor(f*.7)*550+program*438)%99999).padStart(6,'0')+'    HI 050000',W/2,31)
      const sprite=(x,y,row,color)=>{
        p.fillStyle=color
        for(let j=0;j<row.length;j++)for(let i=0;i<8;i++)if(row[j]>>i&1)p.fillRect(x+i*3,y+j*3,3,3)
      }
      for(let j=0;j<4;j++)for(let i=0;i<7;i++){
        if((i*3+j*2+Math.floor(f*.74))%13===1)continue
        sprite(33+i*49+16*Math.sin(f*1.7),54+j*32+[0,5,11][program%3],[36,126,255,90,255,165,36],col[(j+program)%4])
      }
      const x=168+113*Math.sin(f*.91+program)
      sprite(x,238,[24,24,60,126,219,255,90,129],'#fff4cf')
      for(let k=0;k<4;k++)p.fillRect(175+k*2+108*Math.sin((f-k*.17)*.91+program),226-(f*231+k*53)%176,3,11)
      p.fillStyle=col[program%4];p.fillRect(12,268,W-24,4)
    }
    for(let i=0;i<H;i+=3){p.fillStyle='#090c15a9';p.fillRect(0,i,W,1.23)}
    p.fillStyle='#e7e4ff26';p.fillRect(0,((frame*3)%350)-61,W,44)
    const vignette=p.createRadialGradient(192,144,79,192,144,233)
    vignette.addColorStop(0,'#00112800');vignette.addColorStop(1,'#0011289d')
    p.fillStyle=vignette;p.fillRect(0,0,W,H)
    screen.needsUpdate=true
  }
  redraw(0)
  ctx.update((t,camera)=>{
    if(camera.position.distanceTo(ctx.root.position)<8.88)redraw(t)
  })
}

export function television(ctx,x,y,z){
  const {b,lamp,use,update,state}=ctx
  b.rounded('wood',x,y+.354,z,1.018,.633,.606,.047,0x68462c)
  b.rounded('vinyl',x,y+.356,z+.307,.991,.613,.061,.031,0x29251e)
  b.rounded('paint',x-.089,y+.365,z+.341,.781,.583,.027,.014,0x9f9077)
  b.rounded('glass',x-.089,y+.365,z+.36,.729,.532,.034,.017,0x23282c)
  for(const s of [-1,1]){
    b.box('metal',x+s*.339,y+.027,z,.129,.054,.386,0x53432d)
    b.rod('steel',[x,y+.703,z],[x+s*.581,y+1.092+.101*s,z-.091],.008,0xd7d5bb)
    b.ball('rubber',x+s*.581,y+1.092+.101*s,z-.091,.019,.019,.019)
    b.cyl('iron',x+.397,y+.478+s*.086,z+.36,.061,.049,0xb7b5a2,[pi/2,0,0],17)
    b.box('metal',x+.397,y+.478+s*.086,z+.393,.019,.088,.021,0xe1dfb6,[0,0,s*.498])
  }
  for(let j=0;j<9;j++)b.box('iron',x+.386,y+.113+j*.022,z+.342,.142,.009,.014,0xb1a684)
  b.ball('paint',x,y+.68,z,.201,.137,.164,0x464338)
  let on=true
  tube(ctx,x-.09,y+.364,z+.381,.691,.507,0,0,()=>on)
  lamp(x-.091,y+.411,z+.566,0x4ab7ff,1.751,3.911)
  const blue=state.lights.at(-1)
  update(t=>{blue.power=on?1.751+.317*Math.sin(t*29.412):0})
  use(x,y+.4,z+.41,()=>on?'Switch off the TV':'Switch on the TV',()=>{on=!on;blue.power=on?1.751:0},()=>{on=true})
}

function coinOp(ctx,x,z,ry,i){
  const {b,lamp,block,use}=ctx
  const col=[0x963c42,0x314d83,0x446958,0x72374b][i%4]
  const sign=[0xff3d41,0x4ebdfe,0x4bffb5,0xff6694][i%4]
  block(x,z,ry?.904:.826,ry?.826:.904)
  b.frame([x,0,z],[0,ry,0],()=>{
    b.box('paint',0,.443,0,.785,.893,.742,col)
    b.box('paint',0,1.267,-.131,.769,.998,.553,0x292b31)
    for(const s of [-1,1]){
      b.box('paint',s*.392,.963,-.086,.047,1.907,.74,col)
      b.box('light',s*.424,.964,.171,.023,1.79,.037,sign)
      b.box('light',s*.388,1.392,.193,.017,.687,.051,sign)
    }
    b.rounded('glass',0,1.373,.137,.685,.54,.092,.031,0x2a2335)
    b.box('paint',0,1.821,.059,.827,.301,.596,0x192331)
    b.box('light',0,1.692,.342,.748,.014,.044,sign)
    b.box('metal',0,.921,.318,.842,.136,.469,0x363346,[.121,0,0])
    b.box('paint',0,.549,.379,.361,.369,.064,0x232126)
    for(const s of [-1,1]){
      b.box('metal',s*.067,.612,.423,.066,.136,.031,0x99978c)
      b.box('glow',s*.067,.635,.441,.067,.029,.009,0xff3524)
    }
    b.cyl('steel',-.19,1.036,.368,.017,.125,0xae9e87)
    b.ball('vinyl',-.19,1.119,.368,.09,.09,.09,0xc22328,null,16)
    for(let j=0;j<3;j++)b.cyl('light',.064+j*.094,.998,.347,.035,.02,[0xe72232,0xc7c74d,0x48b4b1][j])
  })
  const pos=d=>[x+Math.sin(ry)*d,z+Math.cos(ry)*d]
  const [a,d]=pos(.184),[e,f]=pos(.367),[g,h]=pos(.476)
  let on=true
  tube(ctx,a,1.371,d,.624,.482,ry,i+1,()=>on)
  const map=paint(660,169,(c,w,h)=>{
    c.fillStyle='#0c0727';c.fillRect(0,0,w,h)
    c.fillStyle=['#ff5550','#3adfff','#68ff7e','#ff53a3'][i%4]
    c.textAlign='center';c.font='italic 900 78px '+brush
    c.fillText(['銀河戰士','烈火飛龍','異空間','星際英雄'][i%4],w/2,92)
    c.fillStyle='#ffe397';c.font='italic 800 43px Georgia';c.fillText(['GALAXY 89','DOUBLE STAR','ORBIT','LUNAR'][i%4],330,146)
  })
  face(ctx.root,new MeshBasicMaterial({map,color:new Color(2.6,2.1,2.66)}),e,1.839,f,.723,.192,ry)
  lamp(g,1.398,h,sign,1.84,2.461,.12)
  use(g,1.216,h,()=>on?'Switch off the cabinet':'Power up the cabinet',()=>{on=!on},()=>{on=true})
}

export function arcade(ctx){
  const {b,resident,lamp,spot,beam}=ctx
  for(let i=0;i<3;i++)coinOp(ctx,2.02,-1.073-i*1.021,-pi/2,i)
  for(let i=0;i<3;i++)coinOp(ctx,.039+i*.921,-4.813,0,i+5)
  for(let i=0;i<3;i++)coinOp(ctx,-1.996,-1.021-i*.93,pi/2,i+3)
  resident({x:1.101,z:-2.088,id:12,yaw:pi/2,style:2,shirt:0xc2523f,sleeve:false,lean:.19,scale:.958,
    pose:(t,s)=>[s*.184+.032*Math.sin(t*9.471+s),1.103+.041*Math.sin(t*13.4),.427],gaze:.359})
  resident({x:.073,z:-3.849,id:5,yaw:pi,style:0,shirt:0x96a6a4,sleeve:false,lean:.096,
    pose:(t,s)=>[s*.179,1.061+.064*Math.cos(t*6.123+s),.422],gaze:.393})
  for(const s of [-1,1]){
    b.rod('glow',[s*.993,2.758,-.622],[s*.993,2.758,-4.637],.027,s===1?0x45c0ff:0xf83479)
    lamp(s*.942,2.279,-2.047,s===1?0x38afff:0xfe2659,3.8,4.49)
    beam([s,2.669,-3.627],[s*.282,.015,-.736],1.813,s===1?0x4ed5ff:0xe32d6f,.152)
  }
  spot([1.649,2.567,-1.182],[.196,.916,-2.754],0xab72ff,4.861,.889)
}
