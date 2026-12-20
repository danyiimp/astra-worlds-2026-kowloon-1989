import {PlaneGeometry} from 'three'
import {pi,TAU,smooth} from '../../src/worldState.js'
import {Batch,group,solid} from '../../src/world/geometry.js'
import {print} from '../../src/world/signage.js'
import {paint} from '../../src/world/textures.js'
import {bookcase,pendant,seat,fan,table,china,bottle,clock,paper,brush,picture,illustration,dresser,flowerpot} from './furnish.js'

function characters(){
  const marks='一二三四五六七八九東南西北中發白'
  const tex=paint(1024,1024,(c,w,h)=>{
    c.fillStyle='#efe1bc';c.fillRect(0,0,w,h)
    for(let k=0;k<16;k++){
      const x=k%4*256+128,y=Math.floor(k/4)*256+127
      c.textAlign='center';c.textBaseline='middle'
      c.font='900 '+(k<9?'119':'184')+'px '+brush
      c.fillStyle=k===13?'#b5271b':k===14?'#11684d':'#1c3038'
      c.fillText(marks[k],x,y-(k<9?54:0),222)
      if(k<9){
        c.fillStyle='#9e2518';c.font='900 110px '+brush;c.fillText('萬',x,y+53)
      }
    }
  })
  const mat=solid(0xdac6af,.47,.03,{map:tex})
  return Array.from({length:16},(_,i)=>{
    const g=new PlaneGeometry()
    const uv=g.attributes.uv
    for(let j=0;j<4;j++)uv.setXY(j,(i%4+.03+.94*uv.getX(j))*.25,1-(Math.floor(i/4)+.97-.94*uv.getY(j))*.25)
    return {mat,g}
  })
}

function tile(b,mark,x,y,z,yaw,flat=true){
  b.frame([x,y,z],[0,yaw,0],()=>b.frame([0,flat?.015:.026,0],[flat?-pi/2:0,0,0],()=>{
    b.box('enamel',0,0,0,.037,.052,.026,0xd3c2a4)
    b.box('vinyl',0,0,-.013,.037,.052,.008,0x285742)
    if(mark)b.put(mark.g,mark.mat,[0,0,.0134],[.034,.049,1])
  }))
}

function ledger(b,x,y,z,r,rotation=0){
  b.frame([x,y,z],[0,rotation,0],()=>{
    for(let i=0;i<5;i++){
      b.box('flat',0,.006+i*.009,0,.184,.01,.085,i%2?0x729265:0x9ca27e,[0,r(-.041,.033),0])
    }
    b.box('flat',0,.023,0,.051,.056,.091,0xd4c094)
    b.box('flat',-.052,.048,0,.052,.004,.061,0x426b4c)
    b.box('flat',.057,.048,0,.034,.004,.043,0xddd2a7)
  })
}

function shrine(ctx,x,y,z,ry){
  const {b,lamp,haze}=ctx
  b.frame([x,y,z],[0,ry,0],()=>{
    b.box('wood',0,0,0,1.107,1.294,.126,0x632217)
    b.box('paint',0,.019,.081,.873,1.112,.034,0x93231a)
    b.box('wood',0,-.511,.226,1.24,.117,.591,0xa93420)
    b.box('wood',0,.596,.116,1.263,.113,.39,0x79261a)
    for(const s of [-1,1]){
      b.cyl('paint',s*.493,.05,.22,.059,1.14,0xb9311e)
      for(const j of [-1,1])b.cyl('metal',s*.493,.07+j*.447,.221,.073,.067,0xd6ac53)
      b.ball('glow',s*.299,-.289,.358,.103,.188,.105,0xff2411)
      b.cyl('steel',s*.298,-.414,.351,.079,.098,0xc99540)
    }
    b.cyl('steel',0,-.391,.332,.128,.122,0xb78135,null,23,.094)
    for(let j=-2;j<3;j++){
      b.rod('wood',[j*.019,-.386,.331],[j*.053,-.023,.337],.006,0xab3e20)
      b.ball('glow',j*.053,-.019,.337,.013,.013,.013,0xff6313)
    }
  })
  const pt=(a,c)=>[x+Math.cos(ry)*a+Math.sin(ry)*c,y,z-Math.sin(ry)*a+Math.cos(ry)*c]
  const [X,Y,Z]=pt(0,.121)
  print(b,'關聖帝君',X,Y+.058,Z,.326,.823,'cinnabar',ry,'',.732,true)
  lamp(...pt(.258,.57),0xff361b,1.624,2.121,.039)
  haze(pt(.013,.404),.183,.959,0xedc4a3,9)
}

export function mahjong(ctx){
  const {b,r,m,resident,root,lamp,update,spot,haze,use}=ctx
  const X=.267,Z=-2.951,T=.766,marks=characters()
  table(ctx,X,Z,1.25,1.25,T,0x684424)
  b.rounded('cloth',X,T+.014,Z,1.167,.024,1.163,.015,0x14694d)
  const Y=T+.029
  pendant(ctx,X,2.039,Z,0xffdb8e,.337,0x1d665b,2.52)
  fan(ctx,-1.527,2.626,-1.33,.589)
  lamp(-1.064,1.621,-.734,0x5acfe6,4.55,4.39)
  lamp(1.559,1.473,-4.757,0xfd6030,3.536,4.104)
  lamp(2.177,1.344,-2.36,0x76ffc8,1.376,3.156)
  spot([-1.482,2.176,-.116],[.721,.769,-3.22],0x56bcca,4.62,.976)
  const players=[
    {shirt:0xc2a97e,id:7,style:1,scale:.977,sleeve:false},
    {shirt:0x45473c,id:4,style:4,glasses:true},
    {shirt:0xc8bc98,id:3,style:3,sleeve:false},
    {shirt:0x974035,id:5,style:2,scale:.974}
  ]
  const phase=t=>((t+1.066)%4.98)/4.98
  const reach=t=>smooth(.054,.256,phase(t))*(1-smooth(.411,.669,phase(t)))
  for(let k=0;k<4;k++){
    const a=pi*.5*k,s=Math.sin(a),c=Math.cos(a),x=X-.901*s,z=Z-.901*c
    seat(ctx,x,z,a,1,k%2?0x774524:0x764331)
    resident({...players[k],x,z,yaw:a,sit:true,lean:.184,
      pose:(t,side)=>{
        const u=(k===0?reach(t):.12+.053*Math.cos(3.1*t+k))*(side>0?1:.13)
        return [side*(.178-.083*u)+.033*Math.sin(1.61*t+k),.863+.037*Math.sin(t*2.55+k)+.027*u,.331+.23*u]
      },look:t=>[.364+.172*Math.sin(t*1.41+k),.217*Math.cos(t*1.796+k)+.512*smooth(.691,.917,phase(t+k))]})
    for(let i=-6;i<=6;i++){
      const dd=i*.041,zoff=.485
      tile(b,marks[r.int(0,15)],X-s*zoff+c*dd,Y,Z-c*zoff-s*dd,a+pi,false)
    }
    for(let i=0;i<12;i++)for(let j=0;j<2;j++){
      const dx=(i-4.1)*.039,dz=.34
      tile(b,null,X-s*dz+c*dx,Y+j*.031,Z-c*dz-s*dx,a)
    }
    const tx=X-s*.523+c*.461,tz=Z-c*.523-s*.461
    china(b,tx,Y,tz,.889)
    for(let i=0;i<7;i++)b.cyl('paint',tx+.036,Y+.007+i*.009,tz-.117,.029,.008,i%2?0xb62b22:0xefdb9f,null,15)
  }
  for(let i=0;i<16;i++){
    const x=(i%4-1.5)*.064,z=(Math.floor(i/4)-1.5)*.073
    tile(b,marks[(i*7)%16],X+x,Y,Z+z,r(-.27,.271)+pi*.5*(i%4))
  }
  const play=group(root,[X+.114,Y,Z-.421]),playTile=new Batch(play,m,'discard')
  tile(playTile,marks[13],0,0,0,-.348)
  playTile.finish()
  let triggered
  update(t=>{
    const f=triggered==null?phase(t):clampPlay(t-triggered)
    const u=smooth(.109,.362,f)
    play.position.set(X+.137-u*.068,Y+.142*Math.sin(u*pi),Z-.441+.255*u)
    play.rotation.y=.126+u*.591
    play.visible=f<.926
    if(triggered!=null&&f>=1)triggered=null
  })
  use(-.34,.944,-2.41,()=> 'Play the red dragon',()=>{triggered=ctx.state.time},()=>{triggered=undefined})
  b.cyl('steel',X-.521,Y+.017,Z+.191,.081,.035,0x9e8d6a,null,23)
  b.cyl('flat',X-.521,Y+.036,Z+.191,.057,.003,0x483a31)
  b.rod('flat',[X-.561,Y+.051,Z+.248],[X-.492,Y+.043,Z+.157],.006,0xf6e6c6)
  b.ball('glow',X-.492,Y+.044,Z+.157,.011,.013,.014,0xff6814)
  haze([X-.491,.859,Z+.157],.257,1.425,0xe7d5b9,12)
  dresser(ctx,1.017,-4.915,2.423,.517,.791,0,0x7d4827)
  for(let i=0;i<9;i++)bottle(b,.224+i*.239,.796,-4.943,r(.7,1.248),r.pick([0x316648,0x884323,0x46381c]))
  print(b,'富貴麻雀',.902,2.204,-5.192,2.52,.796,'cinnabar',0,'',.414,true)
  for(const s of [-1,1])print(b,s<0?'四季平安':'生意興隆',.909+s*1.33,1.762,-5.186,.235,1.531,'cinnabar',0,'',.232,true)
  shrine(ctx,2.346,1.724,-2.711,-pi/2)
  picture(b,illustration(19,'喜相逢','ad'),-2.418,1.845,-2.252,1.04,1.473,pi/2,.247)
  clock(b,-2.428,2.124,-3.504,pi/2)
}

function clampPlay(t){return Math.min(1,Math.max(0,t/2.5))}

export function telephone(ctx,x,y,z,a=0){
  const {m,root,update,use}=ctx
  const base=group(root,[x,y,z],[0,a,0])
  const p=new Batch(base,m,'rotary phone')
  p.rounded('vinyl',0,.06,0,.354,.116,.255,.033,0x1c1513)
  p.rounded('vinyl',0,.127,-.018,.291,.071,.202,.019,0x241d19,[.226,0,0])
  p.cyl('metal',0,.164,.023,.088,.014,0xb8a369,[.211,0,0],36)
  p.cyl('enamel',0,.175,.023,.038,.009,0xe6d4ac,[.211,0,0],22)
  for(let i=0;i<10;i++){
    const A=i*.544
    p.cyl('rubber',.066*Math.cos(A),.171-.014*Math.sin(A),.023+.066*Math.sin(A),.013,.009,0xffffff,[.211,0,0],14)
  }
  const handset=group(base,[0,.233,-.082])
  const rec=new Batch(handset,m,'receiver')
  rec.curve('vinyl',[[-.178,-.019,0],[-.127,.059,0],[0,.068,0],[.129,.061,0],[.178,-.014,0]],.035,0x1b1715,26,12)
  for(const s of [-1,1]){
    rec.cyl('vinyl',s*.172,-.016,0,.046,.078,0x221e1c,[0,0,s*.276],18,.069)
    p.box('vinyl',s*.122,.17,-.092,.044,.093,.076,0x1d1919)
  }
  const pts=[]
  for(let i=0;i<=172;i++){
    const t=i/172,q=t*TAU*26
    pts.push([-.183-.119*Math.sin(pi*t)+Math.cos(q)*.012,.224-.189*t-.063*Math.sin(t*pi)+Math.sin(q)*.011,-.076+.144*t])
  }
  p.curve('rubber',pts,.005,0xffffff,251,5)
  rec.finish();p.finish()
  let off=false
  update(t=>{
    const ring=!off&&t%4<1.11?.004*Math.abs(Math.sin(t*61.51)):0
    handset.position.y=.233+ring+(off?.147:0)
    handset.rotation.z=off?-.38:ring*2.41
  })
  use(x,y+.13,z,()=>off?'Hang up':'Answer the telephone',()=>{off=!off},()=>{off=false})
}

export function office(ctx){
  const {b,r,resident,lamp,haze,spot,beam}=ctx
  table(ctx,.238,-2.948,2.687,1.163,.793,0x623720)
  for(const x of [-.704,1.147])dresser(ctx,x,-2.94,.701,1.039,.743,0,0x704128,3,1)
  b.rounded('vinyl',.124,.805,-2.894,1.374,.022,.754,.02,0x24503e)
  seat(ctx,.238,-3.871,0,1,0x662621)
  resident({x:.238,z:-3.896,sit:true,yaw:.074,id:2,style:3,glasses:'smoke',suit:true,shirt:0xf9e8c9,lean:.152,
    pose:(t,s)=>s>0?[.221,.912+.04*Math.sin(t*3.78),.511]:[-.181,.857,.469+.031*Math.sin(t*3.34)],
    look:t=>[.381-.293*smooth(-.32,.481,Math.sin(t*1.342)),.199*Math.cos(t*1.331)]})
  resident({x:1.829,z:-3.883,id:8,style:0,shirt:0x262625,pants:0x211d1e,yaw:-.618,sleeve:false,glasses:true,
    pose:(t,s)=>[s*.108,1.06+s*.029,.247+.014*Math.sin(t)],look:t=>[.027,.158*Math.cos(t*1.11)]})
  seat(ctx,1.327,-1.362,-2.619,1,0x6a2a19)
  for(let i=0;i<6;i++)paper(b,-.084+.071*i,.819+i*.012,-3.147,r,r(-.317,.467))
  for(let j=0;j<4;j++)for(let i=0;i<j+1;i++)ledger(b,.687+j*.184,.8+i*.055,-2.782,r,r(-.131,.284))
  for(let j=0;j<6;j++)ledger(b,-.674+j*.202,.823,-2.571,r,r(-.281,.329))
  b.box('flat',.901,.852,-3.221,.41,.105,.264,0x864532,[0,.173,0])
  b.box('paint',.899,.906,-3.23,.287,.007,.155,0xecdcbf,[0,.173,0])
  b.rod('paint',[-.414,.857,-2.983],[-.294,.857,-2.881],.009,0x25231e)
  china(b,.533,.813,-3.196,1.073)
  telephone(ctx,-.69,.795,-2.962,.481)
  b.rounded('vinyl',1.485,.824,-2.664,.192,.053,.187,.021,0x323922)
  b.curve('steel',[[1.484,.813,-2.674],[1.488,1.307,-2.679],[1.298,1.397,-2.658],[1.144,1.395,-2.674]],.019,0xb89658)
  b.cyl('paint',1.136,1.349,-2.672,.124,.216,0x1a5b34,[.011,0,.146],25,.232)
  b.cyl('glow',1.158,1.239,-2.672,.192,.012,0xffcb61,[.011,0,.146],24)
  lamp(1.097,1.137,-2.651,0xffad43,.642,1.67)
  spot([1.104,1.212,-2.618],[.81,.801,-2.918],0xffba39,.59,.921)
  beam([1.131,1.242,-2.669],[.941,.74,-2.991],.371,0xffba50,.1)
  lamp(-1.852,1.914,-1.031,0x72ecd5,6.311,4.66)
  lamp(1.882,2.142,-3.031,0x68a1bc,2.714,3.834)
  lamp(.184,1.926,-3.097,0xfb9751,3.636,2.67)
  fan(ctx,.094,2.55,-1.478,.629,true)
  spot([-1.264,2.781,-2.071],[.353,.934,-4.071],0xffbc6e,10.06,.821)
  haze([-.172,.937,-3.14],.357,1.467,0xe2d6c9,11)
  b.cyl('metal',-.374,.878,-3.317,.071,.048,0x5e4930)
  b.cyl('flat',-.374,.905,-3.317,.056,.006,0x2a2119)
  shrine(ctx,.664,1.891,-5.147,0)
  bookcase(ctx,2.178,-1.717,2.018,2.318,.469,-pi/2)
  picture(b,illustration(871,'山高水長'),-2.392,1.787,-3.139,.88,1.541,pi/2,.179)
  print(b,'義',1.937,1.768,-5.181,.661,1.171,'cinnabar',0,'',.479,true)
  clock(b,-2.433,2.097,-1.332,pi/2)
  flowerpot(b,1.762,.012,-4.574,1.41,r)
}
