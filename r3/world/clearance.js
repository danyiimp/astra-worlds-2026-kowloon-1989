import {Mesh,BoxGeometry,Color,DoubleSide,Group,InstancedBufferAttribute,InstancedMesh,IcosahedronGeometry,
  MeshLambertMaterial,MeshDepthMaterial,PlaneGeometry,RGBADepthPacking,ShaderMaterial} from 'three'
import {rand,pi,smooth,clamp} from '../../src/worldState.js'
import {Batch,group} from '../../src/world/geometry.js'
import {print} from '../../src/world/signage.js'
import {paint} from '../../src/world/textures.js'

function concreteDust(){
  const r=rand(5521)
  return paint(512,512,c=>{
    c.clearRect(0,0,512,512)
    for(let i=0;i<860;i++){
      const a=r(0,6.283),d=r()**.88*179,x=256+Math.cos(a)*d,y=256+Math.sin(a)*d
      const w=r(16,87)*(1-d/405),gr=c.createRadialGradient(x,y,0,x,y,w)
      gr.addColorStop(0,'rgba(255,255,255,'+r(.04,.31)+')')
      gr.addColorStop(.58,'rgba(255,255,255,.031)')
      gr.addColorStop(1,'#ffffff00')
      c.fillStyle=gr;c.fillRect(x-w,y-w,2*w,2*w)
    }
  })
}

function machine(root,m,x,z,yaw,scale,index){
  const base=group(root,[x,.04,z],[0,yaw,0])
  base.scale.setScalar(scale)
  const earth=0x59483c,coal=0x231e19,ochre=0xe69929,cream=0xece7c9,copper=0x856240
  const b=new Batch(base,m,'crawler tracks')
  for(const s of [-1,1]){
    const Z=s*1.35
    b.rounded('metal',0,.52,Z,4.92,1.08,.743,.26,coal)
    for(let i=0;i<7;i++){
      const X=-1.988+i*.66
      b.cyl('iron',X,.455,Z,.398,.76,0xd4bea1,[pi/2,0,0],24)
      b.cyl('metal',X,.455,Z,.204,.792,earth,[pi/2,0,0],18)
      b.cyl('iron',X,.455,Z,.098,.83,cream,[pi/2,0,0],12)
    }
    for(let k=0;k<19;k++)for(const a of [-1,1]){
      const X=k*.23-2.07
      b.box('metal',X,.537+a*.503,Z,.199,.121,.867,earth)
      b.box('metal',X,.537+a*.57,Z,.064,.06,.807,0x453e30)
    }
    for(const a of [-1,1])for(let i=0;i<7;i++){
      const ang=(i-3)*.417
      b.box('metal',a*(2.111+.473*Math.cos(ang)),.543+.49*Math.sin(ang),Z,.129,.19,.852,earth,[0,0,a*ang])
    }
  }
  b.cyl('iron',0,1.106,0,1.36,.357,0xaaa18e,null,32)
  b.finish()
  const cabin=group(base,[0,1.286,0])
  const h=new Batch(cabin,m,'hydraulic body')
  h.rounded('paint',-.49,.212,0,4.86,.439,3.187,.098,ochre)
  h.rounded('metal',-1.727,.979,0,2.553,1.447,3.273,.176,ochre)
  h.rounded('metal',-2.932,.976,0,.286,1.221,3.307,.11,coal)
  for(const s of [-1,1]){
    h.box('paint',-1.876,1.033,1.636*s,1.841,.587,.042,coal)
    for(let i=0;i<7;i++)h.box('metal',-1.37,1.234-i*.061,1.665*s,.627,.027,.039,copper)
    for(let i=0;i<4;i++)h.box('paint',-2.424+i*.176,.999,1.662*s,.103,.461,.032,cream,[0,0,-.246])
  }
  h.cyl('metal',-2.211,1.946,-.778,.092,1.169,coal)
  h.cyl('iron',-2.211,2.511,-.778,.126,.14)
  h.rounded('paint',.643,.788,.917,1.996,.8,1.41,.138,ochre)
  h.rounded('glass',.69,1.727,.94,1.783,1.38,1.284,.046)
  h.rounded('paint',.692,2.469,.944,2.02,.155,1.471,.064,ochre)
  for(const s of [-1,1])for(const q of [-1,1])h.box('metal',.692+.899*s,1.775,.942+.643*q,.089,1.334,.08,coal)
  for(let i=0;i<9;i++)h.box('metal',1.604,1.787,.33+i*.154,.025,1.222,.044,coal)
  for(const k of [-.24,.39])h.box('paint',.724+k,1.762,1.603,.073,1.341,.051,coal)
  h.box('paint',1.55,1.073,-.421,.71,1.17,.837,ochre,[0,0,.312])
  h.finish()
  const boom=group(cabin,[1.27,1.12,-.422])
  const arm=new Batch(boom,m,'dipper')
  for(const d of [-1,1]){
    const Z=.28*d
    arm.beam('paint',[0,0,Z],[3.62,1.257,Z],.942,.119,ochre)
    arm.beam('paint',[3.41,1.21,Z],[8.676,.064,Z],.664,.123,ochre)
    arm.rod('metal',[.382,-.49,Z*1.54],[2.116,.019,Z*1.54],.168,ochre,17)
    arm.rod('steel',[2.116,.019,Z*1.54],[3.95,.788,Z*1.54],.106,cream,16)
    arm.curve('rubber',[[.024,.568,Z],[2.962,1.638,Z],[4.044,1.683,Z],[8.488,.619,Z],[8.881,.829,Z]],.031,0xffffff,24)
  }
  arm.beam('metal',[.01,.003,0],[3.636,1.241,0],.857,.548,0xb67724)
  arm.beam('metal',[3.4,1.223,0],[8.685,.065,0],.578,.541,0xab6720)
  arm.cyl('metal',8.62,.08,0,.389,.821,ochre,[pi/2,0,0],24)
  arm.rod('paint',[3.69,1.675,0],[6.316,1.242,0],.169,ochre)
  arm.rod('steel',[6.316,1.242,0],[8.362,.981,0],.1,cream)
  for(const d of [-1,1])print(arm,'拆卸工程',5.437,.793,d*.347,2.261,.457,'pearl',d===1?0:pi,'',.04,true).rotation.z=d*-.218
  arm.finish()
  const stick=group(boom,[8.62,.08,0])
  const joint=new Batch(stick,m,'breaker')
  joint.rounded('paint',1.737,0,0,5.917,.725,.594,.149,ochre)
  for(const Z of [-.342,.342]){
    joint.cyl('metal',0,0,Z,.199,.204,coal,[pi/2,0,0])
    joint.cyl('steel',0,0,Z,.106,.236,earth,[pi/2,0,0])
    joint.rod('metal',[.981,.482,Z],[3.013,.493,Z],.098,coal)
    joint.rod('steel',[3,.487,Z],[4.62,.52,Z],.067,cream)
    joint.curve('rubber',[[-.846,-.227,Z],[.257,-.521,Z],[1.678,-.44,Z],[4.723,-.411,Z]],.052)
  }
  joint.box('iron',4.72,0,0,.577,.566,.67,0x88816b)
  joint.cyl('metal',4.784,0,0,.281,.816,earth,[pi/2,0,0])
  joint.finish()
  const bucket=group(stick,[4.759,.021,0])
  const claw=new Batch(bucket,m,'crushing jaw')
  claw.box('metal',.456,0,0,1.128,.681,.942,earth)
  for(const s of [-1,1]){
    claw.beam('metal',[.19,0,s*.412],[1.11,-.107,s*.465],.666,.165,copper)
    claw.beam('metal',[.985,-.047,s*.456],[1.455,-.735,s*.456],.441,.165,copper)
  }
  claw.box('iron',1.184,-.348,0,.412,.95,.942,0x9f8961,[0,0,.495])
  for(let k=0;k<5;k++)claw.box('steel',1.498,-.781,.43-k*.218,.297,.372,.118,earth,[0,0,.561])
  claw.finish()
  return (t,y,target)=>{
    if(index===0){
      const shake=Math.sin(t*35.49)*.045
      const lift=.5+.5*Math.cos(t*7.314+.46)
      const reach=6.294+.473*lift
      const height=clamp((target+1.577)/scale-2.406+.328*lift+shake,.312,11.44)
      const a=8.62,b=4.759
      const elbow=-Math.acos(clamp((reach**2+height**2-a*a-b*b)/(2*a*b),-1,1))
      const shoulder=Math.atan2(height,reach)-Math.atan2(b*Math.sin(elbow),a+b*Math.cos(elbow))
      cabin.rotation.y=.041*Math.sin(t*3.411)
      boom.rotation.z=shoulder
      stick.rotation.z=elbow
      bucket.rotation.z=-1.118+.361*lift-shoulder-elbow
      return
    }
    const f=t*1.78+index*2.7
    cabin.rotation.y=.118*Math.sin(f*.47)
    boom.rotation.z=.842+.169*Math.cos(f)
    stick.rotation.z=-1.713+.346*Math.sin(f-.65)
    bucket.rotation.z=-.249+.484*Math.cos(f-1)
  }
}

function materialMap(type){
  const r=rand(4382+type.length)
  return paint(512,512,c=>{
    c.fillStyle='#b8aa96';c.fillRect(0,0,512,512)
    for(let i=0;i<19580;i++){
      const radius=.397+r()**4*5
      c.fillStyle=r()<.492?'#38271851':'#e6d9ba84'
      c.fillRect(r(0,512),r(0,512),radius,r(.5,4))
    }
    for(let i=0;i<9;i++){
      let x=r(-81,486),y=r(-75,411)
      c.strokeStyle='#4b3b2877';c.lineWidth=r(.5,2)
      c.beginPath();c.moveTo(x,y)
      for(let j=0;j<21;j++){
        x+=r(-7,13);y+=r(-2,16)
        c.lineTo(x,y)
      }
      c.stroke()
    }
  })
}

function siteSoil(scene,m){
  const soil=new Mesh(new PlaneGeometry(209.96,123.67),m.ground.clone())
  const map=paint(2048,1024,(c,w,h)=>{
    const r=rand(562)
    c.fillStyle='#887764';c.fillRect(0,0,w,h)
    for(let i=0;i<3194;i++){
      const x=r(-150,w),y=r(-76,h),R=r(6,123),g=c.createRadialGradient(x,y,0,x,y,R)
      g.addColorStop(0,r()<.578?'#452e2045':'#e7d6a64f');g.addColorStop(1,'#a37d6400')
      c.fillStyle=g;c.fillRect(x-R,y-R,2*R,2*R)
    }
    for(let k=0;k<141;k++){
      c.save();c.translate(r(0,w),r(0,h));c.rotate(r(-1.79,1.45))
      for(const s of [-1,1]){
        for(let i=0;i<85;i++){
          c.fillStyle='#37261749';c.fillRect(i*4,s*11+23*Math.sin(i*.041),2,7)
          c.fillStyle='#d5bc8b2f';c.fillRect(i*4+2,s*11+23*Math.sin(i*.041),2,7)
        }
      }
      c.restore()
    }
    for(let j=0;j<31934;j++){
      c.fillStyle=r()>.5?'#392c1f66':'#e6d2b37d'
      c.fillRect(r(0,w),r(0,h),r(.3,3),r(.4,2.7))
    }
  })
  soil.material.map=map
  soil.material.color.set(0xa6a7a5)
  soil.material.roughness=1
  soil.material.normalMap=null;soil.material.roughnessMap=null
  soil.rotation.x=-pi/2;soil.position.set(0,.026,-23.9);soil.receiveShadow=true
  soil.name='Scraped earth'
  scene.add(soil)
  return soil
}

function brokenLots(parent,plan,uniforms){
  const r=rand(411)
  const attribute=(g,count,coords)=>{
    const data=[]
    for(const site of plan)for(let k=0;k<count;k++)data.push(...coords(site,k))
    g.setAttribute('scatter',new InstancedBufferAttribute(new Float32Array(data),4))
  }
  const main=`
    attribute vec4 scatter;
    uniform sampler2D urbanState;
    uniform float cityTime,cityYear;
  `
  for(const [type,count] of [['slab',31],['block',28],['brick',55],['steel',13],['fall',31]]){
    const falling=type==='fall',iron=type==='steel'
    const geo=type==='block'?new IcosahedronGeometry(.573,0):new BoxGeometry()
    if(type==='block'){
      const pos=geo.attributes.position
      for(let i=0;i<pos.count;i++){
        const a=pos.getX(i),b=pos.getY(i),c=pos.getZ(i)
        const f=.987+.289*Math.sin(a*83.14+b*47.31+c*1.57)
        pos.setXYZ(i,a*f,b*f,c*f)
      }
      geo.computeVertexNormals()
    }
    const mat=new MeshLambertMaterial({map:materialMap(type)})
    const depth=new MeshDepthMaterial({depthPacking:RGBADepthPacking})
    attribute(geo,count,s=>[s.id,s.end,s.cleared,r()])
    for(const [j,m] of [mat,depth].entries()){
      m.customProgramCacheKey=()=>type+' demolition '+j
      m.onBeforeCompile=shader=>{
        Object.assign(shader.uniforms,uniforms)
        shader.vertexShader=main+shader.vertexShader.replace('#include <begin_vertex>',`
          vec4 body=texelFetch(urbanState,ivec2(0,int(scatter.x)),0);
          vec4 details=texelFetch(urbanState,ivec2(3,int(scatter.x)),0);
          vec3 transformed=position;
          float seed=scatter.w;
          float amount=(1.-smoothstep(scatter.y,scatter.z,cityYear));
          amount*=1.-smoothstep(2.,21.,body.z);
          ${falling?`
            float f=fract(seed*53.+cityTime*(.84+.51*seed));
            float ang=f*(2.+seed*4.);
            transformed.xy=mat2(cos(ang),sin(ang),-sin(ang),cos(ang))*transformed.xy;
            transformed*=smoothstep(.0,.11,f)*(1.-smoothstep(.77,1.,f))*details.z;
            transformed+=inverse(mat3(instanceMatrix))*vec3(f*2.*sin(seed*47.),max(-.85,body.z-8.*f*f+f*.7),f*3.1);
          `:`
            transformed*=min(1.,amount*1.76);
            transformed+=inverse(mat3(instanceMatrix))*vec3(0.,(amount-1.)*3.,0.);
          `}
        `)
      }
    }
    const mesh=new InstancedMesh(geo,mat,plan.length*count)
    const tmp=new Group(),color=new Color()
    for(const s of plan)for(let j=0;j<count;j++){
      const a=r(-pi,pi),d=r(.13,1),k=s.id*count+j,span=r(.171,1.261)
      const x=Math.cos(a)*s.w*.49*d,z=Math.sin(a)*s.d*.5*d
      tmp.position.set(s.x+x,falling?.46:(1-d)*1.12+.071,s.z+(falling?r(.1,.47)*s.d:z))
      tmp.rotation.set(r(-.85,.85),r(-pi,pi),r(-.82,.82))
      if(iron)tmp.scale.set(.035,r(1,3.1),.035)
      else if(type==='brick')tmp.scale.set(span*.464,.16,span*.331)
      else if(falling)tmp.scale.set(span*.56,span*.412,span*.4)
      else tmp.scale.set(span*1.34,type==='block'?span*.95:r(.11,.364),span*1.16)
      tmp.updateMatrix()
      mesh.setMatrixAt(k,tmp.matrix)
      mesh.setColorAt(k,color.set(iron?0x735844:type==='brick'?r.pick([0xab5532,0xd28861,0xaf9078,0x93938a]):r.pick([0x998e7c,0x988875,0xb9a68d,0xc0ad95,0x776a5d,0xa18e7c,0x787264])).multiplyScalar(r(.43,1.2)))
    }
    mesh.name='Demolition · '+type
    mesh.castShadow=mesh.receiveShadow=true
    mesh.frustumCulled=false
    mesh.customDepthMaterial=depth
    parent.add(mesh)
  }
  const geo=new PlaneGeometry()
  attribute(geo,9,s=>[s.id,r(),r(),r()])
  const vapour=new ShaderMaterial({
    uniforms:{...uniforms,cloud:{value:concreteDust()}},
    transparent:true,depthWrite:false,side:DoubleSide,forceSinglePass:true,
    vertexShader:main+`
      varying vec2 uvCloud;
      varying float density,tint;
      void main(){
        vec4 lot=texelFetch(urbanState,ivec2(0,int(scatter.x)),0);
        float dust=texelFetch(urbanState,ivec2(3,int(scatter.x)),0).z;
        float age=fract(scatter.w+cityTime*(.33+.36*scatter.y));
        vec3 p=vec3(lot.x+13.*(scatter.y-.5)+age*5.,lot.z*.69+7.*scatter.w+age*7.,lot.y+10.*(scatter.z-.326));
        vec4 mv=modelViewMatrix*vec4(p,1.);
        mv.xy+=position.xy*(10.+16.*age);
        uvCloud=uv;
        density=.319*dust*sin(age*3.141593);
        tint=.52+.53*scatter.w;
        gl_Position=projectionMatrix*mv;
        if(dust<.001)gl_Position=vec4(0.,0.,2.,1.);
      }
    `,
    fragmentShader:`
      uniform sampler2D cloud;
      varying vec2 uvCloud;
      varying float density,tint;
      void main(){
        float n=texture2D(cloud,uvCloud).a;
        gl_FragColor=vec4(vec3(.579,.469,.372)*tint,n*density);
      }
    `
  })
  const smoke=new InstancedMesh(geo,vapour,plan.length*9)
  smoke.name='Plumes of lime and brick dust'
  smoke.frustumCulled=false
  parent.add(smoke)
}

export function buildClearance(scene,m,settings,materials){
  const soil=siteSoil(scene,m)
  const works=group(scene),fence=group(works),machines=group(works)
  const {plan,calendar}=settings
  brokenLots(works,plan,materials.uniforms)
  const b=new Batch(fence,m,'hoardings')
  const r=rand(3114)
  for(let k=0;k<85;k++){
    const x=-104+k*2.47
    if(x>76&&x<99||x>23&&x<35)continue
    b.box('sheet',x,1.33,40.751,2.454,2.63,.092,r.pick([0x42777a,0x55848a,0x887554,0x508487]))
    b.box('metal',x+1.201,1.42,40.821,.132,2.824,.092,0x5c513f)
    b.box('wood',x,2.619,40.824,2.477,.19,.094,0xd4b358)
    if(k%7===1)print(b,'地盤重地',x,1.594,40.849,1.119,.67,'ivory',0,'KEEP OUT',.06)
  }
  for(const x of [25.1,28,30.9,77.4,80.3,96,98.91]){
    b.box('concrete',x,.413,43,2.821,.862,.662,0xf7b74e)
    for(let j=0;j<5;j++)b.box('paint',x-1.07+j*.547,.415,43.338,.263,.863,.016,0x242320,[0,0,.412])
  }
  for(let i=0;i<32;i++){
    const x=79.6+i*.461,z=39.622+r(-.176,.227)
    b.rod('metal',[x,0,z],[x+r(-.096,.127),r(.271,.953),z-.154],.036,0x5c4232)
  }
  b.finish()
  const animate=[[85.31,46.33,1.684,1.037],[33,44.1,1.988,.91],[93,24,2.77,.97],[-82,34,1.38,.83],[-59,24,1.6,.81]].map((args,i)=>machine(machines,m,...args,i))
  return (t,y)=>{
    soil.visible=y<1976||y>1992.92
    works.visible=y>=calendar.start-.06&&y<=calendar.clearance+.08
    if(!works.visible)return
    fence.position.y=-3.6*smooth(calendar.clearance-.19,calendar.clearance,y)
    machines.children.forEach((g,i)=>{
      g.visible=y>[1993.26,1993.55,1993.61,1993.86,1993.96][i]&&y<1994.3
      if(g.visible)animate[i](t,y,materials.uniforms.urbanState.value.image.data[349*16+2])
    })
  }
}
