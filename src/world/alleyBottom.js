import { Batch } from './geometry.js'
import { resident } from './residents.js'
import { fittings, cookware, provisions, laneDetails } from './shops.js'
import { grille, acUnit, crate, pipeJoint } from './fixtures.js'
import { poster, fluorescent, sign, print } from './signage.js'
import { rand, pi, TAU } from '../worldState.js'
import { light } from '../lighting/lightingRig.js'
import { buildWater, steam, beamLight } from '../lighting/atmosphere.js'

const wall=1.19
const colors=[0xd4c09a,0xacc7c3,0xf6fcee,0x88816a,0x87a7a3,0xd1a78a]
const cases=[0x236b71,0xab2824,0x2d764f,0x967335]

function dentist(b,state,z){
  const x=-2.6
  b.box('tile',-4.19,1.48,z,.18,2.96,3.55)
  b.box('tile',x,.061,z,3.05,.13,3.41)
  for(const s of [-1,1])b.box('tile',x,1.48,z+s*1.68,3.1,2.96,.14)
  b.box('flat',x,2.91,z,3.34,.11,3.4,0xb8c3c0)
  fluorescent(b,state,x,2.77,z,1.69,pi/2,0xd2fbff,5.4)
  light(state,[-2.08,1.66,z-.14],0xc6f4fa,2.4,3.2)
  b.panel('occlusion',-2.34,.138,z-.06,1.41,2.307,0xffffff,0,-pi/2)
  const leather=0x187470
  b.frame([-2.34,.132,z-.06],[0,-.52,0],()=>{
    b.rounded('enamel',0,.068,0,.62,.126,.883,.058,0xcac9b7)
    b.cyl('steel',0,.257,0,.126,.36,0xc2cec7)
    b.cyl('iron',0,.348,0,.177,.063)
    b.rounded('enamel',0,.473,0,.547,.143,.662,.069,0xe9e6d6)
    b.rounded('vinyl',0,.56,.026,.562,.118,.673,.055,leather)
    b.rounded('vinyl',0,.451,.542,.507,.121,.503,.051,leather,[.45,0,0])
    b.box('rubber',0,.286,.863,.485,.053,.206,0xffffff,[.23,0,0])
    b.rounded('enamel',0,.822,-.486,.468,.723,.158,.066,0xe2e1cd,[-.62,0,0])
    b.rounded('vinyl',0,.873,-.414,.518,.72,.141,.064,leather,[-.62,0,0])
    b.rod('steel',[0,1.089,-.59],[0,1.286,-.723],.027,0xbbc5c6)
    b.rounded('vinyl',0,1.252,-.69,.294,.209,.154,.064,leather,[-.52,0,0])
    for(const s of [-1,1]){
      b.curve('steel',[[s*.31,.53,.18],[s*.31,.73,.147],[s*.31,.761,-.184],[s*.26,.779,-.321]],.019,0xc4c4bf)
      b.rounded('vinyl',s*.31,.778,-.028,.083,.086,.36,.038,leather)
    }
  })
  b.cyl('enamel',-2.99,.972,z-.7,.056,1.68,0xcccdbd)
  b.ball('enamel',-2.998,.956,z-.447,.388,.146,.406,0xe3e1cf)
  b.ring('steel',-3,1.004,z-.447,.16,.012,0xb5b7b2,[pi/2,0,0])
  b.rod('enamel',[-2.99,1.81,z-.7],[-2.496,2.121,z-.6],.042,0xeee7d6)
  b.rod('enamel',[-2.496,2.121,z-.6],[-2.08,1.848,z-.12],.034,0xe0d7c6)
  for(const p of [[-2.99,1.81,z-.7],[-2.496,2.121,z-.6],[-2.08,1.848,z-.12]])b.ball('steel',...p,.144,.144,.144,0xbbcad2)
  b.ball('enamel',-2.08,1.768,z-.12,.392,.257,.311,0xe2e1d8)
  b.ball('glow',-2.08,1.69,z-.12,.313,.12,.258,0xfff0c5)
  b.box('paint',-3.79,.587,z,.547,.891,3.1,0xc9d2c8)
  b.box('steel',-3.773,1.055,z,.619,.079,3.14,0xc0c7ca)
  for(let i=0;i<5;i++){
    const Z=z-1.22+i*.606
    for(let j=0;j<4;j++){
      b.box('enamel',-3.493,.281+j*.2,Z,.045,.176,.575,0xece9d5)
      b.box('iron',-3.46,.304+j*.2,Z,.042,.024,.185)
    }
    b.cyl('glass',-3.7,1.191,Z,.056,.195)
    b.cyl('paint',-3.7,1.298,Z,.052,.025,0xe4d6c1)
  }
  print(b,'無痛脫牙',-4.075,2.245,z+.216,1.861,.492,'ivory',pi/2,'DENTAL SURGERY',.18)
  fittings(b,state,z)
  poster(b,'牙科',-4.07,1.565,z-1.07,.412,.522,pi/2,3,-.03)
  sign(b,state,{text:'牙醫',latin:'DENTIST',x:-.59,y:1.858,z:z+1.548,w:.497,h:1.133,theme:'ivory',power:1.34,bulb:1.05})
  sign(b,state,{text:'無痛脫牙',x:-1.07,y:2.375,z,w:2.214,h:.504,ry:pi/2,theme:'azure',power:2.63,bulb:1.09})
}

function kitchen(b,state,side,z,rng){
  const x=side*2.7
  b.box('tile',side*4.04,1.49,z,.235,2.95,3.34,0xe2d1af)
  b.box('tile',x,.061,z,3.07,.13,3.41,0xe1dfb5)
  b.box('metal',x,2.937,z,3.34,.13,3.44,0x8e8369)
  for(const s of [-1,1])b.box('concrete',x,1.532,z+s*1.643,3.22,3.067,.16)
  fluorescent(b,state,side*1.75,2.488,z+.13,1.35,pi/2,0xffcf88,3.88)
  b.box('metal',side*1.663,.524,z,.82,.862,2.862,0x968771)
  b.box('steel',side*1.663,.966,z,.862,.049,2.94,0x968e78)
  b.box('metal',side*2.069,2.412,z,1.448,.354,2.98,0xb29e80)
  b.cyl('metal',x,2.735,z,.268,.49)
  for(const s of [-1,1]){
    const Z=z+.68*s
    b.cyl('iron',side*1.59,1.041,Z,.321,.111,0xffffff,null,32)
    b.cyl('metal',side*1.59,1.296,Z,.29,.432,0xe5ddd7,null,32,.257)
    b.ring('steel',side*1.59,1.52,Z,.294,.022,0xdedacc,[pi/2,0,0],32)
    b.cyl('vinyl',side*1.59,1.506,Z,.277,.012,0xbc8b49,null,32)
    for(let j=0;j<21;j++){
      const a=rng(0,TAU),r=rng(.01,.228)
      b.ball('flat',side*1.59+r*Math.sin(a),1.506,Z+r*Math.cos(a),.052,.05,.05,0xf4deaa,null,8)
    }
    b.rod('wood',[side*1.581,1.48,Z],[side*1.296,1.81,Z+.116],.018)
    steam(state,side*1.578,1.516,Z,.41,.985,0xffdeb7,19)
  }
  b.box('wood',side*3.48,.698,z,.77,1.14,3.04)
  for(let k=0;k<3;k++){
    const Y=1.216+k*.443
    b.box('wood',side*3.663,Y,z,.611,.064,3.094)
    for(let j=0;j<13;j++){
      const Z=z-1.363+j*.23
      if(j%3===0)for(let q=0;q<5;q++)b.cyl('enamel',side*3.548,Y+.066+.039*q,Z,.104,.071,0xf6e9c2,null,12,.06)
      else{
        const h=rng(.12,.29)
        b.cyl('paint',side*3.59,Y+h/2+.033,Z,.065,h,rng.pick([0x613529,0xbcb88f,0x8a4d17,0x304839]))
        b.cyl('paint',side*3.59,Y+h+.045,Z,.063,.023,0xb73a22)
        b.cyl('flat',side*3.59,Y+h*.6,Z,.066,.049,0xe1c888)
      }
    }
  }
  for(let i=0;i<4;i++)crate(b,side*.994,.014+i*.29,z+1.37,cases[i],.35,.28,.526)
  for(let i=0;i<4;i++)b.cyl('enamel',side*1.393,1.048+i*.047,z,.133,.097,0xecdfb8,null,20,.075)
  light(state,[x,1.943,z-.964],0xff9852,2.38,3.8)
  sign(b,state,{text:side===1?'魚蛋粉':'雲吞麵',latin:side===1?'FISH BALL NOODLES':'WONTON NOODLES',x:side*1.106,y:2.247,z,w:2.243,h:.497,ry:-side*pi/2,theme:side===1?'gold':'cinnabar',power:1.77,bulb:1.6,hand:true})
  print(b,'今日供應',side*1.241,.521,z,1.08,.373,'jadePaper',-side*pi/2)
  for(let j=0;j<5;j++){
    const Z=z+.33*j-.66
    const tilt=rng(-.07,.07),curl=rng(-.11,.12)
    const h=j>0&&j<4?.113:.259
    b.box('cloth',side*1.192,1.981-h*.5,Z,.024,h,.302,0x9c2a15,[tilt,0,curl])
    b.box('cloth',side*1.189,2.001-h,Z,.034,.013,.302,0xd78f4c,[tilt,0,curl])
  }
  cookware(b,state,side,z)
}

function bay(b,state,side,i,z,rng){
  const x=side*wall
  const clinic=i===2&&side===-1
  const cafe=(i===4&&side===1)||(i===6&&side===-1)
  const stairs=i===8&&side===1
  const gate=i%3===(side>0?0:1)&&!clinic&&!cafe&&!stairs
  const custom=stairs||clinic||cafe
  b.box('stucco',side*1.343,3.449,z,.36,1.82,3.61,rng.pick(colors))
  b.box('concrete',side*1.239,2.764,z,.49,.267,3.55,rng.pick(colors))
  if(!stairs)b.box('concrete',side*1.286,.102,z,.47,.194,3.51,0x817361)
  for(const q of [-1,1]){
    const Z=z+q*1.665
    b.box('stucco',side*1.231,1.314,Z,.403,2.616,.213,rng.pick(colors))
    b.box('metal',side*1.02,1.31,Z,.054,2.62,.08,0x736552)
    if(i%2===0&&q===1){
      b.rod('metal',[side*.94,.01,Z],[side*.94,3.213,Z],.052,0xb4bdaf,12)
      for(let j=0;j<3;j++)pipeJoint(b,side*.94,.39+j*1.21,Z,.052)
      b.cyl('iron',side*.845,.697,Z,.077,.102,0xffffff,[0,0,pi/2])
      b.ring('paint',side*.786,.697,Z,.071,.011,0xbc3121,[0,pi/2,0])
    }
  }
  if(clinic)dentist(b,state,z)
  else if(cafe)kitchen(b,state,side,z,rng)
  else if(gate){
    b.box('glass',side*1.471,1.369,z,.061,2.516,3.248)
    b.box('tile',side*1.271,.493,z,.206,.911,3.25,rng.pick(colors))
    b.frame([side*1.119,1.643,z],[0,-side*pi/2,0],()=>{
      grille(b,0,0,0,3.121,1.38,24,0x887b62)
      for(let j=0;j<4;j++){
        b.box('light',-1.17+j*.778,.005,-.19,.701,1.174,.018,rng.pick([0xd99459,0x6aada3,0xcdab69,0x744332]))
        b.box('wood',-1.17+j*.778,.013,-.156,.027,1.183,.044)
      }
    })
    for(let k=0;k<6;k++){
      const Z=z-1.221+k*.489
      b.box('wood',side*1.153,1.04,Z,.205,.05,.46)
      const ht=.15+Math.abs(Math.sin(k*62+i*7))*.136
      b.cyl('enamel',side*1.134,1.066+ht*.5,Z,.076,ht,rng.pick(cases))
      b.cyl('flat',side*1.134,1.084+ht*.46,Z,.077,.075,k%3===0?0xc2b887:0xe9dbbc)
      b.cyl('iron',side*1.134,1.067+ht,Z,.08,.019,0xc0ad79)
      b.cyl('iron',side*1.134,1.082,Z,.079,.014)
      b.cyl('enamel',side*1.134,1.078+ht,Z,.071,.025,0xe7dcb1)
      provisions(b,side,Z,ht,k,i)
    }
    light(state,[side*.942,1.746,z],0xfcb166,1.84,3.04)
  }else if(!stairs){
    const type=i%4
    b.box('concrete',side*1.466,1.339,z,.43,2.682,3.43,0x687672)
    b.box('shutter',x,1.307,z,.118,2.551,3.191,rng.pick(colors))
    b.box('metal',side*1.103,.216,z,.063,.097,3.123,0x59554a)
    b.box('iron',side*1.067,.238,z,.081,.134,.242)
    b.box('metal',side*1.035,2.539,z,.29,.213,3.247,0xcdc6ae)
    if(i%2===1){
      b.frame([side*1.064,1.409,z],[0,-side*pi/2,0],()=>grille(b,0,0,0,3.053,2.247,18,0x89745f,false))
    }
    const height=i===0?2.176:1.421
    poster(b,['出租','招工','告示','通告'][type],side*1.008,height,z+.69,.382,.546,-side*pi/2,i,rng(-.17,.08))
    poster(b,'九龍',side*1.01,height-.2,z+.304,.287,.401,-side*pi/2,i+1,rng(-.05,.14))
    if(type!==1){
      for(let j=0;j<rng.int(1,3);j++)crate(b,side*.855,.02+j*.285,z-.994,rng.pick(cases),.347,.273,.517)
    }
  }
  if(!custom&&rng()>.42)print(b,rng.pick(['五金','光明街','理髮','雀局','涼茶','龍津路']),side*1.013,2.201,z,1.145,.343,'pearl',-side*pi/2,'',.024,true)
  if(i%2===0)acUnitAt(b,side,z)
}

function acUnitAt(b,s,z){
  b.frame([s*1.01,3.087,z-.9],[0,-s*pi/2,0],()=>acUnit(b,0,0,0,.695,false))
}

function ceiling(b,state,rng){
  b.box('concrete',0,3.882,-10.51,3.55,.24,38,0x5b625e)
  for(let i=0;i<14;i++){
    const s=i%2?1:-1,x=s*(.312+Math.floor(i/2)*.128)
    const y=2.86+rng(-.16,.33),r=rng(.022,.078)
    const m=i%3===0?'metal':i%3===1?'pvc':'iron'
    b.rod(m,[x,y,8.31],[x,y,-28.81],r,0xffffff,12)
    for(let j=0;j<9;j++){
      const z=5.59-j*3.96+rng(-.42,.4)
      pipeJoint(b,x,y,z,r,1)
      if(j%4===0)b.curve(m,[[x,y,z],[x,y-.16,z],[s*.93,y-.261,z-.171],[s*1.221,y-.691,z-.326]],r*.6,0xffffff,10)
    }
  }
  for(let j=0;j<28;j++){
    const z=7-j*1.28
    const y=rng(2.545,3.219)
    if(j%3===0){
      b.box('iron',0,2.679,z,2.383,.059,.087)
      const angle=rng(-.31,.24)
      fluorescent(b,state,rng(-.18,.18),2.581,z,1.25,angle,j%2?0xa2ffe6:0xb8ebff,3.91,.73)
      beamLight(state,'alley',[0,2.562,z],[rng(-.44,.44),.17,z-.39],1.29,0xa0ffed,.098)
    }else{
      const R=rng(.021,.071)
      b.rod(j%2?'metal':'pvc',[-1.27,y,z],[1.27,y,z+.242],R,0xffffff,10)
    }
    const s=rng()>.5?1:-1
    for(let k=0;k<rng.int(5,11);k++){
      const X=rng(.5,1.15),Z=z+rng(-.52,.62)
      if(k%2===0){
        b.sag('rubber',[-X,y+rng(.07,.38),Z],[X,y+.013,Z+rng(-1.22,.39)],rng(.151,.578),rng(.006,.016),0xffffff,13)
      }else{
        b.sag('rubber',[s*X,y+.37,Z],[s*.76,y-.038,Z-3.64],rng(.189,.61),rng(.009,.027),0xffffff,13)
      }
    }
  }
  for(let i=0;i<13;i++){
    const z=5.34-2.61*i
    const s=i%2?1:-1
    const a=rng(.14,.46),off=rng(-.36,.42)
    for(let k=0;k<6;k++){
      const dz=k*.025
      b.curve('rubber',[[s*1.23,2.532+dz,z],[s*.75,2.473+dz,z+.156],[s*.161,2.488-a+dz,z+off],[s*-.489,2.448-a*.55+dz,z-.309],[-s*1.163,2.719+dz,z-.93]],rng(.007,.018),k===5?0xaa8171:0xffffff,16)
    }
    b.curve('rubber',[[s*1.17,2.801,z+.41],[s*.923,2.151,z+.31],[s*.894,1.93,z],[s*.987,2.034,z-.186],[s*.966,2.424,z-.421],[s*1.06,2.855,z-.246]],.016,0xffffff,24)
  }
  for(let j=0;j<24;j++){
    const z=5.59-j*1.334
    const s=j%2===0?-1:1
    const x=s*rng(.19,.835),y=rng(2.36,2.632)
    b.curve('metal',[[s*1.219,2.744,z],[x,2.744,z],[x,y,z]],.021,0xc8bfa9)
    b.cyl('metal',x,y,z,.037,.091,0xd4b485)
    state.drips.push([x,y-.041,z])
  }
}

function debris(b,rng){
  for(const s of [-1,1]){
    b.box('metal',s*1.032,.03,-10.48,.232,.053,37.18,0x696353)
    b.box('iron',s*.943,.036,-10.48,.043,.07,37.18,0xaaaaaa)
    for(let j=0;j<420;j++){
      const Z=8.02-j*.086
      b.box('iron',s*1.016,.063,Z,.133,.019,.027,0xbbbdbb)
    }
    for(let j=0;j<111;j++){
      const Z=rng(-28,7.1),X=s*rng(.5,1.016)
      const col=rng.pick([0xbcaa7b,0x977038,0x807f4b,0x4b3924,0xd7d1b3])
      const w=rng(.015,.083),d=rng(.013,.109),a=rng(-pi,pi)
      if(j%3)b.ball('flat',X,.009,Z,w*.67,.008,d*1.216,col,[.065,a,.039],7)
      else b.box('wood',X,.009,Z,w,.003,d,col,[.024,a,.035])
    }
  }
  for(let j=0;j<6;j++){
    const Z=2.493-j*5.33
    b.box('iron',-.47,.009,Z,.322,.009,.465)
    for(let k=0;k<10;k++)b.box('black',-.47,.016,Z-.19+.042*k,.272,.008,.021)
  }
}

export function buildAlley(state,m,quality){
  const rng=rand(198912),root=state.regions.alley
  const b=new Batch(root,m,'wet alley',false)
  b.box('concrete',0,1.71,-28.471,3.316,3.51,.21,0x738a89)
  b.box('shutter',0,1.327,-28.321,2.09,2.662,.123,0x937763)
  for(let i=0;i<10;i++)for(const s of [-1,1])bay(b,state,s,i,5.2-i*3.5,rng)
  for(let i=0;i<9;i++){
    const s=i%2?1:-1,Z=3.12-i*3.5
    if(i===7)continue
    b.frame([s*1.024,1.41,Z],[0,-s*pi/2,0],()=>{
      b.box('metal',0,0,0,.381,.573,.163,0x939183)
      b.box('paint',0,.01,.088,.32,.49,.024,0x536862)
      b.cyl('iron',0,.09,.121,.113,.057,0xffffff,[pi/2,0,0],24)
      b.cyl('flat',0,.09,.158,.086,.011,0xe5e0bb,[pi/2,0,0],24)
      for(let j=0;j<10;j++){
        const a=pi*(j/7+.13)
        b.box('iron',.067*Math.cos(a),.09+.067*Math.sin(a),.168,.021,.004,.006,0xffffff,[0,0,a])
      }
      b.rod('paint',[-.043,.134,.173],[.018,.072,.173],.0035,0xa41f0b)
      b.box('metal',0,-.116,.121,.198,.064,.073,0xc3ac77)
      for(let j=-1;j<2;j++)b.curve('rubber',[[j*.095,-.23,.035],[j*.096,-.396,.052],[j*.125,-.65,.031],[j*.097,-.902,-.001],[-.377,-1.009,-.039]],.016,0xffffff,15)
    })
    for(let k=0;k<2;k++){
      const h=.245+k*.124,A=Z-1.42,B=Z+1.61
      b.rod('metal',[s*1.069,h,A],[s*1.069,h,B],.033,0x928467,10)
      pipeJoint(b,s*1.069,h,Z+.793,.033,1)
      for(const q of [-1,1]){
        const z=q>0?B:A
        b.curve('metal',[[s*1.069,h,z],[s*1.08,h,z+q*.067],[s*1.207,h,z+q*.097]],.033,0x83775f)
      }
    }
  }
  b.rod('iron',[-.589,2.401,-.252],[-.589,2.688,-.252],.023)
  print(b,'廣記',.971,1.066,4.173,.651,.296,'cinnabar',-pi/2,'',.04,true)
  poster(b,'招工',.979,.682,4.188,.286,.381,-pi/2,1,-.064)
  ceiling(b,state,rng)
  debris(b,rng)
  const signs=[
    ['光明街','KWONG MING ST',-.806,1.96,2.477,.474,1.372,'jade',true,4.39],
    ['麵家','NOODLES',.817,1.9,1.472,.525,1.267,'red',true,4.81],
    ['涼茶','',.797,1.673,-3.93,.498,1.062,'jade',false,2.15],
    ['理髮','',-.834,1.881,-5.644,.431,1.144,'red',false,2.93],
    ['魚蛋粉','',.744,1.948,-7.134,.432,1.358,'gold',true,4.22],
    ['雲吞麵','',-.782,1.911,-10.817,.467,1.382,'cinnabar',false,1.55],
    ['雀局','',.727,2.005,-12.753,.496,1.125,'pink',true,3.65],
    ['五金','',-.806,1.804,-15.31,.462,.966,'azure',false,2.27],
    ['涼茶','',.824,1.999,-17.281,.494,1.187,'jadePaper',false,1.22],
    ['光明街','KWONG MING ST',-.774,1.958,-20.57,.412,1.335,'jade',true,4.4],
    ['九龍城寨','KOWLOON',0,2.155,-27.956,1.999,.611,'red',true,4.31]
  ]
  for(const [text,latin,x,y,z,w,h,theme,neon,power] of signs){
    const s=Math.sign(x)
    b.rod('iron',[x,y+h/2,z],[x,2.728,z],.02)
    b.rod('iron',[x,y+h/2+.071,z],[s*1.244,y+h/2+.071,z],.02)
    sign(b,state,{text,latin,x,y,z,w,h,theme,neon,power,ry:-s*.089,hand:!neon,bulb:neon?2.36:1.312})
  }
  laneDetails(b,state)
  if(state.edition===2){
    resident(state,m,.47,-11.63,3.124,0x84452f,0x91342d,.948,false,1,[30,37.62,6])
    resident(state,m,-.502,-17.67,-2.678,0x49625a,null,.996,true,2)
    resident(state,m,.483,-24.29,3.123,0x3e5649,0x1e4249,.916,false,0,[37,43.23,4])
    resident(state,m,-.476,-27.087,-2.01,0x5b4743,null,.962,true,2)
  }else{
    resident(state,m,.46,-.749,3.109,0x26373e,0x93332d,.974,false,1,[3.17,8.48,4])
    resident(state,m,-.483,-4.399,-2.596,0x45473c,0x1d343c,.92,false,0)
    resident(state,m,-.604,-8.007,-1.883,0x516353,null,.993,true,2)
    resident(state,m,.537,-13.461,3.129,0x26363c,0x386163,.966,false,2,[28.17,31.06,2])
    resident(state,m,-.537,-16.50,-2.037,0x412d32,0xc3782d,.916,false,0)
    resident(state,m,.47,-18.423,3.124,0x452922,0x172b32,.992,false,1,[36.22,41.44,4])
    resident(state,m,-.163,-25.156,-2.952,0x292d28,0x504033,.955,false,2,[44,47.02,2])
  }
  b.finish()
  buildWater(state,m,quality)
  state.mark('龍津路',[0,0,5])
  state.mark('光明街',[0,0,-12])
  state.mark('牙醫',[-2.34,.13,-1.8])
}
