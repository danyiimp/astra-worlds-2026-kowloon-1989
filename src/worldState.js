import { Group, MathUtils, Vector3 } from 'three'

export const duration = 140
export const clamp = MathUtils.clamp
export const mix = MathUtils.lerp
export const smooth = (a,b,t) => MathUtils.smoothstep(t,a,b)
export const V = (x=0,y=0,z=0) => new Vector3(x,y,z)
export const pi = Math.PI
export const TAU = 2*pi
export const vector = p => p.isVector3 ? p : V(...p)
export const rand = seed => {
  let n = seed >>> 0
  const next = (a=0,b=1) => {
    n = (Math.imul(n,1664525) + 1013904223) >>> 0
    return a+(b-a)*n/4294967296
  }
  next.int = (a,b) => Math.floor(next(a,b+1))
  next.pick = values => values[next.int(0,values.length-1)]
  return next
}

export function createWorldState(scene) {
  const regions = {}
  for(const name of ['alley','shaft','roof','horizon','flight']){
    const group = new Group()
    group.name = name
    scene.add(group)
    regions[name] = group
  }
  const updates = []
  const state = {
    scene, regions, time:0, sun:0, air:0, hatch:0, exterior:0, free:false, captions:false, muted:false,
    lights:[], landmarks:new Map(), drips:[], leaks:[], plumes:[], shafts:[], exhausts:[],
    update(fn){ updates.push(fn) },
    mark(name,position){ this.landmarks.set(name,vector(position)) },
    setFrame(t,camera){
      this.time = t
      const {x,y,z} = camera.position
      this.exterior = this.free?smooth(.79,.995,Math.max(Math.abs(x)/105,Math.abs(z+22)/60)):0
      this.air = Math.max(this.exterior,smooth(1.7,9,y))
      this.sun = Math.max(this.exterior,smooth(36.8,41.25,y))
      this.hatch = smooth(37.8,40.6,y)*(1-smooth(40.9,42.55,y))*(1-this.exterior)
      regions.alley.visible = y<10 && x<11 && this.exterior<1
      regions.shaft.visible = this.exterior<1 && (y>2.4 || z< -13 || x>2) && (this.free || y<40 || z> -39.4)
      regions.roof.visible = y>24 || this.exterior>0
      regions.horizon.visible = y>5 || this.exterior>0
      regions.flight.visible = y>31 && t>97
      for(const fn of updates) fn(t,camera,state)
    }
  }
  return state
}
