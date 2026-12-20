import { Batch } from './geometry.js'
import { V, rand, pi } from '../worldState.js'
import { clothesline } from './domestic.js'
import { acUnit, grille, crate } from './fixtures.js'
import { buildFlock } from './pigeons.js'
import { buildSky } from '../lighting/skyline.js'
import { buildPerimeter } from './perimeter.js'

const steelTones=[0xc0ad8e,0x697478,0xcac0a6,0x70685c,0xaba9a4]
const roofTones=[0xa8aba2,0xdfd3c3,0x7d877d,0xc0aba1,0x759493,0xc58967,0x819e93]
const shackTones=[0x9ca39a,0xa6b8bf,0xb37252,0xc7b490,0x47786d,0x7c9daa,0x865547]

function antenna(b,x,y,z,h,angle,rng,detail=true){
  const tone=rng.pick(steelTones),tilt=rng(-.096,.09)
  b.frame([x,y,z],[0,angle,tilt],()=>{
    b.cyl('iron',0,h*.5,0,.026,h,0xffffff,null,7)
    b.cyl('metal',0,.227,0,.056,.493,tone,null,8)
    b.box('concrete',0,.065,0,.324,.129,.333,0x9b8166)
    const n=detail?rng.int(8,15):rng.int(6,9)
    const length=rng(1.47,2.38)
    const k=detail?.014:.019
    b.rod('steel',[-length*.42,h,0],[length*.58,h,0],.024,tone,6)
    for(let i=0;i<n;i++){
      const u=i/(n-1),X=length*(u-.42)
      const w=.732-.429*u
      const Y=h+rng(-.028,.028)
      b.rod('steel',[X,Y,-w],[X,2*h-Y,w],k,tone,5)
    }
    for(const s of [-1,1]){
      const X=-.49*length,Y=h+.217*s
      b.rod('iron',[-.414*length,h,0],[X,Y,0],k)
      b.rod('steel',[X,Y,-.691],[X,Y,.691],k,tone,5)
    }
    if(detail){
      b.box('rubber',-.25,h-.052,0,.16,.099,.183)
      b.curve('rubber',[[-.25,h,0],[-.157,h-.336,.02],[.037,h-.447,.057],[.079,.833,.073],[.288,.114,.092]],.012,0xffffff,11,5)
      b.rod('iron',[0,h*.668,0],[.838,.023,.369],.008)
      b.rod('iron',[0,h*.661,0],[-.733,.041,-.532],.008)
      if(rng()<.45){
        b.rod('iron',[-.46,h-.839,0],[.84,h-.839,0],.018)
        for(let i=0;i<6;i++)b.rod('steel',[i*.243-.432,h-.839,-.55],[i*.243-.432,h-.839,.55],.012,tone,5)
      }
    }
  })
}

function ladder(b,x,y,z,h,angle=0,tilt=-.081){
  b.frame([x,y,z],[0,angle,0],()=>{
    const r=Math.ceil(h/.279)
    for(const s of [-1,1]){
      b.box('metal',s*.248,.022,0,.145,.081,.224,0x64594b)
      for(const q of [.32,.83]){
        const Y=q*h
        b.rod('iron',[s*.248,Y,Y*tilt],[s*.248,Y,Y*tilt-.586],.023,0x73695a)
      }
      b.rod('metal',[s*.248,0,0],[s*.248,h+.39,(h+.39)*tilt],.028,0xa99a89)
      b.curve('metal',[[s*.248,h+.38,(h+.38)*tilt],[s*.248,h+.54,h*tilt-.134],[s*.248,h+.541,h*tilt-.338],[s*.248,h+.28,h*tilt-.421]],.026,0x8d755a,8,6)
    }
    for(let j=0;j<r;j++){
      const Y=(j+.741)*h/r
      b.rod('metal',[-.243,Y,Y*tilt],[.243,Y,Y*tilt],.021,0xbab4a1,7)
    }
  })
}

function tank(b,x,y,z,r,h,rng,detail){
  const c=rng.pick([0x799390,0x859691,0xaea189,0x867665,0x557279,0xb4bbb3])
  const base=y+.645
  b.box('concrete',x,y+.12,z,r*2.311,.242,r*2.306,0xa79075)
  for(const s of [-1,1]){
    b.box('iron',x+s*r*.702,y+.396,z,.094,.405,1.598*r)
    b.box('iron',x+s*r*.71,y+.609,z,.14,.133,1.88*r)
  }
  b.cyl('metal',x,base+h*.5,z,r,h,c,null,detail?32:16)
  b.cyl('metal',x,base+h+.109,z,.271,.221,c,null,detail?32:16,r)
  b.cyl('iron',x,base+h+.277,z,.274,.122,0xffffff,null,16)
  for(let k=0;k<5;k++)b.cyl('steel',x,base+.076+k*(h-.142)/4,z,r+.021,k%2?.037:.065,c,null,detail?32:16)
  b.rod('pvc',[x-r-.048,base+.19,z],[x-r-.048,y+.161,z],.05)
  if(detail){
    b.curve('metal',[[x,base+h+.216,z],[x+.364,base+h+.44,z],[x+r+.18,base+h+.426,z],[x+r+.241,base+h+.196,z],[x+r+.241,y+.342,z],[x+r+.401,y+.113,z],[x+r+.712,y+.112,z]],.049,0xbeb9a7,19,8)
    b.cyl('paint',x+r+.234,base+.328,z,.09,.16,0x984d32)
    b.ring('paint',x+r+.239,base+.324,z+.158,.072,.013,0xcf3a29)
    ladder(b,x,y,z+r+.43,h+.776)
  }
  b.panel('occlusion',x,y+.025,z,r*3.667,r*3.661,0xffffff,0,-pi/2)
}

function coop(b,x,y,z,angle,rng){
  b.frame([x,y,z],[0,angle,0],()=>{
    const w=2.319
    b.box('wood',0,.073,0,w,.146,1.071)
    b.box('wood',0,.758,-.513,w,1.461,.074,0xa89576)
    b.box('sheet',0,1.469,0,w+.341,.073,1.318,0x968577,[.09,0,0])
    for(const s of [-1,1])b.box('wood',s*w*.49,.753,0,.064,1.433,.998,0xbf9a76)
    for(const dy of [.521,1.028])b.box('wood',0,dy,0,w,.042,1.025)
    grille(b,0,.769,.511,w,1.397,28,0xafa79a,false)
    for(let i=0;i<13;i++)b.box('iron',0,.122+i*.108,.526,w,.011,.016)
    for(let i=0;i<6;i++)pigeon(b,rng(-.93,.949),rng.pick([.18,.554,1.061]),rng(-.315,.331),rng(-pi,pi),rng)
  })
}

function pigeon(b,x,y,z,a,rng){
  const c=rng.pick([0xb0aaa2,0x615e5d,0xa69f94,0x585559])
  b.frame([x,y,z],[0,a,0],()=>{
    b.ball('cloth',0,.151,0,.176,.168,.298,c,[.186,0,0],9)
    b.ball('cloth',0,.227,.072,.118,.181,.138,0x46484a,[.352,0,0],8)
    b.ball('cloth',0,.313,.119,.099,.092,.084,c,null,8)
    b.ball('paint',0,.309,.176,.02,.025,.052,0xc8ab76,null,6)
    b.box('cloth',0,.152,-.169,.107,.027,.165,0x4f4c4a,[-.264,0,0])
    for(const s of [-1,1]){
      b.rod('paint',[s*.038,.123,0],[s*.046,.016,.029],.007,0x9c5e48,5)
      b.ball('cloth',s*.067,.168,-.032,.053,.124,.211,0x878482,[.283,0,0],7)
    }
  })
}

function shack(b,x,y,z,w,h,d,angle,rng,detail){
  const paint=rng.pick(shackTones)
  b.frame([x,y,z],[0,angle,0],()=>{
    const front=.5*d
    b.box('sheet',0,h*.5,0,w,h,d,paint)
    b.box('sheet',0,h+.089,0,w+.49,.171,d+.428,rng.pick(roofTones),[.054,0,.018])
    b.box('iron',0,h+.051,front+.176,w+.513,.068,.071)
    for(const s of [-1,1]){
      b.box('iron',s*(w*.5-.026),.511*h,front+.057,.083,h,.084)
      b.box('wood',0,h*(.45+.352*s),front+.044,w-.067,.062,.047,0x7d7061)
    }
    const door=w*.234
    b.box('wood',door,.901,front+.105,.923,1.821,.123,0x837866)
    b.box('metal',door,.896,front+.175,.801,1.713,.033,0x637b77)
    b.box('black',-w*.202,1.183,front+.126,w*.317,.859,.125)
    b.panel(rng.pick(b.materials.rooms),-w*.202,1.184,front+.195,w*.296,.787,rng.pick([0x715f43,0xc2ab8b,0x706352,0x4c4947]))
    if(detail){
      grille(b,-w*.202,1.182,front+.227,w*.312,.835,8,0x927966,false)
      b.box('wood',-w*.202,.703,front+.287,w*.384,.061,.352)
      b.ball('steel',door+.31,.884,front+.242,.095,.082,.093,0xd1ae64)
      for(const s of [-1,1]){
        b.box('metal',door,.91+s*.693,front+.214,.826,.072,.045,0x957649)
        b.rod('metal',[s*w*.46,.031,-d*.474],[s*w*.46,h+.143,-d*.474],.046)
      }
      const ribs=Math.ceil(w/.149)
      for(let j=0;j<=ribs;j++){
        const X=(j/ribs-.5)*w
        b.box('metal',X,h+.173+X*.017,0,.026,.031,d+.398,0xb9a893,[.054,0,0])
      }
      b.rod('metal',[-w*.53,h+.09,front+.273],[w*.536,h+.08,front+.273],.046,0xac9f87,8)
      b.rod('metal',[w*.514,h+.099,front+.273],[w*.514,.024,front+.273],.045,0x8c8668,8)
      if(rng()>.57)acUnit(b,-w*.31,.442,front+.267,.674,false)
      b.sag('rubber',[-w*.52,h+.131,front+.295],[w*.51,h-.026,front+.246],.348,.014)
    }
    b.panel('occlusion',0,.02,0,w*1.613,d*1.91,0xffffff,0,-pi/2)
  })
}

function washing(b,x,y,z,length,a,rng){
  const u=Math.cos(a)*length*.5,v=Math.sin(a)*length*.5
  const p1=[x-u,y+2.199,z-v],p2=[x+u,y+2.041,z+v]
  b.rod('metal',[x-u,y,z-v],p1,.028,0xc3b7a1)
  b.rod('metal',[x+u,y,z+v],p2,.031,0xbdaf8c)
  clothesline(b,p1,p2,.266,Math.floor(length/.698),rng)
}

function planks(b,A,B,w,rng,guard=false){
  const a=V(...A),e=V(...B)
  const l=a.distanceTo(e),n=Math.ceil(l/.237)
  const v=e.clone().sub(a).normalize()
  const ang=Math.atan2(v.x,v.z),pitch=-Math.asin(v.y)
  for(let i=0;i<n;i++){
    const p=a.clone().lerp(e,(i+.5)/n)
    b.box('wood',p.x,p.y,p.z,w+rng(-.043,.044),.061,l/n-.019,rng.pick([0xb6aea1,0xcbbca3,0xa29685,0xc1b28e]),[pitch,ang,0,'YXZ'])
    for(const s of [-1,1]){
      const x=p.x+s*w*.339*Math.cos(ang),z=p.z-s*w*.339*Math.sin(ang)
      b.cyl('iron',x,p.y+.034,z,.012,.007,0xffffff,null,6)
    }
  }
  for(const s of [-1,1]){
    const p=a.clone().add(V(s*w*.34*Math.cos(ang),-.099,-s*w*.34*Math.sin(ang)))
    const q=e.clone().add(V(s*w*.34*Math.cos(ang),-.099,-s*w*.34*Math.sin(ang)))
    b.beam('wood',p,q,.106,.143,0x92724d)
    if(guard){
      const offset=V(s*w*.18*Math.cos(ang),1.031,-s*w*.18*Math.sin(ang))
      b.rod('metal',p.clone().add(offset),q.clone().add(offset),.028,0x9c8d75)
      const count=Math.ceil(l/1.53)
      for(let i=0;i<=count;i++){
        const point=p.clone().lerp(q,i/count)
        b.rod('metal',point,point.clone().add(offset),.023)
      }
    }
  }
}

function building(b,x,z,w,d,y,rng,near,hero){
  const col=rng.pick(roofTones)
  b.box('concrete',x,y*.5-.143,z,w+.036,y,d+.036,col)
  b.box('concrete',x,y-.105,z,w+.069,.22,d+.069,0xb1a79a)
  b.box('ground',x,y-.021,z,w-.051,.087,d-.042,rng.pick(roofTones))
  const lip=rng(.16,.589)
  for(const s of [-1,1]){
    b.box('concrete',x+s*(w*.5-.097),y+lip*.5,z,.143,lip,d-.015,col)
    if(!hero)b.box('concrete',x,y+lip*.5,z+s*(d*.5-.091),w-.085,lip,.143,col)
  }
  const corner=rng()>.5?1:-1
  const x1=x+corner*w*.226,z1=z-d*.231
  const h=rng(1.913,2.562)
  if(rng()<.676&&!hero){
    shack(b,x1,y,z1,w*.461,h,d*.393,rng(-.085,.106),rng,near)
    if(near&&rng()>.52)ladder(b,x1-w*.14,y,z1+d*.197+.411,h+.173,0,-.13)
  }
  if(!hero&&rng()<.614)tank(b,x-corner*w*.256,y,z-.183*d,rng(.656,1.169),rng(1.225,2.118),rng,near)
  if(!hero&&near&&rng()>.348)washing(b,x,y,z+d*.292,w*.798,rng(-.239,.221),rng)
  if(near&&rng()>.59&&!hero){
    b.rod('metal',[x-w*.37,y+.182,z+d*.388],[x+w*.48,y+.182,z+d*.388],.048)
    for(let k=0;k<3;k++)b.box('concrete',x+(k-1)*w*.327,y+.073,z+d*.388,.192,.133,.441,0x927861)
    b.rod('metal',[x+w*.389,y+.179,z+d*.374],[x+w*.389,y+.178,z-d*.294],.036)
  }
  if(hero)return
  const count=near?rng.int(2,5):rng.int(1,3)
  for(let k=0;k<count;k++){
    const X=x+rng(-.428,.428)*w,Z=z+rng(-.381,.386)*d
    antenna(b,X,y,Z,rng(2.612,6.254),rng(-1.403,1.11),rng,near)
    if(near&&k===0)b.sag('rubber',[X,y+2.749,Z],[x1,y+1.972,z1],.513,.016)
  }
}

function roofPath(b,state,rng){
  planks(b,[11,39.069,-30.75],[10.969,39.158,-39.91],1.921,rng,true)
  b.box('concrete',11,38.792,-35.182,2.449,.324,8.63,0x937964)
  for(const s of [-1,1]){
    b.box('iron',11+s*1.03,38.61,-35.042,.157,.306,8.621)
    b.sag('rubber',[11+s*1.134,40.431,-31.276],[11+s*1.16,40.131,-39.471],.513,.019)
  }
  for(const [x,z,w,d] of [[5.051,-26.277,1.799,25.701],[18.741,-26.277,4.571,25.701],[11.215,-38.527,10.578,1.239],[11.215,-15.273,10.578,3.717]]){
    b.box('concrete',x,19.26,z,w,38.51,d,0x957f6c)
    b.box('ground',x,38.51,z,w,.077,d)
  }
  for(const [x,y,z] of [[6.932,38.621,-38.693],[14.523,38.622,-38.393],[17.497,38.562,-32.691],[-.087,39.017,-46.599],[1.69,39.022,-41.381],[-8.976,39.112,-54.881],[-22.753,39.091,-49.132],[-15.04,39.101,-54.102]]){
    antenna(b,x,y,z,rng(3.08,5.221),rng(-.81,.591),rng,true)
  }
  washing(b,6.653,39.008,-41.107,5.473,-.257,rng)
  washing(b,-6.966,39.019,-47.154,5.222,.139,rng)
  washing(b,-16.93,39.031,-42.752,5.671,.393,rng)
  tank(b,15.284,39.012,-41.461,1.11,1.878,rng,true)
  tank(b,-1.709,39.013,-51.627,.931,1.721,rng,true)
  shack(b,4.876,39,-45.236,3.874,2.313,2.994,.087,rng,true)
  ladder(b,5.791,39,-43.267,2.389,.087,-.136)
  coop(b,1.239,39.016,-43.701,-.185,rng)
  for(let i=0;i<9;i++)pigeon(b,rng(.482,3.932),39.046,rng(-43.13,-40.65),rng(-pi,pi),rng)
  for(let j=0;j<3;j++)crate(b,7.378,39.027+j*.311,-44.409,j===2?0xa73121:0x426663)
  planks(b,[10.947,39.143,-39.971],[9.481,39.071,-43.237],1.54,rng)
  planks(b,[9.481,39.078,-43.237],[5.574,39.368,-48.76],1.41,rng)
  planks(b,[-4.779,39.381,-42.947],[-12.497,39.411,-46.646],1.237,rng)
  ladder(b,-13.528,39,-50.791,2.562,-.213,-.156)
  shack(b,-13.868,39.022,-53.004,4.421,2.437,3.305,-.213,rng,true)
  b.sag('rubber',[-.087,41.601,-46.599],[6.932,41.335,-38.689],.667,.018)
  b.sag('rubber',[-8.976,42.388,-54.88],[-.087,42.264,-46.599],.919,.015)
  const aft=rand(9968)
  for(const [x,z,r,h] of [[-21.51,-54.619,.88,1.366],[-23.611,-52.46,.698,1.743],[11.663,-52.689,1.014,1.474]]){
    tank(b,x,39.043,z,r,h,aft,true)
  }
  for(const [x,z,h,ang] of [[-6.341,-52.176,5.959,.239],[-7.311,-51.975,4.413,.306],[-17.77,-53.217,5.885,.49],[.071,-57.451,5.137,-.094],[2.329,-49.421,4.718,-.362],[13.162,-44.216,5.058,.813],[-20.581,-49.844,4.911,-.291],[18.931,-49.023,4.219,-.592],[8.745,-50.34,4.849,.192]]){
    antenna(b,x,39.028,z,h,ang,aft,true)
  }
  for(const [x,z] of [[-11.266,-50.284],[.981,-48.33],[-23.96,-49.231],[15.237,-49.683]]){
    b.cyl('metal',x,39.62,z,.492,1.18,0x927160,null,24)
    for(let i=0;i<4;i++)b.cyl('iron',x,39.071+i*.371,z,.506,.052,0xe9afa4,null,24)
    b.cyl('iron',x+.173,40.233,z,.061,.041,0xffffff,null,12)
    for(let i=0;i<2;i++)crate(b,x+.823,39.052+i*.321,z+.249,0x394b45)
  }
  b.sag('rubber',[-20.581,42.277,-49.844],[-17.77,42.122,-53.217],.361,.027)
  b.sag('rubber',[-17.77,42.122,-53.217],[-6.341,42.891,-52.176],1.103,.02)
  b.sag('rubber',[-17.77,42.239,-53.217],[-6.341,42.995,-52.176],1.287,.014)
  b.sag('rubber',[-6.341,42.891,-52.176],[2.329,41.863,-49.421],.606,.019)
  b.sag('rubber',[2.329,41.863,-49.421],[8.745,42.541,-50.34],.918,.017)
  washing(b,-5.922,39.065,-54.438,5.324,.11,aft)
  washing(b,13.191,39.071,-51.579,5.521,.079,aft)
  planks(b,[-1.789,39.416,-47.633],[-1.211,39.594,-56.177],1.048,aft,true)
  for(const [x,z] of [[7.322,-42.398],[-12.02,-48.127],[-19.061,-51.262],[15.032,-44.193]]){
    for(let j=0;j<4;j++){
      const X=x+j*.394,H=aft(.203,.322)
      b.cyl('paint',X,39.054+H*.5,z,.189,H,aft.pick([0xbd6642,0xa27d58,0x77523e]),null,14,.126)
      b.cyl('flat',X,39.065+H,z,.18,.012,0x443222)
      for(let k=0;k<15;k++){
        const a=k*2.39
        b.ball('cloth',X+.148*Math.sin(a),39.176+H+aft(.032,.184),z+.129*Math.cos(a),.108,aft(.221,.552),.043,aft.pick([0x475637,0x354e31,0x617748]),[aft(-.64,.64),a,aft(-.99,.99)],7)
      }
    }
  }
  state.mark('Rooftop crossing',[11,39.13,-35])
}

export function buildRooftops(state,m){
  const rng=rand(354782)
  const w=210/25,d=120/14
  const buckets=new Map(),edges=[]
  let lots=0
  for(let i=0;i<25;i++){
    for(let j=0;j<14;j++){
      if(i>=13&&i<=14&&j>=5&&j<=7)continue
      const x=(i-12)*w,z=-82+(j+.5)*d
      const near=x> -54&&x<37&&z> -73&&z< -18
      const hero=x>=-25.3&&x<=16.81&&z<=-39&&z> -56.47
      const y=hero?39:rng()<.694?rng(37.88,39.229):rng(39.847,41.23)
      if(i===0||i===24)edges.push({side:i===0?-1:1,center:[i===0?-105:105,0,z],width:d,y})
      if(j===0||j===13)edges.push({side:j===0?2:0,center:[x,0,j===0?-82:38],width:w,y})
      const key=Math.floor(i/4)+'-'+Math.floor(j/4)
      if(!buckets.has(key))buckets.set(key,new Batch(state.regions.roof,m,'roof cluster '+key,near||Math.abs(x)<53))
      const b=buckets.get(key)
      if(i===1&&j<6){
        for(const s of [-1,1])building(b,x+s*w*.25,z,w*.5,d,y,rng,false,false)
        lots+=2
      }else{
        building(b,x,z,w,d,y,rng,near,hero)
        lots++
      }
    }
  }
  for(const b of buckets.values())b.finish()
  const fg=new Batch(state.regions.roof,m,'hatch walk')
  roofPath(fg,state,rng)
  fg.finish()
  state.buildings=lots
  buildSky(state,m)
  buildFlock(state,m)
  buildPerimeter(state,m,edges)
}
