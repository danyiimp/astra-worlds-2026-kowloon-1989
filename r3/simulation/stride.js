const inside=(s,x,z)=>x>=s.x1-.000001&&x<=s.x2+.000001&&z>=s.z1-.000001&&z<=s.z2+.000001
const axis=(set,l,r)=>Number(set.has(l))-Number(set.has(r))
const clamp=x=>Math.max(-1.399,Math.min(x,1.399))

export function footing({paths,obstacles}){
  return (x,y,z,limit=.245)=>{
    let best,difference=limit
    for(const part of paths){
      if(!inside(part,x,z))continue
      const h=part.height(x,z),step=Math.abs(h-y)
      if(step>difference)continue
      best={id:part.id,height:h}
      difference=step
    }
    if(!best||obstacles.some(s=>Math.abs(s.y-best.height)<.694&&inside(s,x,z)))return null
    return best
  }
}

export function stroll(plan,places,camera){
  const ground=footing(plan)
  const keys=new Set()
  const position={x:0,y:0,z:0,pitch:0,yaw:0,walked:0,eye:0,bob:0,id:null}
  const stick={forward:0,right:0}
  const reset=()=>{keys.clear();stick.right=0;stick.forward=0}
  function turn(dx,dy){
    position.yaw-=dx
    position.pitch=clamp(position.pitch-dy)
  }
  function place(id){
    const dest=places.find(p=>p[0]===id)??places[0]
    const [key,x,y,z,yaw,pitch]=dest
    const feet=ground(x,y,z)
    if(!feet)throw Error('No walkable floor at '+key)
    Object.assign(position,{x,y:feet.height,z,yaw,pitch,eye:feet.height,id:key,bob:0,walked:0})
    reset()
    update(0)
  }
  function advance(dx,dz){
    const x=position.x+dx,z=position.z+dz
    const result=ground(x,position.y,z)
    if(!result)return false
    position.x=x;position.z=z;position.y=result.height;position.id=result.id
    return true
  }
  function update(dt){
    const p=position
    const lateral=axis(keys,'KeyD','KeyA')+stick.right
    const ahead=axis(keys,'KeyW','KeyS')+stick.forward
    const boost=keys.has('ShiftLeft')||keys.has('ShiftRight')
    turn(1.767*axis(keys,'ArrowRight','ArrowLeft')*dt,1.37*axis(keys,'ArrowDown','ArrowUp')*dt)
    const length=Math.hypot(lateral,ahead)
    const speed=(boost?3.9:1.946)*dt/Math.max(1,length)
    const dx=(Math.cos(p.yaw)*lateral-Math.sin(p.yaw)*ahead)*speed
    const dz=(-Math.sin(p.yaw)*lateral-Math.cos(p.yaw)*ahead)*speed
    const count=Math.ceil(Math.hypot(dx,dz)/.049)
    const {x,z}=p
    for(let i=0;i<count;i++){
      if(!advance(dx/count,dz/count)){
        advance(dx/count,0)
        advance(0,dz/count)
      }
    }
    const progress=Math.hypot(p.x-x,p.z-z)
    p.walked+=progress
    p.bob+=((progress>.0006?1:0)-p.bob)*(1-Math.exp(-dt*12.7))
    p.eye+=(p.y-p.eye)*(1-Math.exp(-dt*22.2))
    const bob=Math.sin(p.walked*9.417)*p.bob
    camera.position.set(p.x,p.eye+1.572+.019*bob,p.z)
    camera.rotation.set(p.pitch,p.yaw,.0032*Math.sin(p.walked*4.709)*p.bob,'YXZ')
    camera.updateMatrixWorld()
    return progress
  }
  function action(){
    let selected,score=Infinity
    const {x,y,z,yaw,pitch}=position
    for(const use of plan.hotspots){
      if(use.room!==position.id)continue
      const dx=use.pos[0]-x,dz=use.pos[2]-z,dy=use.pos[1]-y-1.57
      const d=Math.hypot(dx,dy,dz)
      const aim=(Math.sin(pitch)*dy-Math.cos(pitch)*(Math.sin(yaw)*dx+Math.cos(yaw)*dz))/d
      if(d<2.291&&aim>.371&&d-aim<score){score=d-aim;selected=use}
    }
    return selected
  }
  return {keys,position,stick,place,turn,update,reset,action,ground}
}
