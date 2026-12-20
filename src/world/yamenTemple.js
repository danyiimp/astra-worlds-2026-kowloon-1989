import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three'
import { Batch } from './geometry.js'
import { pi, TAU, rand } from '../worldState.js'
import { light } from '../lighting/lightingRig.js'
import { beamLight, steam } from '../lighting/atmosphere.js'
import { sign, print } from './signage.js'

function lantern(b,x,y,z){
  const red=0xff2914
  b.rod('iron',[x,y+.188,z],[x,y+.62,z],.007)
  b.ball('glow',x,y,z,.449,.494,.449,red,null,20)
  for(const s of [-1,1]){
    b.cyl('paint',x,y+s*.213,z,.12,.063,0xa67622)
    b.ring('paint',x,y+s*.184,z,.152,.011,0xf2bc59,[pi/2,0,0])
  }
  for(let i=0;i<8;i++){
    const a=pi*i/8
    b.ring('paint',x,y,z,.229,.005,0xb53515,[0,a,0],16)
  }
  b.cyl('cloth',x,y-.351,z,.027,.221,0xe83916)
  b.ball('paint',x,y-.269,z,.066,.063,.071,0xe7b152)
}

function eaves(b,x,y,z,w,d,rng,green){
  const tile=green?0x467c65:0x495357
  for(const s of [-1,1]){
    const n=Math.floor(w/.121)
    for(let i=0;i<=n;i++){
      const u=i/n-.5
      const lift=.48*Math.pow(Math.abs(u)*2,6)
      const curve=[]
      for(let j=0;j<=4;j++){
        const t=j/4
        curve.push([x+u*(w-.61*(1-t)),y+.926*(1-t)**1.43+lift*(.41+.59*t),z+s*d*.5*t])
      }
      const c=rng.pick([tile,tile,tile,green?0x53785d:0x3e4449,green?0x36554a:0x68706b])
      b.curve('paint',curve,.088,c,8,7)
      b.cyl('paint',x+u*w,y+lift,z+s*(d*.5+.011),.084,.061,c,[pi/2,0,0],8)
      if(i%3===0)b.ball('steel',x+u*w,y+lift,z+s*(d*.5+.054),.074,.074,.028,0xcbaa73,null,7)
    }
    for(let i=0;i<8;i++){
      const t=i/8
      const Y=y+.91*(1-t)**1.43+.021
      const a=w*.497-.305*(1-t)
      b.curve('iron',[[x-a,Y+.29,z+s*d*.5*t],[x-a*.58,Y+.02,z+s*d*.5*t],[x,Y,z+s*d*.5*t],[x+a*.58,Y+.02,z+s*d*.5*t],[x+a,Y+.29,z+s*d*.5*t]],.018,0xffffff,22)
    }
    const edge=x+s*(w*.5-.324)
    b.curve('paint',[[x,y+1.013,z],[edge-.861*s,y+1.097,z],[edge,y+1.36,z],[edge+.237*s,y+1.681,z]],.104,tile,16,10)
    b.ball('paint',edge+.117*s,y+1.563,z,.188,.243,.188,0xc39553)
    if(green){
      for(let j=0;j<3;j++){
        const u=edge+s*(.13-j*.15)
        const h=y+1.381-j*.116
        b.curve('paint',[[u,h,z],[u+.065*s,h+.218,z],[u-.113*s,h+.351,z],[u-.191*s,h+.315,z]],.038,0xc49346,12,8)
      }
      b.ball('paint',edge+.221*s,y+1.729,z,.121,.121,.132,0xe4b858)
    }
  }
  b.box('paint',x,y+.117,z,w-.55,.153,d-.582,tile)
  b.box('wood',x,y-.081,z,w-.708,.193,d-.654,0xb04b24)
}

function hall(b,state,x,z,w,d,temple,rng){
  const y=temple?3.194:3.74,front=z+d*.5
  const paint=temple?0xc22817:0x824132
  b.box('concrete',x,.255,z,w+.336,.476,d+.822,0xb7b2a1)
  b.box('concrete',x,y*.495,z-.32,w-.538,y-.475,d-.56,0xe9ceb0)
  b.box('wood',x,1.688,front-.463,w-.773,2.528,.093,0x502718)
  for(let i=0;i<4;i++)b.box('concrete',x,.074+i*.12,front+.907-i*.232,w*.57,.142,.263,0xdedacc)
  for(let j=0;j<=4;j++){
    const X=x+(j/4-.5)*(w-.73)
    b.cyl('paint',X,y*.5+.171,front+.08,.121,y-.275,paint,null,14)
    b.cyl('concrete',X,.552,front+.08,.166,.243,0xdac6a0)
    for(const dy of [.09,.173,.322])b.box('paint',X,y-dy,front+.081,.711-dy,.081,.678-dy,dy>.2?0xca8b3c:0x397268)
    b.cyl('steel',X,y-.434,front+.08,.137,.057,0xf9bd47)
    if(j===4)continue
    const W=(w-.911)/4,X2=X+(w-.73)/8
    b.box('light',X2,1.721,front-.387,W*.93,1.831,.043,temple?0xe86721:0xae6934)
    for(let k=0;k<6;k++)b.box('wood',X2-W*.447+W*.177*k,1.711,front-.347,.034,1.847,.049,0x853724)
    for(let k=0;k<6;k++)b.box('wood',X2,1.008+k*.284,front-.346,W,.028,.052,0x692a20)
    if(j===0||j===3)lantern(b,X2,y-.656,front+.444)
  }
  b.box('paint',x,y-.186,front+.19,w-.329,.32,.182,0x266254)
  b.box('paint',x,y-.39,front+.193,w-.505,.091,.177,0xc99c42)
  eaves(b,x,y,z,w+.74,d+1.333,rng,temple)
  sign(b,state,{text:temple?'天后廟':'衙門',x,y:y-.437,z:front+.381,w:temple?1.476:1.381,h:.538,theme:'cinnabar',hand:true,power:1.11,bulb:1.44})
  for(const s of [-1,1]){
    light(state,[x+s*w*.338,y-.947,front+.588],0xff6929,3.8,5.25)
    print(b,temple?(s>0?'風調雨順':'國泰民安'):(s>0?'樂善':'好施'),x+s*(w*.5-.369),1.532,front+.211,.183,1.649,'cinnabar',0,'',.339,true)
  }
  b.panel('occlusion',x,.045,z,w*1.7,d*2,0xffffff,0,-pi/2)
  if(temple){
    const Y=y+1.999,Z=front+.716
    for(const dx of [-1,1]){
      const X=x+dx*w*.514
      b.rod('iron',[X,0,Z+1.153],[X,Y,Z+1.153],.053)
      b.rod('iron',[X,Y,Z-1.42],[X,Y,Z+1.21],.046)
      b.rod('iron',[X,Y-.713,Z+1.153],[X,Y,Z+.496],.029)
    }
    for(let i=0;i<=27;i++)b.rod('steel',[x-w*.514+i*w*1.028/27,Y,Z-1.421],[x-w*.514+i*w*1.028/27,Y,Z+1.144],.012,0xb7aaa0,5)
    for(let i=0;i<=14;i++)b.rod('iron',[x-w*.514,Y,Z-1.42+i*.185],[x+w*.514,Y,Z-1.42+i*.185],i%7===0?.033:.009,0xffffff,5)
    for(let i=0;i<11;i++)b.box('flat',x+rng(-w*.479,w*.479),Y+.044,Z+rng(-1,1),rng(.064,.207),.018,rng(.084,.224),rng.pick([0x998250,0xbaba98,0x6a4621]),[0,rng(-pi,pi),.1])
    const burner=front+1.827
    steam(state,x,1.34,burner,.467,2.369,0xffcb96,15,'shaft')
    for(let i=0;i<5;i++){
      const X=x+(i-2)*.475,Z=front+.566
      b.rod('iron',[X,y-.089,Z],[X,y-.463,Z],.007)
      const spiral=[]
      for(let k=0;k<57;k++){
        const a=k*.792,r=.018+.144*(k/56)
        spiral.push([X+Math.cos(a)*r,y-.45-.331*k/56,Z+Math.sin(a)*r])
      }
      b.curve('wood',spiral,.014,0xc18452,83,5)
      b.box('paint',X,y-.665,Z,.06,.153,.008,0xd63121,[0,.2*i,0])
    }
    b.cyl('metal',x,.369,burner,.104,.641,0xaa9163)
    b.cyl('steel',x,.748,burner,.318,.341,0x976321,null,24,.144)
    b.ring('steel',x,.927,burner,.325,.043,0xbf8841,[pi/2,0,0])
    for(let i=0;i<23;i++){
      const dx=rng(-.2,.2),dz=rng(-.17,.17)
      const tip=[x+dx*1.316,rng(1.3,1.6),burner+dz]
      b.rod('paint',[x+dx,.91,burner+dz],tip,.006,0xa22d1e,5)
      b.ball('glow',...tip,.022,.022,.022,0xff3913,null,6)
    }
  }
}

function courtyard(b,rng){
  b.frame([9.72,.035,-27.58],[0,.126,0],()=>{
    const wood=0x875934
    b.cyl('wood',0,.688,0,.578,.085,wood,null,32)
    b.cyl('concrete',0,.314,0,.183,.638,0x897c62,null,12,.234)
    b.cyl('concrete',0,.053,0,.387,.106,0x9b947d,null,16)
    b.panel('occlusion',0,.004,0,2.314,2.342,0xffffff,0,-pi/2)
    b.box('flat',.022,.738,-.077,.593,.018,.582,0xbb975e)
    for(let i=0;i<=8;i++){
      b.box('flat',-.226+.062*i,.748,-.077,.003,.003,.507,0x483020)
      b.box('flat',.022,.748,-.326+.062*i,.507,.003,.003,0x483020)
    }
    for(let k=0;k<16;k++){
      const X=-.226+rng.int(0,8)*.062,Z=-.326+rng.int(0,8)*.062
      b.cyl('paint',X,.76,Z,.028,.022,k%2?0xa3301d:0x37291e,null,11)
    }
    b.ball('vinyl',.394,.821,.078,.164,.149,.158,0x66371c,null,18)
    b.cyl('paint',.394,.899,.078,.062,.025,0x814323)
    b.curve('paint',[[.457,.806,.078],[.513,.831,.083],[.529,.891,.081]],.017,0x9c6135)
    for(const d of [-1,1]){
      b.cyl('enamel',.324*d,.774,.253,.045,.086,0xdac39e,null,17,.031)
      b.cyl('flat',.324*d,.818,.253,.039,.004,0x794121)
    }
    for(const [x,z,r] of [[-.784,-.104,.227],[.859,.176,-.352],[.127,.795,.024]]){
      b.frame([x,0,z],[0,r,0],()=>{
        b.rounded('wood',0,.353,0,.395,.058,.359,.023,wood)
        for(const u of [-1,1])for(const v of [-1,1])b.beam('wood',[u*.133,.362,v*.113],[u*.156,.014,v*.134],.045,.047,wood)
        b.panel('occlusion',0,.004,0,.879,.789,0xffffff,0,-pi/2)
      })
    }
  })
  for(let i=0;i<193;i++){
    const side=rng()>.57
    const a=rng(0,TAU),r=rng(.78,3.567)
    const X=(side?7.8:15.12)+Math.cos(a)*r,Z=(side?-27.65:-23.848)+Math.sin(a)*r
    b.ball('cloth',X,.042,Z,rng(.036,.073),.009,rng(.057,.158),rng.pick([0xbd8636,0x84864d,0x7d613c]),[.022,a,.029],6)
  }
}

function tree(b,rng,x,z){
  b.cyl('concrete',x,.212,z,.796,.395,0xd08b4e,null,10)
  b.cyl('flat',x,.419,z,.71,.04,0x4d402d,null,10)
  b.curve('wood',[[x,0,z],[x-.132,1.634,z+.183],[x+.352,3.214,z],[x+.309,4.12,z-.113]],.149,0x67472c)
  const leaves=new BufferGeometry(),pos=[],uv=[],index=[],colors=[]
  function leaf(X,Y,Z){
    const l=rng(.112,.287),w=rng(.046,.089),a=rng(0,TAU)
    const dx=l*Math.cos(a),dz=l*Math.sin(a),dy=rng(-.21,.13)
    const wx=w*Math.sin(a),wz=-w*Math.cos(a),k=pos.length/3
    pos.push(X,Y,Z,X+dx*.44+wx,Y+.018+dy*.43,Z+dz*.44+wz,X+dx,Y+dy,Z+dz,X+dx*.44-wx,Y+.018+dy*.43,Z+dz*.44-wz,X+dx*.48,Y+.051+dy*.43,Z+dz*.48)
    index.push(k,k+1,k+4,k+1,k+2,k+4,k+2,k+3,k+4,k+3,k,k+4)
    uv.push(0,.5,.5,1,1,.5,.5,0,.5,.5)
    const shade=rng(.376,1.298)
    for(let i=0;i<5;i++)colors.push(.109*shade,.245*shade,.054*shade)
  }
  for(let i=0;i<11;i++){
    const a=TAU*i/11,r=rng(.431,1.217)
    const X=x+r*Math.sin(a),Z=z+r*Math.cos(a),Y=rng(2.411,4.181)
    b.curve('wood',[[x,1.541,z],[X,Y-.569,Z],[X+.241,Y+.273,Z-.269]],.051,0x786146,8)
    for(let j=0;j<21;j++){
      const p=[X+rng(-.54,.56),Y+rng(-.3,.5),Z+rng(-.54,.54)]
      b.rod('wood',[X,Y-.442,Z],p,.016,0x948763,5)
      for(let k=0;k<19;k++)leaf(p[0]+rng(-.204,.204),p[1]+rng(-.132,.132),p[2]+rng(-.186,.186))
    }
  }
  leaves.setAttribute('position',new Float32BufferAttribute(pos,3))
  leaves.setAttribute('uv',new Float32BufferAttribute(uv,2))
  leaves.setAttribute('color',new Float32BufferAttribute(colors,3))
  leaves.setIndex(index);leaves.computeVertexNormals()
  const plant=b.materials.cloth.userData.vertexVariant?.clone()??b.materials.cloth.clone()
  plant.vertexColors=true
  const foliage=new Mesh(leaves,plant)
  foliage.castShadow=foliage.receiveShadow=true
  b.parent.add(foliage)
  b.panel('occlusion',x,.048,z,3.69,3.68,0xffffff,0,-pi/2)
}

export function buildYamen(state,m){
  const rng=rand(1889)
  const b=new Batch(state.regions.shaft,m,'Yamen and Tin Hau')
  b.box('ground',11,-.079,-28,11.925,.22,21.69,0xb7b4a1)
  for(let j=0;j<4;j++)b.box('concrete',11,.081,-21.276-j*1.273,8.09,.139,.972,0xb2b0ac)
  hall(b,state,9.544,-34.634,7.411,4.59,false,rng)
  hall(b,state,14.276,-29.871,4.058,3.754,true,rng)
  courtyard(b,rand(1968))
  tree(b,rng,7.804,-27.654)
  tree(b,rng,15.117,-23.848)
  for(let j=0;j<9;j++){
    const X=6.839+j*1.091
    lantern(b,X,4.841+.59*Math.pow((X-11.21)/4.3,2),-27.174)
  }
  b.sag('rubber',[5.597,5.915,-27.174],[16.88,5.91,-27.174],.743,.019)
  light(state,[10.072,5.875,-28.461],0xffd18c,28.7,13.3)
  light(state,[13.961,3.568,-26.985],0xff8631,11,7)
  beamLight(state,'shaft',[11.903,35,-28.762],[9.027,.1,-28.119],4.74,0xffc782,.129)
  b.finish()
  state.mark('衙門',[9.544,.487,-31.684])
  state.mark('天后廟',[14.276,.465,-27.66])
}
