import { PlaneGeometry,InstancedBufferAttribute,InstancedMesh,ShaderMaterial,NormalBlending } from 'three'
import { rand } from '../worldState.js'

export function buildConstructionDust(scene,materials,plan){
  const r=rand(2177)
  const points=[]
  for(const site of plan)for(let k=0;k<3;k++)points.push(site.id,r(),r(),r())
  const shape=new PlaneGeometry(1,1)
  shape.setAttribute('drift',new InstancedBufferAttribute(new Float32Array(points),4))
  const material=new ShaderMaterial({
    transparent:true,blending:NormalBlending,depthWrite:false,
    uniforms:materials.uniforms,
    vertexShader:`
      attribute vec4 drift;
      uniform sampler2D urbanState;
      uniform float cityTime;
      varying vec2 uvSmoke;
      varying float strength;
      void main(){
        int slot=int(drift.x);
        vec4 lot=texelFetch(urbanState,ivec2(0,slot),0);
        float dust=texelFetch(urbanState,ivec2(3,slot),0).z;
        float age=fract(drift.w+cityTime*(.69+.47*drift.y));
        vec3 p=vec3(lot.x+7.*(drift.y-.5)+age*3.1,lot.z+.457+4.15*age,lot.y+8.*(drift.z-.5));
        vec4 mv=modelViewMatrix*vec4(p,1.);
        mv.xy+=position.xy*(6.+10.*age);
        uvSmoke=uv*2.-1.;
        strength=.103*dust*sin(age*3.14159);
        gl_Position=projectionMatrix*mv;
        if(dust<.001)gl_Position=vec4(0.,0.,2.,1.);
      }
    `,
    fragmentShader:`
      varying vec2 uvSmoke;
      varying float strength;
      void main(){
        float d=dot(uvSmoke,uvSmoke);
        float alpha=1.-smoothstep(0.,.97,d);
        alpha*=.83+.076*cos(uvSmoke.y*9.1+3.*sin(uvSmoke.x*5.))+.11*sin(uvSmoke.x*4.+3.4*cos(uvSmoke.y*8.1));
        gl_FragColor=vec4(.574,.433,.284,strength*alpha);
      }
    `
  })
  const dust=new InstancedMesh(shape,material,points.length/4)
  dust.frustumCulled=false
  dust.name='Construction dust'
  scene.add(dust)
}
