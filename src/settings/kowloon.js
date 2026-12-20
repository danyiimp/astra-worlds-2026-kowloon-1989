export const eras = Object.freeze([1950,1965,1978,1989])
export const footprint = Object.freeze({
  west:-105, east:105, south:38, north:38-26000/210, columns:26, rows:14
})

const rules=Object.freeze({
  initialStorey:2.92,storey:2.94,terrace:[1965,1978],
  phases:Object.freeze({infill:2.6,concrete:4.4,vertical:4.4,balcony:2,cage:2.4,pipes:3,shack:3,tank:3.46,aerial:2.35,gangway:2}),
  footprint:Object.freeze({initial:.62,variation:.16,walkup:.14,extension:.2}),
  floorEasing:.68
})

function layout(seed){
  let r=seed>>>0
  const next=()=>((r=(Math.imul(r,1664525)+1013904223)>>>0)/4294967296)
  const {west,east,south,north,columns,rows}=footprint
  const sites=[]
  const edges=Array.from({length:columns+1},(_,i)=>west+(east-west)*i/columns+(i%13===0?0:(next()-.5)*1.57))
  const streets=Array.from({length:rows+1},(_,i)=>north+(south-north)*i/rows+([0,5,8,14].includes(i)?0:(next()-.5)*1.45))
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
    if(i>=12&&i<=15&&j>=5&&j<=7)continue
    const x=(edges[i]+edges[i+1])/2,z=(streets[j]+streets[j+1])/2
    const w=edges[i+1]-edges[i],d=streets[j+1]-streets[j]
    const path=(i===12||i===13)&&j>=8
    const district=(Math.sin(x*.057+z*.035)+Math.cos(z*.126-x*.031)+2)*.25
    const cluster=next()*.51+district*.49
    const urban=next()*.55+(1-district)*.45
    const age=next(),occupied=next()>.29||Math.hypot(x-8,z+28)<41
    const tier=next()
    const stories=tier<.06?8:tier<.16?10:tier<.32?11:tier<.48?12:tier<.74?13:14
    const height=stories*rules.storey+(next()-.5)*.24
    const peak=next()*.78+age*.22
    const early=next()>.21?2:3
    sites.push(Object.freeze({
      id:sites.length,i,j,x,z,w,d,path,stories,height,early,occupied,
      hut:next()>.49,walkup:4+Math.floor(next()*4),
      infill:1950+next()*5.4,concrete:1955+cluster*8.2,vertical:1964.5+urban*9.5,
      balconies:1957+next()*6,services:1967+cluster*7.9,
      shack:1978+peak*6.7,tank:1978+age*7,antenna:1979+next()*7.65,
      bridge:1980+urban*7,variation:next()
    }))
  }
  return Object.freeze(sites)
}

export function kowloon(seed=1989){
  if(!Number.isInteger(seed))throw new TypeError('Expected an integer seed')
  return Object.freeze({plan:layout(seed),rules,limits:Object.freeze([eras[0],eras.at(-1)])})
}
