import {
  BoxGeometry, Color, CylinderGeometry, DataTexture, Euler, FloatType, InstancedBufferAttribute,
  InstancedMesh, Matrix4, MeshDepthMaterial, MeshLambertMaterial, Quaternion, RGBAFormat,
  RGBADepthPacking, ShaderChunk, IcosahedronGeometry
} from 'three'
import { V } from '../worldState.js'
import { districtAtlas } from './districtAtlas.js'

const common=`
varying float obverse;
varying vec3 streetPosition;
varying vec3 streetNormal;
varying vec2 blockUV;
varying vec4 paper;
varying vec4 growth;
uniform float night,cityTime,cityYear;
`
const start=`
uniform highp sampler2D urbanState;
attribute vec4 rule;
attribute vec4 surface;
vec3 locate(vec3 p){
  obverse=abs(normal.z);
  paper=surface;
  streetNormal=normalize(mat3(instanceMatrix)*normal);
  blockUV=uv;
  growth=vec4(0.,1.,0.,0.);
  if((rule.y>0.5&&rule.y<3.5)||rule.y>7.5){
    int row=int(rule.x+.1);
    vec4 site=texelFetch(urbanState,ivec2(0,row),0);
    vec4 stage=texelFetch(urbanState,ivec2(1,row),0);
    vec4 detail=texelFetch(urbanState,ivec2(2,row),0);
    vec4 top=texelFetch(urbanState,ivec2(3,row),0);
    growth=vec4(stage.x,site.z,top.z,1.);
    float k=1.;
    if(rule.z>.5){
      int idx=int(rule.z-.9);
      if(idx<4)k=stage[idx];
      else if(idx<8)k=detail[idx-4];
      else k=top[idx-8];
    }
    vec3 origin=instanceMatrix[3].xyz;
    float age=stage.x;
    float turn=sin(rule.x*8.371)*.152*age;
    mat2 shift=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
    if(rule.y<1.5){
      p.y=clamp(p.y,-.06,site.z);
      p.xz=site.xy+(p.xz-site.xy)*mix(1.-.084*stage.w,1.,smoothstep(.0,4.,p.y));
    }else if(rule.y<2.5){
      k*=smoothstep(rule.w-.12,rule.w+.52,site.z);
      p=mix(origin,p,k);
      p.y=min(site.z,p.y);
    }else if(rule.y>7.5){
      k=smoothstep(.02,.43,top.z);
      p.y=min(max(0.,site.z-8.)+p.y*k,site.z+2.777*k);
    }else{
      p.xz=mix(origin.xz,p.xz,k);
      p.y=site.z+p.y*k;
    }
    p.xz=site.xy+shift*(p.xz-site.xy)*site.w+age*vec2(cos(rule.x*814.),sin(rule.x*12.53))*.54;
    if(k<.004||site.z<.05)p=vec3(site.x,-4.,site.y);
  }else if(rule.y>3.5&&rule.y<4.5){
    float f=smoothstep(rule.z,rule.z+7.,cityYear);
    p.y*=mix(rule.w,1.,f);
    growth.y=surface.w*mix(rule.w,1.,f);
  }else if(rule.y>4.5&&rule.y<5.5){
    p.x+=mod(rule.z+cityTime*rule.w+260.,520.)-260.;
    if(cityYear<1952.+19.*fract(23.61*rule.z)&&fract(23.61*rule.z)>.27)p=vec3(0.,-9.,0.);
  }else if(rule.y>5.5&&rule.y<6.5){
    p.z+=mod(rule.z+cityTime*rule.w+260.,520.)-260.;
    if(cityYear<1952.+19.*fract(23.61*rule.z)&&fract(23.61*rule.z)>.27)p=vec3(0.,-9.,0.);
  }else if(rule.y>6.5&&rule.y<7.5){
    float speed=rule.w;
    float walk=cityTime*speed;
    p.x+=rule.z+walk;
    float swing=sin(walk*5.7+rule.z*4.);
    if(p.y<.92){
      p.x+=swing*(.94-p.y)*surface.w*.26;
      p.y+=max(0.,cos(walk*5.7+rule.z*4.)*surface.w)*.083;
    }else if(surface.w!=0.)p.x+=swing*surface.w*.11;
    p.y+=.018*abs(swing);
  }
  return p;
}
`
const project=`
vec3 streetVertex=locate((instanceMatrix*vec4(transformed,1.)).xyz);
vec4 mvPosition=modelViewMatrix*vec4(streetVertex,1.);
streetPosition=streetVertex;
gl_Position=projectionMatrix*mvPosition;
`
const shade=`
uniform sampler2D districtPaint,windowLight;
float hashBlock(vec2 p){
  vec3 p3=fract(p.xyx*vec3(.1031,.103,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
vec2 tileUV(float tile,vec2 st){
  return (vec2(mod(tile,8.),7.-floor(tile/8.))+.019+.962*st)/8.;
}
void cladding(inout vec4 col,inout vec3 emission){
  float tile=paper.x;
  vec3 p=streetPosition;
  vec3 n=abs(streetNormal);
  float eave=1.;
  float key=paper.z;
  float level=floor(max(0.,p.y*.340136));
  vec2 st=blockUV;
  vec2 basis=st;
  bool block=(tile>=0.&&tile<32.);
  bool estate=tile>=56.&&tile<64.;
  bool signFace=tile>=32.&&tile<48.;
  if(block||estate){
    float rows=max(0.,p.y)/2.94;
    float row=floor(rows);
    vec2 g=vec2(blockUV.x*paper.y,rows);
    basis=g;
    st=fract(g);
    float style=hashBlock(vec2(key*540.,row+floor(g.x)));
    if(block){
      tile=mod(tile,8.)+8.*floor(style*3.999);
      if(growth.x>.52)tile=7.+8.*floor(style*3.999);
      col.rgb*=mix(vec3(1.),vec3(.81,.683,.53),growth.x);
    }
    if(n.y>.55){
      tile=48.;
      st=blockUV;
      basis=st;
    }else{
      eave=.55+.45*smoothstep(0.,.26,1.-st.y);
      if(block)eave*=.69+.31*smoothstep(.0,max(1.,growth.y),p.y+1.);
    }
  }
  if(tile>=0.&&tile<64.){
    vec2 coord=tileUV(tile,st);
    vec2 dx=dFdx(basis)*.12025,dy=dFdy(basis)*.12025;
    vec3 pat=textureGrad(districtPaint,coord,dx,dy).rgb;
    if(signFace){
      if(obverse<.5)pat=vec3(.13,.11,.08);
      else{
        vec3 glow=textureGrad(windowLight,coord,dx,dy).rgb;
        emission+=glow*(.64+night*1.35)+pat*(.11+.47*night);
      }
    }
    if((block||estate)&&n.y<.55){
      float flatId=floor(basis.x*2.999);
      float switched=hashBlock(vec2(key*1751.+flatId,level));
      float zone=mix(.504,.249,float(estate||growth.w==0.));
      float lit=smoothstep(switched,switched+.06,.106+night*zone);
      vec3 bulb=textureGrad(windowLight,coord,dx,dy).rgb;
      float warm=hashBlock(vec2(level+floor(basis.x*3.),key));
      vec3 tint=mix(vec3(1.,.55,.235),vec3(.53,.86,.968),smoothstep(.72,.76,warm));
      emission+=bulb*tint*lit*(.56+1.54*night)*mix(.35,1.,growth.w)*(.52+.84*hashBlock(vec2(key*671.+flatId,level)));
      if(block)col.rgb*=mix(vec3(.64,.62,.56),vec3(1.),smoothstep(0.,.53,hashBlock(vec2(key,level))));
    }
    col.rgb*=pat*eave;
  }else if(tile>=64.){
    emission+=col.rgb*paper.y*mix(paper.w,1.,night);
  }
  if(p.y<1.&&tile<64.){
    vec2 ground=p.xz*.096;
    vec3 grain=texture2D(districtPaint,tileUV(48.,fract(ground))).rgb;
    col.rgb*=.78+.55*grain;
  }
  if(n.y>.4&&p.y<.2&&night>0.){
    vec2 l=vec2(0.,max(25.,abs(p.z)));
    float a=abs(p.x),z=abs(p.z+23.91);
    if(a<117.&&abs(z-72.9)<14.){
      l=vec2(mod(p.x+98.+10.475,20.95)-10.475,abs(z-72.9)-4.96);
    }else if(z<73.&&abs(a-116.)<14.){
      l=vec2(mod(-p.z-23.9+54.91+10.475,20.95)-10.475,abs(a-116.)-4.96);
    }
    if(a>128.||z>166.){
      vec2 street=mod(p.xz+vec2(0.,23.),vec2(76.,87.))-vec2(38.,43.5);
      float wide=1.-smoothstep(1.,10.,min(abs(street.x),abs(street.y)));
      vec2 spot=vec2(street.x,mod(p.z,19.)-9.5);
      vec2 along=vec2(street.y,mod(p.x,17.)-8.5);
      float points=exp(-.058*min(dot(spot,spot),dot(along,along)));
      emission+=night*(vec3(.039,.015,.007)*wide+vec3(.133,.065,.028)*points);
    }
    float light=exp(-dot(l,l)*.059);
    emission+=vec3(.238,.096,.033)*light*night;
    if(abs(z-62.)<5.&&a<105.){
      emission+=night*vec3(.13,.049,.015)*(.71+.29*sin(p.x*1.1))*exp(-abs(z-62.)*.33);
    }
  }
  if(tile<64.&&p.y>0.){
    vec3 stain=texture2D(districtPaint,tileUV(48.,fract(vec2(p.x+p.z,p.y)*vec2(.042,.058)))).rgb;
    col.rgb*=.71+.79*stain;
  }
}
`

export function urbanMaterials(lots){
  const [paint,light]=districtAtlas()
  const data=new Float32Array(lots*16)
  const texture=new DataTexture(data,4,lots,RGBAFormat,FloatType)
  const uniforms={
    urbanState:{value:texture},districtPaint:{value:paint},windowLight:{value:light},
    night:{value:0},cityTime:{value:0},cityYear:{value:1989}
  }
  const clay=new MeshLambertMaterial({color:0xffffff})
  const depth=new MeshDepthMaterial({depthPacking:RGBADepthPacking})
  for(const [kind,m] of [clay,depth].entries()){
    m.customProgramCacheKey=()=> 'city-matter-'+kind
    m.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,uniforms)
      shader.vertexShader=common+start+shader.vertexShader
        .replace('#include <project_vertex>',project)
        .replace('#include <worldpos_vertex>',ShaderChunk.worldpos_vertex.replace('instanceMatrix * worldPosition','vec4(streetVertex,1.)'))
      if(m===clay)shader.fragmentShader=common+shade+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n cladding(diffuseColor,totalEmissiveRadiance);')
    }
  }
  function apply(event){
    uniforms.cityYear.value=event.year
    for(const lot of event.lots){
      data.set([
        lot.x,lot.z,lot.height,lot.coverage,lot.masonry,lot.balcony,lot.signs,lot.overhang,
        lot.cage,lot.pipes,lot.shack,lot.tank,lot.aerial,lot.gangway,lot.dust,lot.id
      ],lot.id*16)
    }
    texture.needsUpdate=event.lots.length>0
  }
  return {clay,depth,apply,uniforms}
}

const identity=[0,0,0]
const up=V(0,1,0)
const world=[0,0,0,0]
const matrix=new Matrix4(),rot=new Quaternion(),euler=new Euler(),tint=new Color()
const place=V(),scale=V()
export function urbanBatch(parent,materials,label,shadow=true){
  const sets=new Map()
  function part(kind,x,y,z,w,h,d,color,angle=identity,rule=world,tile=-1,repeat=1,key=0,base=0){
    if(!sets.has(kind))sets.set(kind,{matrix:[],tint:[],rule:[],surface:[]})
    const parts=sets.get(kind)
    if(angle.isQuaternion)rot.copy(angle)
    else rot.setFromEuler(euler.set(...angle))
    matrix.compose(place.set(x,y,z),rot,scale.set(w,h,d))
    parts.matrix.push(...matrix.elements)
    tint.set(color)
    parts.tint.push(tint.r,tint.g,tint.b)
    parts.rule.push(...rule)
    parts.surface.push(tile,repeat,key,base)
  }
  function rod(a,b,width,color,rule=world,tile=-1,repeat=1){
    const vector=V(...b).sub(V(...a))
    const len=vector.length()
    rot.setFromUnitVectors(up,vector.normalize())
    part('beam',(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,width,len,width,color,rot,rule,tile,repeat)
  }
  function finish(){
    for(const [kind,parts] of sets){
      const shape=kind==='tree'?new IcosahedronGeometry(.5,0):kind==='cyl'?new CylinderGeometry(.5,.5,1,12):new BoxGeometry()
      shape.setAttribute('rule',new InstancedBufferAttribute(new Float32Array(parts.rule),4))
      shape.setAttribute('surface',new InstancedBufferAttribute(new Float32Array(parts.surface),4))
      const mesh=new InstancedMesh(shape,materials.clay,parts.rule.length/4)
      mesh.instanceMatrix.array.set(parts.matrix)
      mesh.instanceColor=new InstancedBufferAttribute(new Float32Array(parts.tint),3)
      mesh.frustumCulled=false
      mesh.receiveShadow=true
      mesh.castShadow=shadow
      mesh.customDepthMaterial=materials.depth
      mesh.name=label+' '+kind
      parent.add(mesh)
    }
    sets.clear()
  }
  return {part,box:part.bind(null,'box'),rod,finish}
}
