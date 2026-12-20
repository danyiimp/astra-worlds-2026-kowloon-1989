import {pedestrians} from './pedestrians.js'
import {Color,SpotLight,RepeatWrapping} from 'three'
import {Batch,group,solid} from '../../src/world/geometry.js'
import {rand,pi,TAU,smooth,mix,V} from '../../src/worldState.js'
import {print,poster,fluorescent,sign} from '../../src/world/signage.js'
import {light} from '../../src/lighting/lightingRig.js'

import {acUnit,crate,pipeJoint,grille} from '../../src/world/fixtures.js'
import {apartment,clothesline} from '../../src/world/domestic.js'

import {paint} from '../../src/world/textures.js'
import {rooms,depth,rise,pitch,floor} from '../settings/tenement.js'
import {lantern} from './garden.js'
import {rain,onlyOneMirror} from './rain.js'
import {roomKit,flowerpot,palette} from './furnish.js'
import {fit} from './rooms.js'

function floorTile(style){
  const r=rand(179+style)
  const map=paint(768,768,(c,w,h)=>{
    const shade=['#5f826e','#32736a','#80634a','#c89962','#ac572c','#6c7776'][style]
    c.fillStyle='#484036';c.fillRect(0,0,w,h)
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      c.save();c.translate(i*192+96,j*192+96)
      c.fillStyle='#d2c49f';c.fillRect(-94,-94,188,188)
      c.strokeStyle=shade;c.lineWidth=7;c.strokeRect(-85,-85,170,170)
      for(let k=0;k<4;k++){
        c.rotate(pi*.5)
        c.fillStyle=shade
        c.beginPath();c.moveTo(0,-84);c.lineTo(45,-51);c.lineTo(0,-22);c.lineTo(-45,-51);c.fill()
        c.beginPath();c.arc(-88,-88,59,0,pi/2);c.lineTo(-88,-88);c.fill()
        c.fillStyle='#e7d5ad'
        c.beginPath();c.arc(0,-53,12,0,TAU);c.fill()
        c.fillRect(-77,-77,15,15)
      }
      c.fillStyle='#695840';c.beginPath();c.arc(0,0,16,0,TAU);c.fill()
      c.fillStyle='rgba(35,21,15,'+r(.04,.211)+')';c.fillRect(-95,-95,190,190)
      c.restore()
    }
    for(let i=0;i<18540;i++){
      c.fillStyle=r()<.5?'#332e263e':'#ffedde39'
      c.fillRect(r(0,w),r(0,h),r(.3,3),r(.58,4.2))
    }
  })
  map.wrapS=map.wrapT=RepeatWrapping
  const mat=solid(0xe6d6c6,.486,.103,{map})
  mat.userData.scale=[1.219,1.219,true]
  return mat
}

function shell(ctx){
  const {room,b,m,r,lamp}=ctx
  const {level,id,index,tint,han,latin}=room
  const trim=r.pick([0x263e39,0x453526,0x4c5844,0x254545,0x293d39,0x60443c])
  const thickness=.188
  const front=level?-.473:0,aperture=level?2.36:3.393
  const low=level?.844:0,top=level?2.498:2.552
  const sides=[front-aperture/2,front+aperture/2]
  const door=-1.426,doorW=1.133
  const base=(id==='home'||id==='sewing'||id==='salon'||id==='tea'||id==='tiles'||id==='beds'||id==='lights')?m.terrazzo[index%6]:'ground'
  b.box(base,0,-.071,-depth*.5,pitch,.142,depth+.07,base==='ground'?0x999480:0xffffff)
  b.box('concrete',0,3.126,-depth*.5,pitch,.199,depth+.21,0xcac1aa)
  for(const s of [-1,1]){
    const x=s*(pitch/2-.061),side=s>0?1:0,L=Math.abs(s*pitch/2-sides[side])
    b.box('stucco',x,1.514,-depth*.5,.135,3.047,depth,tint)
    b.box(index%3===0?'tile':'paint',x-s*.082,.486,-depth*.5,.046,.972,depth,trim)
    b.box('wood',x-s*.103,1.013,-depth*.5,.057,.065,depth,trim)
    b.box('wood',x-s*.09,.067,-depth*.5,.049,.119,depth,0x37291b)
    b.box('concrete',x-s*.034,2.964,-depth*.5,.214,.18,depth,trim)
    b.box('stucco',s*(pitch-L)*.5,1.531,0,L,3.087,thickness,tint)
    b.box('wood',sides[side],(low+top)*.5,.015,.082,top-low+.104,.235,trim)
    const edge=door+s*doorW*.5,gap=Math.abs(s*pitch*.5-edge)
    b.box('stucco',s*(pitch-gap)*.5,1.528,-depth,gap,3.062,thickness,tint)
    b.box('wood',edge,1.143,-depth,.102,2.291,.253,trim)
    b.box('paint',s*(pitch-gap)*.5,.49,-depth+.107,gap,.981,.05,trim)
    b.box('wood',s*(pitch-gap)*.5,1.012,-depth+.125,gap,.059,.053,0x5c412a)
  }
  b.box('wood',door,2.284,-depth,doorW+.091,.104,.253,trim)
  b.box('stucco',door,2.703,-depth,doorW,.836,.188,tint)
  b.box('stucco',front,(3.08+top)/2,0,aperture,3.08-top,thickness,tint)
  b.box('wood',front,top+.018,0,aperture+.09,.098,.225,trim)
  b.box('wood',-2.067,1.126,-depth+.65,.054,2.204,1.12,trim)
  for(let i=0;i<3;i++)b.box('wood',-2.027,.417+i*.683,-depth+.654,.039,.596,.963,trim)
  b.ball('metal',-1.968,1.048,-depth+1.068,.081,.082,.08,0xb68749)
  print(b,level?latin:han,door,2.578,-depth-.112,.777,.31,'pearl',pi)
  print(b,level?han:'出入平安',door,2.628,-depth+.122,.993,.269,'cinnabar',0,'',.04,true)
  b.box('metal',-.588,1.504,-depth+.146,.169,.264,.039,0xbda577)
  b.box('paint',-.588,1.503,-depth+.182,.06,.098,.029,0xf6e1ba,[-.37,0,0])
  for(let k=0;k<3;k++){
    const Z=-depth+.219+k*.047
    b.rod('rubber',[-2.441,2.853,Z],[2.448,2.853,Z],.015)
    b.rod('iron',[-2.349,2.857,Z],[-2.349,2.857,-.085],.017,0x9d804c)
  }
  b.curve('rubber',[[-.586,1.61,-depth+.14],[-.586,2.569,-depth+.14],[-.574,2.781,-depth+.172],[-.422,2.836,-depth+.217],[.496,2.836,-depth+.217]],.015)
  for(let i=0;i<3;i++)b.box('wood',-.589+i*1.282,2.973,-2.671,.095,.134,5.174,0x75634d)
  if(level){
    b.box('stucco',front,low/2,0,aperture,low,thickness,tint)
    b.box('wood',front,low,.02,aperture+.19,.088,.427,trim)
    for(const s of [-1,1]){
      const x=front+s*aperture*.5
      const angle=-s*1.316
      b.frame([x,low,.113],[0,angle,0],()=>{
        for(let i=0;i<2;i++){
          b.box('wood',-s*.536*i,.796,0,.048,1.611,.053,trim)
          b.box('wood',-s*.267,.063+1.492*i,0,.535,.053,.054,trim)
        }
        b.box('wood',-s*.268,.96,0,.537,.033,.039,trim)
        b.rod('metal',[-s*.488,.703,.023],[-s*.488,.802,.041],.012,0xc5ac71)
      })
    }
    const right=1.561
    b.box('paint',right,1.693,.103,1.349,1.67,.019,0x574832)
    b.box('glass',right,1.687,.134,1.26,1.584,.019)
    grille(b,right,1.687,.191,1.28,1.534,9,0x89937f)
    b.box('concrete',right,.83,.198,1.582,.138,.487,0xa29678)
    if(index!==6)flowerpot(b,right,.902,.253,.781,r)
    acUnit(b,right,.47,.331,.708,true)
    for(let j=0;j<2;j++)pipeJoint(b,2.37,.497+j*2,.24,.065)
    b.rod('metal',[2.37,0,.24],[2.37,rise,.24],.064,0x939480)
    for(const s of [-1,1]){
      const X=front+s*aperture*.522
      for(let i=0;i<11;i++){
        b.box('cloth',X+.044*(5-i),1.649,-.19+.041*Math.cos(i*2.9),.064,1.928+.083*Math.sin(i),.024,index%2?0xa58055:0xc2b69a,[0,0,-.056*s])
      }
    }
    b.rod('metal',[-2,2.618,-.183],[1.119,2.618,-.183],.026,0x573d28)
    lamp(front,1.84,.439,room.lamp,1.16,3.19)
  }else{
    for(const s of [-1,1]){
      const X=s*(aperture*.5+.229)
      for(let k=0;k<5;k++)b.box('metal',X+.062*(k-2),1.273,.164,.026,2.55,.18,0x807d6d)
      for(let k=0;k<7;k++)b.box('metal',X,.259+.348*k,.237,.281,.021,.029,0x797255,[0,0,k%2?.798:-.798])
    }
    b.box('metal',0,2.477,.245,aperture+.342,.142,.332,0x988b6e)
    for(let k=0;k<19;k++){
      const left=-2.327+k*.258
      const col=k%3===0?0xd4c59f:r.pick([trim,trim,tint])
      b.box('cloth',left,2.342,.631,.263,.039,1.076,col,[.186,0,0])
      b.box('cloth',left,2.181,1.16,.262,.146,.032,col)
    }
    const t=room.theme==='cinnabar'?'red':room.theme
    sign(b,ctx.state,{x:0,y:2.81,z:.379,text:han,latin,w:3.738,h:.699,theme:t,power:1.168,neon:t!=='jadePaper',hand:true,bulb:0})
    lamp(0,2.317,.792,room.lamp,2.13,3.3,.13)
  }
  b.panel('occlusion',0,.007,-2.63,6.58,6.13,0x808080,0,-pi/2)
  if(index!==5)poster(b,index===3?'九龍':'告示',2.226,1.662,-.123,.351,.493,pi,index,.061)
  return ctx
}



function endWall(b,state,z,ry,pass,r){

  b.frame([0,0,z],[0,ry,0],()=>{
    for(const s of [-1,1]){
      const c=1.141
      b.box('concrete',s*(c+10)/2,1.557,0,10-c,3.167,.271,0x738a78)
      b.box('tile',s*2,.698,.142,1.722,1.397,.062,0x416258)
      b.rod('metal',[s*1.251,.071,.304],[s*1.251,3.257,.304],.07,0x989078)
    }
    if(!pass)b.box('shutter',0,1.573,.017,2.6,3.138,.244,0x5e7364)
    for(let i=0;i<10;i++){
      const Y=rise*(i+1)
      b.box('stucco',0,Y+1.397,-.111,20.78,3.566,.337,0x95ab97)
      for(let j=-1;j<2;j++){
        apartment(b,2.758*j,Y+1.604,.15,2.195,1.513,r,i<3)
        b.box('concrete',j*2.791,Y,.117,2.83,.23,.55,0x8c7c72)
      }
    }
  })
  sign(b,state,{text:pass?'光明街':'九龍城寨',latin:pass?'KWONG MING STREET':'KOWLOON WALLED CITY',x:0,y:2.936,z:z+(pass?.36:-.34),ry,w:pass?2.951:3.981,h:.809,theme:pass?'jade':'red',power:2.655,neon:true,bulb:3.65})
  for(const s of [-1,1])print(b,pass?'出入平安':'生意興隆',s*1.579,1.327,z+(pass?.207:-.21),.266,1.288,'cinnabar',ry,'',.133,true)
  light(state,[0,2.144,z+(pass?.92:-.92)],pass?0x68ffcf:0xff312f,3.61,4.284)
}

function layers(state,m,root){
  const r=rand(7300)
  for(const s of [-1,1]){
    const facade=new Batch(root,m,'tenement · upper floors',false)
    facade.frame([s*2.961,0,18.19],[0,-s*pi/2,0],()=>{
      for(let i=0;i<8;i++){
        const X=(i-3.5)*2.607,inset=r(-.2,.26)
        for(let j=2;j<12;j++){
          const Y=j*rise
          const color=r.pick([0x8d998f,0xaca78b,0x7d9089,0x908679,0x84a49e])
          facade.box('concrete',X,Y+rise*.5,-.221+inset,2.666,rise+.103,.451,color)
          facade.box('concrete',X,Y+.074,.013+inset,2.735,.204,.692,0xa0967c)
          apartment(facade,X+r(-.193,.128),Y+1.68,.083+inset,1.991,r(1.38,1.72),r,j<5)
          if(r()<.362)clothesline(facade,[X-1.195,Y+2.214,1.05],[X+1.11,Y+2.314,1.079],.162,r.int(2,5),r)
        }
        facade.rod('metal',[X+1.258,6.34,.66],[X+1.258,38.773,.66],.078,0x747164)
        for(let i=2;i<12;i++)pipeJoint(facade,X+1.258,i*rise+.48,.66,.076)
      }
    })
    facade.finish()
  }
  const b=new Batch(root,m,'cables and crossings')
  for(let j=0;j<32;j++){
    const y=r(7.7,34),drop=r(8.42,28)
    const z=y<15.62&&drop>19.38&&drop<23.428?drop-3.981:drop
    for(let k=0;k<r.int(2,5);k++)b.sag('rubber',[-2.93,y+k*.062,z],[2.89,y+r(-.68,.74),z+r(-.23,.22)],r(.33,.86),r(.012,.024))
    if(j%6===0)clothesline(b,[-2.67,y,z],[2.66,y+.318,z+.53],.378,8,r)
  }
  for(const [Y,Z] of [[9.75,26.6],[15.91,12.41],[25.925,20.51],[32.397,25.126]]){
    b.box('metal',0,Y-.12,Z,6.319,.245,1.385,0x636358)
    for(const s of [-1,1]){
      for(let i=0;i<3;i++)b.box('iron',0,Y+.26+i*.321,Z+s*.68,6.055,.046,.046)
      for(let i=-6;i<7;i++)b.rod('iron',[i*.472,Y,Z+s*.68],[i*.472,Y+.984,Z+s*.68],.022)
    }
    fluorescent(b,state,.053,Y-.29,Z,1.522,0,0xcae8ff,5.48,.21)
  }
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const z=8.084+i*pitch
      const name=(s<0?['藥行','理髮','金魚','燈籠']:['遊戲','餅家','電器','茶室'])[i]
      const tint=(s<0?['jade','pink','azure','red']:['red','gold','jade','gold'])[i]
      const Y=3.639+.162*Math.sin(i*3+s*2),Z=z+(s<0?.083:.62)
      for(const dy of [-.744,.75])b.rod('metal',[s*2.92,Y+dy,Z],[s*1.57,Y+dy,Z],.043,0x736047)
      b.rod('rubber',[s*1.712,Y+.791,Z],[s*2.98,Y+1.683,Z],.019)
      b.rod('metal',[s*2.676,.026,z],[s*2.676,6.626,z],.085,0x59645f)
      sign(b,state,{text:name,x:s*1.813,y:Y,z:Z,w:.717,h:1.974,theme:tint,neon:true,power:3.676,ry:-s*.286,bulb:3.426})
      for(let j=0;j<3;j++)b.sag('rubber',[s*1.891,Y+1.124+j*.069,Z],[s*2.827,Y+1.808+j*.069,Z+.478],.261,.014)
      if(i!==0){
        crate(b,s*2.469,.062,z-.179,r.pick(palette),.557,.324,.497)
        crate(b,s*2.469,.399,z-.151,r.pick(palette),.547,.302,.476)
      }
      if(i%2!==0)flowerpot(b,s*2.483,.052,z+.454,.941,r)
      b.rod('iron',[s*2.17,2.33,z+.46],[s*2.925,2.543,z+.517],.024)
      lantern(b,s*2.172,2.031,z+.46,.951)
    }
    for(let j=0;j<5;j++)b.sag('rubber',[s*2.456,5.787+j*.104,7.99],[s*2.549,6.238+j*.075,28.359],.582,.023)
  }
  for(const [y,z] of [[5.693,13.33],[6.104,24.016],[4.844,29.3]]){
    const sag=.607
    b.sag('rubber',[-2.99,y,z],[2.99,y,z-.19],sag,.021)
    for(let j=-3;j<4;j++){
      const u=j/7+.5,X=5.98*(u-.5),Y=y-4*u*(1-u)*sag,Z=z-.19*u
      const a=r(.73,.96)
      b.rod('rubber',[X,Y,Z],[X,Y-.259,Z],.009)
      lantern(b,X,Y-.247-.252*a,Z,a)
    }
    light(state,[-.864,y-1.375,z],0xff3f19,5.74,5.527)
    light(state,[1.382,y-1.41,z],0xff5d2f,4.526,4.99)
  }
  for(const s of [-1,1]){
    for(const k of [3.914,7.137,11.61])sign(b,state,{text:k>10?'大眾舞廳':k>6?'麻雀':'客棧',x:s*1.517,y:k+4.57,z:s>0?9.12+k:18.79+k*.686,w:.857,h:k>10?3.92:2.678,theme:k>10?'pink':s>0?'jade':'red',power:2.2,neon:true,bulb:5.72,ry:-s*.347})
  }
  endWall(b,state,7.511,0,true,r)
  endWall(b,state,33.38,pi,false,r)
  b.box('concrete',0,-.157,20.17,20.7,.333,26.93,0x65706b)
  b.finish()
}

function stairs(state,m,root){
  const b=new Batch(root,m,'tenement · interior gallery')
  const wood=0x5d4533
  for(const s of [-1,1]){
    const X=9.18*s
    for(const [u,y] of [floor,floor+rise].entries()){
      b.box('tile',X,y-.086,20.386,1.894,.172,25.19,u?0x828979:0x659184)
      b.box('stucco',10.149*s,y+1.526,20.386,.163,3.276,25.796,0xb0a992)
      b.box('paint',10.027*s,y+.681,20.386,.117,1.36,25.784,0x416556)
      b.rod('iron',[s*9.944,y+1.36,7.7],[s*9.944,y+1.36,33.04],.046)
      for(let j=0;j<4;j++){
        const Z=10.4+j*pitch
        fluorescent(b,state,X,y+2.778,Z,1.22,pi/2,u?0xffdda3:0x9effed,3.22,.21)
        poster(b,['出租','招工','廣告','通知'][j],s*9.901,y+1.967,Z+.483,.44,.642,-s*pi/2,j,.044)
        b.rod('rubber',[X,y+2.936,Z-2.617],[X,y+2.936,Z+2.612],.026)
      }
      b.box('concrete',5.627*s,y+1.498,28.801,5.49,3.29,.21,0x7c8777)
    }
    b.box('concrete',X,6.479,20.48,2.221,.221,25.817,0x7a7667)
    b.box('concrete',s*5.61,6.458,31.12,5.674,.3,4.878,0x7d8174)
    b.box('concrete',s*5.666,3.217,30.999,5.45,6.57,.147,0x878d76)
    b.box('tile',s*5.553,floor-.087,32.14,5.794,.176,2.231,0x93755b)
    b.box('tile',s*5.664,floor-.083,30.016,5.698,.162,2.256,0x82937c)
    const steps=18,d=5.226/steps
    for(let k=0;k<steps;k++){
      const h=(k+1)*rise/steps,x=s*(3.073+(k+.5)*d)
      b.box('concrete',x,floor+h*.5,29.914,d+.001,h,2.008,0x737464)
      b.box('tile',x,floor+h,29.914,d,.041,2.003,0xa49b7d)
      b.box('metal',x-s*d*.498,floor+h,29.914,.033,.045,2.02,0xc1ac80)
    }
    for(const Z of [29.06,30.812])b.rod('metal',[s*3.085,1.016,Z],[s*8.351,4.261,Z],.048,0xc5ad7f)
    b.box('ground',s*5.81,3.216,32.111,5.521,.203,2.408,0xb2ab98)
    b.box('stucco',s*2.959,1.497,32.071,.187,3.213,2.019,0xa09d87)
    b.box('stucco',X,3.206,33.061,2.171,6.693,.236,0x92a291)
    b.box('stucco',X,3.206,7.821,2.171,6.693,.236,0x999c92)
    fluorescent(b,state,s*5.201,5.902,29.921,1.134,0,0xd4f9ff,6.3)
    print(b,'樓上',s*3.719,2.185,28.923,.699,.361,'jadePaper',0,'',.251)
    print(b,'出口',s*9.17,5.479,32.901,.83,.37,'jade',0,'EXIT',1.33)
    print(b,'1/F',s*2.81,1.646,30.996,.497,.451,'pearl',-s*pi/2,'',.289)
    light(state,[s*3.321,2.591,29.892],0xffbd66,5.381,4.871)
    light(state,[s*9.074,4.97,31.221],0xffd595,4.399,5.43)
    light(state,[s*9.076,1.637,30.349],0xffd595,4.42,4.762)
  }
  b.box('concrete',0,6.427,32.166,6.428,.238,2.669,0x927c6a)
  b.box('iron',0,6.197,30.839,6.428,.372,.189)
  b.sag('rubber',[-3.14,6.235,30.675],[3.14,6.147,30.663],.529,.039)
  for(const s of [-1,1]){
    for(let i=2;i<12;i++){
      const y=i*rise+1.6
      b.box('concrete',s*3.194,y,30.899,.406,3.363,5.148,0x947560)
      b.box('ground',s*2.965,y-1.534,30.87,.453,.211,5.07,0x5d5c51)
      b.frame([s*2.968,y,30.663],[0,-s*pi/2,0],()=>apartment(b,0,0,0,2.3,1.614,rand(601+i*7+s),false))
    }
    b.box('stucco',s*3.011,5.717,29.921,.22,1.417,2.183,0x737464)
    b.box('paint',s*3.028,4.611,29.92,.261,.803,2.198,0x456452)
  }
  fluorescent(b,state,.312,6.145,32.383,1.442,0,0xffd485,4.82,.12)
  b.box('ground',0,3.216,32.112,6.137,.203,2.401,0x705646)
  for(let j=0;j<38;j++){
    const x=(j-18.5)*.167
    b.box('wood',x,3.284,32.077,.158,.068,2.042,wood)
    if(j%3===0)b.box('iron',x,3.844,30.949,.046,1.091,.056)
  }
  for(const y of [3.59,3.844,4.365])b.rod('metal',[-3.178,y,30.945],[3.178,y,30.945],.042,0x818276)
  fluorescent(b,state,0,3.025,31.561,1.75,0,0x83ffdd,3.43)
  b.finish()
}

export function buildStreet(state,m,quality,renderer){
  const root=state.regions.street=group(state.scene)
  const mirrors=[rain(state,m,quality,root)]
  const oldMirror=state.regions.alley.children.find(a=>a.isReflector)
  if(oldMirror)mirrors.push(oldMirror)
  m.terrazzo=Array.from({length:6},(_,i)=>floorTile(i))
  layers(state,m,root)
  stairs(state,m,root)
  const suites=rooms.map(room=>{
    const apartment=state.regions[room.id]=group(root,room.point([0,0,0]),[0,room.angle,0])
    apartment.name=room.name
    let kit=shell(roomKit(state,m,apartment,room))
    if(!quality){
      kit.b.finish()
      const interior=group(root,room.point([0,0,0]),[0,room.angle,0])
      interior.name=room.name+' interior'
      state.regions[room.id]=interior
      kit=roomKit(state,m,interior,room)
      kit.shell=apartment
    }
    fit(kit,mirrors)
    kit.b.finish()
    return kit
  })
  const walkers=pedestrians(state,m,root)
  onlyOneMirror(mirrors)
  const sky=state.scene.children.find(l=>l.isHemisphereLight)
  const sun=state.scene.children.find(l=>l.isDirectionalLight)
  const pool=Array.from({length:2},()=>{
    const spot=new SpotLight(0xffaf76,0,7,1.13,.77,1.68)
    spot.castShadow=true
    spot.shadow.mapSize.setScalar(quality?1024:512)
    spot.shadow.camera.near=.066;spot.shadow.camera.far=8
    spot.shadow.normalBias=.006;spot.shadow.bias=-.00015;spot.shadow.radius=2
    state.scene.add(spot,spot.target)
    return spot
  })
  function select(p){
    root.visible=p.z> -4.7&&p.y<33
    for(const {room,root:g} of suites){
      const dz=Math.abs(p.z-room.z)
      const same=room.hand*p.x>3.113
      g.visible=root.visible&&(dz<16.8||p.y>4.1)&&(!same||dz<8.51||Math.abs(p.x)>7.1)
    }
  }
  const candidates=suites.flatMap(k=>k.spots).map(a=>({...a,p:V(...a.from)}))
  state.update((t,c)=>{
    const p=c.position
    const open=smooth(2.6,9.21,p.z)
    const inward=smooth(2.291,4.753,Math.abs(p.x))
    state.regions.alley.visible=p.z<34&&p.y<10.76&&Math.abs(p.x)<8.7
    state.regions.shaft.visible=p.z<1.891&&(p.y<40.32||p.z> -39.4||state.walking)
    state.regions.roof.visible=p.y>24&&p.z< -9
    state.regions.horizon.visible=p.y>6&&p.z<-7
    if(open>.001&&p.y<32){
      state.scene.fog.color.lerp(new Color(0x173b4b),open)
      state.scene.fog.density=mix(state.scene.fog.density,.061-.043*inward,open)
      sun.castShadow=false;sun.intensity=.036
      sky.color.set(0x8acdde);sky.groundColor.set(0x90614b)
      sky.intensity=.701-.258*inward
      state.scene.environmentIntensity=.046-.033*inward
      renderer.toneMappingExposure=1.26-.133*inward
    }
    const aim=c.getWorldDirection(V()).multiplyScalar(1.44).add(p)
    for(const s of candidates)s.score=s.p.distanceTo(aim)
    candidates.sort((a,b)=>a.score-b.score)
    for(const [i,l] of pool.entries()){
      const a=candidates[i]
      l.intensity=0;l.castShadow=false
      if(a&&a.score<6.11&&root.visible){
        l.position.copy(a.p);l.target.position.fromArray(a.to)
        l.color.set(a.color)
        l.angle=a.angle
        const cut=candidates[2]?.score??7
        l.intensity=a.power*(1-smooth(3.21,6.11,a.score))*smooth(.0,.849,cut-a.score)
        l.castShadow=l.intensity>.01
      }
    }
  })
  return {suites,root,mirrors,walkers,select}
}
