import {
  ShaderMaterial, BufferGeometry, Float32BufferAttribute, Points, Vector3, PlaneGeometry, AdditiveBlending,
  MeshBasicMaterial, LineSegments, LineBasicMaterial
} from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { face } from '../world/geometry.js'
import { paint } from '../world/textures.js'
import { pi, TAU, rand, V } from '../worldState.js'

const water={
  name:'Runoff',
  uniforms:{
    color:{value:null},textureMatrix:{value:null},tDiffuse:{value:null},time:{value:0},
    surface:{value:null},wet:{value:null},rock:{value:null},drip:{value:[]}
  },
  vertexShader:`
    uniform mat4 textureMatrix;
    varying vec4 projection;
    varying vec3 worldPos;
    void main(){
      projection=textureMatrix*vec4(position,1.);
      worldPos=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    uniform sampler2D tDiffuse,surface,wet,rock;
    uniform float time;
    uniform vec3 drip[24];
    varying vec4 projection;
    varying vec3 worldPos;
    void main(){
      vec2 uv=worldPos.xz/3.15;
      vec3 delta=cameraPosition-worldPos;
      float farFade=smoothstep(5.,30.,length(delta));
      vec2 noise=texture2D(surface,uv).xy*2.-1.;
      vec2 wave=texture2D(surface,uv*.3+vec2(time*.013,0.)).xy*2.-1.;
      float damp=1.-texture2D(wet,uv).g;
      vec3 base=texture2D(rock,uv).rgb;
      float fresnel=pow(1.-abs(normalize(delta).y),3.);
      vec2 ripple=vec2(0.);
      float spark=0.;
      for(int i=0;i<24;i++){
        vec2 d=worldPos.xz-drip[i].xy;
        float age=fract(time*1.12+drip[i].z);
        float dist=length(d);
        float h=dist-.337*sqrt(age);
        float amp=exp(-abs(h)*59.)*smoothstep(.0,.043,age)*(1.-age);
        float repeatWave=exp(-abs(h+.049)*81.)*smoothstep(.06,.17,age)*(1.-age);
        ripple+=d/max(.008,dist)*(amp*cos(h*194.)+.51*repeatWave*sin((h+.048)*198.));
        spark+=(amp*.124+.057*repeatWave)*(.87+.25*cos(dist*206.+wave.y));
      }
      vec2 shift=(noise*(.043-.036*damp)+wave*.007+ripple*.034)*(1.-farFade*.72);
      vec2 p=projection.xy/projection.w+shift*vec2(.42,1.);
      float blur=(.001+.014*(1.-damp))*(1.-fresnel*.47);
      vec3 reflection=texture2D(tDiffuse,p).rgb*.44;
      reflection+=texture2D(tDiffuse,p+vec2(.29,1.)*blur).rgb*.18;
      reflection+=texture2D(tDiffuse,p-vec2(.27,1.)*blur).rgb*.18;
      reflection+=texture2D(tDiffuse,p+vec2(.83,-2.)*blur).rgb*.10;
      reflection+=texture2D(tDiffuse,p-vec2(.79,-2.)*blur).rgb*.10;
      float gutter=1.-smoothstep(.86,1.24,abs(worldPos.x))*.77;
      vec3 color=base*vec3(.11,.205,.21)*(1.13-damp*.71);
      color+=reflection*(.12+.55*damp+fresnel*.28)*(.66+base*1.13);
      color+=spark*vec3(.7,.95,1.);
      gl_FragColor=vec4(mix(color*gutter,vec3(.009,.034,.037),farFade*.56),1.);
    }`
}

export function buildWater(state,m,quality){
  const pool=new Reflector(new PlaneGeometry(2.44,38),{shader:water,textureWidth:quality?1536:960,textureHeight:quality?864:540,clipBias:.001,multisample:0})
  pool.position.set(0,.004,-10.65)
  pool.rotation.x=-pi/2
  pool.name='Kwong Ming Street · puddles'
  const u=pool.material.uniforms
  u.surface.value=m.ground.normalMap;u.wet.value=m.ground.roughnessMap;u.rock.value=m.ground.map
  const rng=rand(444)
  u.drip.value=Array.from({length:24},(_,i)=>{
    const [x,y,z]=state.drips[i]
    return new Vector3(x,z,rng())
  })
  state.leaks=u.drip.value
  state.regions.alley.add(pool)
  const points=new Float32Array(24*2*3)
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(points,3))
  const lines=new LineSegments(geo,new LineBasicMaterial({color:0xc2ffff,transparent:true,opacity:.61,depthWrite:false,blending:AdditiveBlending}))
  lines.frustumCulled=false
  state.regions.alley.add(lines)
  const spray=new BufferGeometry()
  const velocity=[]
  const impact=[]
  for(const [i,p] of state.drips.entries()){
    for(let k=0;k<8;k++){
      const angle=rng(0,TAU),speed=rng(.137,.558)
      velocity.push(Math.sin(angle)*speed,rng(.378,1.103),Math.cos(angle)*speed)
      impact.push(p[0],u.drip.value[i].z,p[2])
    }
  }
  spray.setAttribute('position',new Float32BufferAttribute(impact,3))
  spray.setAttribute('velocity',new Float32BufferAttribute(velocity,3))
  const sparkle=new Points(spray,new ShaderMaterial({
    uniforms:{time:u.time},
    vertexShader:`
      uniform float time;
      attribute vec3 velocity;
      varying float strength;
      void main(){
        float age=fract(time*1.12+position.y)/1.12;
        vec3 p=vec3(position.x,0.,position.z)+velocity*age;
        p.y-=4.905*age*age;
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(4.5/max(.36,-mv.z),.9,3.8);
        strength=smoothstep(.0,.01,p.y)*(1.-smoothstep(.04,.22,age))*(1.-smoothstep(3.,7.,-mv.z));
      }`,
    fragmentShader:`
      varying float strength;
      void main(){
        float f=1.-smoothstep(.16,.51,distance(gl_PointCoord,vec2(.5)));
        gl_FragColor=vec4(.71,1.,1.,strength*f*.74);
      }`,
    blending:AdditiveBlending,transparent:true,depthWrite:false
  }))
  sparkle.frustumCulled=false
  state.regions.alley.add(sparkle)
  state.update((t,camera)=>{
    pool.visible=camera.position.y<4.2
    if(!state.regions.alley.visible)return
    u.time.value=t
    for(let i=0;i<24;i++){
      const [x,y,z]=state.drips[i]
      const age=(t*1.12+u.drip.value[i].z)%1
      const height=y*(1-age*age)
      geo.attributes.position.setXYZ(i*2,x,height,z)
      geo.attributes.position.setXYZ(i*2+1,x,height+.009+age*.089,z)
    }
    geo.attributes.position.needsUpdate=true
  })
}

function cloudMap(){
  const rng=rand(239)
  return paint(512,512,ctx=>{
    for(let i=0;i<315;i++){
      const a=rng(0,TAU),r=rng(0,155),size=rng(14,101)
      const x=256+Math.cos(a)*r, y=256+Math.sin(a)*r
      const grad=ctx.createRadialGradient(x,y,0,x,y,size)
      grad.addColorStop(0,'rgba(255,255,255,'+rng(.024,.23)+')')
      grad.addColorStop(.51,'#ffffff0d');grad.addColorStop(1,'#ffffff00')
      ctx.fillStyle=grad;ctx.fillRect(x-size,y-size,size*2,size*2)
    }
  })
}

export function steam(state,x,y,z,width=.65,height=1.6,tint=0xf5ebd7,count=14,region='alley'){
  state.plumes.push({x,y,z,width,height,tint,count,region})
}

export function beamLight(state,region,top,bottom,radius,color=0x9ffffc,opacity=.19){
  state.shafts.push({region,top:V(...top),bottom:V(...bottom),radius,color,opacity})
}

export function buildAtmosphere(state){
  const rng=rand(430),cloud=cloudMap()
  for(const p of state.plumes){
    const group=state.regions[p.region]
    for(let i=0;i<p.count;i++){
      const angle=rng(-pi,pi),speed=rng(.18,.37),offset=i/p.count
      const mat=new MeshBasicMaterial({map:cloud,transparent:true,depthWrite:false,color:p.tint,blending:AdditiveBlending})
      const sprite=face(group,mat,p.x,p.y,p.z,1,1)
      sprite.renderOrder=3
      state.update((t,camera)=>{
        if(!group.visible)return
        const a=(t*speed+offset)%1,size=p.width*(.45+a*1.52)
        sprite.scale.set(size,size*1.21,1)
        sprite.position.set(p.x+Math.sin(t*1.43+angle+a*3)*(.081+a*.17),p.y+a*p.height,p.z+.17*Math.cos(t+angle)+a*.14)
        sprite.quaternion.copy(camera.quaternion)
        sprite.rotateZ(angle+.37*t)
      mat.opacity=(p.region==='alley'?.164:.107)*Math.sin(a*pi)**.76
      })
    }
  }
  const geo=new BufferGeometry()
  const specks=new Float32Array(2300*3)
  for(let i=0;i<specks.length;i+=3){
    specks[i]=rng(4.5,17);specks[i+1]=rng(0,39);specks[i+2]=rng(-37,-17)
  }
  geo.setAttribute('position',new Float32BufferAttribute(specks,3))
  const mat=new ShaderMaterial({
    uniforms:{time:{value:0}},
    vertexShader:`
      uniform float time;
      varying float visibility;
      void main(){
        vec3 p=position;
        p.x+=.23*sin(p.y+time*.37);
        p.y=mod(p.y+time*.13,39.);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(10./(-mv.z),.8,4.);
        visibility=smoothstep(.35,2.,-mv.z)*(1.-smoothstep(6.,17.,-mv.z));
      }`,
    fragmentShader:`
      varying float visibility;
      void main(){
        float q=1.-smoothstep(.08,.5,distance(gl_PointCoord,vec2(.5)));
        gl_FragColor=vec4(vec3(.85,.76,.53),q*.38*visibility);
      }`,
    blending:AdditiveBlending,transparent:true,depthWrite:false
  })
  const dust=new Points(geo,mat)
  state.regions.shaft.add(dust)
  state.update(t=>{mat.uniforms.time.value=t})
}
