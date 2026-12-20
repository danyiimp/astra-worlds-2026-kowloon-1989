import {DoubleSide} from 'three'
import {pi,smooth} from '../../src/worldState.js'
import {Batch,group,solid,face} from '../../src/world/geometry.js'

import {print,poster} from '../../src/world/signage.js'
import {birdcage,clothesline} from '../../src/world/domestic.js'
import {crate} from '../../src/world/fixtures.js'
import {switchLight,table,dresser,pendant,seat,china,bottle,almanac,fan,flowerpot,clock,illustration,picture,palette,paper} from './furnish.js'
import {television} from './screens.js'

function blanket(ctx,x,y,z,w,d,color,edge){
  const {b}=ctx
  b.rounded('cloth',x,y,z,w,.154,d,.065,color)
  for(let i=0;i<11;i++){
    const Z=z-(d-.088)*.5+(d-.088)*i/10
    b.box('cloth',x,y+.079,Z,w-.04,.006,.052,i%4?color:edge)
    b.box('cloth',x+w*.49,y,Z,.056,.139,.04,i%4?color:edge)
  }
  for(const s of [-1,1])b.box('cloth',x+s*w*.441,y+.081,z,.061,.006,d*.943,edge)
}

function bedding(ctx,x,z,bunks=2,color=0x9a4438){
  const {b,r,block}=ctx
  const w=1.177,d=2.216
  block(x,z,w,d)
  const high=bunks===1?.83:2.189
  for(const s of [-1,1])for(const q of [-1,1]){
    b.cyl('paint',x+s*w*.49,high*.5,z+q*d*.49,.035,high,0x324636)
    b.cyl('metal',x+s*w*.49,high,z+q*d*.49,.044,.069,0xb7a068)
  }
  for(let i=0;i<bunks;i++){
    const y=.403+i*1.186
    b.box('wood',x,y-.087,z,w,.11,d,0x735537)
    b.rounded('cloth',x,y+.011,z,w-.027,.142,d-.034,.049,0xdacdb2)
    b.rounded('cloth',x,y+.148,z-.771,.873,.162,.437,.071,0xe3d5bb,[.012,.059,0])
    blanket(ctx,x+.012,y+.152,z+.294,w+.022,1.559,i?0x3e7d82:color,i?0xbf9a56:0xdeb081)
    for(const s of [-1,1]){
      b.box('paint',x+s*w*.488,y-.063,z,.05,.083,d,0x334939)
      if(i){
        b.rod('metal',[x+s*w*.478,y+.375,z-1.071],[x+s*w*.478,y+.375,z+.618],.026,0x826433)
        for(let l=0;l<7;l++)b.rod('metal',[x+s*w*.478,y+.377,z-.947+l*.253],[x+s*w*.478,y,z-.947+l*.253],.018,0xa59a84)
      }
    }
  }
  if(bunks===2){
    const X=x+(x>0?-1:1)*.612
    for(const d of [.65,1.019])b.rod('metal',[X,0,z+d],[X,1.888,z+d],.024,0xc0ad8e)
    for(let i=0;i<6;i++)b.rod('metal',[X,.198+.264*i,z+.65],[X,.198+.264*i,z+1.019],.023,0xd2c7af)
    b.rod('metal',[x-.62,2.293,z-1.08],[x+.62,2.293,z-1.08],.023,0xc6bdad)
    for(let j=0;j<19;j++){
      const X=x+(x<0?1:-1)*.481
      b.box('cloth',X+.044*Math.sin(j*1.3),1.376,z-1.072+j*.041,.052,1.794,.064,0xc9be9c,[.018*Math.cos(j),0,0])
    }
  }
  for(const s of [-1,1])b.rounded('vinyl',x,.173,z+.557*s,1.011,.287,.73,.027,r.pick(palette))
}

function emptyRoom(ctx,occupiedObjects){
  const {root,m,state,r}=ctx
  const moving=group(root)
  const b=new Batch(moving,m,'last day')
  for(const [x,z,height,a] of [[1.141,-2.671,.489,.129],[1.339,-3.454,.366,-.072],[1.711,-1.384,.451,-.328],[-.729,-3.572,.417,.212]]){
    b.frame([x,0,z],[0,a,0],()=>{
      b.box('wood',0,height*.5,0,.672,height,.507,0xbb976a)
      b.box('flat',0,height+.004,0,.681,.006,.067,0xd1bb93)
      b.box('flat',0,height+.008,0,.077,.009,.505,0xa98756)
      b.box('flat',0,height*.638,.257,.231,.103,.008,0xe9e0ca)
      for(let j=0;j<4;j++)b.box('flat',-.033,height*.638+.028-j*.018,.264,r(.067,.133),.008,.003,0x5c4231)
      b.panel('occlusion',0,.006,0,1.16,.986,0xffffff,0,-pi/2)
    })
  }
  b.rod('rubber',[.36,3.126,-2.615],[.41,2.159,-2.659],.012)
  b.cyl('iron',.41,2.154,-2.659,.043,.125)
  b.ball('glass',.41,2.064,-2.659,.108,.13,.108)
  for(let j=0;j<16;j++)paper(b,r(-1.48,1.771),.005+j*.001,r(-4.583,-.794),r,r(-2.39,2.78))
  picture(b,illustration(847,'','photo'),.243,1.177,-5.154,.271,.313,0,.08,0xb39162,.09)
  for(const x of [-.65,.913,1.962]){
    for(const y of [1.32,2.129])b.cyl('metal',x,y,-5.181,.01,.063,0x988774,[pi/2,0,0])
  }
  b.finish()
  state.update(()=>{
    moving.visible=state.vacant
    for(const obj of occupiedObjects)obj.visible=!state.vacant
  })
}

export function home(ctx){
  const {r,state,m,root,lamp,haze,spot,beam,resident}=ctx
  const contents=group(root),props=new Batch(contents,m,'evening meal')
  const kit={...ctx,b:props,root:contents}
  const first=root.children.length
  const start=state.lights.length
  dresser(kit,.59,-4.857,2.583,.713,.611,0,0x855437,2,4)
  television(kit,.422,.621,-4.842)
  flowerpot(props,1.532,.621,-4.944,.887,r)
  picture(props,illustration(811,'春江'),1.559,2.104,-5.151,.857,1.239,0,.143)
  almanac(props,-.531,1.913,-5.119,0)
  clock(props, .41,2.345,-5.141,0,.212)
  for(let i=0;i<5;i++){
    const Z=-4.122+i*.764
    picture(props,illustration(164+i,'','photo'),-2.379,1.807+.16*Math.sin(i),Z,.532,.739,pi/2,.119,0x392919,.037*Math.cos(i))
  }
  table(kit,.41,-2.654,1.464,1.038,.751,0xa0693d)
  const dining=[[-.639,-2.635,pi/2],[1.453,-2.711,-pi/2]]
  for(const [i,[x,z,yaw]] of dining.entries()){
    seat(kit,x,z,yaw,1,0x734123)
    resident({x,z,yaw,id:i?1:6,style:i?1:4,shirt:i?0xb33e24:0xadbaa8,glasses:!i,sit:true,lean:.211,scale:i?.965:1,
      pose:(t,s)=>s>0?[.121,.911+.102*Math.sin(2.07*t+i),.433+.037*Math.cos(t*2.07)]:[-.171,.821,.437],
      look:t=>[.193+.171*Math.cos(t*2.026+i*.4),(i?-1:1)*.679*smooth(-.412,.521,Math.cos(t*1.357+i*.417))]})
  }
  for(const s of [-1,1]){
    china(props,.41+s*.543,.754,-2.787,1.31,0xcbc8aa,0xe5dfcf)
    china(props,.41+s*.509,.754,-2.419,.763)
    for(let i=0;i<2;i++)props.rod('wood',[.41+s*.612,.772,-2.663+i*.02],[.41+s*.349,.779,-2.652+i*.02],.006,0x6a4622)
  }
  props.cyl('enamel',.628,.809,-2.648,.156,.13,0xe1dfb9,null,28,.102)
  for(let i=0;i<35;i++)props.ball('flat',.636+r(-.094,.088),.858+r(.01,.038),-2.651+r(-.079,.089),.078,.047,.061,r.pick([0xbd5724,0x72873c,0x526733,0xecb658]))
  props.cyl('enamel',.213,.781,-2.519,.178,.043,0xe9e1b4,null,24)
  for(let i=0;i<6;i++)props.ball('flat',.214+.082*Math.cos(i),.832,-2.519+.089*Math.sin(i),.098,.097,.098,0xe8c58a)
  bottle(props,.117,.764,-3.037,.812,0x654222)
  state.regions.meal=contents
  haze([.633,.883,-2.649],.213,.634,0xffcf93,9)
  state.plumes.at(-1).region='meal'
  pendant(kit,.41,2.163,-2.659,0xffca71,.33,0x8e361b,3.967)
  fan(kit,-.853,2.646,-3.763,.604,true)
  lamp(-.773,1.746,-.491,0x68e4ed,4.104,4.42)
  lamp(-1.786,1.613,-3.429,0xffaf69,2.672,3.43)
  lamp(.697,2.073,-4.357,0xff9057,1.723,3.074)
  spot([-1.429,2.213,-.36],[.961,.547,-2.73],0x57b8d2,5.87,.931)
  beam([-.818,2.276,-.079],[.457,.256,-3.676],.746,0x69c4ff,.135)
  dresser(kit,2.032,-1.354,1.52,.651,.723,-pi/2,0x963c25)
  birdcage(props,1.726,1.984,-.982)
  props.rod('metal',[1.726,2.669,-.982],[1.726,3.111,-.982],.011)
  flowerpot(props,1.879,.734,-1.021,.72,r)
  props.finish()
  const objects=[contents,...root.children.slice(first)]
  const glows=state.lights.slice(start).map(light=>[light,light.power])
  emptyRoom(ctx,objects)
  state.update(()=>{
    for(const [source,power] of glows)if(power!==1.751)source.power=state.vacant?0:power
    if(state.vacant)for(const [source] of glows)source.power=0
  })
}

export function beds(ctx){
  const {b,r,lamp,spot}=ctx
  bedding(ctx,1.684,-3.936,2,0x365583)
  bedding(ctx,-1.693,-1.595,2,0x884348)
  dresser(ctx,1.997,-1.071,1.352,.836,1.891,-pi/2,0x718475,4,2)
  for(let i=0;i<3;i++)crate(b,2,1.903+i*.289,-.841,i%2?0x984f35:0x4c7557,.591,.28,.488)
  table(ctx,.093,-4.681,1.293,.796,.791,0x64503a)
  seat(ctx,.049,-4.018,pi,0,0x816545)
  for(let i=0;i<6;i++)paper(b,r(-.331,.39),.799+i*.013,r(-4.881,-4.482),r,r(-.307,.347))
  china(b,.479,.79,-4.616)
  almanac(b,.782,1.718,-5.17,0)
  print(b,'長樂居',-.007,2.338,-5.157,1.114,.327,'jadePaper',0,'',.161)
  b.sag('rubber',[-2.389,2.604,-3.551],[2.421,2.797,-2.439],.246,.011)
  clothesline(b,[-2.311,2.701,-3.729],[2.391,2.911,-2.439],.247,6,r)
  poster(b,'出租',-2.376,1.665,-3.498,.566,.756,pi/2,3,-.064)
  pendant(ctx,-.249,2.461,-1.543,0xbdffed,.238,0x377355,3.83)
  b.box('metal',.086,1.839,-5.039,1.116,.069,.093,0x487473)
  switchLight(ctx,[-.081,1.607,-4.843],0x61b6f1,2.819,3.388,'the desk light',light=>{
    light.rod('glow',[-.414,1.82,-4.99],[.586,1.82,-4.99],.022,0xd6e8fe)
    light.finish()
  })
  lamp(1.293,1.096,-3.137,0xff7037,1.537,2.899)
  lamp(-1.323,.956,-1.012,0xe95837,1.717,2.668)
  spot([-.12,2.635,-4.481],[.736,.774,-2.611],0xff7862,4.833,1.144)
}

function sewingMachine(ctx,X,Z,ry){
  const {b,m,root,update}=ctx
  const base=group(root,[X,.78,Z],[0,ry,0])
  const machine=new Batch(base,m,'cast iron machine')
  const hue=0x1d201c,brass=0xc1963d
  machine.rounded('vinyl',0,.021,0,.732,.048,.329,.024,hue)
  machine.rounded('metal',-.206,.219,0,.157,.41,.207,.051,hue)
  machine.rounded('vinyl',-.031,.36,0,.553,.156,.172,.07,hue)
  machine.cyl('paint',.234,.297,0,.083,.241,hue,null,24,.062)
  machine.cyl('metal',.235,.189,0,.057,.032,brass,null,18)
  machine.cyl('steel',.232,.119,0,.007,.164,0xc0bda6)
  machine.box('steel',.231,.051,0,.039,.014,.046,0xbfb598)
  machine.box('paint',-.013,.356,.089,.37,.017,.007,brass)
  machine.ball('metal',-.08,.356,.094,.084,.057,.011,brass)
  machine.cyl('metal',-.16,.493,0,.029,.135,brass)
  machine.cyl('cloth',-.16,.499,0,.045,.086,0xd33124)
  machine.rod('cloth',[-.162,.499,.043],[.231,.421,.058],.003,0xd96d32)
  machine.rod('cloth',[.231,.421,.058],[.23,.118,.043],.002,0xecbfa9)
  for(let k=0;k<6;k++)machine.ring('metal',-.211,.173+k*.02,.104,.016,.002,brass,null,10)
  const wheel=group(base,[-.354,.339,0])
  const iron=new Batch(wheel,m,'wheel and treadle')
  iron.ring('metal',0,0,0,.129,.019,0x333434,[0,pi/2,0],28)
  for(let k=0;k<3;k++){
    const a=pi*k/3
    iron.rod('metal',[0,.124*Math.cos(a),.124*Math.sin(a)],[0,-.124*Math.cos(a),-.124*Math.sin(a)],.011,0x494941)
  }
  iron.cyl('metal',0,0,0,.037,.086,brass,[0,0,pi/2])
  machine.finish();iron.finish()
  update(t=>{wheel.rotation.x=2*t+3.27*Math.sin(t*4.68)})
  b.frame([X,0,Z],[0,ry,0],()=>{
    for(const s of [-1,1])b.rod('rubber',[-.352,1.151,s*.113],[-.346,.162,s*.073],.005)
    b.box('metal',-.044,.138,0,.507,.035,.23,0x2a2a27,[.117,0,0])
    for(let j=0;j<5;j++)b.box('iron',.559,.104,-.282+j*.044,.045,.173,.035)
    b.box('cloth',.312,.832,.067,.407,.013,.748,0x9e3432,[0,-.104,0])
    for(let j=0;j<10;j++)b.box('cloth',.101+j*.044,.62,.416+.019*Math.sin(j*1.71),.054,.441,.019,0xb24439,[.119,0,0])
  })
}

export function sewing(ctx){
  const {b,r,lamp,resident,spot}=ctx
  table(ctx,.439,-2.833,2.317,.878,.78,0xc59059)
  sewingMachine(ctx,.437,-2.835,0)
  seat(ctx,.582,-3.548,0,0,0x873e24)
  resident({x:.592,z:-3.494,yaw:.13,sit:true,id:4,style:1,shirt:0xc2a087,pants:0x3f4543,sleeve:false,lean:.257,gaze:.509,
    pose:(t,s)=>[.056+.151*s,.873+.016*Math.sin(t*9.172),.487+.048*Math.sin(t*4.681+s)]})
  dresser(ctx,1.99,-4.372,1.65,.641,.717,-pi/2,0x5e4430)
  for(let i=0;i<12;i++){
    const x=-.514+(i%6)*.112,z=-2.584-Math.floor(i/6)*.44
    b.cyl('wood',x,.869,z,.037,.179,0xae9371)
    b.cyl('cloth',x,.877,z,.056,.096,r.pick(palette),null,18)
  }
  for(let i=0;i<7;i++){
    const hue=r.pick(palette)
    b.rounded('cloth',1.294,.815+i*.054,-2.698,.503,.051,.435,.017,hue,[0,r(-.281,.357),0])
  }
  for(const k of [0,1]){
    const x=k?2.16:-2.117,Z=k?-1.527:-2.156,ry=k?-pi/2:pi/2
    ctx.block(x,Z,.551,2.272)
    b.frame([x,0,Z],[0,ry,0],()=>{
      b.box('wood',0,1.053,-.24,2.22,2.12,.042,0x51331e)
      for(const s of [-1,1])b.box('wood',s*1.093,1.11,0,.065,2.22,.543,0x75391f)
      for(let j=0;j<6;j++){
        b.box('wood',0,.079+j*.412,0,2.24,.052,.551,0x915a37)
        for(let i=0;i<9&&j<5;i++){
          const X=(i-4)*.231,Y=.208+j*.412
          const hue=r.pick(palette)
          b.cyl('cloth',X,Y,.011,.106,.484,hue,[pi/2,0,0],19)
          b.cyl('flat',X,Y,.273,.041,.045,0xbaa780,[pi/2,0,0])
          b.cyl('flat',X,Y,.298,.023,.013,0x342c20,[pi/2,0,0])
          b.box('flat',X,Y-.128,.288,.092,.032,.009,0xefe2ad)
          if(i%2)b.cyl('cloth',X-.116,Y+.164,.001,.083,.492,r.pick(palette),[pi/2,0,0],18)
        }
      }
    })
  }
  clothesline(b,[-.53,2.852,-4.937],[2.323,2.626,-4.744],.131,6,r)
  print(b,'永新製衣',.478,1.813,-5.171,1.987,.539,'cinnabar',0,'',.191,true)
  picture(b,illustration(743,'雲裳','ad'),-2.384,1.779,-3.798,.673,1.047,pi/2,.168)
  pendant(ctx,.496,2.201,-2.671,0xffd791,.296,0x335144,3.757)
  fan(ctx,-1.056,2.553,-1.461,.631,true)
  spot([1.511,2.312,-.669],[.277,.764,-3.41],0x449ec5,6.573,.883)
  lamp(.723,2.29,-4.456,0xffac56,2.737,4.46)
  lamp(-1.284,1.789,-1.334,0x63b0e1,2.846,3.863)
}

export function darkroom(ctx){
  const {b,m,r,root,lamp,spot,beam,resident,update,haze,use}=ctx
  const prints=[]
  table(ctx,.48,-2.988,2.882,1.012,.78,0x84806b,true)
  for(let i=0;i<3;i++){
    const X=-.616+i*.641
    b.rounded('enamel',X,.829,-2.954,.543,.098,.642,.027,0xe4d9b4)
    b.box('glass',X,.88,-2.954,.469,.015,.562,0x423e31)
    const photo=face(root,solid(0xf6e7c7,.529,.03,{map:illustration(293+i,'','photo')}),X,.887,-2.975,.302,.44)
    prints.push(photo.material)
    photo.rotation.x=-pi/2;photo.rotation.z=.137*i;photo.position.y=.893
  }
  let developed=true,exposeAt
  use(.062,.971,-2.631,()=>developed?'Rinse the prints':'Develop the prints',()=>{
    developed=!developed;exposeAt=ctx.state.time
  },()=>{developed=true;exposeAt=undefined;for(const m of prints)m.color.set(0xf6e7c7)})
  update(t=>{
    if(exposeAt==null)return
    for(const [i,m] of prints.entries()){
      const a=smooth(.03,.81,t-exposeAt-.14*i)
      m.color.set(0xf6e7c7).multiplyScalar(developed?.021+.979*a:1-.979*a)
    }
  })
  const X=1.531,Z=-3.023
  b.box('paint',X,.821,Z,.641,.079,.657,0x201e1c)
  b.cyl('metal',X,1.439,Z-.281,.033,1.193,0xbcb392)
  b.box('iron',X,1.733,Z-.081,.081,.09,.459)
  b.cyl('vinyl',X,1.742,Z+.048,.191,.379,0x282528,null,24)
  b.cyl('paint',X,1.454,Z+.048,.087,.213,0x191920,null,20,.062)
  for(let i=0;i<7;i++)b.cyl('iron',X,1.481+i*.017,Z+.048,.107,.008,0xaca898,null,20)
  b.cyl('glow',X,1.344,Z+.048,.051,.008,0xffdb9c,null,18)
  beam([X,1.346,Z+.048],[X,.861,Z+.048],.216,0xffc683,.259)
  spot([X,1.318,Z+.048],[X,.803,Z],0xffc887,.487,.426)
  lamp(X,1.242,Z+.044,0xf4af89,.252,1.14)
  resident({x:.264,z:-3.766,yaw:.084,id:8,style:2,shirt:0x85745f,pants:0x31343b,apron:true,lean:.263,scale:.935,
    pose:(t,s)=>[s*.246+.038*Math.cos(t*2.61),1.156+s*.067+.137*Math.sin(t*1.856),.392],gaze:.39})
  const neg=group(root,[.253,1.192,-3.317])
  const holder=new Batch(neg,m,'wet print')
  picture(holder,illustration(938,'','photo'),0,0,0,.359,.238,0,.097,0xddd4bd)
  holder.finish()
  update(t=>{neg.position.y=1.051+.127*Math.sin(t*1.856);neg.rotation.set(-1.121+.322*Math.sin(t*1.856),.079,.151)})
  dresser(ctx,.817,-4.902,2.933,.511,.862,0,0x776451)
  for(let j=0;j<14;j++)bottle(b,-.368+j*.186,.865,-4.957,r(.839,1.362),r.pick([0xb49b71,0xab9e91,0x493729]))
  print(b,'暗房',1.091,1.907,-5.194,1.117,.687,'ivory',0,'',.153,true)
  for(let k=0;k<3;k++){
    const a=k===0?-1.096:k===1?-2.451:-4.588,H=k===0?2.449:k===1?2.829:2.456
    b.sag('rubber',[-2.463,H,a],[2.464,H+.113,a-.286],.113,.008)
    for(let j=0;j<9;j++){
      const u=(j+.5)/9,x=4.926*u-2.463,y=H+.113*u-.113*4*u*(1-u),z=a-.286*u
      const w=r(.249,.432),h=w*r(1,1.239)
      const photo=picture(b,illustration(102+k*9+j,'','photo'),x,y-h*.5-.043,z,w,h,.051,.091,0xd0bea8,r(-.101,.081))
      photo.material.side=DoubleSide
      b.box('wood',x,y-.021,z+.026,.031,.091,.022,0xc8986a)
    }
  }
  for(let i=0;i<4;i++)picture(b,illustration(211+i,'','photo'),-2.399,1.527,-1.119-i*.736,.531,.768,pi/2,.103,0xebe4ce)
  pendant(ctx,-.992,1.896,-2.311,0xff2914,.198,0x651c16,5.29)
  lamp(.177,1.928,-3.072,0xff2605,3.115,3.33)
  lamp(1.607,2.111,-4.667,0xff2511,4.672,3.87)
  lamp(1.387,1.687,-.279,0x239db7,3.145,3.021)
  haze([-.633,.938,-2.488],.242,.527,0xc6a799,8)
}
