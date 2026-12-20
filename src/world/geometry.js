import {
  BoxGeometry, PlaneGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, TubeGeometry,
  CatmullRomCurve3, BufferGeometry, BufferAttribute, Float32BufferAttribute, Color, Matrix4, Quaternion, Euler, Mesh,
  InstancedMesh, Group, DoubleSide, MeshStandardMaterial, MeshBasicMaterial
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { V, vector, pi, TAU } from '../worldState.js'

const up = V(0,1,0)
const unitBox = new BoxGeometry()
const unitPlane = new PlaneGeometry()
const spheres = new Map(), tubes = new Map(), rings = new Map(), tapers = new Map()
const identity = new Quaternion()
const white = new Color()
const dimension = V()
const rotation = new Quaternion()
const transform = new Matrix4()
const shade = new Color()
const euler = new Euler()
const scaleOne = V(1,1,1)

function cached(cache, key, build) {
  if(!cache.has(key)) cache.set(key,build())
  return cache.get(key)
}

export function group(parent, position=[0,0,0], angles=[0,0,0]){
  const g = new Group()
  g.position.copy(vector(position))
  g.rotation.set(...angles)
  parent.add(g)
  return g
}

export function basic(color, power=1, extra={}){
  return new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power), ...extra })
}

export function solid(color, roughness=.78, metalness=.05, extra={}){
  return new MeshStandardMaterial({color,roughness,metalness,...extra})
}

export function mesh(parent,geo,mat,position=[0,0,0],angles=[0,0,0],shadow=true){
  const obj = new Mesh(geo,mat)
  obj.position.copy(vector(position))
  obj.rotation.set(...angles)
  obj.castShadow = shadow && !mat.transparent && !mat.isMeshBasicMaterial
  obj.receiveShadow = !mat.isMeshBasicMaterial
  parent.add(obj)
  return obj
}

export function face(parent,mat,x,y,z,w,h,ry=0,rx=0,rz=0){
  const obj = mesh(parent,unitPlane,mat,[x,y,z],[rx,ry,rz],false)
  obj.scale.set(w,h,1)
  return obj
}

function orient(rot){
  if(!rot) return identity
  if(rot.isQuaternion) return rot
  return rotation.setFromEuler(euler.set(...rot))
}

function instanceBatch(g,mat,instances,shadow){
  const m = new InstancedMesh(g,mat,instances.length)
  for(let i=0;i<instances.length;i++){
    const [matrix,tint] = instances[i]
    m.setMatrixAt(i,matrix)
    m.setColorAt(i,tint)
  }
  m.castShadow = shadow
  m.receiveShadow = true
  m.computeBoundingSphere()
  return m
}

export class Batch {
  constructor(parent, materials, name='detail', shadows=true){
    this.parent=parent
    this.materials=materials
    this.name=name
    this.shadows=shadows
    this.parts=new Map()
    this.local=new Matrix4()
  }
  frame(pos,angles,draw){
    const was=this.local
    this.local=was.clone().multiply(transform.compose(vector(pos),orient(angles),scaleOne))
    draw(this)
    this.local=was
  }
  put(geo,mat,pos,size,rot,tint=white){
    const m=typeof mat==='string' ? this.materials[mat] : mat
    if(!m) throw Error('Unknown material '+mat)
    if(!this.parts.has(m)) this.parts.set(m,[])
    const list=this.parts.get(m)
    const matrix = new Matrix4().compose(vector(pos),orient(rot),vector(size)).premultiply(this.local)
    list.push([matrix,shade.set(tint).clone(),geo])
  }
  box(m,x,y,z,w,h,d,c,rot){this.put(unitBox,m,[x,y,z],[w,h,d],rot,c)}
  rounded(m,x,y,z,w,h,d,r,c,rot,segments=2){
    this.put(new RoundedBoxGeometry(w,h,d,segments,r),m,[x,y,z],scaleOne,rot,c)
  }
  panel(m,x,y,z,w,h,c,ry=0,rx=0,rz=0){this.put(unitPlane,m,[x,y,z],[w,h,1],[rx,ry,rz],c)}
  ball(m,x,y,z,w,h,d,c,rot,n=12){
    const g=cached(spheres,n,()=>new SphereGeometry(.5,n,Math.max(5,n>>1)))
    this.put(g,m,[x,y,z],[w,h,d],rot,c)
  }
  cyl(m,x,y,z,r,h,c,rot,n=12,bottom=r){
    const ratio = bottom/r
    const g = ratio===1 ? cached(tubes,n,()=>new CylinderGeometry(1,1,1,n)) :
      cached(tapers,n+':'+ratio,()=>new CylinderGeometry(1,ratio,1,n))
    this.put(g,m,[x,y,z],[r,h,r],rot,c)
  }
  ring(m,x,y,z,r,t,c,rot,n=20){
    const g=cached(rings,[r,t,n].join(),()=>new TorusGeometry(r,t,6,n))
    this.put(g,m,[x,y,z],scaleOne,rot,c)
  }
  rod(m,a,b,r,c,n=8){
    a=vector(a); b=vector(b)
    const dir=V().subVectors(b,a)
    const length=dir.length()
    if(length<.0001) return
    const mid=V().addVectors(a,b).multiplyScalar(.5)
    rotation.setFromUnitVectors(up,dir.normalize())
    this.cyl(m,mid.x,mid.y,mid.z,r,length,c,rotation,n)
  }
  beam(m,a,b,w,d,c){
    a=vector(a); b=vector(b)
    const dir=V().subVectors(b,a)
    const length=dir.length()
    if(length<.0001) return
    const mid=V().addVectors(a,b).multiplyScalar(.5)
    rotation.setFromUnitVectors(up,dir.normalize())
    this.box(m,mid.x,mid.y,mid.z,w,length,d,c,rotation)
  }
  curve(m,points,r,c,segments=12,sides=6){
    const curve=new CatmullRomCurve3(points.map(vector))
    this.put(new TubeGeometry(curve,segments,r,sides,false),m,[0,0,0],scaleOne,null,c)
    return curve
  }
  sag(m,a,b,dip,r,c,segments=12){
    a=vector(a); b=vector(b)
    return this.curve(m,[0,.25,.5,.75,1].map(t=>{
      const p=a.clone().lerp(b,t)
      p.y-=dip*4*t*(1-t)
      return p
    }),r,c,segments,5)
  }
  finish(){
    for(const [mat,parts] of this.parts){
      const shadow=this.shadows && !mat.transparent && !mat.isMeshBasicMaterial
      if(!mat.userData.scale){
        const byShape=new Map()
        for(const part of parts){
          if(!byShape.has(part[2]))byShape.set(part[2],[])
          byShape.get(part[2]).push(part)
        }
        for(const [geo,list] of byShape) if(list.length>14){
          const inst=instanceBatch(geo,mat,list,shadow)
          inst.name=this.name
          this.parent.add(inst)
          for(const p of list)p[2]=null
        }
      }
      const merged=parts.filter(p=>p[2])
      if(!merged.length)continue
      const geo=merge(merged,mat.userData.scale)
      const material=mat.userData.vertexVariant ?? mat.clone()
      material.vertexColors=true
      material.onBeforeCompile=mat.onBeforeCompile
      material.customProgramCacheKey=mat.customProgramCacheKey
      mat.userData.vertexVariant=material
      const obj=mesh(this.parent,geo,material,[0,0,0],[0,0,0],shadow)
      obj.name=this.name
    }
    this.parts.clear()
  }
}

function merge(parts,uvScale){
  let count=0,length=0
  for(const [,,g] of parts){
    count+=g.attributes.position.count
    length+=g.index ? g.index.count : g.attributes.position.count
  }
  const pos=new Float32Array(count*3),norm=new Float32Array(count*3)
  const col=new Float32Array(count*3),uv=new Float32Array(count*2)
  const index=new (count>65535 ? Uint32Array : Uint16Array)(length)
  let start=0,ii=0
  const p=V(),n=V()
  for(const [matrix,color,g] of parts){
    const a=g.attributes
    dimension.setFromMatrixScale(matrix)
    const normalTransform=transform.copy(matrix).invert().transpose()
    for(let i=0;i<a.position.count;i++){
      const k=start+i
      p.fromBufferAttribute(a.position,i).applyMatrix4(matrix).toArray(pos,k*3)
      n.fromBufferAttribute(a.normal,i).transformDirection(normalTransform).toArray(norm,k*3)
      color.toArray(col,k*3)
      if(uvScale && (g===unitBox || g===unitPlane)){
        const axis=g===unitPlane ? 2 : Math.floor(i/8)
        const w=axis===0?dimension.z:dimension.x, h=axis===1?dimension.z:dimension.y
        uv[k*2]=a.uv.getX(i)*w/uvScale[0]+(uvScale[2]?0:matrix.elements[12]*.48+matrix.elements[14]*.35)
        uv[k*2+1]=a.uv.getY(i)*h/uvScale[1]+(uvScale[2]?0:matrix.elements[13]*.3)
      }else{
        uv[k*2]=a.uv.getX(i)
        uv[k*2+1]=a.uv.getY(i)
      }
    }
    if(g.index){
      for(const i of g.index.array)index[ii++]=start+i
    }else{
      for(let i=0;i<a.position.count;i++)index[ii++]=start+i
    }
    start+=a.position.count
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(pos,3))
  geo.setAttribute('normal',new Float32BufferAttribute(norm,3))
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geo.setAttribute('color',new Float32BufferAttribute(col,3))
  geo.setIndex(new BufferAttribute(index,1))
  geo.computeBoundingSphere()
  return geo
}

export { DoubleSide, pi, TAU }
