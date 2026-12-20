import {BufferGeometry,Float32BufferAttribute,DoubleSide,AdditiveBlending,ShaderMaterial} from 'three'
import {Batch,group,solid,face} from '../../src/world/geometry.js'
import {pi,TAU,smooth} from '../../src/worldState.js'
import {print} from '../../src/world/signage.js'
import {picture,illustration} from './furnish.js'

function fin(){
  const pos=[],uv=[],ix=[],n=12
  for(let i=0;i<=n;i++){
    const u=i/n,span=.042+.088*u
    for(let j=0;j<=n;j++){
      const v=2*j/n-1,pad=Math.sin(v*3.1)
      pos.push(u*(.148+.061*v*v),span*v+.021*Math.sin(u*3.2),pad*u*.027+.011*Math.sin(v*26)*u)
      uv.push(u,(v+1)*.5)
      const k=i*(n+1)+j
      if(i*j)ix.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
    }
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geo.setIndex(ix);geo.computeVertexNormals()
  return geo
}

function goldfish(ctx,parent,index,s,geo){
  const {m,r}=ctx
  const root=group(parent),hues=[0xfe6425,0xf6a144,0xff783b,0xf0cd91,0xf24521,0xf7b72b,0x353330]
  const color=hues[index%hues.length],light=index%hues.length===6?0x967456:0xffe7a5
  const body=new Batch(root,m,'koi scales',false)
  root.scale.setScalar(s)
  body.ball('koi',0,0,0,.358,.195,.156,color,[0,0,.036],24)
  body.ball('koi',-.099,.006,0,.177,.167,.153,index%3===0?0xffcc88:color,[0,0,-.116],22)
  body.ball('koi',.113,.012,0,.175,.094,.084,color,null,16)
  body.ball('koi',-.024,-.045,0,.24,.1,.132,light,null,20)
  body.ring('paint',-.185,-.011,0,.017,.007,0xf48341,[0,pi/2,0],16)
  for(const d of [-1,1]){
    body.ball('enamel',-.132,.018,d*.061,.044,.045,.029,0xf7be64,null,16)
    body.ball('vinyl',-.134,.018,d*.073,.034,.033,.019,0x211c11,null,16)
    body.ball('light',-.14,.027,d*.083,.009,.009,.005,0xf9eeca)
    body.curve('paint',[[-.079,.062,d*.051],[-.059,.024,d*.079],[-.068,-.031,d*.069],[-.101,-.056,d*.042]],.004,0xcc532a)
    body.ball('koi',-.039,-.049,d*.091,.136,.021,.04,color,[.22,d*-.388,-.33],12)
    if(index%2===0)for(let k=0;k<4;k++){
      const x=-.044+r(.01,.161),y=r(-.023,.051)
      body.ball('koi',x,y,d*.077*Math.sqrt(Math.max(.01,1-(x/.18)**2-(y/.1)**2)),r(.029,.069),r(.022,.056),.007,k%3?0xffe4a4:0xce3219,[0,d*x*2.6,.083])
    }
    for(let j=0;j<3;j++)for(let k=0;k<7;k++){
      const x=-.039+.022*k+.009*(j%2),y=.061-.029*j
      body.ball('metal',x,y,d*.079*Math.sqrt(1-(x/.18)**2-(y/.1)**2),.013,.003,.008,light,[0,0,.23],6)
    }
  }
  body.ball('koi',.041,.079,0,.163,.077,.014,color,[0,0,.04],12)
  body.finish()
  const tail=group(root,[.129,.017,0])
  const cloth=new Batch(tail,m,'caudal fins',false)
  cloth.put(geo,'koi',[0,0,0],[1,.883,.84],[0,0,.061],color)
  cloth.put(geo,'koi',[.003,0,.011],[.86,.86,.92],[0,-.234,-.107],light)
  for(let i=-5;i<=5;i++){
    const u=i*.2
    cloth.curve('koi',[[.022,.034*u,0],[.104,.087*u+.011,.014*Math.sin(u*pi)],[.148+.059*u*u,.118*u,.022*Math.sin(u*pi)]],.0023,light,9,4)
  }
  cloth.finish()
  const phase=r(0,TAU)
  return (t,w,h,d,target)=>{
    const u=t*(.421+.064*(index%5))+phase
    const radius=(.338+.036*Math.cos(index*6.02))*w
    const spin=Math.sin(u),speed=Math.cos(u)
    const v=Math.sin(u*1.387+phase)
    const altitude=h*(.491+.286*v)
    root.position.set(radius*spin,altitude,d*.265*speed)
    root.position.x*=1-target*.41
    root.position.y+=target*(h*.842-root.position.y)
    root.rotation.set(.138*Math.sin(t*2.2+phase),Math.atan2(-d*.33*spin,-radius*speed),-.163*Math.cos(u*1.387+phase)-target*.241,'YXZ')
    tail.rotation.y=.526*Math.sin(t*6.53+phase)+.169*spin
  }
}

function tank(ctx,x,z,w,d,h,y,ry,count,seed){
  const {root,r,m,lamp,spot,update,use,block}=ctx
  const aquarium=group(root,[x,y,z],[0,ry,0])
  const stand=new Batch(aquarium,m,'tank')
  if(y<1.4)block(x,z,ry?d:w,ry?w:d)
  stand.box('wood',0,-y*.5,0,w,y,d,0x38504a)
  stand.box('paint',0,h*.5,-d*.5,w,h,.024,0x164849)
  for(const s of [-1,1]){
    const Y=s===1?h:0
    stand.box('metal',0,Y,0,w+.089,.083,d+.061,0x2d3e40)
    stand.box('metal',0,Y+.041*s,d*.5,w+.117,.114,.091,0x456459)
    for(const a of [-1,1])stand.box('metal',s*w*.49,h/2,a*d*.49,.047,h,.047,0x234340)
  }
  stand.rod('glow',[-w*.485,h-.053,d*.096],[w*.485,h-.053,d*.096],.021,0x5fffe1)
  stand.rod('light',[-w*.497,h-.101,d*.49],[w*.497,h-.101,d*.49],.005,0x76fff4)
  for(let i=0;i<Math.floor(w*148);i++){
    const a=r(-w*.479,w*.479),dirt=r(.021,.088)
    stand.ball('ground',a,r(.02,.076),r(-d*.409,d*.43),dirt*1.439,dirt,dirt*1.06,r.pick([0xa79067,0x635a46,0x8c7761,0x929081]),[r(),r(),r()],6)
  }
  for(const s of [-1,1])for(let i=0;i<11;i++){
    const a=s*w*r(.212,.45),height=r(.21,.645)*h
    stand.curve('cloth',[[a,.066,-.27*d],[a+s*.047,height*.39,-.27*d],[a-s*.061,height*.78,-.31*d],[a+.09,height,-.29*d]],r(.012,.036),r.pick([0x4c8836,0x295a39,0x66a13c]),16,5)
  }
  const tint=solid(0x157876,.17,.27,{transparent:true,opacity:.122,depthWrite:false,emissive:0x124645})
  face(aquarium,tint,0,h*.5,d*.494,w,h)
  const shimmer=new ShaderMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,
    uniforms:{u:{value:0}},vertexShader:`
      varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,fragmentShader:`
      varying vec2 st;
      uniform float u;
      void main(){
        vec2 g=st*vec2(48.,17.);
        float n=sin(g.y*1.87+sin(g.x*1.82+u)*2.1-u)+cos(g.x*1.33+sin(g.y*2.+u)+u*.8);
        float glint=pow(.5+.5*cos(3.43*n),13.);
        float beam=.45+.45*cos(g.x+cos(g.y*.21+u)+u*.21);
        gl_FragColor=vec4(.028,.86,.91,.057+st.y*st.y*(.21+glint*.278+beam*.162));
      }`})
  face(aquarium,shimmer,0,h*.5,-d*.459,w,h)
  const place=(dx,dy,dz)=>[x+Math.cos(ry)*dx+Math.sin(ry)*dz,y+dy,z-Math.sin(ry)*dx+Math.cos(ry)*dz]
  lamp(...place(0,h*.822,d*.211),0x51fff3,1.49*w,3.911)
  lamp(...place(-w*.297,h*.741,d*.439),0x64edff,1.353,2.4)
  spot(place(w*.31,h*.91,d*.52),place(-w*.33,h*.24,-d*.1),0x53cdee,3.234,1.044)
  const geometry=fin()
  const fish=Array.from({length:count},(_,i)=>goldfish(ctx,aquarium,seed+i,r(.389,.814)*Math.min(1.33,h),geometry))
  const bubbles=group(aquarium)
  const foam=new Batch(bubbles,m,'aeration',false)
  for(let i=0;i<56;i++){
    const X=w*.409+r(-.054,.039),Y=r(.186,.868)*h,size=r(.006,.026)
    foam.ball('light',X,Y,d*r(-.34,.34),size,size,size,0x7adac3,null,6)
  }
  foam.finish()
  stand.finish()
  let feed=-5
  use(...place(0,h*.54,d*.586),()=> 'Feed the goldfish',()=>{feed=ctx.state.time},()=>{feed=-5})
  update(t=>{
    shimmer.uniforms.u.value=t*.639
    bubbles.position.y=.058*Math.sin(t*3.154)
    const target=smooth(.03,.833,t-feed)*(1-smooth(1.529,3.701,t-feed))
    for(const swim of fish)swim(t,w,h,d,target)
  })
}

export function aquarium(ctx){
  const {b,m,lamp,resident}=ctx
  m.koi=solid(0xffffff,.357,.14,{side:DoubleSide,emissive:0x4d301a,emissiveIntensity:.23})
  tank(ctx,.772,-4.592,2.951,1.155,1.35,.76,0,9,1)
  tank(ctx,1.888,-1.621,2.171,.889,1.114,.788,-pi/2,5,3)
  tank(ctx,-1.883,-1.822,2.371,.789,1.074,.744,pi/2,6,6)
  print(b,'金魚水族',.774,2.524,-5.151,2.119,.534,'azure',0,'',.747,true)
  picture(b,illustration(641,'魚躍'),-2.401,1.679,-3.638,.824,1.313,pi/2,.317)
  for(const s of [-1,1])for(let k=0;k<5;k++){
    const z=-2.411+.381*k
    b.rod('rubber',[s*2.243,2.876,z],[s*2.223,2.481,z],.005)
    b.ball('glass',s*2.223,2.36,z,.201,.321,.204,0x48979e)
    b.cyl('paint',s*2.223,2.543,z,.026,.072,0xe54228)
  }
  for(const s of [-1,1]){
    b.rod('iron',[s*2.279,2.871,-3.386],[s*2.279,2.871,-.133],.023)
    b.rod('glow',[s*.97,2.663,-2.962],[s*.97,2.663,-1.401],.016,0x44e7fc)
  }
  resident({id:9,x:1.291,z:-3.515,yaw:-1.902,style:1,shirt:0x8e4524,sleeve:false,apron:true,gaze:.361,
    pose:(t,s)=>[s*.136,1.184+.086*s+.114*Math.cos(t*2.1),.341+.06*Math.sin(t)]})
  lamp(.393,2.029,-2.498,0xff9f64,2.338,3.718)
  lamp(-.413,1.92,-.317,0xff6d46,2.422,3.621)
}
