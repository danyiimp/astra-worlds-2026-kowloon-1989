import {Batch,group,solid,face} from '../../src/world/geometry.js'
import {rand,pi,TAU,smooth} from '../../src/worldState.js'
import {print} from '../../src/world/signage.js'
import {paint} from '../../src/world/textures.js'
import {lantern} from './garden.js'
import {radio} from './workshops.js'
import {switchLight,bottle,bookcase,brush,china,dresser,fan,flowerpot,illustration,palette,pendant,picture,seat,table,almanac} from './furnish.js'

function pastry(b,x,y,z,type,s){
  if(type===0){
    b.cyl('enamel',x,y+.018*s,z,.087*s,.041*s,0xb07632,null,13,.073*s)
    b.ring('flat',x,y+.038*s,z,.077*s,.013*s,0xe39c4d,[pi/2,0,0],16)
    b.cyl('enamel',x,y+.038*s,z,.069*s,.011*s,0xffcb41,null,21)
  }else if(type===1){
    b.ball('flat',x,y+.043*s,z,.196*s,.129*s,.188*s,0xb75f23,null,14)
    for(let i=0;i<8;i++){
      const a=i*TAU/8
      b.ball('flat',x+.054*s*Math.sin(a),y+.081*s,z+.053*s*Math.cos(a),.054*s,.042*s,.069*s,0xffba57,[.373,a,0,'YXZ'],8)
    }
    b.ball('flat',x,y+.102*s,z,.077*s,.023*s,.076*s,0xffc068)
  }else{
    b.ball('flat',x,y+.046*s,z,.164*s,.14*s,.161*s,0xf3dbad,null,16)
    b.ball('enamel',x,y+.117*s,z,.023*s,.006*s,.019*s,0xb42d1f)
  }
}

function steamRack(ctx,x,z,y,n=3){
  const {b,haze}=ctx
  for(let i=0;i<n;i++){
    const Y=y+i*.142
    b.cyl('wood',x,Y+.072,z,.272,.146,0xc8904d,null,32)
    b.cyl('wood',x,Y+.145,z,.236,.009,0xab7135,null,24)
    for(const dy of [.011,.124])b.ring('wood',x,Y+dy,z,.27,.012,0xf1ba6d,[pi/2,0,0],32)
    for(let k=0;k<8;k++){
      const a=k*pi*.25
      b.box('flat',x+.273*Math.sin(a),Y+.071,z+.272*Math.cos(a),.019,.111,.008,0x523721,[0,a,0])
    }
  }
  for(let i=0;i<7;i++){
    const a=TAU*i/7
    pastry(b,x+.161*Math.cos(a),y+n*.142,z+.161*Math.sin(a),2,.819)
  }
  pastry(b,x,y+n*.143,z,2,.858)
  haze([x,y+n*.143+.027,z],.421,.897,0xffffee,15)
}

export function bakery(ctx){
  const {b,r,root,lamp,resident}=ctx
  dresser(ctx,.433,-2.682,2.964,1.116,.69,0,0x62755b,2,4)
  for(let j=0;j<3;j++){
    const y=.717+j*.252
    b.box('metal',.433,y,-2.584,2.861,.036,.842,0xedded0)
    for(let i=0;i<3;i++){
      const X=-.49+i*.926
      b.box('metal',X,y+.031,-2.549,.886,.024,.692,0x735845)
      for(let k=-1;k<=1;k++)for(let q=0;q<4;q++){
        if(r()<.1)continue
        pastry(b,X+(q-1.5)*.212,y+.051,-2.536+k*.216,(i+j)%3,r(.831,1.026))
      }
      print(b,['蛋撻','菠蘿包','蓮蓉包'][(i+j)%3],X,y+.093,-2.105,.299,.112,'pearl',0,'',.04)
    }
  }
  for(const s of [-1,1])for(const q of [-1,1])b.box('metal',.433+s*1.436,1.089,-2.594+q*.449,.048,.8,.046,0xd5be8c)
  const glass=solid(0x9ca993,.07,.29,{transparent:true,opacity:.093,depthWrite:false})
  face(root,glass,.433,1.042,-2.121,2.862,.746)
  b.box('wood',.433,1.509,-2.58,2.96,.069,.999,0x926035)
  switchLight(ctx,[.433,1.369,-1.911],0xffb873,.544,2.121,'the display light',fixture=>{
    fixture.rod('glow',[-.793,1.436,-2.181],[1.648,1.436,-2.181],.014,0xffbd63)
    fixture.finish()
  })
  for(let j=0;j<3;j++){
    const x=-.644+j*.731
    for(let i=0;i<=j;i++){
      b.box('flat',x,1.616+.137*i,-2.879,.557,.131,.339,0xd9c298)
      b.box('paint',x,1.616+.137*i,-2.879,.067,.137,.347,0xc43821)
      b.box('paint',x,1.616+.137*i,-2.709,.337,.027,.014,0x912522)
    }
  }
  steamRack(ctx,1.441,-2.424,1.547,2)
  dresser(ctx,.731,-4.819,3.027,.641,.896,0,0xe9b083)
  for(let j=0;j<18;j++)bottle(b,-.514+j*.151,.901,-4.794,.58,r.pick(palette))
  print(b,'大華餅家',.587,2.084,-5.151,2.49,.766,'cinnabar',0,'',.299,true)
  resident({id:9,x:.224,z:-3.729,yaw:-.038,hat:true,shirt:0xdfd5bd,apron:true,sleeve:false,lean:.058,gaze:.04})
  almanac(b,-2.41,1.721,-3.657,pi/2)
  picture(b,illustration(559,'中秋月餅','ad'),-2.399,1.628,-1.728,1.016,1.327,pi/2,.247)
  pendant(ctx,-.553,2.448,-1.742,0xffb767,.244,0x842817,3.211)
  pendant(ctx,.924,2.584,-3.58,0xffe6af,.222,0x654120,2.576)
  lamp(-.413,1.961,-3.423,0xffaf73,1.433,2.197)
}

function teaTable(ctx,x,z,a,pair,variant){
  const {b,r,resident}=ctx
  table(ctx,x,z,1.086,.929,.746,0x8e4523)
  for(const i of [-1,1]){
    seat(ctx,x,z+i*.741,i>0?pi:0,1,0x712e19)
    if(i===-1||pair)resident({x,z:z+i*.741,id:variant+(i+1),style:i<0?4:2,yaw:i>0?pi:0,sit:true,shirt:r.pick(palette),glasses:i===-1,sleeve:false,lean:.099,
      pose:(t,s)=>[s*.157,.83+Math.max(0,Math.sin(t*1.54+x-i))*.066,.422+.064*Math.sin(t*1.54+x-i)],gaze:.28})
    china(b,x-.22*i,.748,z+i*.31,.817)
    china(b,x+.093*i,.748,z+i*.318,.913)
  }
  b.ball('enamel',x-.28,.839,z,.186,.153,.187,0x773c1a)
  b.cyl('enamel',x-.28,.925,z,.043,.017,0x9f4b24)
  b.ring('paint',x-.372,.857,z,.053,.013,0xb7703f)
  b.curve('paint',[[x-.207,.829,z],[x-.151,.853,z],[x-.14,.912,z]],.02,0xae5a31)
  steamRack(ctx,x+.163,z,.751,1)
  for(let k=0;k<2;k++)b.rod('wood',[x-.247,.755,z-.244+k*.026],[x+.022,.754,z-.245+k*.026],.005,0xcd9454)
}

export function tea(ctx){
  const {b,r,lamp}=ctx
  teaTable(ctx,1.207,-1.792,0,true,9)
  teaTable(ctx,-1.448,-1.649,0,false,2)
  dresser(ctx,.587,-4.377,3.088,.84,.937,0,0x8e4333)
  steamRack(ctx,-.517,-4.283,.941,3)
  steamRack(ctx,.141,-4.457,.945,4)
  for(let i=0;i<6;i++)bottle(b,.741+i*.217,.951,-4.397,r(.672,1),r.pick(palette))
  print(b,'龍津茶室',.629,2.398,-5.153,2.447,.741,'cinnabar',0,'',.227,true)
  print(b,'茗茶',2.399,1.721,-3.312,.706,1.281,'pearl',-pi/2,'',.106,true)
  picture(b,illustration(937,'高山流水'),-2.401,1.666,-3.574,1.071,1.665,pi/2,.128)
  fan(ctx,.053,2.523,-2.819,.594,true)
  for(const s of [-1,1]){
    lantern(b,s*1.634,2.442,-3.264,1.172)
    b.rod('rubber',[s*1.634,2.722,-3.264],[s*1.634,3.013,-3.264],.011)
    lamp(s*1.539,1.986,-3.326,0xff7443,3.727,3.772)
    pendant(ctx,s*1.267,2.141,-1.631,0xffd989,.253,0x853220,2.79)
  }
}

function sleeve(seed){
  const r=rand(seed*731)
  return paint(384,384,(c,w,h)=>{
    const ink=r.pick(['#a42921','#e7cfad','#2f655d','#394451','#d39944'])
    const back=r.pick(['#103233','#efceac','#521c25','#351f1d','#b95532'])
    c.fillStyle=back;c.fillRect(0,0,w,h)
    c.save();c.translate(192,202);c.rotate(r(-.56,.711))
    const col=r.pick(['#fdd090','#719488','#da4334','#412226'])
    for(let j=13;j>=0;j--){
      c.fillStyle=j%3===0?col:j%2?ink:back
      c.beginPath();c.arc(0,0,j*12+11,0,TAU);c.fill()
    }
    for(let i=0;i<7;i++){
      c.fillStyle=i%2?ink:'#d8c6a9'
      c.fillRect(-168,-24+i*7,337,3)
    }
    c.restore()
    c.font='900 48px '+brush;c.fillStyle='#ffedbd'
    c.fillText(r.pick(['夜來香','南風','霓虹','海上','愛在九龍','夏日','星河']),18,61)
    c.font='bold 17px Georgia';c.fillText('S T E R E O       •       3 3   R P M',22,363)
  })
}

export function records(ctx){
  const {b,m,r,root,spot,update,lamp,use,resident}=ctx
  bookcase(ctx,2.091,-2.736,3.92,2.416,.516,-pi/2)
  bookcase(ctx,-2.11,-2.084,2.752,2.326,.514,pi/2)
  for(let j=0;j<3;j++)for(let i=0;i<6;i++){
    const X=-.477+i*.472
    picture(b,sleeve(j*6+i+14),X,1.243+j*.471,-5.182,.423,.433,0,.261,0x724022)
  }
  print(b,'飛聲唱片',.692,2.725,-5.171,2.124,.334,'cinnabar',0,'',.757,true)
  dresser(ctx,.539,-3.129,2.486,.98,.85,0,0x5a392b,2,3)
  const X=.451,Z=-3.031
  b.rounded('vinyl',X,.938,Z,1.182,.17,.805,.052,0x3f3431)
  b.cyl('metal',X-.087,1.042,Z,.365,.058,0xae9e87,null,48)
  const vinyl=group(root,[X-.087,1.077,Z])
  const disk=new Batch(vinyl,m,'LP')
  disk.cyl('vinyl',0,0,0,.341,.013,0x1c1517,null,48)
  for(let j=0;j<19;j++)disk.ring('iron',0,.007,0,.139+j*.01,.002,0xb7aaa4,[pi/2,0,0],51)
  disk.cyl('paint',0,.012,0,.11,.016,0xb1381a,null,32)
  disk.box('flat',0,.023,.039,.148,.004,.046,0xe9d9b2)
  disk.cyl('metal',0,.039,0,.013,.081,0x9c9485)
  disk.finish()
  b.cyl('metal',X+.443,1.105,Z-.19,.063,.182,0x8a6e4a)
  b.curve('steel',[[X+.443,1.16,Z-.19],[X+.298,1.18,Z+.104],[X+.143,1.129,Z+.133]],.019,0xc5bd9e)
  b.box('metal',X+.139,1.114,Z+.118,.049,.043,.057,0x293740)
  let spinning=true
  update(t=>{if(spinning)vinyl.rotation.y=-t*3.49})
  use(X,1.107,Z,()=>spinning?'Stop the record':'Play the record',()=>{spinning=!spinning},()=>{spinning=true})
  radio(b,-.347,1.021,-3.137,.691,0x59311b,r)
  for(const s of [-1,1]){
    const x=.476+s*.994
    b.box('wood',x,1.182,-3.417,.443,.669,.246,0x4d3025)
    b.cyl('rubber',x,1.096,-3.248,.166,.126,0xffffff,[pi/2,0,0],25)
    b.cyl('iron',x,1.384,-3.278,.086,.117,0xffffff,[pi/2,0,0],17)
    b.ring('metal',x,1.096,-3.181,.156,.015,0x817b67,null,30)
  }
  const listener=resident({id:4,x:.717,z:-3.971,style:2,shirt:0x9d6943,sleeve:false,gaze:.391,lean:.181,
    pose:(t,s)=>s>0?[.157,1.502+.014*Math.sin(t),.096]:[-.319,1.103,.515],look:t=>[.298+.061*Math.cos(t*4.85),.211*Math.sin(t*2.39)]})
  const cans=new Batch(listener,m,'headphones')
  cans.curve('rubber',[[-.108,1.519,.171],[-.094,1.657,.139],[.011,1.704,.146],[.093,1.651,.144],[.112,1.531,.141]],.012)
  for(const s of [-1,1])cans.cyl('vinyl',s*.115,1.531,.146,.069,.042,0x19191b,[0,0,pi/2],19)
  cans.finish()
  lamp(.614,2.326,-4.498,0xff6248,3.681,3.444)
  lamp(-1.238,1.556,-1.283,0x4ebfda,3.614,3.399)
  pendant(ctx,.071,2.406,-2.736,0xffb671,.312,0x842342,3.019)
  spot([1.267,2.874,-2.213],[.327,1.181,-3.141],0x64ced5,4.217,.849)
}

export function studio(ctx){
  const {b,r,root,m,resident,lamp,update,use}=ctx
  dresser(ctx,.914,-4.803,2.687,.591,.759,0,0x604323)
  for(let j=0;j<6;j++){

    b.cyl('flat',-.143+j*.397,.918,-4.824,.129,.306,0xcdb589)
    for(let i=0;i<7;i++){
      const x=-.181+j*.397+r(-.06,.08),h=r(.19,.489)
      b.rod('wood',[x,.952,-4.84],[x+.01,h+.981,-4.829],.009,0x784c2a)
      b.cyl('cloth',x+.011,h+1.013,-4.83,.004,.072,0x2d251e,null,8,.014)
    }
  }
  table(ctx,.21,-2.736,2.451,1.121,.789,0x734423)
  const map=paint(768,392,(c,w,h)=>{
    c.fillStyle='#dfceaa';c.fillRect(0,0,w,h)
    c.font='900 156px '+brush;c.fillStyle='#1b211a';c.textAlign='center'
    c.fillText('九龍城寨',401,232)
    c.fillStyle='#ae3520';c.fillRect(54,281,62,69)
    c.font='700 51px '+brush;c.fillStyle='#f6dcb1';c.fillText('印',86,336)
  })
  const scroll=face(root,solid(0xf9ead9,.756,0,{map}),.028,.804,-2.714,1.416,.763,0,-pi/2)
  scroll.rotateZ(pi)
  const stamp=group(root,[.566,.814,-2.947])
  const stone=new Batch(stamp,m,'artist seal')
  stone.box('paint',0,.046,0,.079,.084,.079,0x98412a)
  stone.box('paint',0,.011,0,.089,.024,.086,0x61221c)
  stone.cyl('metal',0,.096,0,.021,.061,0xba8d49)
  stone.finish()
  let press
  use(.322,.921,-2.664,()=> 'Stamp the scroll',()=>{press=ctx.state.time},()=>{press=undefined;stamp.position.set(.566,.814,-2.947)})
  update(t=>{
    if(press==null)return
    const u=smooth(0,.481,t-press)*(1-smooth(.677,1.139,t-press))
    stamp.position.set(.566+.041*u,.814+.174*Math.sin(u*pi),-2.947+.007*u)
  })
  for(const s of [-1,1]){
    b.cyl('flat',.034+s*.714,.841,-2.713,.043,.797,0xe1d3b5,[pi/2,0,0])
    b.cyl('wood',.034+s*.714,.841,-2.713,.018,.923,0x7d3c20,[pi/2,0,0])
  }
  b.cyl('iron',1.117,.823,-2.871,.146,.069,0x60534d,null,22)
  b.cyl('vinyl',1.117,.858,-2.871,.122,.009,0x171719,null,22)
  b.cyl('enamel',-.763,.911,-2.876,.079,.219,0xb39351,[0,0,0],19)
  for(let i=0;i<7;i++)b.rod('wood',[-.763,.969,-2.865],[-.773+.027*(i-3),1.324+r(-.133,.06),-2.904],.009,0x593c21)
  const brushHandle=group(root,[.129,.81,-2.868])
  const pen=new Batch(brushHandle,m,'wolf hair')
  pen.cyl('wood',0,.216,0,.014,.327,0xd79747)
  pen.cyl('metal',0,.069,0,.016,.034,0xb68940)
  pen.cyl('cloth',0,.026,0,.018,.062,0x231e21,null,14,.004)
  pen.finish()
  update(t=>{brushHandle.position.x=.129+.037*Math.sin(t*3);brushHandle.rotation.z=.049*Math.sin(t*2.46)})
  seat(ctx,.013,-3.611,0,0)
  resident({id:3,x:.014,z:-3.543,sit:true,style:4,shirt:0x505c52,glasses:true,lean:.318,gaze:.578,
    pose:(t,s)=>s>0?[.115+.037*Math.sin(t*3),.979,.611]:[-.283,.846,.521]})
  for(const s of [-1,1]){
    for(let j=0;j<3;j++)picture(b,illustration(331+j+s*43,['雲海','秋水','九龍'][j]),2.381*s,1.743,-1.17-j*1.381,.827,1.671,-s*pi/2,.104,0x503820)
  }
  print(b,'寧靜致遠',.628,2.152,-5.173,2.473,.772,'pearl',0,'',.113,true)
  flowerpot(b,1.776,.012,-3.667,1.889,r)
  lamp(-.411,1.732,-.316,0x76c7b9,3.311,4.216)
  lamp(1.621,2.216,-4.479,0xff9f61,3.536,4.184)
  pendant(ctx,-.231,2.188,-2.541,0xffe2a2,.278,0x26685d,2.571)
}
