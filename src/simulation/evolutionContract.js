function ramp(a,b,t){
  const u=Math.min(1,Math.max(0,(t-a)/(b-a)))
  return u*u*(3-2*u)
}

export function buildingLifecycle({storey,initialStorey,terrace,phases,footprint,floorEasing}){
  return (site,year)=>{
    const filled=site.occupied?1:ramp(site.infill,site.infill+phases.infill,year)
    const concrete=ramp(site.concrete,site.concrete+phases.concrete,year)
    const vertical=ramp(site.vertical,site.vertical+phases.vertical,year)
    const initial=(site.hut?1:site.early)*initialStorey
    const walkup=site.walkup*storey
    const linear=Math.min(site.height,initial*filled+(walkup-initial*filled)*concrete+(site.height-walkup)*vertical)
    const fraction=(linear/storey)%1
    const height=linear+floorEasing*(ramp(0,1,fraction)-fraction)*ramp(0,.3,linear)*(1-ramp(site.height-.7,site.height,linear))
    const variation=footprint.variation*site.variation
    return Object.freeze({
      id:site.id,x:site.x,z:site.z,height,
      coverage:Math.max(filled,concrete)*(footprint.initial+variation+footprint.walkup*concrete)+(footprint.extension-variation)*vertical,
      masonry:1-concrete,balcony:ramp(site.balconies,site.balconies+phases.balcony,year),
      signs:ramp(site.balconies+1,site.balconies+phases.balcony,year),
      overhang:ramp(terrace[0],terrace[1],year),
      cage:ramp(site.services,site.services+phases.cage,year),
      pipes:ramp(site.services+.5,site.services+phases.pipes,year),
      shack:ramp(site.shack,site.shack+phases.shack,year),
      tank:ramp(site.tank,site.tank+phases.tank,year),
      aerial:ramp(site.antenna,site.antenna+phases.aerial,year),
      gangway:ramp(site.bridge,site.bridge+phases.gangway,year),
      dust:Math.max(filled*(1-filled),concrete*(1-concrete),vertical*(1-vertical))*4
    })
  }
}

export function evolutionContract({plan,at,limits},initialYear){
  const [minimum,maximum]=limits
  if(!plan.every((site,i)=>site.id===i))throw new Error('Sites require stable sequential IDs')
  function boundedYear(value){
    if(!Number.isFinite(value))throw new TypeError('Expected a finite year')
    return Math.max(minimum,Math.min(maximum,value))
  }
  let year=boundedYear(initialYear)
  const subscribers=new Set()
  const lots=plan.map(site=>at(site,year))
  const snapshot=()=>Object.freeze({type:'mount',year,plan,lots:Object.freeze(lots.slice())})
  function onMutation(listener){
    if(typeof listener!=='function')throw new TypeError('Expected a mutation listener')
    subscribers.add(listener)
    return ()=>subscribers.delete(listener)
  }
  function mountScene(scene){
    scene.mount(snapshot())
    return onMutation(event=>scene.diff(event))
  }
  function seekTimeline(next){
    const fromYear=year
    next=boundedYear(next)
    if(next===fromYear)return null
    const changes=[]
    for(const site of plan){
      const prior=lots[site.id]
      const value=at(site,next)
      for(const field in prior)if(prior[field]!==value[field]){
        changes.push(value)
        lots[site.id]=value
        break
      }
    }
    year=next
    const event=Object.freeze({type:'diff',fromYear,year,lots:Object.freeze(changes)})
    for(const listener of subscribers)listener(event)
    return event
  }
  function step(dt,speed=1){
    if(!Number.isFinite(dt)||dt<0||!Number.isFinite(speed))throw new RangeError('Expected elapsed seconds and years per second')
    return seekTimeline(year+dt*speed)
  }
  return Object.freeze({step,seekTimeline,onMutation,mountScene,snapshot,get year(){return year}})
}
