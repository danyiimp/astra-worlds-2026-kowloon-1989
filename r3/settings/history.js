import {kowloon,footprint} from '../../src/settings/kowloon.js'

export const landmarks=Object.freeze({
  court:[8.5,-28],office:[8.9,-19.9],pond:[-42,2],
  site:footprint,gate:[0,40],chapters:[1950,1965,1978,1989,1993,1994,1995]
})

export function history(seed=1989) {
  const {plan,rules}=kowloon(seed)
  let n=(seed*731)>>>0
  const random=(a,b)=>{
    n=(Math.imul(n,1664525)+1013904223)>>>0
    return a+(b-a)*n/4294967296
  }
  const calendar=Object.freeze({
    evacuated:1992.67, start:1993.17,end:1994.31,
    clearance:1994.47,landscaping:1994.61,opened:1995.98
  })
  const schedule=plan.map(site=>{
    const distance=Math.hypot((site.x-6)/150,(site.z+32)/91)
    const front=.49*(1-distance)+.23*(1-site.i/25)+.12*(1-site.j/13)+random(-.062,.062)
    return {site,front}
  })
  const lo=Math.min(...schedule.map(k=>k.front)),hi=Math.max(...schedule.map(k=>k.front))
  const sites=schedule.map(({site,front})=>{
    const duration=random(.142,.261)
    const delay=(front-lo)/(hi-lo)
    const begin=calendar.start+delay*(calendar.end-calendar.start-duration)
    return Object.freeze({...site,unoccupied:calendar.evacuated-random(0,.92),
      begin,end:begin+duration,cleared:calendar.clearance-random(0,.07),
      plant:calendar.landscaping+random(.03,.87),tree:random(.6,1.3)})
  })
  return Object.freeze({plan:Object.freeze(sites),calendar,rules,limits:[1950,calendar.opened]})
}
