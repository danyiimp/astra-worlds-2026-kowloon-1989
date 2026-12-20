import {driftingPetals,treeArtist} from './planting.js'
import {BufferGeometry,DoubleSide,Float32BufferAttribute,Shape,ShapeGeometry} from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {Batch,group,solid} from '../../src/world/geometry.js'
import {pi,TAU,rand,smooth} from '../../src/worldState.js'
import {print} from '../../src/world/signage.js'

export function lantern(b,x,y,z,s=1,col=0xff4b1f){
  b.frame([x,y,z],[0,0,0],()=>{
    b.ball('light',0,0,0,s*.479,s*.57,s*.479,col,null,24)
    for(const a of [-1,1]){
      b.cyl('iron',0,s*a*.25,0,.117*s,.081*s,0x806546,null,20)
      b.cyl('paint',0,s*a*.236,0,.136*s,.027*s,0xfab957,null,20)
    }
    for(let i=0;i<13;i++){
      const f=i/8-.75
      b.ring('paint',0,f*.285*s,0,.237*s*Math.sqrt(1-f*f),.004*s,0x8c2118,[pi/2,0,0],24)
    }
    b.cyl('cloth',0,-.415*s,0,.018*s,.268*s,0xe33116,null,10,.041*s)
    b.ball('metal',0,-.326*s,0,.08*s,.08*s,.08*s,0xffbb60)
  })
}

function roof(b,x,y,z,w,d,height,tint){
  for(const s of [-1,1]){
    const rings=27,steps=9
    for(let row=0;row<steps;row++){
      const parts=[],uv=[],idx=[]
      function slope(t,u){
        const edge=Math.abs(t)**5
        const rise=Math.pow(1-u,1.57)
        return [x+t*(w*.5-.9*(1-u)),y+height*rise+.623*edge*u**3,z+s*d*.5*u]
      }
      for(let j=0;j<=rings;j++){
        const f=j/rings*2-1
        const a=slope(f,row/steps),e=slope(f,(row+1)/steps)
        parts.push(...a,...e)
        uv.push(j*.15,0,j*.15,.22)
        const i=j*2
        if(j)idx.push(i-2,i-1,i,i-1,i+1,i)
        if(row===steps-1&&j)b.rod('paint',slope((j-1)/rings*2-1,1),e,.124,0x415853)
        if(j%2===0||j===rings)b.rod('paint',a,e,.055,tint)
      }
      const g=new BufferGeometry()
      g.setAttribute('position',new Float32BufferAttribute(parts,3))
      g.setAttribute('uv',new Float32BufferAttribute(uv,2))
      g.setIndex(idx);g.computeVertexNormals()
      b.put(g,'roofTile',[0,0,0],[1,1,1],null,0x355452)
    }
    b.rod('paint',[x-w*.5+.763,y+height,z],[x+w*.5-.763,y+height,z],.167,0x334841)
    b.ball('paint',x+s*(w*.5-.739),y+height+.164,z,.277,.677,.277,0x4f7062)
  }
}

function pavilion(b,x,z,size=1){
  const red=0x9a4930,stone=0xc2b290
  const w=size*6.9,d=size*5.7
  b.box('concrete',x,.578,z,w,.929,d,stone)
  b.box('concrete',x,1.064,z,w+.393,.217,d+.433,0xe1d6b3)
  for(const s of [-1,1])for(const v of [-1,0,1]){
    const X=x+v*(w*.5-.446),Z=z+s*(d*.5-.389)
    b.cyl('paint',X,2.978,Z,.16,3.8,red,null,16)
    b.cyl('concrete',X,1.38,Z,.232,.521,stone)
    b.cyl('metal',X,4.236,Z,.195,.34,0xbf8e4a)
    b.box('wood',X,4.41,Z,.493,.224,1.285,red)
    for(let k=0;k<4;k++)b.box('paint',X,4.06+k*.166,Z,.402+k*.361,.154,.289,k%2?0x69412a:0x577e70)
    if(v){
      lantern(b,X-v*.487,3.957,Z,.965)
      b.rod('metal',[X-v*.487,4.239,Z],[X-v*.487,4.528,Z],.02,0xc0ad70)
    }
  }
  for(const s of [-1,1])for(const u of [-1,1]){
    const X=x+s*(w*.5-.418),Z=z+u*(d*.5-.366)
    for(let i=0;i<5;i++){
      const a=4.18+i*.105
      b.box('paint',X,a,Z,.439+i*.092,.122,.74+i*.153,i%2?0xa35027:0x358070)
      b.box('paint',X,a+.031,Z,.719+i*.274,.086,.312,0x843622)
    }
    for(let i=0;i<5;i++)b.box('wood',X,1.669+i*.108,z,.065,.044,d-.69,red)
    for(let i=0;i<10;i++)b.box('wood',X,1.769,z+(i-4.5)*(d-.83)/10,.086,1.124,.069,red)
    b.box('wood',X,1.331,z,.249,.34,d-.75,red)
  }
  for(const q of [-1,1]){
    const z1=z+q*(d*.5-.134)
    b.box('paint',x,4.578,z1,w+.53,.316,.171,0x266a65)
    for(let i=0;i<20;i++)b.box('wood',x+w*((i+.5)/20-.5),4.521,z1+.097,.116,.061,.041,0xe1b568,[0,0,i%2?.726:-.726])
    for(const h of [4.389,4.764])b.box('paint',x,h,z1,w+.58,.068,.271,0xc8924c)
  }
  b.box('wood',x,4.612,z,w+.227,.289,d,red)
  b.box('paint',x,4.811,z,w+.689,.245,d+.516,0x314d43)
  roof(b,x,4.91,z,w+2.42,d+2.541,2.038,0x5d7972)
  print(b,'清風',x,4.212,z+d*.52,1.426,.65,'jade',0,'',.04,true)
}

function water(parent,m){
  const shape=new Shape(),r=rand(53)
  for(let k=0;k<=136;k++){
    const a=k*TAU/136,rad=1+Math.cos(a*3)*.153+Math.sin(7*a)*.029+.083*Math.sin(5*a)
    const X=Math.cos(a)*rad*23.5,Z=Math.sin(a)*rad*15.3
    if(!k)shape.moveTo(X,Z)
    else shape.lineTo(X,Z)
  }
  const clock={value:0}
  const pool=new Reflector(new ShapeGeometry(shape),{textureWidth:1280,textureHeight:720,clipBias:.001,multisample:0,
    shader:{name:'Lotus pond',uniforms:{color:{value:null},textureMatrix:{value:null},tDiffuse:{value:null},clock},
      vertexShader:`
        uniform mat4 textureMatrix; varying vec4 p; varying vec3 v;
        void main(){p=textureMatrix*vec4(position,1.);v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
      `,fragmentShader:`
        varying vec4 p;varying vec3 v;uniform sampler2D tDiffuse; uniform float clock;
        void main(){
          float t=clock*1.72;
          vec2 pos=v.xz*1.57;
          vec2 wave=sin(pos*vec2(2.4,6.35)+t+sin(pos.yx*3.1+t*.31))*.49
            +cos(pos*vec2(4.76,16.3)+sin(pos.yx*2.18-t*1.142)+t*1.357)*.215
            +sin(pos*vec2(13.4,26.8)-t*2.21+cos(pos.yx+t))*.105;
          vec2 u=p.xy/p.w+wave*vec2(.004,.012);
          vec3 a=texture2D(tDiffuse,u).rgb;
          float d=abs(normalize(v-cameraPosition).y);
          gl_FragColor=vec4(mix(vec3(.029,.119,.099),a,.67-.42*d)+max(0.,wave.y-.61)*vec3(.39,.45,.48),1.);
        }
      `}})
  pool.rotation.x=-pi/2;pool.position.set(-42,.346,2)
  pool.name='Pond · reflections'
  parent.add(pool)
  const b=new Batch(parent,m,'winding stone shore')
  for(let k=0;k<283;k++){
    const a=k*TAU/283,rad=1+Math.cos(a*3)*.153+Math.sin(7*a)*.029+.083*Math.sin(5*a)
    const X=-42+Math.cos(a)*rad*23.5,Z=2-Math.sin(a)*rad*15.3
    const d=r(.73,1.8)
    b.ball('concrete',X,.367,Z,d,r(.48,1.66),d*.68,r.pick([0x918978,0x9b947f,0xc3b194,0x87908a]),[r(),r(),r()],6)
    if(k%2===0)for(let j=0;j<7;j++){
      const u=a+r(-.324,.322),v=r(.54,1.661)
      b.ball('flat',X+.5*Math.cos(a)+r(-.284,.284),.58+v*.148,Z-.5*Math.sin(a)+r(-.234,.234),.079,v,.074,0x6c8a47,[r(-.3,.3),u,r(-.5,.5)],5)
    }
  }
  for(let i=0;i<162;i++){
    const a=r(0,TAU),dist=r(.671,.865),x=-42+Math.cos(a)*dist*22,z=2-Math.sin(a)*dist*14.9
    const w=r(.169,.491)
    b.cyl('flat',x,.379+r(0,.029),z,w,.021,r.pick([0x638942,0x4f7934,0x7d994d]),[r(-.03,.03),a,r(-.024,.024)],10)
    if(r()<.14)for(let j=0;j<8;j++){
      const t=j*.785
      b.ball('flat',x+.087*Math.cos(t),.518,z+.087*Math.sin(t),.14,.244,.09,0xfbc5b4,[.491,pi*.5-t,0,'YXZ'],8)
    }
  }
  b.finish()
  return t=>pool.material.uniforms.clock.value=t
}

export function buildGarden(scene,m,settings,simulation){
  const park=group(scene),land=group(park),trees=group(park),built=group(park)
  const r=rand(764)
  m.roofTile=solid(0xffffff,.82,.07,{side:DoubleSide})
  const plant=treeArtist(m)
  const b=new Batch(built,m,'Jiangnan pavilions')
  const soil=new Batch(land,m,'garden paths')
  soil.box('ground',0,.026,-24,208.3,.36,121.64,0x87955b)
  for(const s of [-1,1]){
    for(const x of [s*103.86]){
      b.box('stucco',x,1.291,-24,.432,2.183,122.11,0xf5ebca)
      b.box('paint',x,2.449,-24,.868,.26,122.34,0x577175)
    }
    for(const z of [-84.52,36.64]){
      const x=s*56
      b.box('stucco',x,1.299,z,98.178,2.264,.471,0xffedc4)
      b.box('paint',x,2.437,z,98.394,.379,.827,0x495957)
    }
  }
  for(let j=0;j<42;j++){
    const z=35.1-j*2.926
    if(z< -13&&z>-43)continue
    for(let i=0;i<6;i++)soil.box('tile',3.3+1.79*i,.237,z,1.767,.089,2.88,i===0||i===5?0x807d6d:0xc9bd9e)
  }
  const trip=[[-92,27],[-50,24],[-22,19],[7,10],[45,20],[74,25],[90,8],[83,-25],[92,-51],[68,-71],[24,-66],[-17,-70],[-57,-62],[-83,-68],[-91,-37],[-79,-8],[-92,27]]
  for(let i=1;i<trip.length;i++){
    const [x,z]=trip[i-1],[u,v]=trip[i],yaw=-Math.atan2(v-z,u-x)
    soil.box('ground',(x+u)/2,.23,(z+v)/2,Math.hypot(u-x,v-z)+1.16,.093,3.79,0xd4c59d,[0,yaw,0])
  }
  for(let i=0;i<18;i++){
    const z=2+i*.928
    const y=.831+1.511*Math.sin(i*pi/17),slope=Math.cos(i*pi/17)*.276
    b.box('concrete',-43,y,z,3.597,.63,.971,0xcbbda7,[slope*-.99,0,0])
    for(const d of [-1,1]){
      const X=-43+1.78*d
      b.box('wood',X,y+.842,z,.167,1.63,.18,0xa43d23)
      b.ball('paint',X,y+1.673,z,.235,.284,.235,0xb78541)
      for(const h of [.496,.837,1.426])b.box('paint',X,y+h,z,.11,.132,.985,0x9a321f,[-slope,0,0])
    }
  }
  pavilion(b,-43,.24)
  pavilion(b,58,-26,1.285)
  pavilion(b,-59,-55,1.33)
  pavilion(b,72,18,.91)
  b.box('concrete',0,.403,34.88,14.6,.42,4.2,0xc9bc9c)
  for(const x of [-6.31,-3,3,6.31])b.cyl('wood',x,2.832,35.6,.305,4.83,0x92371e)
  roof(b,0,5.206,35.6,16.7,6.184,2.371,0x566967)
  print(b,'九龍寨城公園',0,4.54,36,5.752,1.201,'jade',0,'',.019,true)
  for(let i=0;i<52;i++){
    const t=i/51
    const X=-44.782,Z=2.11+t*15.61,Y=.832+1.512*Math.sin(pi*t)
    for(const dx of [0,3.555]){
      b.box('paint',X+dx,Y+.598,Z,.063,.527,.064,0x953019)
      b.box('paint',X+dx,Y+1.127,Z,.037,.388,.031,0xc57437,[.616*(i%2?-1:1),0,0])
    }
  }
  b.finish();soil.finish()
  const lawn=[]
  for(const part of land.children){
    part.material=part.material.clone()
    part.material.transparent=true
    part.material.depthWrite=true
    part.renderOrder=-2
    part.castShadow=false
    lawn.push(part.material)
  }
  const updatePond=water(built,m)
  const groves=Array.from({length:12},(_,k)=>{
    const parent=group(trees)
    const grove=new Batch(parent,m,'shelterbelt '+(k+1))
    return {parent,grove,sites:[],size:0}
  })
  const petals=driftingPetals(built)
  const buckets=new Map()
  const layers=new Float32Array(settings.plan.length)
  for(const s of settings.plan){
    const index=Math.max(0,Math.min(11,Math.floor((s.plant-settings.calendar.landscaping)*12.96)))
    buckets.set(s.id,index)
    groves[index].sites.push(s.id)
  }
  for(let i=0;i<571;i++){
    const x=r(-101,101),z=r(-81,33)
    const pond=Math.hypot((x+42)/29,(z-2)/18)
    if(pond<1||Math.abs(x-8)<6.31||Math.abs(x-8)<19&&Math.abs(z+28)<15)continue
    if(Math.hypot(x-58,z+26)<6||Math.hypot(x+59,z+55)<7||Math.hypot(x-72,z-18)<6)continue
    const nearest=settings.plan.reduce((k,s)=>(s.x-x)**2+(s.z-z)**2<(k.x-x)**2+(k.z-z)**2?s:k)
    const h=r(3.2,10.3)*nearest.tree
    const tree=groves[buckets.get(nearest.id)]
    plant(tree.grove,r,x,z,h,r()<.168?2:r()<.471?0:1)
  }
  for(const {grove} of groves)grove.finish()
  const change=event=>{
    for(const site of event.lots)layers[site.id]=site.garden
    if(event.year<settings.calendar.landscaping){trees.visible=false;return}
    trees.visible=true
    for(const layer of groves){
      layer.size=layer.sites.reduce((v,k)=>v+layers[k],0)/Math.max(1,layer.sites.length)
      layer.parent.visible=layer.size>.02
      layer.parent.scale.y=.002+.998*layer.size
    }
  }
  simulation.mountScene({mount:change,diff:change})
  const {calendar}=settings
  return (t,y)=>{
    park.visible=y>calendar.landscaping-.152
    if(!park.visible)return
    for(const surface of lawn)surface.opacity=smooth(calendar.landscaping-.14,calendar.landscaping+.291,y)
    built.scale.y=.003+.997*smooth(calendar.landscaping+.109,calendar.opened-.47,y)
    built.visible=built.scale.y>.017
    petals(t)
    updatePond(t)
  }
}
