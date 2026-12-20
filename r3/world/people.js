import {BufferGeometry,Float32BufferAttribute} from 'three'
import {Batch,group,solid} from '../../src/world/geometry.js'
import {paint} from '../../src/world/textures.js'
import {garment} from '../../src/world/residents.js'
import {V,mix,pi,TAU,rand} from '../../src/worldState.js'

const skins=[0xc38761,0xd99770,0xb47c5d,0xc8906d,0xd09c73,0xad7550]
const hair=[0x191719,0x231e1a,0x2b221f,0x151819,0x403931,0x362b20]
const portraits=new Map()

function visage(id,style){
  const key=id*10+style
  if(portraits.has(key))return portraits.get(key)
  const r=rand(53223+key*57)
  const female=style===1||style===2
  const square=style===3||style===4
  const skin=skins[id%skins.length],base='#'+skin.toString(16)
  const map=paint(768,512,(c,w,h)=>{
    c.fillStyle=base;c.fillRect(0,0,w,h)
    function shade(x,y,rx,ry,col){
      c.save();c.translate(x,y);c.scale(rx,ry)
      const g=c.createRadialGradient(0,0,0,0,0,1)
      g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
    }
    function arc(col,width,x,y,u,v,a,b){
      c.strokeStyle=col;c.lineWidth=width
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,a,b);c.stroke()
    }
    shade(384,241,185,225,'#fac79d88')
    shade(384,437,119,123,'#4021196e')
    shade(384,409,61,24,'#edc3a681')
    shade(384,271,20,61,'#ffefcc99')
    shade(384,308,27,17,'#fac89ea3')
    for(const s of [-1,1]){
      c.save();c.translate(384,0);c.scale(s,1)
      shade(77,304,64,61,female?'#cb513d8a':'#ab51395e')
      shade(47,234,44,37,'#60271899')
      shade(46,262,44,9,'#6934284a')
      shade(24,277,19,44,'#70362270')
      shade(11,314,7,6,'#3e170cc7')
      arc('#60341e74',3,20,312,30,328,33,316)
      const tilt=(id%5-2)*1.5
      arc('#352017',female?6:9,15,211+tilt,49,196-tilt,81,213-tilt)
      for(let j=0;j<25;j++)arc('#26140daa',1.57,18+j*2.36,211+tilt-6*Math.sin(j/9),24+j*2.32,201+r(-4,5),30+j*2.43,207-tilt)
      arc('#7136228c',2,19,238,41,225,77,229)
      c.beginPath();c.moveTo(20,245);c.quadraticCurveTo(45,232,73,239.5)
      c.quadraticCurveTo(42,257,20,245);c.fillStyle='#edd0b9';c.fill()
      c.save();c.clip()
      c.fillStyle='#32201c';c.beginPath();c.arc(44,245,8.5,0,TAU);c.fill()
      c.fillStyle='#0a1116';c.beginPath();c.arc(44,245,5.2,0,TAU);c.fill()
      c.fillStyle='#ffe0b6';c.beginPath();c.arc(46,243,1.9,0,TAU);c.fill()
      c.restore()
      arc('#3a2218',3.3,18,245,44,232,78,239)
      arc('#8c5141',1.9,23,246,46,256,73,240)
      if(square){
        arc('#70322268',2.4,25,326,44,341,49,377)
        arc('#632c1d73',2.1,73,248,81,252,95,250)
      }
      c.restore()
    }
    shade(384,360,45,17,female?'#a12726b9':'#7a332a98')
    arc('#49180e',3.9,351,358,384,365,417,358)
    arc('#ffba936b',3,365,369,384,376,403,368)
    if(!female)for(let k=0;k<1108;k++){
      const x=r(-71,71),y=r(332,464)
      if(Math.abs(x)<44&&y>344&&y<386)continue
      c.fillStyle='#311c1392';c.fillRect(384+x,y,.8,r(.5,2.4))
    }
    for(let i=0;i<16584;i++){
      c.fillStyle=r()>.5?'#ffdab638':'#572d1c30'
      c.fillRect(r(218,553),r(40,481),r(.3,1.6),r(.3,2.2))
    }
  })
  const pos=[],uv=[],index=[],n=54,rows=48
  const shape=[[-.135,.018,.079,.011],[-.121,.044,.097,.012],[-.092,square?.08:.065,.104,.039],
    [-.073,square?.086:.072,.098,.067],[-.035,.088,.096,.088],[-.008,.093,.099,.098],
    [.031,.093,.098,.101],[.084,.091,.087,.095],[.119,.067,.067,.074],[.136,.01,.004,.014]]
  const gauss=(x,w)=>Math.exp(-((x/w)**2))
  for(let j=0;j<=rows;j++){
    const y=.271*j/rows-.135
    let row=0
    while(row<shape.length-2&&shape[row+1][0]<y)row++
    const a=shape[row],b=shape[row+1],f=(y-a[0])/(b[0]-a[0])
    const radius=mix(a[1],b[1],f)
    for(let i=0;i<=n;i++){
      const angle=TAU*(i/n-.5),c=Math.cos(angle),x=radius*Math.sin(angle),d=Math.abs(x)
      let z=(c>0?mix(a[2],b[2],f):mix(a[3],b[3],f))*c
      if(c>0){
        z+=(female?.023:.03)*gauss(d,.014)*gauss(y+.021,.027)+.012*gauss(d,.021)*gauss(y+.027,.012)
        z+=.007*gauss(d-.037,.03)*gauss(y-.024,.009)-.009*gauss(d-.036,.022)*gauss(y-.007,.014)
        z+=.006*gauss(d-.053,.021)*gauss(y+.026,.021)+.008*gauss(d,.029)*gauss(y+.059,.013)
      }
      pos.push(x,y,z);uv.push(i/n,j/rows)
      if(i*j){
        const k=j*(n+1)+i
        index.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
      }
    }
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geo.setIndex(index);geo.computeVertexNormals()
  const record={geo,skin,female,material:solid(0xfff5ec,.78,0,{map})}
  portraits.set(key,record)
  return record
}

function head(b,id,style,glasses){
  const {geo,material,skin,female}=visage(id,style)
  b.put(geo,material,[0,0,0],[1,1,1])
  const color=style===4?0x888170:hair[id%6]
  for(const s of [-1,1]){
    b.ball('flat',s*.093,-.012,-.003,.033,.059,.038,skin,[-.17,0,.07*s],14)
    b.ball('flat',s*.103,-.012,.003,.013,.036,.014,0x894834,null,12)
    if(female)b.ball('steel',s*.102,-.043,.005,.014,.017,.014,0xeac466,null,12)
    b.ball('flat',s*.086,.041,.002,.029,.119,.105,color,[.14,.074*s,s*.019],17)
    if(glasses){
      b.ring('metal',s*.043,.004,.104,.032,.0029,0x5c4230,[.01,s*.17,0],24)
      if(glasses==='smoke')b.cyl('glass',s*.043,.004,.104,.032,.003,0x282728,[pi/2,s*.17,0,'YXZ'],24)
      b.rod('metal',[s*.073,.008,.099],[s*.101,.017,-.008],.0025,0xb29876)
      b.rod('steel',[s*.012,.012,.109],[0,.016,.119],.002,0xb59664)
    }
  }
  b.ball('flat',0,.049,-.048,.202,.191,.168,color,null,24)
  b.ball('flat',0,.089,.009,.202,.139,.199,color,[-.07,0,.089],24)
  if(style===1){
    b.ball('flat',0,.028,-.113,.164,.149,.158,color,null,18)
    b.ring('cloth',0,.062,-.113,.078,.01,0x952a25,[.11,0,0])
    b.rod('wood',[-.044,.019,-.129],[.146,.146,-.147],.006,0xc68851)
  }
  if(style===2){
    b.ball('flat',0,-.038,-.078,.22,.266,.156,color,[.28,0,.05],24)
    for(const s of [-1,1])b.ball('flat',s*.093,-.014,.016,.048,.202,.128,color,[.26,0,.067*s],18)
  }
  const crop=style===4?.68:style===2?1.13:1
  for(let i=0;i<26;i++){
    const f=i/25-.5
    b.curve('flat',[[f*.181,.063+.029*Math.cos(f*2)+.018*Math.cos(f*3+id),.095*crop*Math.cos(f*1.9)],
      [f*.175+.006,.113+.036*Math.cos(f*4)+.003*Math.cos(i),.064*crop*Math.cos(f*2)],
      [f*.166-.009,.126+.029*Math.cos(f*4),-.021],
      [f*.185,.058,-.126*Math.cos(f*1.72)]],style===4?.004:.0065,i%6?color:style===4?0x736959:0x302721,10,5)
  }
  if(style===3){
    b.ball('flat',0,-.048,.105,.077,.015,.013,0x372721,[-.07,0,.038])
    b.ball('flat',0,-.1,.105,.043,.018,.006,0x362820)
  }
}

function limb(root,m,tint,sleeve,side,skin,order){
  const top=group(root),lower=group(root),hand=group(root)
  const upper=new Batch(top,m,'upper arm')
  upper.cyl('cloth',0,.497,0,.083,1.01,tint,null,16,.061)
  upper.ball('cloth',0,.96,0,.169,.448,.17,tint,null,16)
  upper.cyl('cloth',0,.184,0,.075,.132,tint,[.034,0,.074],16,.072)
  upper.finish()
  const fore=new Batch(lower,m,'reaching')
  fore.ball('cloth',0,.956,0,.13,.429,.136,tint,null,14)
  fore.cyl(sleeve?'cloth':'flat',0,.476,0,sleeve?.063:.053,.937,sleeve?tint:skin,null,16,sleeve?.043:.032)
  if(sleeve)fore.cyl('cloth',0,.098,0,.051,.157,0xe4ddca,null,16)
  if(side===-1&&order%3!==0){
    fore.cyl('metal',0,.142,0,.053,.08,0xb59459)
    fore.cyl('metal',-.047,.14,0,.027,.014,0xdab266,[0,0,pi/2],16)
  }
  fore.finish()
  const palm=new Batch(hand,m,'fingers')
  palm.ball('flat',0,.002,.025,.089,.057,.103,skin,[-.107,.11,0],14)
  for(let i=0;i<4;i++){
    const X=(i-1.6)*.0185,L=.096+(i===1?.018:i===2?.013:.003)
    palm.rod('flat',[X,.004,.044],[X-.006*side,-.007,L],.0113,skin)
    palm.rod('flat',[X-.006*side,-.007,L],[X-.007*side,-.021,L+.023],.0093,skin)
    palm.ball('flat',X,-.006,L,.021,.022,.021,skin)
  }
  palm.ball('flat',-side*.036,-.007,.04,.027,.038,.102,skin,[.06,-.415*side,0])
  palm.finish()
  const axis=V(0,1,0),n=V(),a=V(),b=V(),h=V(),v=V()
  function joint(g,start,end){
    g.position.copy(end)
    n.subVectors(start,end)
    g.scale.y=n.length()
    g.quaternion.setFromUnitVectors(axis,n.normalize())
  }
  return (shoulder,goal)=>{
    a.copy(shoulder)
    h.fromArray(goal)
    const span=h.distanceTo(a)
    const reach=clampReach(span)
    v.subVectors(h,a).normalize()
    h.copy(a).addScaledVector(v,reach)
    b.set(.53*side,-.86,-.14)
    b.addScaledVector(v,-b.dot(v)).normalize()
    b.multiplyScalar(Math.sqrt(Math.max(.003,.302**2-(reach/2)**2)))
    b.addScaledVector(v,reach*.512).add(a)
    joint(top,a,b);joint(lower,b,h)
    hand.position.copy(h)
    hand.rotation.set(.04,-side*.291,-side*.203)
  }
}
function clampReach(x){return Math.min(.621,Math.max(.019,x))}

export function actor(state,parent,m,opts){
  const {id=1,x=0,z=0,y=0,yaw=0,style=0,scale=1,shirt=0x5c736e,pants=0x3c3934,sit=false,
    glasses=false,sleeve=true,suit=false,apron=false,lean=.049,gaze=.22,pose,look,hat=false}=opts
  const root=group(parent,[x,y,z],[0,yaw,0])
  root.scale.setScalar(scale)
  const hip=sit?.523:.887
  const lower=new Batch(root,m,'trousers')
  lower.ball('cloth',0,hip-.01,0,.389,.24,.266,pants,null,18)
  const foot=(side)=>{
    const H=[side*.097,hip,0],K=sit?[side*.151,.474,.367]:[side*.103,.473,.016+side*.078]
    const A=sit?[side*.142,.106,.347-side*.056]:[side*.119,.106,side*.098]
    lower.rod('cloth',H,K,.094,pants,16)
    lower.rod('cloth',K,A,.077,pants,14)
    lower.ball('cloth',...K,.183,.165,.184,pants,null,15)
    lower.cyl('cloth',A[0],.191,A[2],.077,.059,pants,[.028,.018,.014])
    lower.ball('vinyl',A[0],.088,A[2]+.057,.146,.133,.261,0x27201f,[-.11,.1*side,0],16)
    lower.ball('rubber',A[0],.041,A[2]+.068,.151,.078,.284,0xffffff,null,16)
  }
  foot(-1);foot(1)
  lower.panel('occlusion',0,.006,sit?.16:0,.857,.896,0xffffff,0,-pi/2)
  lower.finish()
  const body=group(root,[0,hip,0]),headRoot=group(body,[0,.7,.027])
  const torso=new Batch(body,m,'shirt and collar')
  const skin=skins[id%skins.length],coat=suit?0x282729:shirt
  garment(torso,coat,[[.15,-.161],[.216,-.136],[.212,.017],[.199,.178],[.207,.307],[.234,.47],[.199,.514],[.14,.542],[.073,.567]],0,1,.696)
  torso.cyl('flat',0,.58,.019,.066,.164,skin,null,18,.077)
  torso.cyl('cloth',0,.557,.006,.083,.074,shirt,[.091,0,0],18,.126)
  for(const s of [-1,1]){
    torso.box('cloth',s*.065,.489,.129,.075,.144,.024,shirt,[-.377,0,-.482*s])
    torso.ball('cloth',s*.178,.463,-.006,.168,.156,.177,coat,null,17)
    torso.curve('cloth',[[s*.069,.512,-.089],[s*.157,.464,-.119],[s*.176,.263,-.102],[s*.169,.061,-.099],[s*.2,-.127,-.078]],.0033,0x574336,13,5)
    if(suit){
      torso.box('cloth',s*.096,.377,.169,.093,.259,.029,0x3d3b39,[-.146,s*.167,-.379*s])
      torso.box('cloth',s*.086,.477,.167,.105,.098,.022,0x312c29,[-.334,0,.538*s])
    }
    if(apron)torso.rod('cloth',[s*.082,.561,.068],[s*.12,.391,.148],.019,0xd3c4a0)
  }
  if(suit){
    torso.box('cloth',0,.369,.163,.127,.254,.021,shirt)
    torso.ball('cloth',0,.462,.184,.064,.071,.032,0x802524)
    torso.box('cloth',0,.326,.186,.04,.255,.016,0x712724,[0,0,.066])
  }else if(apron){
    torso.rounded('cloth',0,.159,.147,.297,.496,.022,.024,0xc2b595)
    torso.box('cloth',0,.207,.164,.244,.034,.012,0x8e3023)
  }else{
    for(let j=0;j<5;j++)torso.ball('enamel',.003,.384-j*.095,.145,.013,.013,.008,0xe7d2ab)
    torso.box('cloth',-.119,.296,.129,.106,.109,.013,shirt,[0,-.353,0])
  }
  torso.finish()
  const face=new Batch(headRoot,m,'portrait')
  head(face,id,style,glasses)
  if(hat){
    face.cyl('cloth',0,.132,.002,.124,.099,0xe2d6be,null,24,.114)
    face.cyl('cloth',0,.094,.014,.121,.023,0xcbb789,null,24)
  }
  face.finish()
  const arms=[-1,1].map(s=>limb(root,m,coat,sleeve,s,skin,id))
  const p=id*1.739
  const X=V()
  const animate=t=>{
    if(!parent.visible)return
    const bob=Math.sin(t*2.576+p)
    body.rotation.set(lean+.019*bob,.024*Math.sin(t*1.24+p),.011*Math.sin(t*1.734+p),'YXZ')
    body.position.y=hip+.0042*bob
    const facing=look?look(t):[gaze+.032*Math.sin(t*1.647+p),.122*Math.sin(t*.92+p)]
    headRoot.rotation.set(facing[0]-lean,facing[1],.035*Math.sin(t*1.64+p),'YXZ')
    for(const [i,s] of [-1,1].entries()){
      X.set(s*.201,.461,0).applyQuaternion(body.quaternion).add(body.position)
      const goal=pose?pose(t,s):[s*.219,hip-.019+.011*bob,.113]
      arms[i](X,goal)
    }
  }
  animate(0)
  state.update(animate)
  return root
}
