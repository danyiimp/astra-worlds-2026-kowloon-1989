import {Color,DoubleSide,PlaneGeometry,MeshLambertMaterial,InstancedMesh,Matrix4,Quaternion,Euler} from 'three'
import {solid} from '../../src/world/geometry.js'
import {pi,TAU,V,rand,smooth} from '../../src/worldState.js'
import {paint} from '../../src/world/textures.js'

function canopy(tint){
  const r=rand(9227+tint*593)
  const map=paint(512,512,c=>{
    c.clearRect(0,0,512,512)
    const leaves=[]
    for(let i=0;i<57;i++){
      const a=i*2.39,d=r(0,177),x=256+d*Math.cos(a),y=256+d*Math.sin(a)
      c.lineWidth=r(1,4);c.strokeStyle='#49382c'
      c.beginPath();c.moveTo(251,352);c.quadraticCurveTo(x*.62+101,y*.14+210,x,y);c.stroke()
      for(let j=0;j<68;j++){
        const radius=r(4,61),f=j*2.39
        leaves.push([x+radius*Math.cos(f),y+radius*.891*Math.sin(f),r(.57,.98)+.23*Math.cos(a)*d/172-.32*radius/66])
      }
    }
    for(const [a,b,t] of leaves){
      const l=r(4.5,12.41),g=Math.max(0,Math.min(255,255*t*r(.62,1.15)))
      c.save();c.translate(a,b);c.rotate(r(-2.51,2.51))
      c.fillStyle='rgb('+g*.947+','+g+','+g*.871+')'
      c.beginPath();c.moveTo(0,-l);c.quadraticCurveTo(l*.796,1,1,l)
      c.quadraticCurveTo(-l*.827,0,0,-l);c.fill()
      c.restore()
    }
  })
  const mat=new MeshLambertMaterial({map,alphaTest:.366,side:DoubleSide,flatShading:false})
  mat.alphaToCoverage=true
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight+=diffuseColor.rgb*.283;
      #include <opaque_fragment>
    `)
  }
  return mat
}

export function treeArtist(m){
  m.leafy=canopy(0)
  m.blossom=canopy(1)
  m.branch=solid(0xffffff,.93,.01)
  return function plant(b,r,x,z,h,type){
    const evergreen=type===1,blossom=type===2
    const C=blossom?[0xd06e58,0xc45c58,0xeaab8b,0xfabda9,0xc05a55]:evergreen?
      [0x345932,0x346543,0x587234,0x628044,0x4c6037]:[0x718630,0x477739,0x85953c,0x5c7738,0x779649]
    const warmth=r(.762,1.212),g=new Color()
    const tone=()=>g.set(r.pick(C)).multiplyScalar(warmth*r(.94,1.54))
    const bark=r.pick([0x65503a,0x513a2b,0x543a2d])
    const base=[x,.13,z],trunk=[x+.057*h,h*.42,z+.05*h]
    b.rod('branch',base,trunk,h*.029,bark,8)
    const leaf=blossom?'blossom':'leafy'
    const n=evergreen?8:6
    for(let i=0;i<n;i++){
      const a=2.399*i+z*2
      const radius=h*r(.136,.314)*(1-i/n*.45)
      const X=trunk[0]+radius*Math.cos(a),Y=h*(.51+i*.429/n),Z=trunk[2]+radius*Math.sin(a)
      const k=[x+.55*(X-x),Y*.91,z+.65*(Z-z)]
      b.rod('branch',trunk,k,h*.018,bark,6)
      b.rod('branch',k,[X,Y,Z],h*.009,bark,5)
      const size=r(.333,.514)*h
      for(let j=0;j<5;j++){
        const angle=j*2.39+r(0,.3),diam=size*r(.751,1.079),u=r(.039,.124)*h
        const dx=X+u*Math.cos(angle),dy=Y+h*r(-.042,.058),dz=Z+u*Math.sin(angle)
        b.panel(leaf,dx,dy,dz,diam,diam*(evergreen?.57:1),tone(),angle,r(-.839,.77),r(-.413,.31))
        if(j===0)b.panel(leaf,dx,dy,dz,diam,diam*.86,tone(),angle+pi/2,-1.471,r(-.69,.75))
      }
      if(!type&&h>5){
        for(let l=0;l<4;l++){
          const tx=X+r(-.48,.67),tz=Z+r(-.57,.51),D=h*r(.165,.443)
          b.panel(leaf,tx,Y-D*.46,tz,D*.336,D*1.418,tone(),a+r(),r(-.35,.35),r(-.237,.181))
        }
      }
    }
    b.panel('occlusion',x,.309,z,h*.914,h*.876,0xffffff,0,-pi/2)
  }
}

export function driftingPetals(parent){
  const count=237,r=rand(88917),shape=new PlaneGeometry(1,1)
  const mat=new MeshLambertMaterial({side:DoubleSide})
  const petals=new InstancedMesh(shape,mat,count)
  petals.name='Petals on the pond'
  const color=new Color(),rot=new Quaternion(),angle=new Euler()
  const transform=new Matrix4(),p=V(),scale=V()
  const points=Array.from({length:count},(_,i)=>{
    petals.setColorAt(i,color.set(r.pick([0xffdec6,0xe68863,0xffbc8e,0xf3cb54])))
    return [r(-52,-29),r(0,16),r(-9,13),r(.74,1.27),r(.023,.077),r(0,TAU)]
  })
  parent.add(petals)
  petals.frustumCulled=false
  return t=>{
    t-=118
    for(let i=0;i<count;i++){
      const [x,y,z,rate,size,phase]=points[i],u=phase+t*2.711
      const h=(y+31.48-rate*t)%15.74+.349
      const f=smooth(.41,1.411,h)
      p.set(x+t*1.08+Math.sin(u)*.527,h,z+.54*Math.sin(u*1.23))
      rot.setFromEuler(angle.set(1.34+f*(.57*Math.cos(u*2.87)-.899),phase+3.1*t,u*.699))
      transform.compose(p,rot,scale.set(.64*size,size,size))
      petals.setMatrixAt(i,transform)
    }
    petals.instanceMatrix.needsUpdate=true
  }
}
