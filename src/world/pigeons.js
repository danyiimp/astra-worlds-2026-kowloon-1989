import { BufferGeometry, Float32BufferAttribute, DoubleSide } from 'three'
import { rand, pi, TAU, smooth, V } from '../worldState.js'
import { basic, mesh, group, Batch } from './geometry.js'

function primaries(s){
  const pos=[
    .031*s,0,.099, .112*s,.047,.081, .243*s,.084,.093, .364*s,.122,.008,
    .259*s,.047,-.048, .156*s,.017,-.081, .048*s,-.012,-.072
  ]
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(pos,3))
  geo.setIndex([0,1,6,6,1,5,5,1,2,2,4,5,2,3,4])
  geo.computeVertexNormals()
  return geo
}

export function buildFlock(state,m){
  const rng=rand(1991)
  const wings=[primaries(-1),primaries(1)]
  const mat=basic(0x261d1e,1,{side:DoubleSide})
  const flock=group(state.regions.roof)
  const birds=[]
  for(let i=0;i<22;i++){
    const root=group(flock)
    const b=new Batch(root,m,'pigeon',false)
    b.ball(mat,0,0,.011,.106,.106,.271,0xffffff,null,7)
    b.ball(mat,0,.022,.153,.072,.077,.087,0xffffff,null,7)
    b.box(mat,0,0,-.139,.094,.021,.124,0xffffff,[.188,0,0])
    b.finish()
    const pair=wings.map(g=>mesh(root,g,mat,[0,0,0],[0,0,0],false))
    const offset=V(rng(-4.3,4.7),rng(-1.41,1.937),rng(-3.144,3.126))
    const speed=rng(.891,1.08)
    const phase=rng(0,TAU)
    birds.push({root,pair,offset,speed,phase})
  }
  state.update(t=>{
    flock.visible=t>90&&t<119
    if(!flock.visible)return
    for(const {root,pair,offset,speed,phase} of birds){
      const f=(t-102.26)*speed
      const a=f*.47+phase
      const X=-11.457+f*6.66+offset.x*1.49
      const Y=48.684+offset.y+.621*Math.sin(a)+2.73*Math.sin(f*.34)
      const Z=-73.679+offset.z*1.612+6.206*Math.sin(f*.311)+Math.sin(a)
      root.position.set(X,Y,Z)
      root.rotation.set(-.102*Math.cos(a),pi*.5-.24*Math.cos(f*.311),.252*Math.sin(a),'YXZ')
      const flap=Math.sin(phase+t*25.961*speed)*.92*smooth(-.79,.168,Math.cos(a*2.381))
      pair[0].rotation.z=-flap;pair[1].rotation.z=flap
    }
  })
}
