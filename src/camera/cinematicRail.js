import { CatmullRomCurve3, Euler } from 'three'
import { V, clamp, smooth } from '../worldState.js'

const shots=[
  [0, .132,.358,6.82, -.071,.741,.034,57, -.018],
  [4, -.101,.593,4.52, -.042,1.386,-.632,65, -.009],
  [8, -.078,1.126,2.218, -.052,1.698,-2.613,66,.005],
  [11,.081,1.421,.312, -.107,1.411,-2.977,66,.014],
  [13.5,-.093,1.432,-1.157, -2.569,1.341,-2.41,66,.01],
  [15,.031,1.442,-2.02, -2.516,1.282,-2.31,65,.007],
  [17,.271,1.458,-3.213, -.237,1.472,-6.86,64,.009],
  [21,.047,1.363,-5.459, .153,1.314,-10.141,62,.006],
  [24,-.084,1.61,-7.276, 1.469,1.45,-9.327,65,-.01],
  [25.65,-.047,1.87,-8.332, 1.828,1.496,-8.818,64,-.018],
  [26.65,-.039,1.845,-8.924, 1.865,1.488,-9.615,64,-.012],
  [29,-.204,1.501,-10.173, .061,1.571,-14.116,65,-.005],
  [33,-.177,1.266,-12.735, -.112,1.661,-17,64,.01],
  [36,.107,1.371,-14.62, -.382,1.698,-18.95,63,.012],
  [38,.219,1.48,-15.907, .164,1.89,-20.127,64,.009],
  [41,.191,1.484,-17.871, .077,1.452,-22.67,64,0],
  [45,-.172,1.471,-20.347, .292,1.467,-24.72,65,-.018],
  [48,-.17,1.567,-21.996, 1.931,1.682,-23.419,65,-.012],
  [50,.703,1.568,-22.793, 4.323,2.72,-22.959,65,.002],
  [51,1.341,1.709,-22.818, 5.079,3.051,-22.869,65,0],
  [53,2.692,2.442,-22.724,5.27,3.806,-22.914,65,-.018],
  [55,4.138,3.408,-22.857,7.497,4.671,-23.339,65,-.009],
  [57.5,5.932,4.609,-22.903,10.56,5.282,-23.781,64,0],
  [60,7.402,5.617,-22.024,12.433,5.522,-26.097,65,.02],
  [62.5,8.492,7.37,-21.178,11.957,4.108,-28.646,70,.027],
  [65.5,10.348,10.961,-21.297,11.583,3.753,-29.166,71,.018],
  [68,11.942,14.091,-21.713,11.297,3.419,-29.936,68,-.016],
  [70.5,12.98,17.465,-22.254,10.126,12.093,-29.478,68,-.032],
  [73.5,13.139,21.948,-23.506,10.056,33.461,-27.531,68,-.027],
  [76,12.649,25.527,-24.12,12.228,38.979,-28.569,68,.017],
  [78,11.183,28.459,-25.846,15.487,35.831,-27.881,66,.049],
  [80,9.79,31.277,-22.825,15.159,33.557,-22.697,66,.038],
  [82,9.482,33.779,-19.937,14.466,35.523,-20.264,64,.009],
  [84.25,10.593,36.052,-20.319,11.209,36.873,-24.326,64,-.018],
  [86,11.022,36.444,-23.013,11.225,38.690,-27.459,63,-.006],
  [88,10.969,38.418,-26.51,10.973,40.248,-30.581,62,0],
  [90,11.025,40.552,-30.137,10.769,40.949,-35.644,62,.004],
  [91.5,10.818,40.728,-32.691,9.893,41.406,-42.101,62,.009],
  [94,10.781,41.156,-36.892,7.43,41.831,-49.932,60,.014],
  [97,9.918,41.417,-40.842,3.78,41.692,-54.691,57,.017],
  [100,7.983,42.291,-43.148,-.024,41.862,-58.327,56,.011],
  [103,4.319,43.424,-45.214,-4.315,41.527,-63.778,53,.003],
  [107,-1.087,44.446,-46.083,-5.124,41.273,-66.615,50,-.008],
  [111,-6.57,44.836,-46.087,-7.411,42.646,-65.531,49,-.007],
  [114,-10.761,44.493,-45.347,-10.287,45.21,-65.932,48,.003],
  [117,-13.804,44.298,-44.671,-12.799,47.298,-65.132,46,.009],
  [120,-16.029,44.144,-44.152,-14.655,48.633,-65.947,44,.012],
  [123,-17.648,43.89,-43.719,-18.919,50.946,-65.638,54,.014],
  [126,-18.611,43.628,-43.426,-26.883,55.268,-62.889,65,.021],
  [128,-19.167,43.493,-43.171,-34.613,57.772,-58.711,71,.025],
  [129.5,-19.382,43.49,-43.14,-38.471,55.957,-53.97,66,.028],
  [131,-19.437,43.492,-43.11,-40.986,51.371,-48.041,59,.021],
  [132.5,-19.401,43.594,-43.083,-41.116,49.368,-45.616,54,.008],
  [135,-19.418,43.813,-43.013,-42.496,46.916,-43.078,51,-.003],
  [140,-19.429,43.891,-43.117,-42.236,45.731,-41.646,50,0]
]

const pos=new CatmullRomCurve3(shots.map(s=>V(...s.slice(1,4))),false,'catmullrom',.47)

function parameter(t){
  t=clamp(t,0,shots.at(-1)[0])
  let i=0
  while(i<shots.length-2&&t>shots[i+1][0])i++
  const a=shots[i],b=shots[i+1],f=(t-a[0])/(b[0]-a[0])
  const dt=b[0]-a[0]
  const v0=i?2*dt/(b[0]-shots[i-1][0]):1
  const v1=i<shots.length-2?2*dt/(shots[i+2][0]-a[0]):1
  const fraction=f*(v0+f*(3-2*v0-v1+f*(v0+v1-2)))
  return (i+fraction)/(shots.length-1)
}

export const observerAt=t=>pos.getPoint(parameter(t))

export function createRail(camera,canvas){
  const center=new CatmullRomCurve3(shots.map(s=>V(...s.slice(4,7))),false,'catmullrom',.43)
  const euler=new Euler(0,0,0,'YXZ'),keys=new Set()
  let dragging=false,free=false,orbit=false,orbitRange=4
  const pivot=V(),heading=V()
  const look=V(),direction=V(),anchor=V()
  const optics=new CatmullRomCurve3(shots.map(s=>V(s[7],s[8],0)),false,'catmullrom',.42)
  const lens=V()
  function frame(t){
    const u=parameter(t)
    pos.getPoint(u,camera.position)
    const distance=center.getPoint(u,look).distanceTo(camera.position)
    const damp=.827*(1-smooth(86,89,t))+.076
    look.set(0,0,0)
    for(let i=-8;i<=8;i++){
      const sample=parameter(t+i*.213*damp)
      center.getPoint(sample,direction)
      pos.getPoint(sample,anchor)
      direction.sub(anchor).normalize()
      look.addScaledVector(direction,Math.exp(-i*i*.046))
    }
    look.setLength(distance).add(camera.position)
    camera.position.y+=.012*Math.sin(1.81*t)+.0045*Math.sin(4.241*t)
    camera.position.x+=.014*Math.sin(1.09*t+.22)
    look.x+=.023*Math.cos(.92*t)
    look.y+=.027*Math.sin(t*1.684)
    camera.lookAt(look)
    optics.getPoint(u,lens)
    camera.rotateZ(lens.y+.0029*Math.sin(t*1.472))
    camera.fov=lens.x
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!free)return
    orbit=e.button===2||e.altKey
    if(orbit)pivot.copy(camera.position).addScaledVector(camera.getWorldDirection(heading),orbitRange)
    dragging=true;canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('contextmenu',e=>{if(free)e.preventDefault()})
  canvas.addEventListener('pointermove',e=>{
    if(!dragging||!free)return
    euler.y-=e.movementX*.003
    euler.x=clamp(euler.x-e.movementY*.003,-1.54,1.54)
    camera.quaternion.setFromEuler(euler)
    if(orbit)camera.position.copy(pivot).addScaledVector(camera.getWorldDirection(heading),-orbitRange)
  })
  const release=()=>{dragging=false;orbit=false}
  canvas.addEventListener('pointerup',release)
  canvas.addEventListener('pointercancel',release)
  canvas.addEventListener('wheel',e=>{
    if(!free)return
    const zoom=clamp(e.deltaY*.008,-3,3)
    if(orbit){
      orbitRange=clamp(orbitRange+zoom,.26,74)
      camera.position.copy(pivot).addScaledVector(camera.getWorldDirection(heading),-orbitRange)
    }else camera.translateZ(zoom)
  })
  window.addEventListener('keydown',e=>keys.add(e.code))
  window.addEventListener('keyup',e=>keys.delete(e.code))
  window.addEventListener('blur',()=>{keys.clear();dragging=false})
  return {
    frame,
    setFree(active){
      free=active;release();keys.clear()
      if(free){ euler.setFromQuaternion(camera.quaternion);euler.z=0 }
    },
    fly(dt){
      if(orbit){camera.updateMatrixWorld();return}
      const speed=(keys.has('ShiftLeft')?9:2.8)*dt
      const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
      camera.translateX(axis('KeyD','KeyA')*speed)
      camera.translateZ(axis('KeyS','KeyW')*speed)
      camera.position.y+=axis('Space','ControlLeft')*speed
      camera.updateMatrixWorld()
    }
  }
}
