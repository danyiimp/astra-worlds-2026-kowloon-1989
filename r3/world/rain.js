import {BufferGeometry,Float32BufferAttribute,LineSegments,PlaneGeometry,ShaderMaterial,AdditiveBlending} from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {rand,pi} from '../../src/worldState.js'

export function rain(state,m,quality,root){
  const puddle=new Reflector(new PlaneGeometry(6.11,26.56),{
    textureWidth:quality?1920:1088,textureHeight:quality?1080:612,clipBias:.001,multisample:0,
    shader:{
      name:'Rain on the market stones',uniforms:{
        color:{value:null},textureMatrix:{value:null},tDiffuse:{value:null},clock:{value:0},
        pavement:{value:null},normalRock:{value:null},mask:{value:null}
      },
      vertexShader:`
        uniform mat4 textureMatrix;varying vec4 proj;varying vec3 world;
        void main(){
          proj=textureMatrix*vec4(position,1.);
          world=(modelMatrix*vec4(position,1.)).xyz;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        uniform float clock;uniform sampler2D tDiffuse,pavement,normalRock,mask;
        varying vec4 proj; varying vec3 world;
        vec3 dice(vec2 p){
          vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
          q+=dot(q,q.yzx+33.33);
          return fract((q.xxy+q.yzz)*q.zyx);
        }
        vec3 ripples(vec2 st){
          vec3 hit=dice(floor(st));
          vec2 off=fract(st)-.5-(hit.xy-.5)*.51;
          float d=length(off),age=fract(clock*1.79+hit.z);
          float r=.263*sqrt(age);
          float wave=(d-r)*97.;
          float gate=(1.-smoothstep(.043,.13,abs(d-r)))*(1.-age)*smoothstep(0.,.04,age);
          return vec3(normalize(off)*sin(wave)*gate,max(0.,cos(wave))*gate);
        }
        void main(){
          vec2 p=world.xz;vec2 st=p*.321;
          vec3 n=texture2D(normalRock,st).rgb;
          float wet=1.-smoothstep(.4,.83,texture2D(mask,st).g);
          float seam=smoothstep(.0,.046,min(abs(fract(p.x*.68)-.5),abs(fract(p.y*.912)-.5)));
          vec3 r=ripples(p*1.43)+.69*ripples(p*2.7+4.);
          vec2 runoff=texture2D(normalRock,st*.82+vec2(.0,.011*clock)).xy-.5;
          vec2 uv=proj.xy/proj.w+(runoff*.032+(n.xy-.5)*.065+r.xy*.039)*vec2(.48,1.);
          float f=1.-abs(normalize(world-cameraPosition).y);
          vec3 c=texture2D(tDiffuse,uv).rgb*.44;
          for(int i=1;i<=3;i++){
            vec2 d=(.00065+.0028*(1.-wet))*float(i)*vec2(.27,1.);
            c+=.094*(texture2D(tDiffuse,uv+d).rgb+texture2D(tDiffuse,uv-d).rgb);
          }
          vec3 base=texture2D(pavement,st).rgb*vec3(.062,.134,.159);
          float strip=1.-.78*smoothstep(2.16,2.96,abs(p.x));
          vec3 col=(c*(.164+f*f*.38+wet*.49)+base)*strip*(.49+.51*seam);
          col+=r.z*vec3(.037,.053,.069)*strip;
          gl_FragColor=vec4(col,1.);
        }`
    }})
  const u=puddle.material.uniforms
  u.normalRock.value=m.ground.normalMap;u.mask.value=m.ground.roughnessMap;u.pavement.value=m.ground.map
  puddle.name='Market street reflections'
  puddle.position.set(0,.044,20.49)
  puddle.rotation.x=-pi/2
  root.add(puddle)
  const r=rand(55249),vertices=[]
  for(let i=0;i<7642;i++){
    const x=r(-2.42,2.42),z=r(7.92,31.23),y=r(.05,32)
    vertices.push(x,y,z,x,y+.086+r(.02,.176),z)
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(vertices,3))
  const mat=new ShaderMaterial({transparent:true,blending:AdditiveBlending,depthWrite:false,uniforms:{t:{value:0}},
    vertexShader:`
      uniform float t;varying float fade;varying vec3 tint;
      void main(){
        float q=fract(sin(dot(position.xz,vec2(12.49,94.3)))*4578.74);
        vec3 p=position;
        p.y=mod(position.y-t*(7.21+q*2.19),32.);
        p.x+=.018*p.y+.05*sin(p.z+t*.7);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        fade=.107*smoothstep(.32,1.81,-mv.z)*(1.-smoothstep(3.,16.,-mv.z));
        if(length(p.y-16.)>15.71)fade=0.;
        tint=mix(vec3(.29,.719,.737),vec3(.99,.52,.314),.5+.5*sin(p.z*1.23));
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:'varying float fade;varying vec3 tint;void main(){gl_FragColor=vec4(tint,fade);}'
  })
  const streaks=new LineSegments(geo,mat)
  streaks.frustumCulled=false
  streaks.name='Monsoon'
  root.add(streaks)
  state.update((t,c)=>{
    u.clock.value=mat.uniforms.t.value=t
    puddle.visible=c.position.z>3.36&&c.position.y<16&&Math.abs(c.position.x)<7.69
  })
  return puddle
}

export function onlyOneMirror(mirrors){
  for(const item of mirrors){
    const original=item.onBeforeRender
    item.onBeforeRender=function(...a){
      const visible=mirrors.map(m=>m.visible)
      for(const m of mirrors)if(m!==item)m.visible=false
      try{original.apply(this,a)}
      finally{mirrors.forEach((m,k)=>{m.visible=visible[k]})}
    }
  }
}
