import { BufferGeometry, Float32BufferAttribute, LatheGeometry, Vector2 } from 'three'
import { group, Batch, solid } from './geometry.js'
import { paint } from './textures.js'
import { pi, TAU, rand, clamp, smooth, mix } from '../worldState.js'

function canopy(n){
  const pos=[],uv=[],index=[]
  for(let i=0;i<=n*6;i++){
    const a=TAU*i/(n*6),arc=Math.sin((i%6)/6*pi)
    for(let j=0;j<=10;j++){
      const t=j/10,r=t*.536*(1-arc*.076)
      pos.push(r*Math.cos(a),.325*(1-.37*t-.63*t*t)+arc*t*.034,r*Math.sin(a))
      uv.push(i/(6*n),t)
      if(i*j>0){
        const k=i*11+j
        index.push(k-12,k-1,k,k-12,k,k-11)
      }
    }
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geo.setIndex(index);geo.computeVertexNormals()
  return geo
}

export function garment(b,color,profile,z=0,width=1,depth=.68){
  const geo=new LatheGeometry(profile.map(([r,y])=>new Vector2(r,y)),24)
  const pos=geo.attributes.position
  for(let i=0;i<pos.count;i++){
    const a=Math.atan2(pos.getZ(i),pos.getX(i))
    const fold=1+.026*Math.sin(a*12+pos.getY(i)*3)+.014*Math.cos(a*17)
    pos.setXYZ(i,pos.getX(i)*fold,pos.getY(i),pos.getZ(i)*fold)
  }
  geo.computeVertexNormals()
  b.put(geo,'cloth',[0,0,z],[width,1,depth],null,color)
}

function walkRig(root,m,s,color){
  const upper=group(root,[s*.088,.875,0])
  const lower=group(upper,[0,-.394,0])
  const shoe=group(lower,[0,-.396,0])
  const thigh=new Batch(upper,m,'trouser',false)
  thigh.cyl('cloth',0,-.186,0,.097,.402,color,null,16,.077)
  thigh.ball('cloth',0,-.386,.006,.153,.143,.171,color,[-.3,0,0],16)
  thigh.finish()
  const shin=new Batch(lower,m,'cuff',false)
  shin.cyl('cloth',0,-.182,0,.074,.372,color,null,16,.067)
  shin.cyl('cloth',0,-.332,0,.071,.036,color,[-.036,0,0],14,.076)
  for(const [dy,az] of [[-.054,.23],[-.273,-.086],[-.298,.15]]){
    shin.ball('cloth',0,dy,0,.141,.064,.149,color,[az,0,az*.37],14)
  }
  shin.finish()
  const foot=new Batch(shoe,m,'overshoe',false)
  foot.ball('vinyl',0,-.026,.036,.142,.144,.247,0x211c19,null,16)
  foot.ball('vinyl',0,-.044,.113,.148,.111,.169,0x241e1b,null,16)
  foot.ball('rubber',0,-.081,.061,.153,.052,.289,0xffffff,null,16)
  foot.rounded('rubber',0,-.081,-.035,.119,.043,.113,.014)
  foot.finish()
  return (phase,motion,lift)=>{
    const stride=(phase+(s>0?0:.5))%1
    const front=stride<.5?.5-stride*2:-.5+smooth(.5,1,stride)
    const advance=mix(s*.105,.334*front,motion)
    const toe=stride<.5?0:Math.sin(TAU*(stride-.5))
    const rise=toe*.081*motion
    const dy=.767+lift-rise
    const swing=Math.atan2(advance,dy)
    const bend=Math.acos(clamp(Math.hypot(dy,advance)/.79,-1,1))
    upper.position.y=.875+lift
    upper.rotation.x=-swing-bend
    lower.rotation.x=2*bend
    shoe.rotation.x=swing-bend+motion*toe*.117
  }
}

function coiffure(b,postman,style,skin){
  b.cyl('flat',0,1.43,.011,.059,.127,skin)
  b.ball('flat',0,1.576,.021,.185,.254,.192,skin,[-.068,0,0],24)
  b.ball('flat',0,1.525,.052,.153,.137,.134,skin,[.1,0,0],20)
  b.ball('rubber',0,1.623,-.012,.202,.193,.221,0xffffff,null,24)
  b.ball('rubber',0,1.578,-.041,.194,.181,.155,0xffffff,null,22)
  b.ball('flat',0,1.557,.111,.029,.066,.038,skin,[-.219,0,0])
  b.ball('flat',0,1.52,.115,.053,.009,.009,0x794736)
  for(const s of [-1,1]){
    b.ball('flat',s*.088,1.564,.007,.031,.061,.042,skin)
    b.ball('flat',s*.039,1.58,.108,.031,.008,.007,0x36231e)
    b.ball('flat',s*.038,1.596,.107,.041,.009,.009,0x372720,[0,s*.14,s*.093])
    b.ball('rubber',s*.087,1.601,.03,.021,.077,.053,0xffffff,[-.27,0,0])
  }
  if(!postman&&style===0){
    b.ball('rubber',0,1.579,-.122,.132,.137,.127,0xffffff,null,24)
    for(let i=0;i<5;i++)b.ring('rubber',0,1.579,-.121+i*.009,.059,.009,0xffffff,[.03,.053*i,.07])
    b.ring('cloth',0,1.579,-.09,.059,.008,0x4e2c1e)
  }else if(!postman&&style===1){
    b.ball('rubber',0,1.534,-.069,.188,.223,.118,0xffffff,null,22)
  }
  for(let i=0;i<12;i++){
    const a=pi*(i/11-.5),u=Math.sin(a),v=Math.cos(a)
    b.curve('flat',[[u*.058,1.705,-v*.048],[u*.102,1.638,-v*.109-.009],[u*.093,1.586,-v*.093-.019],[u*.072,1.526,-v*.077-.031]],.0033,i%3?0x231e1a:0x302a22,7,5)
  }
}

function outerwear(b,coat,postman,style){
  const hem=postman?.754:style===2?.684:.632
  const spread=style===1?.259:.224
  garment(b,coat,[[.085,hem-.004],[spread,hem],[spread-.004,hem+.039],[.213,.882],[.19,1.045],[.194,1.213],[.229,1.344],[.208,1.378],[.151,1.417],[.068,1.443]])
  b.cyl('cloth',0,1.438,0,.093,.076,coat,[.083,0,0],20,.131)
  for(const s of [-1,1]){
    b.ball('cloth',s*.116,1.366,-.004,.232,.126,.203,coat,[0,0,-s*.105],18)
    b.box('cloth',s*.076,1.364,.123,.082,.162,.021,coat,[-.31,0,-s*.476])
    b.rounded('cloth',s*.164,.939,.088,.085,.157,.022,.008,coat,[.153,s*.7,s*.171])
    b.curve('cloth',[[s*.069,1.414,-.076],[s*.142,1.337,-.118],[s*.103,1.19,-.121],[s*.121,.873,-.138],[s*spread*.59,hem,-.133]],.004,0x2a2923,14,5)
  }
  for(let i=0;i<5;i++)b.ball('metal',.007,1.242-i*.093,.141,.019,.019,.011,0x70553e)
  if(!postman){
    b.curve('cloth',[[-.168,1.351,-.084],[0,1.318,-.161],[.169,1.351,-.083]],.009,coat,15,7)
    if(style===1)b.ball('cloth',0,1.314,-.119,.294,.206,.143,coat,[-.443,0,0],20)
    if(style===0){
      b.curve('cloth',[[.169,.884,.084],[-.145,1.397,.096],[-.14,1.431,-.03],[.023,1.205,-.149],[.176,.947,-.103]],.018,0x402c1a)
      b.rounded('vinyl',.201,.823,-.033,.143,.26,.312,.034,0x472d1d,[.042,0,.1])
      b.box('steel',.277,.838,-.038,.017,.041,.052,0xb79149)
    }
  }
}

export function resident(state,m,x,z,yaw,coat,umbrella,scale=1,postman=false,style=0,walk=null){
  const root=group(state.regions.alley,[x,.014,z],[0,yaw,0])
  root.scale.setScalar(scale)
  const torso=group(root)
  const b=new Batch(torso,m,postman?'postman':'resident',false),skin=0x9d694d
  const rng=rand(47)
  const hat=postman?0xb58731:0x28231e
  const trousers=postman?0x354036:style===1?0x473b2f:0x283039
  const legs=[-1,1].map(s=>walkRig(root,m,s,trousers))
  outerwear(b,coat,postman,style)
  coiffure(b,postman,style,skin)
  if(postman){
    b.cyl('vinyl',0,1.693,0,.103,.119,hat,[.1,0,0],24,.137)
    b.cyl('vinyl',0,1.644,.022,.13,.038,hat,[.13,0,0],32,.222)
    b.cyl('cloth',0,1.667,0,.123,.023,0x303928,[.1,0,0],24,.132)
    b.ball('steel',0,1.68,.124,.05,.058,.022,0xdaba6b)
    b.rounded('cloth',-.219,.843,-.048,.164,.336,.41,.035,0x475724,[.05,0,.1])
    b.box('cloth',-.31,.916,-.045,.012,.17,.412,0x75663f)
    b.box('steel',-.322,.836,-.041,.014,.032,.066,0xc0ad68)
    b.curve('cloth',[[-.237,.91,-.165],[.145,1.41,-.119],[.145,1.435,.035],[-.209,.95,.18]],.019,0x51371e)
    for(let i=0;i<4;i++)b.box('flat',-.192,.989+i*.007,.013,.105,.17,.002,0xf3edd7,[rng(-.5,.5),0,0])
    b.box('flat',.15,1.329,.317,.15,.115,.006,0xd3c5a9,[-.29,.194,-.26])
    b.box('paint',.106,1.376,.343,.034,.026,.004,0xa4482b,[-.29,.194,-.26])
    b.box('cloth',-.319,.932,-.044,.009,.063,.17,0x92734c)
    for(const sign of [-1,1])b.box('vinyl',-.321,.908,-.04+sign*.141,.012,.157,.031,0x452a17)
    b.curve('vinyl',[[-.237,1.647,.11],[-.186,1.606,-.118],[0,1.588,-.213],[.181,1.61,-.108],[.212,1.637,.108]],.007,hat)
  }
  for(const s of [-1,1]){
    const shoulder=[s*.185,1.333,0]
    const elbow=[s*.25,1.065,s===1?.147:.038]
    const hand=s===1?[.155,1.287,.278]:[-.238,.827,.124]
    b.ball('cloth',...shoulder,.161,.181,.18,coat)
    b.rod('cloth',shoulder,elbow,.083,coat,12)
    b.ball('cloth',...elbow,.156,.165,.144,coat)
    b.rod('cloth',elbow,hand,.062,coat,12)
    b.ball('flat',...hand,.073,.102,.069,skin)
    b.ball('cloth',...elbow,.151,.14,.151,coat,[.22,0,-s*.2])
    for(let i=0;i<4;i++)b.ball('flat',hand[0]-.023+.016*i,hand[1]-.027,hand[2]+.025,.016,.076,.031,skin,[-.22,0,.06])
    b.ball('flat',hand[0]-s*.03,hand[1]+.025,hand[2]+.016,.031,.067,.041,skin,[.49,0,s*.164])
  }
  if(umbrella){
    const handle=group(torso,[.155,1.287,.278],[-.165,0,.057])
    const grip=new Batch(handle,m,'umbrella staff',false)
    grip.rod('steel',[0,-.148,0],[0,.847,0],.009,0xbcb8af)
    grip.curve('rubber',[[0,-.016,0],[0,-.151,0],[.045,-.202,0],[.093,-.159,0]],.014,0xffffff)
    grip.finish()
    const hood=group(handle,[0,.517,0])
    const c=new Batch(hood,m,'umbrella',false)
    c.put(canopy(10),'cloth',[0,0,0],[1,1,1],null,umbrella)
    c.cyl('steel',0,.309,0,.013,.153,0x827a63)
    for(let j=0;j<10;j++){
      const a=j*TAU/10,X=Math.cos(a),Z=Math.sin(a)
      c.curve('iron',[[0,.326,0],[X*.268,.211,Z*.268],[X*.536,0,Z*.536]],.0033,0xffffff,9,4)
      c.rod('steel',[0,.023,0],[X*.281,.19,Z*.281],.0032,0xb5b0a1,5)
      c.ball('steel',X*.536,0,Z*.536,.016,.024,.016,0xcac0b1)
      const edge=[]
      for(let k=0;k<=6;k++){
        const w=a+k*TAU/60,arc=Math.sin(k*pi/6),r=.536*(1-arc*.076)
        edge.push([r*Math.cos(w),arc*.034,r*Math.sin(w)])
      }
      c.curve('cloth',edge,.004,style===1?0x8e785b:0x40342c,7,5)
    }
    c.finish()
    state.update(t=>{handle.rotation.z=.057+.013*Math.sin(t*1.63+x*5)})
  }
  b.finish()
  const shade=group(state.regions.alley,[x,0,z])
  const shadow=new Batch(shade,m,'foot shadows',false)
  shadow.panel('occlusion',0,.011,0,.91,.82,0xffffff,0,-pi/2)
  shadow.finish()
  state.update(t=>{
    if(!state.regions.alley.visible)return
    if(state.edition===2){
      root.visible=shade.visible=z<-22||state.filmTime<39.72
      if(!root.visible)return
      t=state.filmTime
    }
    let phase=0,motion=0
    if(walk){
      const [start,finish,cycles]=walk
      const elapsed=clamp((t-start)/(finish-start),0,1)
      motion=smooth(0,.106,elapsed)*(1-smooth(.891,1,elapsed))
      phase=elapsed*cycles
      const distance=phase*.668*scale
      root.position.x=x+distance*Math.sin(yaw)
      root.position.z=z+distance*Math.cos(yaw)
      shade.position.set(root.position.x,0,root.position.z)
    }
    const lift=motion*(.016+.015*Math.cos(phase*TAU*2))
    for(const leg of legs)leg(phase,motion,lift)
    root.rotation.y=yaw+Math.sin(t*.73+z)*.029
    torso.rotation.y=motion*.074*Math.sin(phase*TAU)+.029*Math.sin(t*.88+x)
    torso.rotation.z=.003*Math.sin(t*1.6)+motion*.014*Math.cos(phase*TAU)
    torso.position.y=lift+.0039*Math.sin(t*2.03+z)
    torso.rotation.x=.014+.01*Math.sin(t*.67+z)+(postman?.061*smooth(18,21,t)*(1-smooth(21.3,23.1,t)):0)
  })
}

let portrait
function complexion(){
  if(portrait)return portrait
  const map=paint(768,512,(ctx,w,h)=>{
    const rng=rand(4442)
    ctx.fillStyle='#ab7154'
    ctx.fillRect(0,0,w,h)
    function shade(x,y,rx,ry,c){
      ctx.save()
      ctx.translate(x,y)
      ctx.scale(rx,ry)
      const g=ctx.createRadialGradient(0,0,0,0,0,1)
      g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00')
      ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2)
      ctx.restore()
    }
    function arc(x,y,midX,midY,endX,endY,width,color){
      ctx.lineWidth=width;ctx.strokeStyle=color
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(midX,midY,endX,endY);ctx.stroke()
    }
    shade(384,246,191,228,'#dd9b71d3')
    shade(384,102,155,134,'#c27a56f0')
    shade(384,416,107,96,'#553c32a4')
    shade(384,351,26,38,'#f3bb948c')
    for(const s of [-1,1]){
      ctx.save()
      ctx.translate(384,0);ctx.scale(s,1)
      shade(61,306,81,69,'#b65138a3')
      shade(96,301,52,77,'#f9b6879c')
      shade(48,237,53,36,'#673426bc')
      shade(22,291,17,56,'#68281c87')
      shade(48,258,23,11,'#ebac87a6')
      arc(15,217,43,196,86,215,11,'#452c20')
      arc(13,214,44,198,84,211,4,'#291912')
      for(let j=0;j<20;j++){
        const x=17+j*3
        arc(x,216-7*Math.sin(j/20*pi),x+1,206,x+9,202+rng(0,9),1.6,'#25160e99')
      }
      arc(18,246,46,242,80,237,5.5,'#4e2a21')
      arc(18,246,48,251,79,238,3.8,'#2d1915')
      arc(22,239,39,230,73,230,2.1,'#74453a')
      arc(25,256,57,263,78,246,1.8,'#824232b4')
      arc(70,248,83,247,94,251,1.2,'#763c2da5')
      shade(13,319,11,7,'#3c1b13da')
      arc(27,332,44,348,49,375,2,'#7c3828a0')
      ctx.restore()
    }
    shade(384,285,15,51,'#ffc399e0')
    shade(384,304,23,13,'#eca378c3')
    shade(384,369,46,14,'#713125ce')
    arc(346,368,384,371,422,368,4.2,'#42211c')
    arc(364,378,384,381,405,377,3,'#ec93736d')
    for(let i=0;i<8000;i++){
      ctx.fillStyle=rng()>.5?'#461f1639':'#f9ccc036'
      ctx.fillRect(rng(143,614),rng(20,512),rng(.7,1.75),rng(.7,2.04))
    }
    for(let i=0;i<1204;i++){
      const x=rng(-99,99),y=rng(332,489)
      if(Math.abs(x)<53&&y>357&&y<389)continue
      ctx.fillStyle='#271f1c69';ctx.fillRect(384+x,y,.9,rng(1,3.7))
    }
  })
  portrait=solid(0xfaf2e6,.814,0,{map})
  return portrait
}

function faceGeometry(){
  const profile=[
    [-.13,.019,.084,.013],[-.117,.041,.105,.006],[-.099,.062,.105,.041],
    [-.078,.081,.099,.063],[-.055,.087,.096,.082],[-.029,.095,.102,.097],
    [-.004,.096,.099,.102],[.029,.097,.097,.108],[.066,.093,.092,.107],
    [.09,.083,.086,.099],[.113,.067,.068,.071],[.127,.039,.043,.041],[.13,.003,.001,.005]
  ]
  const pos=[],uv=[],index=[],n=72
  const gauss=(x,w)=>Math.exp(-((x/w)**2))
  for(let j=0;j<=60;j++){
    const y=.26*j/60-.13
    let row=0
    while(row<profile.length-2&&profile[row+1][0]<y)row++
    const a=profile[row],b=profile[row+1],f=(y-a[0])/(b[0]-a[0])
    const r=mix(a[1],b[1],f),front=mix(a[2],b[2],f),back=mix(a[3],b[3],f)
    for(let i=0;i<=n;i++){
      const angle=TAU*(i/n-.5),c=Math.cos(angle)
      const x=r*Math.sin(angle),d=Math.abs(x)
      let z=(c>0?front:back)*c
      if(c>0){
        z+=.032*gauss(d,.014)*gauss(y+.021,.027)
        z+=.013*gauss(d,.02)*gauss(y+.027,.012)
        z+=.007*gauss(d-.037,.03)*gauss(y-.024,.009)
        z-=.009*gauss(d-.036,.022)*gauss(y-.007,.014)
        z+=.006*gauss(d-.052,.021)*gauss(y+.026,.021)
        z+=.007*gauss(d,.028)*gauss(y+.06,.014)
      }
      pos.push(x,y,z);uv.push(i/n,j/60)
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
  return geo
}

export function kitchenPortrait(parent,m,s){
  const root=group(parent,[.003,1.618,.133])
  const b=new Batch(root,m,'cook',false)
  b.put(faceGeometry(),complexion(),[0,0,0],[1,1,1])
  b.ball('rubber',0,.037,-.045,.216,.194,.166,0xffffff,null,32)
  b.ball('rubber',0,.081,.006,.207,.134,.213,0xffffff,null,32)
  for(const a of [-1,1]){
    b.ball('flat',a*.094,-.006,.002,.033,.066,.032,0xa3684e,[-.14,0,a*.12],20)
    b.ball('flat',a*.105,-.006,.009,.014,.036,.014,0x714332,null,16)
    b.ball('rubber',a*.092,.034,.024,.021,.088,.059,0xffffff,[-.29,0,0],16)
  }
  b.cyl('cloth',0,.118,0,.112,.083,0xc0b89f,[.061,0,.023],36,.11)
  b.cyl('cloth',0,.09,.009,.114,.041,0xe3dbc7,[.061,0,.023],36,.112)
  b.cyl('cloth',0,.158,.002,.111,.007,0xd3c5a5,[.061,0,.023],36,.106)
  b.cyl('cloth',0,.079,.011,.113,.012,0x727d71,[.061,0,.023],36,.112)
  b.finish()
  return t=>root.rotation.set(.303+.061*Math.sin(2.011*t),-s*.487+.101*Math.cos(t*1.275),-.074,'YXZ')
}

