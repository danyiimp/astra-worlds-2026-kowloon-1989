import { pi, TAU, rand } from '../worldState.js'
import { urbanBatch } from './districtMaterials.js'
import { footprint } from '../settings/kowloon.js'

const bare=[0,0,0,0],flat=[0,0,0]
const housing=[0xc0c1a8,0xb5b8b2,0x939fa1,0xcac2a8,0x918b82,0xdbd1b3,0xb7b9b1,0xcda989,0xa7bab5]
const trees=[0x3f512e,0x425931,0x566737,0x304630,0x5c693c,0x58683f,0x345139]
const cars=[0xa72717,0xebe4ce,0x295363,0x667376,0x7f2c1e,0xc5ac78,0xd58432,0xc4c2b8]
const taxi=0xc52517
const road=0x454947
const stone=0x89887a

function tree(b,r,x,z,h){
  b.box(x,h*.35,z,.166,h*.7,.176,0x524737)
  const count=h>4?11:7
  const shade=r.pick(trees)
  for(let i=0;i<count;i++){
    const a=2.4*i,radius=r(.02,.313)*h
    const px=x+Math.sin(a)*radius,pz=z+Math.cos(a)*radius
    const d=r(.39,.636)*h
    b.part('tree',px,h*(.972-radius/h),pz,d,d*r(.69,1.08),d,i%3===0?r.pick(trees):shade,[r(),r(),r()])
  }
}

function housingBlock(b,r,x,z,w,d,h,yaw,near,estate=false){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const dir=[0,yaw,0]
  const time=estate?r(1960,1978):r(1950,1979)
  const rule=[0,4,time,Math.min(1,r(.11,.35)*26/h)]
  const color=r.pick(housing),id=r()
  const roof=r.pick([0x848582,0x8c796a,0x77756c,0xbcb2a2,0x959892])
  const part=(ox,y,oz,width,height,depth,col,tile=-1,repeat=1)=>{
    b.box(x+c*ox+s*oz,y,z+c*oz-s*ox,width,height,depth,col,dir,rule,tile,repeat,id,h)
  }
  part(0,h*.5,0,w,h,d,color,estate?r.int(56,63):r.int(0,7),Math.max(1,Math.round(w/(estate?12:9))))
  part(0,h+.183,0,w+.368,.372,d+.411,roof,48)
  part(-.163*w,h+1.794,0,w*.297,3.015,d*.415,roof,48)
  if(near){
    for(const f of [-1,1]){
      part(f*(w*.5-.099),h+.467,0,.191,.751,d,stone)
      part(0,h+.45,f*d*.491,w,.723,.158,stone)
      if(estate)part(f*w*.34,h*.51,d*.501,w*.102,h*1.03,1.491,color,59)
    }
    const bays=Math.round(w/8)
    for(let i=0;i<bays;i++){
      const X=w*((i+.5)/bays-.5)
      part(X,h+.891,d*.245,1.811,1.224,2.4,stone,49)
      part(X,h+2.071,-d*.366,.088,3.846,.084,0x373a35)
      part(X,h+3.99,-d*.366,2.01,.108,.101,0x383936)
      part(X-w*.097,h*.5,d*.496,.198,h+.93,.469,0x6a695e)
    }
    for(let j=1;j<h/2.95;j+=2){
      part(0,j*2.94+.08,0,w+.844,.227,d+.795,r.pick(housing))
    }
  }
}

function lane(b,x,z,horizontal,length){
  const rot=[0,horizontal?0:pi*.5,0]
  const sign=horizontal?1:-1
  const at=(u,y,v,w,h,d,color,tile=-1,power=1,minimum=0)=>{
    b.box(x+(horizontal?u:v),y,z+(horizontal?v:-u),w,h,d,color,rot,bare,tile,power,0,minimum)
  }
  at(0,-.099,0,length,.17,14.01,road)
  for(const s of [-1,1]){
    at(0,.019,s*9.129,length-14,.128,4.44,stone,52)
    at(0,.048,s*6.993,length-14,.144,.19,0xb9ad91)
    at(0,.004,s*6.756,length-14,.023,.121,0xd5a03f)
    for(let k=0;k<2;k++)at(0,.002,s*(.064+k*.26),length-14,.014,.101,0xd4cdad)
    for(let u=-length*.5+16;u<length*.5-8;u+=6)at(u,.004,s*3.4,2.9,.018,.118,0xf2e5bf)
    for(let u=-length*.5+18;u<length*.5-10;u+=20.95){
      at(u,3.92,s*7.52,.118,7.828,.128,0x444443)
      at(u,7.733,s*6.413,.083,.086,2.419,0x383b38)
      at(u,7.663,s*5.042,.389,.166,1.144,0x656765)
      at(u,7.558,s*5.001,.274,.08,.966,0xffb05a,64,5.5,.099)
      at(u,1.039,s*7.52,.201,1.916,.191,0x444542)
    }
    for(let i=0;i<15;i++)at(s*(length*.5-12),.007,(i-7)*.852,3.174,.013,.456,0xd6c6a0)
    for(let u=-length*.5+14;u<length*.5-17;u+=3.8){
      if(Math.abs(u)<4.2||sign<0&&Math.abs(u)<18)continue
      at(u,.681,s*7.214,.078,1.248,.081,0x647879)
      at(u+1.893,1.286,s*7.214,3.81,.063,.078,0x788782)
      at(u+1.899,.448,s*7.214,3.807,.069,.069,0x676863)
    }
  }
}

function vehicle(b,r,x,z,horizontal,k,id,velocity,bus=false){
  const dir=velocity<0?-1:1
  const rule=[0,horizontal?5:6,id,velocity]
  const mat=r()<.492?taxi:r.pick(cars)
  const color=bus?r.pick([0xad381f,0xe1b051,0x367863]):mat
  const rot=[0,horizontal?0:-pi*.5,0]
  const add=(a,y,v,w,h,d,col,tile=-1,power=1,base=0)=>{
    b.box(x+(horizontal?a*dir:v+k),y,z+(horizontal?v+k:a*dir),w,h,d,col,rot,rule,tile,power,0,base)
  }
  const length=bus?9.557:4.29,width=bus?2.45:1.75,head=length*.5
  add(0,.047,0,length*1.036,.014,width*1.086,0x222522)
  add(0,.351,0,length-.21,.183,width-.049,0x232527)
  add(0,.612,0,length,.521,width,color)
  add(-.187,1.094,0,bus?length-.42:2.44,.563,width-.18,0x193640)
  add(0,.394,0,length+.078,.108,width+.016,0x756e5d)
  add(-head-.046,.61,0,.063,.151,.453,0xedbe5b)
  add(head+.041,.584,0,.061,.14,.407,0xe8dfce)
  for(const s of [-1,1]){
    add(s*head,.336,0,.098,.116,width,0x252928)
    add(0,.812,s*(width*.5+.013),length-.06,.04,.05,0xbdb9ad)
    add(bus?head-.37:.947,bus?1.711:1.034,s*width*.524,.165,.135,.18,0x4b514c)
    for(const f of [-1,1]){
      const X=length*.31*s*dir,Z=k+f*width*.496
      const wheel=[pi*.5,rot[1],0,'YXZ']
      const size=bus?.829:.583
      b.part('cyl',x+(horizontal?X:Z),size*.5,z+(horizontal?Z:X),size,.146,size,0x222525,wheel,rule)
      b.part('cyl',x+(horizontal?X:Z),size*.5,z+(horizontal?Z:X),size*.53,.176,size*.53,0xabaa9f,wheel,rule)
    }
  }
  add(-.179,1.41,0,bus?length-.22:2.468,.108,width-.102,mat===taxi?0xc1bba8:color)
  if(bus){
    add(0,1.81,0,length,.84,width,0xe9d196)
    add(-head-.047,2.617,0,.121,1.188,.97,0x283733)
    add(head-.069,1.421,0,.165,1.097,width-.294,0x1e383b)
    add(head-.069,2.802,0,.176,1.043,width-.273,0x20343c)
    for(const s of [-1,1]){
      add(0,1.056,s*.5*width,length-.063,.104,.067,0xaa2a17)
      add(0,2.223,s*.5*width,length-.059,.076,.068,0xaa2a17)
      add(head-.831,1.317,s*.502*width,1.351,2.037,.046,0x303a39)
      add(head-.822,1.313,s*.511*width,.073,2.094,.067,0xdac99b)
      add(-.493,1.761,s*.502*width,5.941,.712,.081,0xefe3c1,37)
    }
    add(0,2.728,0,length-.127,1.02,width-.12,0x2d4346)
    add(0,3.51,0,length-.064,.538,width-.061,color)
    add(0,3.769,0,length-.129,.14,width-.134,0xccb777)
    add(0,.875,0,length,.249,width,0xb7412a)
    for(let i=0;i<9;i++){
      add(i-4,2.694,0,.109,1.057,width-.04,0xc4bda5)
      add(i-4,1.124,0,.099,.6,width-.06,0xdfc693)
    }
    add(head-.045,2.025,0,.096,.419,1.847,0xffc888,64,1.4,.28)
  }else{
    add(-.241,1.126,0,.11,.614,width-.146,0x514f41)
    add(-1.417,1.036,0,.191,.473,width-.167,color)
    for(const v of [-1,1]){
      add(v*.651-.127,.766,.88,.197,.052,.025,0xbbae94)
      const off=v*1.221-.199
      b.box(x+(horizontal?off*dir:k),1.122,z+(horizontal?k:off*dir),.327,.624,1.537,0x2d464c,[0,rot[1],v*dir*.51,'YXZ'],rule)
    }
    if(mat===taxi)add(-.268,1.542,0,.537,.191,.312,0xfff0cc,64,1.414,.37)
  }
  for(const s of [-1,1]){
    add(head+.01,.695,s*width*.352,.066,.171,.344,0xffdab3,64,8,.13)
    add(-head-.01,.713,s*width*.352,.055,.137,.359,0xff1a09,64,3,.18)
  }
}

function recreation(b,r){
  const angle=[0,.036,0]
  b.box(-47,-.031,102.7,99,.141,67,0x566956,angle)
  for(let j=0;j<2;j++){
    const x=-72+j*49
    b.box(x,.067,101.5,43.9,.058,33,0x698173,angle)
    for(let k=0;k<3;k++){
      const X=x+(k-1)*17.188
      b.box(X,.101,101.5,.128,.018,27.8,0xc6cab0)
    }
    for(const s of [-1,1]){
      b.box(x,.101,101.5+13.9*s,34.4,.019,.134,0xdcdaba)
      b.box(x+s*14.535,.101,101.5,5.19,.022,10.26,0x945e40)
    }
    for(let i=0;i<30;i++){
      const a=i/30*TAU
      b.box(x+3.835*Math.sin(a),.118,101.5+3.835*Math.cos(a),.839,.02,.166,0xd6d2b7,[0,a,0])
    }
  }
  for(let i=0;i<38;i++){
    const x=r(-96,95),z=r.pick([68,75,127,138])+r(-2.31,2.31)
    tree(b,r,x,z,r(3.114,7.94))
  }
  for(let i=0;i<30;i++){
    const z=71+i*2.146
    const x=58+19*Math.sin(i*.27)
    b.box(x,.064,z,9.047,.186,4.64,0xa5987e,[0,Math.atan(2.28*Math.cos(i*.27)),0])
    if(i%2===0)tree(b,r,x+(i%4?-17:16),z,r(3,8))
  }
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
    const x=-93+12.6*i,z=-160+j*16.86
    b.box(x,.121,z,8.35,.381,12.4,0x9b947b)
    b.box(x,1.58,z,6.51,3.06,9.5,r.pick(roofColours),angle,bare,49)
    for(const s of [-1,1])b.box(x+s*1.77,3.654,z,3.974,.254,10.112,0x767669,[0,0,-s*.309],bare,51)
  }
}
const roofColours=[0x95816f,0xa5afa9,0x607a74,0x705952]

export function buildSurroundings(parent,materials){
  const r=rand(207713)
  const b=urbanBatch(parent,materials,'Street life')
  const d=urbanBatch(parent,materials,'Kowloon basin',false)
  const {north,south}=footprint
  const middle=(north+south)/2
  b.box(0,-.442,0,5200,.46,5200,0x555449)
  b.box(0,-.157,106,210,.16,99,0x686b4e,flat,bare,48)
  b.box(0,-.089,68,205,.141,5.42,0xaaa18d,flat,bare,52)
  b.box(0,-.089,145,205,.141,6.42,0x978c7a,flat,bare,52)
  for(const x of [-103,1,102])b.box(x,-.077,105,4.291,.131,84,0x978c7a,flat,bare,52)
  for(const depth of [north-11,south+11])lane(b,0,depth,true,232)
  for(const x of [-116,116])lane(b,x,middle,false,south-north+22)
  for(const s of [-1,1]){
    b.box(0,-.179,s>0?south+11:north-11,546,.098,14.03,road)
    b.box(s*116,-.179,middle,14.03,.099,553,road)
    for(let k=0;k<2;k++){
      const axis=k===0,offset=axis?(s>0?south+11:north-11):116*s
      for(const sign of [-1,1]){
        for(let lane=0;lane<2;lane++){
          const speed=(lane?7.04:9.19)*sign
          const v=sign*(lane?4.987:1.704)*(axis?-1:1)
          for(let j=0;j<14;j++){
            const start=-261+j*(520/14)+r(-8.1,8.1)
            vehicle(b,r,axis?0:offset,axis?offset:0,axis,v,start,speed,lane===1&&j%6===1)
          }
        }
      }
    }
  }
  recreation(b,r)
  streetLife(b,rand(13109))
  for(let i=0;i<4;i++){
    const x=14+(i%2)*57,z=-124-Math.floor(i/2)*61
    housingBlock(b,r,x,z,38,16,r(32,54),-.114,true,true)
    housingBlock(b,r,x+10,z-17,16,24,r(34,54),-.114,true,true)
    for(let j=0;j<11;j++)tree(b,r,x+r(-23,23),z+r(10.3,17.1),r(4.01,7.83))
  }
  for(const s of [-1,1]){
    for(let j=0;j<7;j++){
      const z=119-j*45
      const x=(146+r(-4,7))*s
      const h=r(12,26)
      housingBlock(b,r,x,z,39,14,h,pi*.5+r(-.06,.04),true)
      for(let k=0;k<5;k++)tree(b,r,s*r(127,133),z+r(-19,19),r(3.2,6.9))
    }
    for(let j=0;j<15;j++){
      const z=r(north+2,south-2)
      if(j%2===1)tree(b,r,s*125.2,z,r(3.8,7.19))
      tree(b,r,r(-99,101),s>0?south+21:north-21,r(3.2,6.8))
    }
  }
  for(let j=-13;j<=13;j++)for(let i=-16;i<=16;i++){
    const x=i*76,z=j*87-23
    const distance=Math.hypot(x,z+23)
    if(distance>1230||Math.abs(i)<=1&&Math.abs(j)<=2)continue
    if(Math.abs(i)===2&&Math.abs(j)<=2)continue
    const near=distance<347
    const out=near?b:d
    const yaw=.117*Math.sin(i*.48)+.043*Math.cos(j*.67)
    const density=r()
    const blockHeight=r(14,32)+Math.max(0,distance-329)*.013
    const park=density<.13
    out.box(x,-.155,z,65,.164,76,park?0x4c6037:0x848075,[0,yaw,0])
    if(park){
      for(let k=0;k<14;k++)tree(out,r,x+r(-29,29),z+r(-34,34),r(4.2,12.36))
      continue
    }
    const count=density>.57?3:2
    for(let col=0;col<count;col++)for(let row=0;row<3;row++){
      const X=x+(col-(count-1)*.5)*61/count+r(-1.638,1.638)
      const Z=z+(row-1)*22.471+r(-1.728,1.728)
      const h=blockHeight*r(.618,1.255)+r()**6*(near?9:64)
      const w=r(.713,.979)*64/count
      const size=r(13.45,21.88)
      housingBlock(out,r,X,Z,w,size,h,yaw,near,density<.321)
      if(near&&r()<.743)tree(out,r,X-w*.41,Z+size*.58,r(3.5,8.21))
    }
    if(near)for(const d of [-1,1])for(let q=0;q<7;q++){
      const X=x+d*32,Z=z-39+q*12
      out.box(X,3.04,Z,.077,6.09,.081,0x42413c)
      out.box(X,6.074,Z,.75,.179,.336,0xffad59,flat,bare,64,3.63,0,.06)
    }
  }
  fillEdges(b,rand(1024))
  b.finish()
  d.finish()
}

function fillEdges(b,r){
  const paths=0x938b75
  for(const s of [-1,1]){
    b.box(s*173,-.091,-18,83,.221,443,0x676863)
    for(let i=0;i<13;i++){
      const z=181-31*i
      housingBlock(b,r,s*183,z,21,24,Math.min(31,r(8,26)),.037,true)
      tree(b,r,s*197,z+6,r(3.76,9.3))
      for(let j=0;j<3;j++)tree(b,r,s*r(155,165),z+r(-15,15),r(4.5,8))
    }
    b.box(s*161,-.087,-17,9.74,.148,450,0x454947)
    for(let i=0;i<8;i++){
      const x=-96+i*27.4
      const z=s>0?170:-215
      housingBlock(b,r,x,z,23,19,r(15,35),r(-.033,.048),true)
      for(let j=0;j<6;j++)tree(b,r,x+r(-11,11),z-s*r(11,17),r(3.7,8.2))
    }
    for(let x=-91;x<=103;x+=9.224){
      const z=s>0?62:-110
      tree(b,r,x+r(-2,2),z+r(-1.3,1.3),r(3.96,9.17))
      const q=5.41+r(-.71,.71)
      b.box(x,q*.5,z,.127,q,.121,0x353934)
      b.box(x,q,z,.471,.268,.46,0xffcd85,flat,bare,64,6,0,.014)
    }
  }
  for(let j=0;j<9;j++){
    const x=r(8,87),z=r(84,127)
    const w=r(3.5,6.6)
    b.part('cyl',x,.067,z,w,.223,w,paths)
    for(let k=0;k<7;k++){
      const q=TAU*k/7
      tree(b,r,x+w*.396*Math.cos(q),z+w*.388*Math.sin(q),r(3.2,6.3))
    }
  }
  for(let j=0;j<39;j++){
    const z=r(-190,-115)
    tree(b,r,r(-99,-63),z,r(3.5,9.6))
  }
}

function streetLife(b,r){
  for(let i=0;i<94;i++){
    const x=r(-97,95),z=r.pick([40.05,40.44,40.81,41.02,41.21])+r(-.18,.18)
    const sign=r()<.5?1:-1
    const velocity=r(.487,1.046)*sign
    const arrival=x+velocity*3
    if(Math.abs(arrival)<8.7)continue
    const rule=[0,7,x-velocity*27,velocity]
    const tint=r.pick([0xb48261,0xcba078,0xc69678,0xc2926b])
    const coat=r.pick([0x6a6e5f,0x7d4838,0xc7b598,0xbb712e,0x614d52,0x386162,0x313533,0x234454,0x913836,0xb1a78b])
    const legs=r.pick([0x4b453d,0x393d43,0x1c2a39,0x1d2022])
    const h=r(.91,1.08)
    const add=(kind,X,y,Z,w,height,d,col,limb=0)=>b.part(kind,X,y*h+.087,z+Z,w,height*h,d,col,flat,rule,-1,1,0,limb)
    add('tree',0,1.168,0,.391,.75,.556,coat)
    add('box',0,1.077,0,.233,.593,.398,coat)
    add('box',0,1.453,0,.132,.169,.124,tint)
    add('tree',.014*sign,1.583,0,.223,.275,.212,tint)
    add('tree',-.032*sign,1.652,0,.253,.224,.239,0x24201e)
    add('box',sign*.126,1.562,0,.038,.052,.037,tint)
    add('box',sign*.111,1.519,0,.017,.012,.048,0x613027)
    for(const s of [-1,1]){
      add('box',sign*.111,1.585,s*.04,.017,.014,.028,0x2c2321)
      add('box',0,.466,s*.089,.14,.793,.139,legs,s)
      add('box',sign*.034,.052,s*.089,.24,.086,.14,0x1b201f,s)
      add('box',0,1.187,.244*s,.118,.461,.113,coat,-s)
      add('tree',0,.929,.242*s,.094,.174,.092,tint,-s)
    }
    if(i%3===0)add('box',.029,.782,.267,.29,.26,.124,0x50342b,-1)
  }
}
