import {crate} from '../../src/world/fixtures.js'
import {PlaneGeometry} from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {pi,TAU} from '../../src/worldState.js'
import {Batch,group,solid} from '../../src/world/geometry.js'
import {print} from '../../src/world/signage.js'
import {paint} from '../../src/world/textures.js'
import {lantern} from './garden.js'
import {switchLight,bookcase,pendant,seat,fan,table,bottle,almanac,clock,paper,brush,picture,illustration,dresser,palette} from './furnish.js'


function cabinets(ctx,x,z,ry,w,rows,cols){
  const {b,block,r}=ctx
  const labels=Array.from('甘草當歸黃芪川芎白芍桂枝紅花陳皮山楂枸杞淮山人參金銀花菊花杏仁石斛薄荷白術')
  const map=paint(768,768,(c,w,h)=>{
    c.fillStyle='#d5bc8a';c.fillRect(0,0,w,h);c.fillStyle='#39201a';c.font='900 96px '+brush;c.textAlign='center'
    for(let i=0;i<36;i++)c.fillText(labels[i],i%6*128+64,Math.floor(i/6)*128+105)
  })
  const mat=solid(0xfff1d2,.693,.018,{map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.13})
  const tags=labels.map((_,i)=>{
    const g=new PlaneGeometry()
    const uv=g.attributes.uv
    for(let j=0;j<4;j++)uv.setXY(j,(i%6+.029+.942*uv.getX(j))/6,1-(Math.floor(i/6)+.978-.96*uv.getY(j))/6)
    return g
  })
  block(x,z,ry?.596:w,ry?w:.599)
  b.frame([x,0,z],[0,ry,0],()=>{
    b.box('wood',0,1.176,0,w,2.351,.551,0x542a15)
    b.box('wood',0,2.376,0,w+.081,.141,.608,0x794126)
    b.box('wood',0,.096,.053,w+.079,.151,.582,0x63361b)
    const W=(w-.102)/cols,H=2.132/rows
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const X=.5*W*(2*i-cols+1),Y=.16+(j+.5)*H
      const length=r()<.046?.152:r(.002,.017)
      const oak=r.pick([0x864127,0x844728,0x995831,0x78442c])
      b.box('wood',X,Y,.278+length*.5,W-.013,H-.015,.037+length,oak)
      b.box('wood',X,Y,.304+length,W-.053,H-.058,.022,0xa35b35)
      b.box('metal',X,Y+.049,.319+length,.163,.077,.014,0x967144)
      for(let k=0;k<2;k++)b.put(tags[(i*3+j*2+k)%labels.length],mat,[X+(k-.5)*.068,Y+.048,.329+length],[.069,.068,1])
      b.cyl('steel',X,Y-.022,.334+length,.019,.036,0xe1b469,[pi/2,0,0])
      b.ring('metal',X,Y-.054,.351+length,.034,.006,0xd89938,null,15)
    }
  })
}

export function herbs(ctx){
  const {b,r,lamp,resident,haze,spot}=ctx
  cabinets(ctx,.746,-4.862,0,3.187,8,9)
  cabinets(ctx,2.071,-2.083,-pi/2,3.181,8,9)
  cabinets(ctx,-2.081,-2.317,pi/2,2.753,8,8)
  table(ctx,.093,-2.86,2.48,.853,.951,0x874329)
  b.box('wood',.093,.486,-2.521,2.259,.822,.094,0x835135)
  for(let i=0;i<3;i++){
    const X=-.594+i*.698
    b.box('wood',X,.521,-2.455,.631,.701,.06,0x7d4828)
    print(b,'廣安堂'[i],X,.542,-2.406,.412,.416,'cinnabar',0,'',.253,true)
  }
  for(const s of [-1,1])for(let i=0;i<3;i++){
    b.cyl('enamel',.071+s*(.674+.208*i),1.105,-2.644,.087,.278,0xd8d5b9,null,18)
    b.cyl('paint',.071+s*(.674+.208*i),1.257,-2.644,.092,.044,0x84261a,null,19)
    b.cyl('metal',.071+s*(.674+.208*i),1.297,-2.644,.022,.038,0xa16e22)
    print(b,['參','桂','草'][i],.071+s*(.674+.208*i),1.113,-2.554,.086,.093,'pearl',0,'',.079,true)
  }
  paper(b,-.276,.956,-2.769,r,.321,1.297)
  b.cyl('steel',.118,1.029,-2.735,.137,.144,0xb87d3a,null,25,.083)
  b.cyl('flat',.118,1.095,-2.735,.116,.017,0x493323)
  const pestle=group(ctx.root,[.126,1.051,-2.733])
  const tool=new Batch(pestle,ctx.m,'pestle')
  tool.cyl('wood',0,.166,0,.03,.349,0xa27b51,null,19,.033)
  tool.ball('wood',0,.014,0,.094,.084,.093,0x77482a)
  tool.finish()
  let grindAt=-5
  const lift=t=>.5+.5*Math.cos(t*3+Math.max(0,Math.min(1,t-grindAt))*TAU)
  ctx.update(t=>{
    pestle.position.y=1.023+.053*lift(t)
    pestle.rotation.set(-.483,0,-.478+.087*lift(t),'XYZ')
  })
  ctx.use(.126,1.159,-2.494,()=> 'Grind the herbs',()=>{grindAt=ctx.state.time},()=>{grindAt=-5})
  resident({id:1,style:4,x:.126,z:-3.494,shirt:0x5b5946,glasses:true,lean:.173,gaze:.469,
    pose:(t,s)=>s>0?[.111+.019*lift(t),1.19+.054*lift(t),.586]:[-.138,1.108,.514]})
  for(let k=0;k<8;k++){
    const X=-1.613+k*.459,L=r(.334,.781)
    b.rod('rubber',[X,3.042,-1.167],[X,2.411,-1.167],.006)
    for(let j=0;j<8;j++){
      b.ball('cloth',X+.027*Math.cos(j),2.492-L*.427,-1.17+.031*Math.sin(j),r(.018,.04),L*r(.58,.994),r(.019,.066),r.pick([0x8c6334,0x754134,0x9a8b48,0xb67e43]),[r(-.344,.337),0,r(-.331,.32)],7)
    }
    b.cyl('cloth',X,2.442,-1.161,.043,.039,0xcf301d)
  }
  print(b,'妙手回春',.647,2.699,-5.153,2.543,.458,'cinnabar',0,'',.413,true)
  pendant(ctx,-.371,2.331,-2.614,0xffcb72,.313,0x504e34,4.157)
  lamp(1.621,2.143,-4.151,0xff842d,3.961,3.331)
  lamp(-.981,1.662,-.626,0x79ffee,3.167,4.4)
  spot([-1.284,2.544,-2.212],[.133,1.394,-4.621],0xffda73,6.12,.876)
  haze([.101,1.095,-2.718],.271,.612,0xe4c190,6)
}

function barberChair(ctx,x,z,ry){
  const {b,block}=ctx
  block(x,z,.81,1.084)
  b.frame([x,0,z],[0,ry,0],()=>{
    const leather=0x9b2820
    b.cyl('steel',0,.061,0,.391,.114,0xcac1ae,null,32,.444)
    b.cyl('iron',0,.299,0,.137,.392,0xada99d,null,23)
    b.cyl('metal',0,.452,0,.312,.142,0x9e9783,null,23)
    b.rounded('vinyl',0,.599,0,.683,.228,.584,.093,leather)
    b.rounded('vinyl',0,.957,-.284,.671,.727,.174,.064,leather,[-.213,0,0])
    b.rod('steel',[0,1.245,-.357],[0,1.48,-.396],.026,0xe0ceba)
    b.rounded('vinyl',0,1.454,-.391,.387,.199,.184,.073,leather)
    for(const s of [-1,1]){
      const X=s*.342
      b.curve('steel',[[X,.59,.22],[X,.857,.238],[X,.862,-.172],[X,.797,-.243],[X,.577,-.243]],.032,0xb9ae95)
      b.rounded('vinyl',X,.887,0,.113,.101,.481,.031,0x642021)
      b.rod('metal',[X*.63,.499,.151],[X*.63,.147,.668],.026,0xc3b89f)
      b.rod('steel',[X*.51,.17,.661],[X*.51,.181,.843],.018,0xaead9d)
    }
    for(let i=0;i<8;i++)b.box('metal',0,.165,.591+i*.035,.544,.027,.022,0x948875)
    b.panel('occlusion',0,.008,0,1.635,1.639,0xffffff,0,-pi/2)
  })
}

export function salon(ctx,mirrors){
  const {b,r,m,lamp,root,spot,resident,update}=ctx
  barberChair(ctx,.173,-2.564,-.531)
  dresser(ctx,.772,-4.761,2.879,.699,.877,0,0x357463,2,5)
  b.box('wood',.747,1.757,-5.118,2.55,1.627,.131,0x80472a)
  const mirror=new Reflector(new PlaneGeometry(2.342,1.416),{textureWidth:1024,textureHeight:740,multisample:0,clipBias:.001,color:0x8d9794})
  mirror.name='shop mirror'
  mirror.position.set(.747,1.757,-5.037)
  root.add(mirror);mirrors.push(mirror)
  update((t,c)=>{mirror.visible=Math.abs(c.position.z-ctx.room.z)<3.4&&c.position.x<1.6&&c.position.y<3.6})
  for(const s of [-1,1]){
    const x=.748+1.106*s
    b.cyl('metal',x,1.754,-4.972,.061,1.51,0xefdfca)
    b.cyl('glow',x,1.754,-4.961,.063,1.329,0xadffef)
    lamp(x,1.772,-4.798,0x96fff6,2.53,3.83)
  }
  for(let k=0;k<11;k++)bottle(b,-.507+k*.244,.879,-4.706+r(-.06,.06),r(.4,.792),r.pick([0x558568,0x8b4324,0x338c88,0xe4e1b4]))
  print(b,'光明理髮',.732,2.79,-5.162,2.513,.397,'ivory',0,'',.259)
  const barber=resident({id:4,x:1.278,z:-2.867,yaw:-.443,shirt:0xadd7be,pants:0x4c3a2f,apron:true,sleeve:false,lean:.09,gaze:.408,
    pose:(t,s)=>s<0?[-.107,1.228,.41]:[.107,1.221+.033*Math.sin(t*3.431),.41]})
  ctx.block(1.132,-2.412,.348,.279)
  const towel=group(barber,[.0,1.206,.471])
  const cloth=new Batch(towel,m,'razor cloth')
  for(let j=0;j<13;j++){
    const u=j/12-.5
    cloth.box('cloth',u*.309,-.153,.014*Math.sin(j*1.737),.033,.315,.019,0xf5ebd6,[.045,0,-.036*u])
    cloth.box('cloth',u*.309,-.246,.016*Math.sin(j*1.737)+.016,.031,.023,.014,0xab3124)
  }
  cloth.finish()
  update(t=>{towel.rotation.z=.116*Math.sin(t*3.431)})
  const pole=group(root,[1.988,1.566,.281])
  const p=new Batch(pole,m,'barber pole')
  p.cyl('light',0,0,0,.112,1.079,0xffecd4,null,24)
  for(const side of [-1,1]){
    p.cyl('steel',0,side*.526,0,.151,.125,0xc1b8a6,null,24)
    p.ball('light',0,side*.587,0,.221,.224,.221,0xffeaaa)
  }
  for(let i=0;i<2;i++){
    const line=Array.from({length:96},(_,k)=>{
      const a=i*pi+k*TAU*3/95
      return [.108*Math.sin(a),.469-k*.938/95,.108*Math.cos(a)]
    })
    p.curve('paint',line,.029,i?0xbf1535:0x264bae,96,7)
  }
  p.finish()
  update(t=>{pole.rotation.y=-t*2.117})
  b.rod('iron',[1.988,1.098,.281],[1.988,1.098,.083],.029)
  b.rod('iron',[1.988,2.044,.281],[1.988,2.044,.083],.029)
  for(let j=0;j<3;j++){
    picture(b,illustration(11+j,'上海','ad'),-2.389,1.733,-1.113-j*.985,.739,1.137,pi/2,.112)
    seat(ctx,-1.933,-1.217-j*.953,pi/2,1,0x803123)
  }
  almanac(b,2.389,1.683,-3.117,-pi/2)
  clock(b,2.398,2.13,-1.669,-pi/2)
  fan(ctx,-.811,2.601,-2.437,.518,true)
  lamp(-.399,2.302,-1.299,0xff6247,4.765,4.59)
  lamp(.431,2.253,-3.237,0xb2ffe0,3.178,4.69)
  spot([1.116,2.744,-1.77],[-.172,.484,-2.612],0xffbe6a,5.668,.947)
}

export function lanternShop(ctx){
  const {b,m,r,resident,root,lamp,haze,spot,update}=ctx
  table(ctx,.412,-3.194,2.266,.973,.769,0x965324)
  seat(ctx,.297,-3.918,0,0)
  resident({x:.292,z:-3.907,sit:true,id:1,style:4,shirt:0x305552,apron:true,glasses:true,lean:.223,
    pose:(t,s)=>[s*.129,.959+.084*Math.sin(t*3.424+s),.493],gaze:.421})
  const glows=[0xff421b,0xff981d,0xf8250c,0xf1a03a,0xff5124]
  for(let i=0;i<5;i++){
    const X=-1.85+i*.919
    b.rod('wood',[X,2.853,-5.196],[X,2.853,-.036],.04,0x683523)
    b.rod('iron',[X,2.868,-1.034],[X,3.117,-1.019],.023)
    for(let j=0;j<5;j++){
      const Z=-.529-j*.946
      if(i===1&&j<3||j===3&&i>0&&i<4)continue
      const S=r(.789,1.65),Y=i===0||i===4?r(j===4?2.36:1.817,2.513):r(2.643,2.766)
      const hang=group(root,[X,2.831,Z])
      const lanternBody=new Batch(hang,m,'hand painted lantern',false)
      lanternBody.rod('rubber',[0,.03,0],[0,Y-2.819,0],.007)
      lantern(lanternBody,0,Y-2.822,0,S,glows[(i+j)%5])
      lanternBody.finish()
      update(t=>{hang.rotation.z=.046*Math.cos(1.46*t+i+2*j);hang.rotation.x=.066*Math.sin(t*1.25+j)})
      if((j+2*i)%4===0)lamp(X,Y-.129,Z,0xff3514,2.117,3.857)
    }
  }
  switchLight(ctx,[.372,1.009,-3.191],0xff511c,.43,1.891,'the lantern',fixture=>{
    fixture.ball('glow',.364,1.027,-3.168,.361,.371,.36,0xff471b,null,24)
    fixture.finish()
  },false)
  b.cyl('wood',.372,.807,-3.182,.203,.044,0xa97539)
  for(let i=0;i<11;i++)b.ring('wood',.364,1.027,-3.168,.228,.005,0xdfb66a,[0,pi*i/11,0],28)
  for(const y of [.873,.967,1.061,1.154])b.ring('wood',.364,y,-3.168,Math.sqrt(.231**2-(1.024-y)**2),.004,0xce9047,[pi/2,0,0],31)
  for(let i=0;i<5;i++){
    b.cyl('cloth',1.142,.869,-3.408+i*.134,.061,.581,r.pick([0xb71615,0xc84611,0xd5a45a]),[0,0,pi/2],21)
    b.rod('wood',[-.497,.806,-3.471+i*.111],[.067,.81,-3.56+i*.128],.005,0xc8a35e)
  }
  for(const d of [-1,1]){
    for(let j=0;j<3;j++){
      const X=d*1.878,z=-1.306-j*1.369
      crate(b,X,.081,z,0x8e3c18,.625,.287,.616)
      lantern(b,X,.811,z,1.621,j%2?0xa82a19:0xfb5323)
    }
    print(b,d<0?'花好月圓':'吉祥如意',2.389*d,1.646,-2.718,.393,1.671,'cinnabar',-d*pi/2,'',.549,true)
  }
  print(b,'永興燈籠',.638,1.974,-5.171,2.361,.657,'cinnabar',0,'',.468,true)
  lamp(.359,1.995,-3.531,0xffc777,3.249,3.671)
  lamp(-.481,1.869,-.167,0x93d9ef,1.676,3.961)
  spot([-.771,2.498,-2.684],[.388,.882,-3.621],0xffce84,4.623,.976)
  spot([1.617,2.533,-4.732],[-.283,.566,-2.226],0xf62c11,3.18,1.04)
  haze([1.024,.798,-3.082],.153,.531,0xcf7340,6)
}

export function repairs(ctx){
  const {b,r,root,m,lamp,resident}=ctx
  dresser(ctx,.641,-4.789,3.267,.677,.896,0,0x574433)
  table(ctx,.638,-2.671,2.343,1.026,.762,0x84633f)
  seat(ctx,.717,-3.506,0,0,0x586952)
  resident({x:.722,z:-3.476,id:6,style:3,glasses:true,shirt:0x507176,sit:true,sleeve:false,lean:.246,gaze:.552,
    pose:(t,s)=>[s*.161,.913+.046*Math.sin(t*5.211+s),.497+.036*Math.cos(t*4.716)]})
  for(let j=0;j<3;j++){
    const y=1.006+j*.511
    b.box('wood',.633,y,-4.918,3.093,.079,.589,0x493b2c)
    for(let i=0;i<5;i++)radio(b,-.551+i*.599,y+.201,-4.863,.79,r.pick(palette),r)
  }
  print(b,'聲記電器',.692,2.691,-5.179,2.817,.464,'azure',0,'',.52)
  radio(b,.189,1.012,-2.65,1.181,0x764132,r)
  const needle=group(root,[.131,1.122,-2.437])
  const strip=new Batch(needle,m,'dial')
  strip.box('paint',0,0,0,.013,.087,.013,0xff180a)
  strip.finish()
  let station=0
  ctx.use(.182,1.064,-2.443,()=> 'Tune the radio',()=>{station=(station+1)%4;needle.position.x=.049+station*.101},()=>{station=0;needle.position.x=.131})
  for(let j=0;j<8;j++){
    const X=.711+j*.118
    b.box('metal',X,.807,-2.863,.064,.076,.172,r.pick(palette))
    b.curve('rubber',[[X,.881,-2.816],[X-.095,1.013,-2.719],[X-.218,.817,-2.578],[X-.412,.778,-2.314]],.006,r.pick(palette))
  }
  for(let j=0;j<21;j++){
    b.cyl('metal',r(.619,1.688),.783,r(-2.629,-2.214),r(.005,.024),.026,0xac9f87)
  }

  for(let j=0;j<6;j++){
    const z=-.913-j*.471
    b.rod('iron',[-2.453,2.184,z],[-2.224,2.184,z],.024)
    for(let i=0;i<3;i++)b.ring('paint',-2.283-.058*i,1.984,z,.223,.026,palette[(i+j)%8],[0,pi/2,0],22)
  }
  bookcase(ctx,2.198,-1.746,2.647,2.147,.415,-pi/2,5)
  clock(b,-2.376,1.894,-4.057,pi/2)
  almanac(b,-2.363,1.613,-3.497,pi/2)
  pendant(ctx,.461,2.192,-2.718,0xbce8de,.241,0x226050,4.161)
  lamp(.844,1.94,-4.401,0xff6a23,3.315,3.99)
  lamp(-1.313,2.124,-.731,0x68b4ff,3.238,4.481)
}

export function radio(b,x,y,z,s,col,r){
  b.frame([x,y,z],[0,0,0],()=>{
    b.rounded('vinyl',0,0,0,.691*s,.379*s,.266*s,.031*s,col)
    b.box('metal',0,0,.136*s,.621*s,.322*s,.029*s,0x463c31)
    for(const u of [-1,1]){
      b.cyl('metal',u*.226*s,-.033*s,.164*s,.071*s,.036*s,0xcdab69,[pi/2,0,0],22)
      b.cyl('rubber',u*.226*s,-.033*s,.181*s,.049*s,.021*s,0xeee7db,[pi/2,0,0],20)
    }
    b.box('light',0,.094*s,.161*s,.514*s,.066*s,.021*s,r.pick([0xffae41,0x7fffe5,0xb96525]))
    for(let k=0;k<31;k++)b.box('iron',(k-15)*.016*s,.089*s,.174*s,.004*s,(k%5?.016:.044)*s,.007*s)
    for(let k=0;k<8;k++)b.box('wood',0,-.116*s+.021*k*s,.159*s,.245*s,.011*s,.009*s,0xaa895b)
    b.rod('metal',[-.238*s,.194*s,0],[.233*s,.193*s,0],.013*s,0x4d4835)
  })
}
