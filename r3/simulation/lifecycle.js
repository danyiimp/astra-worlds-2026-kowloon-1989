import {buildingLifecycle,evolutionContract} from '../../src/simulation/evolutionContract.js'

const unit=x=>Math.min(1,Math.max(0,x))
function ramp(a,b,t){
  const u=unit((t-a)/(b-a))
  return u*u*(3-2*u)
}

export function redevelopment({plan,rules,calendar,limits},year){
  const rise=buildingLifecycle(rules)
  const developed=plan.map(site=>rise(site,calendar.evacuated))
  function at(site,t){
    const base=t<calendar.evacuated?rise(site,t):developed[site.id]
    const vacant=ramp(site.unoccupied-.75,site.unoccupied,t)
    const demolition=unit((t-site.begin)/(site.end-site.begin))
    const strip=1-ramp(site.begin-.055,site.begin+.02,t)
    const courses=demolition*site.stories
    const broken=Math.floor(courses)+ramp(.36,.98,courses%1)
    const height=base.height*(1-broken/site.stories)
    const rubble=ramp(0,.47,demolition)*(1-ramp(site.end,site.cleared,t))
    const dust=ramp(0,.2,demolition)*(1-ramp(.79,1,demolition))
    const garden=ramp(site.plant,calendar.opened,t)
    return Object.freeze({...base,height,coverage:base.coverage*Number(height>.01),
      tank:base.tank*strip,aerial:base.aerial*strip,shack:base.shack*strip,
      gangway:base.gangway*strip,signs:base.signs*(1-vacant),
      cage:base.cage*strip,demolition,vacant,dust:Math.max(base.dust,dust),rubble,garden})
  }
  return evolutionContract({plan,limits,at},year)
}
