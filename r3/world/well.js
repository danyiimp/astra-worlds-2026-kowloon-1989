import {flights,descent,levels,storey,lowerLanding} from '../settings/stairs.js'
import { BoxGeometry, Matrix4, PlaneGeometry } from 'three'
import { Batch, solid } from '../../src/world/geometry.js'
import { paint } from '../../src/world/textures.js'
import { pi, rand } from '../../src/worldState.js'
import { poster, print, sign, fluorescent } from '../../src/world/signage.js'
import { pipeJoint } from '../../src/world/fixtures.js'
import { apartment, birdcage, clothesline } from '../../src/world/domestic.js'
import { buildYamen } from '../../src/world/yamenTemple.js'
import { light } from '../../src/lighting/lightingRig.js'
import { beamLight } from '../../src/lighting/atmosphere.js'

function nameplates(){
  const rng=rand(1222)
  const map=paint(1024,1024,ctx=>{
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
        if(side===1&&X>4.32||side===3&&X< -1.5){
          b.box('concrete',X,Y+1.489,-.24,width+.045,3.07,.332,0x897864)
          continue
        }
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
      if(side===1&&X>4.32||side===3&&X< -1.5)continue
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
  b.box('tile',11,34.733,-22.62,10.711,.214,2.095,0x899683)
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
  const foliageStart=state.regions.shaft.children.length
  buildYamen(state,m)
  for(const tree of state.regions.shaft.children.slice(foliageStart)){
    if(!tree.geometry?.index||tree.isInstancedMesh||tree.material?.name!=='wood'&&(tree.name||tree.geometry.attributes.position.count<16000))continue
    const points=tree.geometry.attributes.position

    for(let i=0;i<points.count;i++){
      const z=points.getZ(i)
      if(z> -24.013&&points.getX(i)>12.973&&points.getY(i)>2.17)points.setZ(i,-24.013+.102*(z+24.013))
    }
    tree.geometry.computeVertexNormals()
  }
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
  bridge(b,state,11.09,15.08,-33.132,10.634,1.137,true)
  bridge(b,state,11.086,27.28,-31.571,10.874,1.111,true)
  for(const [z,y] of [[-25.93,8.83],[-31.52,12],[-28.46,14.61],[-29.913,20.56],[-31.883,29],[-33.41,33.42],[-33.326,38.211]]){
    clothesline(b,[6.39,y,z],[16.111,y+.91,z+.756],.421,rng.int(8,12),rng)
  }
  for(let i=0;i<31;i++){
    const y=rng(5.5,38),span=rng(-36,-18.136)
    const z=y>17&&span> -23.73?span-6.329:span
    if(z> -26.43&&y<17||z> -26.5&&y>26)continue
    for(let k=0;k<3;k++)b.sag('rubber',[6.32,y+k*.066,z],[z> -23.87?12.916:16.289,y+rng(.26,.65),z+rng(-.5,1.5)],rng(.41,1.351),rng(.008,.025))
  }
  for(const [x,y,z] of [[7.439,5.147,-24.531],[15.056,8.469,-24.86],[7.34,16.784,-27.526],[15.119,23.529,-24.461],[7.445,32.543,-20.571]]){
    birdcage(b,x,y,z)
    b.rod('iron',[x,y+.775,z],[x<10?6.317:16.028,y+.785,z],.024)
  }
  for(let j=0;j<5;j++){
    const y=j*6.37+3.517
    light(state,[7.558,y,-25.143],0xffb875,3.95,6.171)
    light(state,[14.888,y+1.944,-24.109],0x7bc7c3,5.33,7.34)
    beamLight(state,'shaft',[14.236,38.6,-31+j*2.35],[9.695,3.981,-30+j*2.441],2.116,0xa5ccde,.107)
  }
  sign(b,state,{text:'光明街',latin:'KWONG MING ST',x:15.524,y:5.369,z:-24.38,w:.714,h:2.271,theme:'cinnabar',bulb:2.71})
  stairTower(b,state,rng)
  hatch(b,state)
  b.finish()
  state.mark('Stair',[1.37,.13,-22.8])
  state.mark('Hatch',[11,39,-31.18])
}

function flight(b,f){
  const {x,y,height,width,from,to,count}=f
  const run=(to-from)/count,h=height/count
  const angle=-Math.atan(height/(to-from))
  const length=Math.hypot(height,to-from)
  b.box('concrete',x,y+height*.5-.116,(from+to)*.5,width,.174,length+.086,0x777868,[angle,0,0])
  for(let i=0;i<count;i++){
    const Y=y+h*(i+(h<0?0:1)),Z=from+(i+.5)*run
    b.box('concrete',x,Y-.097,Z,width,.206,Math.abs(run)+.006,0xa6a08b)
    b.box('tile',x,Y-.008,Z,width-.012,.028,Math.abs(run)+.006,0xc0ba9b)
    b.box('metal',x,Y-.008,Z+Math.sign(-run*h)*Math.abs(run)*.46,width-.02,.029,.03,0x988164)
  }
  for(const s of [-1,1]){
    const X=x+(width*.5-.061)*s
    b.rod('metal',[X,y+.919,from],[X,y+.919+height,to],.032,0xb7af8f,12)
    b.rod('iron',[X,y+.426,from],[X,y+.426+height,to],.018)
    for(let k=0;k<=4;k++){
      const Z=from+(to-from)*k*.25,H=y+height*.25*k
      b.rod('iron',[X,H-.114,Z],[X,H+.918,Z],.019)
    }
  }
}

function stairTower(b,state,rng){
  const oxide=0x5d4931,finish=0x799486
  b.box('concrete',11.189,2.935,-22.751,9.276,.24,1.906,0x847762)
  b.box('tile',11.189,3.068,-22.751,9.269,.052,1.836,0xb0a586)
  for(const Z of [-21.868,-23.659]){
    const left=Z>-22?8.703:6.714,right=Z>-22?12.93:15.744
    for(let i=0;i<3;i++)b.rod('metal',[left,3.386+i*.339,Z],[right,3.386+i*.339,Z],.029,oxide)
    for(let i=0;i<=14;i++){
      const X=left+(right-left)*i/14
      b.rod('iron',[X,3.042,Z],[X,4.074,Z],.018)
    }
    b.box('iron',11.03,2.801,Z,9.507,.27,.198)
  }
  flight(b,descent)
  b.box('tile',7.909,.036,-18.019,1.811,.146,.489,0xa89b87)
  light(state,[9.362,1.924,-21.913],0xffad6a,5.44,6.283)
  fluorescent(b,state,11.647,2.711,-22.761,1.467,.033,0xf4cb87,4.37,.071)
  print(b,'天台',12.751,4.763,-22.921,.568,.331,'jade',-pi/2,'ROOF',.602)
  print(b,'衙門',8.102,4.365,-23.529,.843,.312,'cinnabar',0,'YAMEN',.71)
  b.rod('metal',[8.104,3.266,-23.563],[8.104,4.533,-23.563],.018)
  b.box('concrete',14.375,1.43,-20.704,2.827,2.916,5.897,0x8c7c64)
  for(const X of [12.839,15.851])for(const Z of [-23.63,-17.983]){
    b.box('concrete',X,19.521,Z,.318,39.075,.393,0x827966)
    b.box('metal',X,.401,Z,.461,.783,.482,0x57534a)
  }
  b.box('stucco',15.889,19.612,-20.812,.274,39.304,5.928,0x9b947b)
  b.box('concrete',14.331,19.611,-17.887,3.097,39.419,.202,0x9d8e74)
  b.box('stucco',14.356,19.089,-23.698,3.023,33.236,.185,finish)
  b.box('concrete',14.312,38.814,-20.726,3.391,.37,6.062,0x998e7c)
  for(const f of flights)flight(b,f)
  for(let j=0;j<levels;j++){
    const Y=lowerLanding+j*storey
    b.box('ground',14.327,Y+.5*storey-.127,-18.676,2.884,.254,1.474,0x867969)
    b.box('tile',14.327,Y+.5*storey-.019,-18.676,2.882,.049,1.467,0xa49c8a)
    if(j){
      b.box('concrete',14.356,Y-.146,-22.579,2.888,.302,2.148,0x998674)
      b.box('tile',14.356,Y-.018,-22.581,2.87,.046,2.132,0xafa691)
      b.box('iron',14.364,Y-.226,-21.633,3.003,.275,.189)
      b.box('stucco',12.912,Y+1.388,-22.932,.17,2.995,1.439,finish)
    }
    b.box('paint',12.919,Y+1.379,-20.241,.161,3.203,4.268,0x6f7d68)
    b.box('concrete',12.768,Y-.073,-20.819,.397,.328,5.753,0x827767)
    b.frame([12.759,Y+1.317,-20.294],[0,-pi/2,0],()=>apartment(b,0,0,.026,2.81,1.442,rng,false))
    b.box('tile',15.719,Y+.927,-20.811,.042,1.899,5.346,0x5c8078)
    print(b,String(j+1)+'樓',14.762,Y+1.621,-23.578,.781,.456,'pearl',0,'',.253,true)
    print(b,String(j+2)+'樓',14.144,Y+2.996,-18.008,.819,.436,'jadePaper',pi,'',.21)
    b.box('metal',13.677,Y+2.468,-22.517,.284,.068,1.029,0xbec5ba)
    b.rod('light',[13.677,Y+2.417,-22.973],[13.677,Y+2.417,-22.071],.023,0xb9f9e3)
    b.box('metal',14.522,Y+3.986,-18.389,.942,.084,.173,0xbec1af)
    b.rod('glow',[14.145,Y+3.921,-18.389],[14.932,Y+3.921,-18.389],.026,0xffd5a2)
    light(state,[13.729,Y+2.076,-22.684],0x89e2dc,3.226,4.44)
    light(state,[14.456,Y+3.678,-18.516],0xffc777,3.064,4.71)
  }
  const main=[9.451,12.779]
  for(const x of main)for(const z of [-23.498,-30.591]){
    b.box('concrete',x,17.402,z,.337,34.886,.345,0x81745e)
    b.box('ground',x,.362,z,.479,.695,.446,0x756951)
    for(let i=0;i<10;i++)b.box('iron',x,i*3.141+1.7,z,.373,.087,.383,0xb0ad90)
  }
  for(const y of [28.777,31.793,34.715]){
    b.box('concrete',9.489,y-.096,-27.152,6.947,.287,8.211,0x797567)
    b.box('iron',9.467,y-.284,-23.167,6.871,.328,.318,0x968974)
    for(const x of [7.967,11.013]){
      b.box('stucco',x,y-1.715,-23.323,3.176,2.896,.349,0x9e8673)
      apartment(b,x,y-1.621,-23.056,2.293,1.654,rng,true)
    }
    b.box('concrete',9.493,y-1.578,-31.174,7.043,3.331,.382,0x89765a)
    b.box('concrete',12.677,y-1.541,-27.116,.37,3.181,8.184,0x767566)
  }
  for(const s of [-1,1]){
    const X=s<0?8.004:14.112,w=s<0?3.46:4.034
    b.box('stucco',X,36.785,s<0?-23.244:-23.823,w,4.028,.523,s<0?0x8f8b71:0x787462)
    apartment(b,X,36.308,s<0?-22.894:-23.496,2.247,1.467,rng,true)
    b.box('concrete',X,38.537,-26.986,w,.439,8.752,0x726958)
    b.box('sheet',X,37.764,-22.521,w,.121,1.096,0x8a6b55,[.128,0,0])
  }
  for(const x of [9.56,12.453]){
    b.rod('metal',[x,34.713,-22.718],[x,38.87,-22.718],.079,0x83745e)
    for(let i=0;i<4;i++)pipeJoint(b,x,35.27+i,-22.719,.074)
  }
  b.box('concrete',7.119,38.665,-20.669,3.349,.509,5.051,0x847b70)
  b.box('concrete',14.576,38.665,-20.669,3.855,.509,5.051,0x847b70)
  b.box('concrete',10.72,38.665,-22.681,4.223,.508,1.147,0x847b70)
  b.box('metal',11,38.262,-22.883,10.783,.357,.436,0x745741)
  b.box('stucco',9.181,36.812,-18.217,7.127,4.241,.421,0x566153)
  b.box('tile',7.188,34.73,-19.896,3.126,.224,3.714,0x847762)
  for(const x of [8.699,12.709]){
    b.box('concrete',x,36.763,-21.791,.168,4.178,.18,0x796a50)
    b.box('iron',x,38.443,-20.077,.178,.227,3.52)
    b.box('metal',x,34.653,-20.037,.181,.238,3.62,0x8c7c69)
    b.sag('rubber',[x,38.374,-21.819],[x,38.212,-18.592],.379,.017)
  }
  for(const Y of [35.177,35.757])b.rod('metal',[8.707,Y,-21.62],[12.697,Y,-21.62],.034,0x8b7b62)
  for(let j=0;j<8;j++)b.rod('iron',[8.759+j*.543,34.658,-21.619],[8.759+j*.543,35.756,-21.619],.021)
  for(let j=0;j<3;j++){
    const z=-18.914-.632*j
    b.sag('rubber',[8.519,38.7,z],[12.857,38.679,z],.234,.027)
    beamLight(state,'shaft',[10.139,39.522,z],[10.939,18.016,z-.966],1.266,0xc0e5fc,.182)
  }
  light(state,[10.811,32.679,-20.926],0x64ced5,12.322,10.328)
  light(state,[10.779,26.788,-21.127],0xc0916f,9.127,9.412)
  for(const X of [8.046,14.164]){
    b.box('concrete',X,38.639,-35.086,4.306,.468,8.337,0x797065)
    b.box('ground',X,38.892,-35.115,4.284,.073,8.416,0x817562)
    for(const z of [-31.676,-34.294,-37.862]){
      b.box('iron',X,38.286,z,4.939,.357,.351)
      b.box('concrete',X,39.016,z,.537,.209,.536,0x968675)
      b.rod('iron',[X,39.068,z],[X,39.556,z],.12)
      b.cyl('iron',X,39.55,z,.188,.107)
    }
    for(let i=0;i<4;i++)b.rod('metal',[X+.257*i,38.99,-31.288],[X+.257*i,38.99,-38.527],.049,0xb6ab8e)
  }
  b.box('concrete',11.053,38.409,-35.34,10.884,.176,8.117,0x897262)
  b.box('iron',9.278,34.519,-21.673,7.167,.232,.237)
  b.box('wood',11,39.015,-35.233,1.876,.099,8.802,0x563e28,[.009,0,0])
  b.box('metal',11,38.104,-21.898,3.75,.081,.36,0x75674b)
  fluorescent(b,state,10.993,38.013,-21.916,2.113,.01,0xffdfaf,4.491,.054)
  light(state,[10.862,36.98,-20.584],0xd0ffff,4.423,4.589)
  print(b,'天台',11,37.689,-22.696,.956,.319,'jade',0,'ROOF',.746)
  print(b,'天台',10.529,36.626,-18.439,1.194,.47,'pearl',pi,'ROOF',.104)
  for(const x of [7.018,12.673]){
    b.sag('rubber',[x,37.746,-18.777],[x,37.692,-22.766],.276,.026)
    b.rod('iron',[x,34.871,-18.742],[x,38.719,-18.742],.087)
  }
}
