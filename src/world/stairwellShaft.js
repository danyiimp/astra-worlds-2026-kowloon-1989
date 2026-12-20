import { BoxGeometry, Matrix4, PlaneGeometry } from 'three'
import { Batch, solid } from './geometry.js'
import { paint } from './textures.js'
import { pi, rand } from '../worldState.js'
import { poster, print, sign, fluorescent } from './signage.js'
import { pipeJoint } from './fixtures.js'
import { apartment, birdcage, clothesline } from './domestic.js'
import { buildYamen } from './yamenTemple.js'
import { light } from '../lighting/lightingRig.js'
import { beamLight } from '../lighting/atmosphere.js'

function nameplates(){
  const rng=rand(1222)
  const map=paint(1024,1024,(ctx,w,h)=>{
    for(let i=0;i<32;i++){
      const x=(i%4)*256,y=Math.floor(i/4)*128
      ctx.fillStyle=rng.pick(['#c9c4aa','#eaddbc','#b9ac96','#d7d4be'])
      ctx.fillRect(x,y,256,128)
      ctx.save()
      ctx.translate(x+128,y+64)
      ctx.rotate(rng(-.03,.03))
      ctx.fillStyle=rng.pick(['#274948','#282925','#482819'])
      ctx.textAlign='center'
      ctx.textBaseline='middle'
      ctx.font='bold 72px "Kaiti TC","Songti TC",serif'
      ctx.fillText((2+Math.floor(i/4))+'樓'+'甲乙丙丁'[i%4],0,0,226)
      ctx.restore()
      ctx.strokeStyle='#604936a0';ctx.lineWidth=7;ctx.strokeRect(x+4,y+4,248,120)
    }
  })
  return solid(0xfaf5e9,.9,0,{map})
}

function boxes(b,x,y,z,columns,rows,rng,stock,first){
  for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
    const X=x+(i-(columns-1)/2)*.261,Y=y+(j-(rows-1)/2)*.222
    const c=rng.pick([0x57776c,0x927c62,0x91694c,0x628279,0x66715c,0xc0ad8e])
    b.box('metal',X,Y,z,.245,.21,.139,c)
    b.box('paint',X,Y,z+.078,.22,.187,.021,c,[0,0,rng(-.039,.039)])
    b.box('black',X,Y+.049,z+.091,.166,.019,.012)
    b.box('metal',X,Y+.066,z+.099,.18,.012,.022,0xd4c1a8)
    const tag=new PlaneGeometry(1,1),uv=tag.attributes.uv
    const id=first+j*columns+i
    for(let v=0;v<4;v++)uv.setXY(v,(id%4+.018+.964*uv.getX(v))*.25,1-(Math.floor(id/4)+.99-.98*uv.getY(v))*.125)
    b.put(tag,stock,[X-.019,Y-.024,z+.094],[.129,.052,1],[0,0,.026*Math.sin(id*4.77)])
    b.cyl('steel',X+.078,Y-.054,z+.098,.012,.021,0xd7b756,[pi/2,0,0])
    b.box('iron',X+.078,Y-.054,z+.109,.003,.013,.003)
    for(const d of [-1,1])b.cyl('iron',X-.096,Y+d*.056,z+.094,.006,.007,0xffffff,[pi/2,0,0],9)
    if(rng()<.24){
      b.frame([X,Y+.039,z+.132],[rng(.42,1.24),rng(-.14,.11),.03],()=>{
        b.box('flat',0,0,0,.143,.004,.121,0xdedbc3)
        b.box('paint',-.045,.0026,.036,.03,.001,.025,0xb5482c)
        for(let k=0;k<4;k++)b.box('flat',.022,.003,.023-k*.009,.046,.001,.003,0x584431)
      })
    }
  }
}

function stair(state,m,rng){
  const b=new Batch(state.regions.shaft,m,'ceramic stair')
  const z=-22.8
  const slope=new Matrix4().makeShear(2/3,0,0,0,0,0)
  const wallPanel=(mat,mid,depth,h,d,c)=>{
    const g=new BoxGeometry(4.992,h,d).applyMatrix4(slope)
    const p=g.attributes.position
    const scale=m[mat].userData.scale
    if(scale)for(let k=0;k<p.count;k++)g.attributes.uv.setXY(k,p.getX(k)/scale[0],(p.getY(k)+mid)/scale[1])
    g.computeVertexNormals()
    b.put(g,mat,[3.641,mid,depth],[1,1,1],null,c)
  }
  b.box('ground',1.349,.024,z,.534,.211,2.38)
  b.box('concrete',3.812,1.298,z,5.606,.264,2.108,0x88816f,[0,0,Math.atan2(2,3)])
  for(let i=0;i<17;i++){
    const X=1.656+i*.27,H=.18*(i+1)
    b.box('tile',X,H-.11,z,.276,.218,2.038,0xa9977b)
    b.box('ground',X,H+.011,z,.278,.043,2.038,0xb6b8ac)
    b.box('metal',X-.139,H+.017,z,.026,.046,2.042,0x8e8667)
    for(let j=0;j<2;j++)b.box('iron',X-.093+j*.025,H+.035,z,.009,.007,2)
  }
  for(const s of [-1,1]){
    const Z=z+s*1.081
    b.box('concrete',3.65,2.637,Z,5.1,6.476,.158,0x9d8b63)
    wallPanel('tile',1.936,Z-s*.106,2.019,.087,s>0?0xc1cfb5:0x79a999)
    wallPanel('stucco',3.914,Z-s*.108,2.018,.081,0xcfc4a2)
    wallPanel('paint',2.932,Z-s*.149,.069,.028,0x284f43)
    b.rod('metal',[1.28,.881,Z-s*.25],[6.033,4.01,Z-s*.25],.044,0xb5b3a5,12)
    b.rod('metal',[1.304,.219,Z-s*.162],[6.018,3.337,Z-s*.162],.031,0x807558)
    b.rod('pvc',[1.138,2.501,Z-s*.254],[6.001,5.804,Z-s*.254],.065,0xb3b6a1)
    for(let k=0;k<6;k++){
      const X=1.47+k*.835,H=.994+.549*k
      b.rod('iron',[X,H-.021,Z-s*.256],[X,H-.166,Z-s*.046],.02)
      b.cyl('iron',X,H-.123,Z-s*.138,.048,.045,0xffffff,[pi/2,0,0])
    }
    for(let k=0;k<4;k++)b.sag('rubber',[1.07,2.804+k*.062,Z-s*.36],[5.91,6.115+k*.062,Z-s*.269],.16,.016)
    b.box('stucco',1.14,1.363,Z+s*.234,.208,2.721,.548)
  }
  wallPanel('concrete',4.453,z,.18,2.36,0x838579)
  b.box('concrete',1.379,2.687,z,.483,.167,2.359,0x715b46)
  b.box('metal',1.116,2.562,z,.098,.097,2.348,0xa79c75)
  for(const s of [-1,1]){
    b.box('stucco',1.198,1.268,z+s*1.249,.243,2.581,.619,0x768470)
    b.box('iron',1.058,1.271,z+s*.956,.057,2.529,.061)
  }
  const stock=nameplates()
  boxes(b,2.129,1.916,z-.885,5,4,rng,stock,0)
  boxes(b,3.107,2.518,z-.887,2,3,rng,stock,20)
  poster(b,'招工',3.741,2.98,z-.916,.389,.576,0,1,-.068)
  poster(b,'告示',4.167,3.19,z-.916,.358,.505,0,2,.128)
  poster(b,'通告',1.951,1.891,z+.918,.396,.507,pi,2,-.134)
  print(b,'小心梯級',2.94,2.627,z+.902,.94,.229,'cinnabar',pi)
  print(b,'光明街',1.017,1.75,z+.971,.391,.693,'pearl',-pi/2)
  b.box('metal',4.952,4.412,z+.87,.327,.497,.104,0x7d7662)
  b.box('paint',4.951,4.412,z+.811,.277,.426,.027,0x314b43)
  print(b,'小心高壓',4.95,4.472,z+.795,.24,.091,'jadePaper',pi)
  for(let i=0;i<5;i++){
    const d=i*.039
    b.curve('rubber',[[4.856+d,4.61,z+.857],[4.836+d,4.76,z+.817],[4.975,4.946+d,z+.809],[5.562,5.305+d,z+.816],[5.953,5.471+d,z+.978]],.012,0xffffff,15,5)
  }
  fluorescent(b,state,1.74,2.928,z,1.338,pi/2,0xbcfff0,3.77,.97)
  fluorescent(b,state,4.335,4.698,z,1.346,pi/2,0xceedff,4.18,.88)
  light(state,[1.34,.864,z-.53],0xed4e4b,1.73,3.65,.23)
  b.box('concrete',6.488,2.955,z,1.114,.206,2.277)
  b.box('ground',6.481,3.071,z,1.119,.046,2.246)
  for(const s of [-1,1]){
    b.box('metal',6.1,4.463,z+s*1.048,.191,2.868,.079)
    b.box('paint',6.501,3.547,z+s*1.103,.908,.067,.067,0x755c45)
  }
  b.finish()
}

function wall(b,rng,origin,ry,length,bays,side){
  b.frame(origin,[0,ry,0],()=>{
    const width=length/bays
    for(let j=0;j<bays;j++){
      const X=width*(j+.5)-length/2
      const inset=rng(.01,.399)
      const color=rng.pick([0x9f9179,0xc2b28f,0x99ac9e,0xc7b198,0xa3a5a2,0xbcb392])
      const kind=rng.pick(['stucco','concrete','concrete'])
      for(let floor=0;floor<13;floor++){
        const Y=floor*3
        const entrance=side===0&&floor===1&&Math.abs(X+4.9)<1.9
        if(entrance)continue
        b.box(kind,X,Y+1.492,-.291+inset,width+.019,3.011,.54,color)
        b.box('concrete',X,Y+.061,inset+.112,width+.03,.193,.528,0x968871)
        b.box('concrete',X-width*.494,Y+1.513,inset+.091,.181,3.07,.31,0xb6ad9a)
        const warm=floor<10&&((side===0&&j>=2)||(side===1&&j<=3))
        const size=rng(.604,.803)*width
        if(rng()<.927){
          apartment(b,X+rng(-.145,.147),Y+rng(1.496,1.779),inset+.039,size,rng(1.26,1.576),rng,warm||rng()<.203)
        }else{
          b.box('shutter',X,Y+1.258,inset+.149,width*.648,2.283,.124,0x837f74)
        }
        if(rng()>.57){
          b.box('sheet',X,Y+2.656,inset+.525,width*.943,.096,1.056,rng.pick([0x84a8a2,0xa18367,0xdcbf9e]),[rng(.09,.311),0,.017])
          b.rod('iron',[X-.89,Y+2.083,inset+.209],[X-.89,Y+2.531,inset+.847],.023)
        }
        if(rng()<.298)clothesline(b,[X-width*.448,Y+2.224,inset+1.11],[X+width*.429,Y+2.276,inset+1.105],rng(.072,.234),rng.int(3,5),rng)
      }
      b.rod('metal',[X-width*.439,0,.58],[X-width*.439,39.09,.58],.079,0x89887a,10)
      if(j%2)b.rod('pvc',[X-width*.439+.117,0,.57],[X-width*.439+.117,39.04,.57],.041,0xc6c3ad)
      for(let k=0;k<13;k++)pipeJoint(b,X-width*.439,k*3+.329,.58,.076)
    }
  })
}

function bridge(b,state,x,y,z,w,depth,tube=false){
  b.box('metal',x,y-.128,z,w,.229,depth,0x7d7462)
  for(let j=0;j<Math.ceil(w/.261);j++)b.box('wood',x-.5*w+.13+j*.261,y+.03,z,.243,.061,depth+.04,0xbdb29c)
  for(const s of [-1,1]){
    const Z=z+depth/2*s
    if(y>34){
      for(const f of [-1,1])for(let q=0;q<3;q++)b.rod('iron',[x+1.33*f,y+.31+q*.318,Z],[x+w*.5*f,y+.31+q*.318,Z],.029)
      for(let j=0;j<=12;j++)if(Math.abs(j-6)>1)b.rod('metal',[x-w*.5+w*j/12,y+.01,Z],[x-w*.5+w*j/12,y+1.023,Z],.025)
      continue
    }
    for(let j=0;j<3;j++)b.rod('iron',[x-w*.5,y+.318*j+.31,Z],[x+w*.5,y+.318*j+.31,Z],.029)
    for(let j=0;j<=12;j++)b.rod('metal',[x-w*.5+w*j/12,y+.01,Z],[x-w*.5+w*j/12,y+1.023,Z],.025)
    b.sag('rubber',[x-w*.5,y-.133,Z],[x+w*.5,y-.318,Z],.69,.019)
  }
  if(tube)fluorescent(b,state,x,y-.296,z,1.492,.013,0x98f9ed,6.2)
}

function hatch(b,state){
  const x=11
  for(const [z,y] of [[-25.91,35.87],[-29.934,38.472]]){
    b.box('iron',x,y-.134,z,11.419,.271,.274,0x4b4d43)
    for(const s of [-1,1]){
      b.box('metal',x+s*5.057,y-.258,z,.249,.794,.49,0x838579)
      b.beam('iron',[x+s*5.16,y-1.727,z],[x+s*2.722,y-.23,z],.174,.169)
      b.beam('iron',[x+s*1.263,y-.231,z],[x+s*1.263,38.601,z],.16,.172)
    }
  }
  bridge(b,state,11,34.837,-22.461,11.115,1.026)
  b.box('ground',x,34.711,-22.839,2.553,.258,2.27)
  b.box('concrete',x,36.625,-26.628,2.569,.263,7.179,0x807566,[Math.atan2(.18923,.261),0,0])
  for(const s of [-1,1]){
    b.beam('iron',[x+s*1.163,34.547,-23.671],[x+s*1.163,38.766,-29.564],.162,.214)
    b.beam('iron',[x+s*1.163,38.548,-29.564],[x+s*1.163,38.548,-31.214],.233,.33)
  }
  for(let i=0;i<22;i++){
    const Z=-23.903-i*.261,H=34.837+(i+1)*.18923
    b.box('concrete',x,H-.127,Z,2.471,.243,.274,0xcdc0a5)
    b.box('metal',x,H-.007,Z+.113,2.421,.033,.036,0xa0947c)
  }
  b.box('ground',x,38.893,-30.31,2.54,.223,1.493)
  for(const s of [-1,1]){
    const X=x+s*1.227
    b.box('concrete',X,38.431,-26.974,.261,7.648,8.231,0xa59888)
    b.box('stucco',X-s*.14,38.551,-26.98,.038,7.341,8.125,0x84a19a)
    b.rod('metal',[X-s*.318,35.764,-23.868],[X-s*.318,39.909,-29.572],.053,0xb89c74)
    b.rod('metal',[X-s*.318,39.909,-29.572],[X-s*.318,39.909,-30.702],.053,0xb89c74)
    for(let i=0;i<5;i++){
      const Z=-23.925-i*1.36
      b.rod('iron',[X-s*.319,35.804+i*.985,Z],[X-s*.09,35.642+i*.985,Z],.023)
    }
    b.box('metal',X-s*.051,40.252,-31.078,.217,2.621,.146,0x757260)
    b.sag('rubber',[X-s*.316,38.518,-23.074],[X-s*.225,42.152,-29.684],.171,.037)
  }
  b.box('concrete',x,42.198,-27.091,2.823,.319,8.517,0x8d8275)
  b.box('concrete',x,40.253,-22.929,2.72,3.994,.266,0x807d72)
  b.box('stucco',x,41.914,-31.069,2.452,.847,.236,0xb9a893)
  b.box('metal',x+1.237,40.246,-31.941,.091,2.479,1.748,0x668674,[0,-.139,0])
  for(let j=0;j<6;j++)b.box('iron',x+1.149,39.223+j*.37,-31.937,.042,.049,1.659,0xffffff,[0,-.139,0])
  b.box('concrete',x,40.119,-25.615,2.538,.224,6.304,0x655647,[.543,0,0])
  fluorescent(b,state,x,38.021,-23.748,1.52,0,0x7ed9f4,2.699,.889)
  light(state,[11.688,38.51,-26.717],0xeb4862,1.188,3)
  light(state,[11,41.75,-31.34],0xffb467,7.75,6.63)
  beamLight(state,'shaft',[10.481,41.393,-31.829],[11.407,36.64,-26.51],1.798,0xffbc66,.36)
  print(b,'天台',10.002,38.43,-26.119,.741,.342,'pearl',pi/2)
  print(b,'出口',11,41.884,-30.946,.76,.327,'jade',0,'EXIT',1.28)
}

export function buildShaft(state,m){
  const rng=rand(3982)
  stair(state,m,rng)
  buildYamen(state,m)
  const root=state.regions.shaft
  const facades=[
    [[5.979,0,-27.495],pi/2,21.04,6],
    [[16.46,0,-27.495],-pi/2,21.04,6],
    [[11.154,0,-37.911],0,11.184,3],
    [[11.148,0,-17.083],pi,11.243,3]
  ]
  for(const [i,args] of facades.entries()){
    const b=new Batch(root,m,'airshaft wall '+i)
    wall(b,rng,...args,i)
    b.finish()
  }
  const b=new Batch(root,m,'airshaft')
  bridge(b,state,11,7.347,-19.661,10.551,1.126,true)
  bridge(b,state,11.09,15.08,-33.132,10.634,1.137,true)
  bridge(b,state,11.06,21.122,-20.465,10.83,1.279)
  bridge(b,state,11.086,28.932,-31.571,10.874,1.111,true)
  for(const [z,y] of [[-25.93,8.83],[-31.52,12],[-19.64,14.61],[-29.913,20.56],[-27.902,29],[-32.139,33.42],[-33.326,38.211]]){
    clothesline(b,[6.39,y,z],[16.111,y+.91,z+.756],.421,rng.int(8,12),rng)
  }
  for(let i=0;i<34;i++){
    const y=rng(5.5,38),z=rng(-36,-18.136)
    if(z> -26&&z< -21&&y>5&&y<13||z> -26.5&&y>26)continue
    for(let k=0;k<3;k++)b.sag('rubber',[6.32,y+k*.066,z],[16.289,y+rng(.26,.65),z+rng(-.5,1.5)],rng(.41,1.351),rng(.008,.025))
  }
  for(const [x,y,z] of [[7.439,5.147,-24.531],[15.056,8.469,-23.86],[7.34,16.784,-27.526],[15.119,23.529,-24.461],[7.445,32.543,-20.571]]){
    birdcage(b,x,y,z)
    b.rod('iron',[x,y+.775,z],[x<10?6.317:16.028,y+.785,z],.024)
  }
  for(let j=0;j<5;j++){
    const y=j*6.37+3.517
    light(state,[7.558,y,-25.143],0xffb875,3.95,6.171)
    light(state,[14.888,y+1.944,-23.109],0x7bc7c3,5.33,7.34)
    beamLight(state,'shaft',[14.236,38.6,-31+j*2.35],[9.695,3.981,-30+j*2.441],2.116,0xa5ccde,.107)
  }
  sign(b,state,{text:'光明街',latin:'KWONG MING ST',x:15.524,y:5.369,z:-23.58,w:.714,h:2.271,theme:'cinnabar',bulb:2.71})
  hatch(b,state)
  b.finish()
  state.mark('Stair',[1.37,.13,-22.8])
  state.mark('Hatch',[11,39,-31.18])
}
