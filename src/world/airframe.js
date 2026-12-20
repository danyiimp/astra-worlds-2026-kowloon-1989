import { BufferGeometry, Float32BufferAttribute, DoubleSide } from 'three'
import { pi, rand, mix } from '../worldState.js'
import { paint } from './textures.js'
import { mesh, solid } from './geometry.js'

const body=[
  [-35.29,.033,.039,2.14,0],[-34.61,.441,.437,2.092,0],[-32.61,1.193,.921,1.982,0],
  [-30.3,1.764,1.471,1.733,0],[-27.616,2.297,2.026,1.317,0],[-24.56,2.688,2.431,.896,0],
  [-20.796,3.051,2.939,.394,0],[-17.42,3.221,3.216,.107,0],[-14.229,3.253,3.315,.026,0],
  [5.14,3.257,3.345,0,0],[7.631,3.257,3.345,0,.113],[10.78,3.257,3.345,0,.482],
  [14.276,3.257,3.345,0,1.213],[17.114,3.257,3.345,0,1.666],[19.1,3.257,3.345,0,1.846],
  [25.0,3.253,3.33,0,1.886],[27.58,3.214,3.295,0,1.843],[29.061,3.119,3.19,.018,1.726],
  [30.391,2.984,2.993,.041,1.434],[31.439,2.753,2.791,.051,.906],
  [32.312,2.487,2.528,.041,.273],[33.224,2.119,2.118,.029,.031],
  [34.049,1.699,1.667,-.002,0],[34.653,1.181,1.141,-.036,0],
  [35.069,.658,.622,-.051,0],[35.253,.269,.251,-.064,0],[35.294,.014,.017,-.071,0]
]

function shellTexture(side,lit){
  const rng=rand(170)
  return paint(4096,640,(ctx,w,h)=>{
    const x=z=>(.5-side*z/71)*w,y=alt=>(1-(alt+3.9)/9.6)*h
    function rect(z,alt,d,ht){
      ctx.fillRect(x(z)-w*d/142,y(alt)-ht*h/19.2,d*w/71,ht*h/9.6)
    }
    function pane(z,alt,d,ht,rad,fill,line,stroke){
      ctx.beginPath()
      ctx.roundRect(x(z)-d*w/142,y(alt)-ht*h/19.2,d*w/71,ht*h/9.6,rad)
      ctx.fillStyle=fill;ctx.fill()
      if(line){ctx.lineWidth=stroke;ctx.strokeStyle=line;ctx.stroke()}
    }
    ctx.fillStyle=lit?'#000':'#eae8d9'
    ctx.fillRect(0,0,w,h)
    if(!lit){
      ctx.fillStyle='#849391';rect(0,-2.723,71,2.285)
      ctx.fillStyle='#0c4545';rect(0,.248,71,1.123)
      ctx.fillStyle='#dca044';rect(0,-.469,71,.109)
      ctx.fillStyle='#be3f24';rect(0,-.623,71,.124)
      ctx.fillStyle='#1f665f';rect(0,1.011,71,.094)
      for(let j=0;j<68;j++){
        ctx.fillStyle=j%4?'#27170b13':'#4b34242c'
        rect(-33.176+j*.985,0,.018,11)
        if(j%4===0){
          ctx.fillStyle='#f8eddba2';rect(-33.146+j*.985,0,.015,11)
        }
      }
      for(let k=0;k<8;k++){
        ctx.fillStyle='#5e53432f'
        rect(0,-3.3+k*1.013,72,.015)
      }
      for(let j=0;j<21870;j++){
        ctx.fillStyle=rng()>.5?'#5e3d2029':'#fff8dd46'
        ctx.fillRect(rng(0,w),rng(0,h),rng(.314,1.158),rng(.338,1.82))
      }
      ctx.fillStyle='#105350'
      ctx.font='italic 900 61px Arial,sans-serif'
      ctx.textAlign='center';ctx.textBaseline='middle'
      ctx.letterSpacing='8px'
      ctx.fillText('PACIFIC',x(18.86),y(1.946))
      ctx.font='bold 23px Arial,sans-serif'
      ctx.letterSpacing='2px'
      ctx.fillText('747–200',x(-21.8),y(1.57))
      ctx.fillStyle='#252f33'
      ctx.font='bold 27px Arial,sans-serif'
      ctx.fillText('VR–HKW',x(-17.88),y(1.561))
      for(const z of [-18.951,-2.583,13.053,24.34]){
        const alt=-1.426
        pane(z,alt,2.247,1.552,9,'#66747024','#394343af',2)
        ctx.fillStyle='#334a48';rect(z,alt+.47,.22,.038)
      }
      const patina=rand(5521)
      for(let i=0;i<116;i++){
        const z=patina(-28,33),alt=patina(-3.31,-.82)
        const len=patina(.257,4.68)
        const streak=ctx.createLinearGradient(x(z),0,x(z-len),0)
        streak.addColorStop(0,'#2a342c23');streak.addColorStop(1,'#49473400')
        ctx.fillStyle=streak
        rect(z-len/2,alt,len,patina(.018,.093))
      }
      for(let i=0;i<22;i++){
        const z=i*2.589-24.76
        pane(z,-2.742,2.52,1.017,6,'#52605f1f','#30303058',1.64)
        for(let j=0;j<15;j++){
          ctx.fillStyle='#23343c82';rect(z-1.144+j*.161,-2.267,.034,.028)
          ctx.fillStyle='#fff5dda3';rect(z-1.144+j*.161,-2.244,.034,.016)
        }
      }
      for(const z of [-16.49,-13.21,11.86,14.61,18.963,28.817]){
        pane(z,-2.982,1.217,.416,7,'#61706c','#334947c7',2.24)
        ctx.fillStyle='#223436b1'
        for(let k=0;k<8;k++)rect(z-.444+k*.124,-2.976,.037,.298)
      }
      pane(23.512,-3.282,2.641,.257,8,'#202524','#454f51',1.36)
      pane(-7.186,-3.03,3.027,.61,10,'#232927','#434947',2.14)
      for(const z of [-10.064,7.389,21.771]){
        ctx.fillStyle='#af3d19'
        rect(z,-2.45,.611,.087)
        ctx.fillStyle='#fff9d6';rect(z,-2.446,.453,.024)
      }
    }
    const doors=[-23.324,-11.355,1.135,13.925,26.857]
    const rows=[[-25.191,28.802,.211,.506],[17.727,26.495,3.303,.736]]
    for(const [a,b,v,step] of rows){
      for(let z=a;z<b;z+=step){
        if(v<2&&doors.some(q=>Math.abs(q-z)<.81))continue
        const glow=rng()>.13
        const bulb=glow?rng.pick(['#ffe4a0','#fff0b4','#ffc877','#e09242']):'#111111'
        if(!lit){
          pane(z,v,.337,.464,6,'#323839','#dedcc4',1.8)
          pane(z,v,.252,.373,4,glow?'#e5bd79':'#203132',null,0)
        }else pane(z,v,.225,.327,4,bulb,null,0)
      }
    }
    if(!lit){
      for(const z of doors){
        pane(z,.226,1.077,1.922,13,'#c8d3c7','#353d38',3.3)
        pane(z,.479,.296,.339,7,'#35535a','#9a9f91',2)
        ctx.fillStyle='#b02317';rect(z+.186,.015,.176,.045)
        ctx.fillStyle='#ebd8b8';rect(z,.936,.54,.144)
      }
      ctx.fillStyle='#111f2a'
      for(const p of [[[31.891,2.908],[31.368,3.695],[30.791,3.648],[31.161,2.867]],[[31.041,2.866],[30.687,3.625],[29.923,3.539],[30.042,2.871]],[[29.898,2.89],[29.77,3.539],[29.276,3.39],[29.225,2.863]]]){
        ctx.beginPath()
        for(const [z,v] of p)ctx.lineTo(x(z),y(v))
        ctx.closePath();ctx.fill();ctx.strokeStyle='#4e656a';ctx.lineWidth=3;ctx.stroke()
      }
      ctx.fillStyle='#39454891';rect(33.443,-.649,.04,4.14)
    }
  })
}

function geometry(pos,uv,index){
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  g.setIndex(index);g.computeVertexNormals()
  return g
}

export function fuselage(parent,b){
  for(const s of [-1,1]){
    const pos=[],uv=[],index=[],n=48
    for(const [j,[z,rx,ry,mid,extra]] of body.entries()){
      for(let i=0;i<=n;i++){
        const a=i*pi/n,c=Math.cos(a)
        const y=mid+ry*c+extra*Math.max(0,c)**2.1
        pos.push(s*rx*Math.sin(a),y,z)
        uv.push(.5-s*z/71,(y+3.9)/9.6)
        if(i*j){
          const k=(n+1)*j+i
          if(s===1)index.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
          else index.push(k-n-2,k,k-1,k-n-2,k-n-1,k)
        }
      }
    }
    const m=solid(0xfffcf4,.344,.234,{map:shellTexture(s,false),emissive:0xffe6c1,emissiveMap:shellTexture(s,true),emissiveIntensity:3.74})
    mesh(parent,geometry(pos,uv,index),m)
    b.rod('steel',[s*.079,3.688,31.514],[s*.133,2.902,32.161],.05,0x435155,7)
    b.rod('steel',[s*.405,-1.647,34.03],[s*.613,-1.678,34.36],.021,0xb6aea7)
  }
  b.ball('enamel',0,-2.12,-.562,7.56,2.839,19.564,0x849191,null,48)
  for(const s of [-1,1]){
    b.ball('rubber',s*1.656,-2.966,-6.956,2.199,.44,3.47,0xffffff,null,20)
    for(let i=0;i<4;i++)b.rod('metal',[s*(.214+i*.271),-3.526+i*.026,-2.025],[s*(.214+i*.271),-3.49+i*.026,1.376],.032,0x899694)
    for(const z of [11.214,-12.963]){
      b.box('metal',s*1.04,-3.17,z,.443,.169,.84,0x72817e,[0,0,s*.308])
      b.rod('steel',[s*1.039,-3.14,z],[s*1.143,-3.621,z-.147],.054,0xa5ad9b)
    }
  }
  b.cyl('iron',0,2.08,-35.12,.311,.326,0xffffff,[pi/2,0,0],20)
  b.cyl('rubber',0,2.08,-35.304,.244,.092,0xffffff,[pi/2,0,0],20)
  b.ball('paint',0,3.43,-6.322,.476,.316,.728,0xc0beba)
  b.rod('steel',[0,3.391,-6.232],[0,3.97,-6.411],.056,0xb1b1a9)
}

const mainWing=[
  [2.26,-1.089,9.951,-8.836,1.909],[4.327,-.927,8.314,-8.839,1.651],
  [8.395,-.564,5.059,-8.879,1.412],[11.197,-.349,2.829,-8.976,1.247],
  [15.627,.093,-.731,-10.397,.986],[22.291,.786,-6.064,-12.918,.687],
  [27.931,1.677,-10.617,-15.217,.46],[29.827,2.073,-12.235,-16.051,.34]
]
const tailPlane=[
  [1.052,1.919,-21.145,-31.095,.959],[4.829,2.214,-24.273,-31.574,.711],
  [9.18,2.642,-27.963,-32.967,.494],[11.079,3.012,-29.741,-33.669,.249]
]

function panels(marked){
  const rng=rand(7470)
  return paint(2048,1024,(ctx,w,h)=>{
    ctx.fillStyle='#bdc4c3';ctx.fillRect(0,0,w,h)
    const ribs=[0,68,124,159,309,606,701,791,927,1024]
    for(let r=1;r<ribs.length;r++){
      const y=ribs[r-1],len=ribs[r]-y
      const n=[0,8,11,13,16,22,18,14,9,10][r]
      for(let i=0;i<n;i++){
        const x=i*w/n
        ctx.fillStyle='rgba(53,61,64,'+rng(.02,.16)+')'
        ctx.fillRect(x,y,w/n,len)
        ctx.strokeStyle='#353f477d';ctx.lineWidth=1.86
        ctx.strokeRect(x,y,w/n,len)
        if(len>110){
          ctx.fillStyle='#34404682'
          for(let j=0;j<12;j++)ctx.fillRect(x+5,y+len*(j+.5)/12,2.7,2.7)
          ctx.fillStyle='#e3decc93';ctx.fillRect(x+2,y,1,len)
        }
      }
    }
    for(let i=0;i<22;i++){
      const x=83+i*88,y=615-rng(-29,13)
      ctx.fillStyle='#323a3e';ctx.fillRect(x-16,y-32,32,63)
      ctx.fillStyle='#a1aca9';ctx.fillRect(x-14,y-30,28,58)
      ctx.fillStyle='#364347';ctx.fillRect(x-3,y-17,6,24)
    }
    for(const x of [663,1306]){
      const gradient=ctx.createRadialGradient(x,48,1,x,77,287)
      gradient.addColorStop(0,'#202226e0');gradient.addColorStop(1,'#32343600')
      ctx.fillStyle=gradient;ctx.fillRect(x-302,0,604,413)
      for(let i=0;i<63;i++){
        const start=rng(90,337),len=rng(98,698)
        const fade=ctx.createLinearGradient(0,start,0,start+len)
        fade.addColorStop(0,'#37291620');fade.addColorStop(1,'#52433500')
        ctx.fillStyle=fade;ctx.fillRect(x+rng(-71,71),start,rng(.64,9),len)
      }
    }
    ctx.fillStyle='#17282f85'
    ctx.font='bold 142px Arial,sans-serif'
    ctx.textAlign='center'
    ctx.save()
    ctx.translate(1601,476)
    ctx.scale(.89,1)
    if(marked)ctx.fillText('VR-HKW',0,0)
    ctx.restore()
    ctx.fillStyle='#42464353'
    for(let i=0;i<21716;i++)ctx.fillRect(rng(0,w),rng(0,h),rng(.56,2.16),rng(.4,2.71))
  })
}

function foil(parent,b,s,spec,main,map){
  const pos=[],uv=[],index=[]
  const section=[[0,0],[.018,.27],[.078,.387],[.218,.528],[.423,.556],[.704,.32],[.851,.147],[1,.018],[1,-.027],[.82,-.116],[.631,-.197],[.33,-.32],[.143,-.326],[.043,-.232],[.01,-.13],[0,0]]
  const n=section.length
  for(const [i,[x,y,front,rear,h]] of spec.entries()){
    for(const [j,[t,dy]] of section.entries()){
      pos.push(x*s,y+dy*h,mix(front,rear,t))
      uv.push(x/(main?30:11.1),1-t)
      if(i*j){
        const k=i*n+j
        index.push(k-n-1,k-1,k,k-n-1,k,k-n)
      }
    }
  }
  const mat=solid(main?0xd4dddf:0xd9e1e2,.43,.324,{side:DoubleSide,map})
  mesh(parent,geometry(pos,uv,index),mat)
  for(let i=1;i<spec.length;i++){
    const [xa,ya,fa,ra,ha]=spec[i-1],[xb,yb,fb,rb,hb]=spec[i]
    b.rod('steel',[xa*s,ya,fa],[xb*s,yb,fb],main?.091:.051,0x818b93,9)
    b.rod('iron',[xa*s,ya,ra],[xb*s,yb,rb],.031,0xabcdef,6)
    for(const t of [.093,.68,.827]){
      const k=t===.093?-.332:t===.68?-.186:-.103
      b.rod('iron',[s*xa,ya+k*ha,mix(fa,ra,t)],[s*xb,yb+k*hb,mix(fb,rb,t)],.018,0xf2f1e7,5)
    }
    if(main&&i>1&&i<7){
      const ext=xa<11?1.683:1.021
      const ya1=ya-.09,yb1=yb-.09
      for(let j=0;j<5;j++){
        const f=(j+.37)/5,xx=s*mix(xa,xb,f),yy=mix(ya,yb,f),zz=mix(ra,rb,f)
        b.rod('metal',[xx,yy-.161,zz+1.178],[xx,yy-.526,zz-.477],.046,0x86867a,7)
        if(j%2===0)b.box('iron',xx,yy-.241,zz+.885,.102,.136,.682,0xffffff,[-.134,0,0])
      }
      b.rod('rubber',[s*xa,ya1-.127,ra+.991],[s*xb,yb1-.131,rb+.958],.063)
      b.rod('steel',[s*xa,ya1-.183,ra+.941],[s*xb,yb1-.189,rb+.912],.031,0xbcbaa6)
      const flap=geometry([xa*s,ya1,ra+.737,xb*s,yb1,rb+.691,xb*s,yb1-.673,rb-ext,xa*s,ya1-.673,ra-ext],[0,0,1,0,1,1,0,1],[0,1,2,0,2,3])
      mesh(parent,flap,solid(0x9ca6a7,.495,.344,{side:DoubleSide}))
      const midX=s*(xa+xb)/2
      b.ball('enamel',midX,(ya+yb)/2-.551,(ra+rb)/2+.264,.451,.64,4.328,0xb6b8b2,[-.139,0,0],12)
      b.rod('metal',[s*xa,ya1-.061,ra+.761],[s*xb,yb1-.061,rb+.728],.086,0xd4e1df,7)
      b.rod('steel',[s*xa,ya1-.666,ra-ext],[s*xb,yb1-.666,rb-ext],.045,0x9ca5a5,6)
    }
  }
}

function fin(parent,b){
  const rows=[
    [2.594,-16.02,-31.424,.879],[3.699,-19.221,-31.91,.713],
    [5.281,-21.253,-32.521,.619],[13.351,-28.342,-34.251,.286],
    [14.052,-29.493,-34.476,.217]
  ]
  const map=paint(1024,1024,(ctx,w,h)=>{
    ctx.fillStyle='#0c4749';ctx.fillRect(0,0,w,h)
    ctx.fillStyle='#bd3320';ctx.fillRect(0,0,w,91)
    ctx.fillStyle='#f2b547';ctx.fillRect(0,91,w,29)
    ctx.strokeStyle='#ecdbac';ctx.lineCap='round'
    for(let i=0;i<3;i++){
      ctx.lineWidth=28-i*3
      ctx.beginPath();ctx.moveTo(238+i*32,521+i*69)
      ctx.quadraticCurveTo(505,616+i*63,796-i*44,228+i*101)
      ctx.stroke()
    }
    ctx.strokeStyle='#071e244f';ctx.lineWidth=5
    ctx.beginPath();ctx.moveTo(193,0);ctx.lineTo(193,1024);ctx.stroke()
  })
  const mat=solid(0xfaf8ed,.383,.169,{map,side:DoubleSide})
  for(const s of [-1,1]){
    const pos=[],uv=[],index=[]
    for(const [j,[y,front,rear,w]] of rows.entries()){
      for(const [i,k] of [0,.19,.56,1].entries()){
        pos.push(s*w*(i===0||i===3?.241:1),y,mix(rear,front,k));uv.push(k,(y-2.59)/11.46)
        if(i*j){
          const q=j*4+i
          index.push(q-5,q-1,q,q-5,q,q-4)
        }
      }
    }
    mesh(parent,geometry(pos,uv,index),mat)
  }
  for(let i=1;i<rows.length;i++){
    const [y0,f0,r0,w0]=rows[i-1],[y1,f1,r1,w1]=rows[i]
    b.rod('enamel',[0,y0,f0],[0,y1,f1],w0*.28,0x96a6a4)
    b.rod('paint',[0,y0,r0],[0,y1,r1],w0*.27,0x193f42)
  }
  b.box('paint',0,14.043,-31.985,.413,.094,5.053,0xac3a2b)
}

export function wings(parent,b){
  for(const s of [-1,1]){
    foil(parent,b,s,mainWing,true,panels(s===1))
    foil(parent,b,s,tailPlane,false,null)
    b.ball('paint',s*29.819,2.047,-14.141,.288,.393,3.953,0x798388)
    b.ball('glow',s*29.878,2.073,-12.283,.212,.232,.404,s===-1?0x36ff8b:0xff1919)
  }
  fin(parent,b)
}

function wheel(b,x,y,z,r){
  b.cyl('rubber',x,y,z,r,.434,0xffffff,[0,0,pi/2],24)
  for(const s of [-1,1]){
    b.ring('rubber',x+s*.165,y,z,r*.761,r*.217,0xffffff,[0,pi/2,0],20)
    b.cyl('steel',x+s*.228,y,z,r*.509,.071,0x6a7074,[0,0,pi/2],14)
    b.cyl('iron',x+s*.271,y,z,r*.23,.104,0xffffff,[0,0,pi/2],11)
  }
}

export function landingGear(b){
  for(const s of [-1,1]){
    for(const [offset,z,top] of [[5.716,-3.47,-1.241],[1.715,-7.244,-2.55]]){
      const x=s*offset
      b.cyl('steel',x,(top-5.67)/2,z,.177,5.67+top,0xe3e1cf)
      b.cyl('metal',x,(top-3.906)/2,z,.297,3.906+top,0xa7adb2)
      b.rod('steel',[x,-4.961,z],[x*.552,top-.12,z+.026],.117,0xc4c6c6)
      b.rod('steel',[x,-4.739,z],[x,top,z-1.727],.109,0xc2cbd4)
      b.box('paint',x+s*.524,top-.661,z,.091,1.889,2.798,0x9ca6a6,[0,0,-s*.229])
      b.box('iron',x+s*.56,top-.661,z,.109,1.636,2.571,0x858985,[0,0,-s*.229])
      for(let k=0;k<4;k++)b.box('metal',x+s*.562,top-.661,z-1.113+.743*k,.154,1.717,.084,0xd5cfb1,[0,0,-s*.229])
      b.rod('steel',[x,-4.544,z-.18],[x*.749,top,z-1.249],.084,0x838981)
      b.curve('rubber',[[x*.68,top,z-.592],[x-s*.146,-4.172,z-.456],[x-s*.225,-5.572,z-.34],[x,-5.746,z-.636]],.042,0xffffff,12)
      b.box('iron',x,-5.711,z,.439,.363,2.027)
      for(const d of [-1,1]){
        b.rod('iron',[x-.887,-5.732,z+d*.813],[x+.887,-5.732,z+d*.813],.157)
        for(const q of [-1,1])wheel(b,x+.638*q,-5.762+d*.113,z+d*.819,.658)
      }
    }
    wheel(b,s*.304,-5.826,23.585,.546)
    b.box('paint',s*.463,-3.523,23.854,.063,1.292,1.441,0xebece5,[0,0,s*.081])
  }
  b.cyl('steel',0,-4.341,23.583,.146,3.054,0xd2d0c4)
  b.cyl('metal',0,-3.95,23.583,.246,1.974,0xc0d0ce)
  b.rod('steel',[0,-5.096,23.586],[0,-3.06,22.129],.096,0xc1c7ce)
  b.rod('iron',[-.553,-5.826,23.585],[.553,-5.826,23.585],.137)
}
