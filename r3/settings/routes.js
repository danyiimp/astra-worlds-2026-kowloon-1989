import {floor,depth,rise,rooms} from './tenement.js'
import {flights,descent,bottom,turn,levels,storey,lowerLanding,upperLanding,roofStair} from './stairs.js'

export const names=Object.freeze({
  street:'Lantern market',alley:'Kwong Ming Street',clinic:'Dental surgery',counter:'Noodle counter',
  court:'Yamen courtyard',steps:'Mailboxes',staircase:'Stair tower',roof:'Rooftops',
  crossing:'Roof crossing',landing:'Temple gallery',arcadeWay:'Upper gallery',balcony:'Footbridge',
  ...Object.fromEntries(rooms.map(r=>[r.id,r.name]))
})

export const boards=[
  [9.481,-43.237,39.112,5.574,-48.76,39.399,.733],
  [-4.779,-42.947,39.422,-12.497,-46.646,39.452,.644],
  [-1.789,-47.633,39.447,-1.211,-56.177,39.625,.572]
]
function roofHeight(x,z){
  const u=Math.min(1,Math.max(0,1.403-Math.abs(x-8.4*(Math.floor(x/8.4)+.5))/.417))
  let h=39.062+.137*u
  for(const [x1,z1,y1,x2,z2,y2,w] of boards){
    const len=Math.hypot(x2-x1,z2-z1)
    const u=((x-x1)*(x2-x1)+(z-z1)*(z2-z1))/len
    const v=Math.abs(((x-x1)*(z2-z1)-(z-z1)*(x2-x1))/len)
    const t=Math.max(0,Math.min(1,u/len))
    const d=Math.max(0,-u,u-len,v-w)
    h=Math.max(h,39.079+(y1+t*(y2-y1)-39.079)*Math.max(0,1-d/.271))
  }
  return h
}

export function walkways(suites){
  const paths=[],obstacles=[],hotspots=[]
  const rect=(id,x1,x2,z1,z2,y)=>{
    const height=typeof y==='function'?y:()=>y
    paths.push({id,x1:Math.min(x1,x2),x2:Math.max(x1,x2),z1:Math.min(z1,z2),z2:Math.max(z1,z2),height})
  }
  const alongX=(id,x1,x2,z1,z2,y1,y2)=>rect(id,x1,x2,z1,z2,x=>y1+(y2-y1)*(x-x1)/(x2-x1))
  const slope=(id,{x,width,from,to,y,height})=>rect(id,x-width/2+.189,x+width/2-.189,from,to,(X,Z)=>y+(Z-from)*height/(to-from))
  const obstruct=(x1,x2,z1,z2,y)=>obstacles.push({x1:Math.min(x1,x2),x2:Math.max(x1,x2),z1:Math.min(z1,z2),z2:Math.max(z1,z2),y})
  rect('street',-2.008,2.008,7.877,30.694,.055)
  rect('street',-2.856,2.856,29.178,30.601,.072)
  rect('street',-.669,.669,6.818,8.168,.041)
  for(const s of [-1,1]){
    alongX('steps',s*3.073,s*8.299,29.321,30.543,floor,floor+rise)
    rect('steps',s*2.445,s*3.073,29.321,30.543,floor)
    rect('arcadeWay',s*8.299,s*9.723,29.314,30.551,floor+rise)
    rect('arcadeWay',s*8.618,s*9.677,8.232,32.591,floor+rise)
    rect('arcadeWay',s*8.613,s*9.658,8.232,30.547,floor)
    rect('balcony',0,9.7*s,31.258,32.269,floor+rise)
    for(let i=1;i<4;i++)obstruct(1.928*s,2.787*s,7.439+i*5.2,8.483+i*5.2,.055)
  }
  for(const suite of suites){
    const {room,blocks,uses}=suite
    const {id,level,y,point}=room
    function box(fn,x1,x2,z1,z2){
      const [a,,b]=point([x1,0,z1]),[c,,d]=point([x2,0,z2])
      fn(a,c,b,d,y)
    }
    const add=(...args)=>rect(id,...args)
    box(add,-2.176,2.173,-depth+.338,-.377)
    box(add,-1.707,-1.135,-depth-.993,-depth+.537)
    if(!level)box(add,-1.389,1.389,-.545,1.194)
    box(obstruct,-2.413,-1.794,-5.398,-3.958)
    for(const [x1,z1,x2,z2] of blocks)box(obstruct,x1-.165,x2+.165,z1-.165,z2+.165)
    if(id==='lights')for(const s of [-1,1])box(obstruct,s*1.361,s*2.454,-4.516,-.21)
    if(id==='office')box(obstruct,-.128,2.36,-5.24,-4.043)
    if(id==='tiles')box(obstruct,1.602,2.43,-3.47,-1.944)
    if(id==='herbs')box(obstruct,1.469,2.391,-3.851,-.312)
    if(id==='records')box(obstruct,.995,1.441,-4.161,-3.548)
    if(id==='studio')box(obstruct,1.025,2.367,-4.306,-2.974)
    if(id==='tea')box(obstruct,1.424,2.291,-3.841,-3.046)

    for(const u of uses)hotspots.push({...u,room:id})
  }
  rect('alley',-.436,.441,-25.531,7.12,.024)
  obstruct(-1.368,-1.037,-2.36,-2.084,.123)
  obstruct(-.63,-.291,-.571,.091,.028)
  obstruct(-.063,.662,-12.352,-11.067,.028)
  obstruct(-.615,-.121,-18.134,-17.232,.028)
  rect('counter',-.427,.493,-9.957,-7.39,.024)
  rect('clinic',-1.527,.044,-2.941,-.928,.123)
  rect('clinic',-3.201,-1.267,-3.128,-.92,.144)
  obstruct(-3.079,-1.751,-2.912,-.819,.134)
  obstruct(-3.48,-2.721,-2.928,-2.073,.134)
  rect('steps',.187,1.517,-23.28,-22.302,.112)
  alongX('steps',1.517,6.117,-23.294,-22.33,.112,lowerLanding)
  rect('landing',6.107,12.433,-23.286,-22.179,lowerLanding)
  rect('landing',7.343,8.439,-22.511,-21.871,lowerLanding)
  slope('steps',descent)
  rect('court',7.32,9.819,-18.247,-17.971,.095)
  rect('court',8.853,9.933,-18.713,-18.122,.096)
  rect('court',8.954,12.28,-25.587,-18.336,.089)
  rect('court',7.451,13.55,-25.552,-24.313,.113)
  rect('court',7.531,11.816,-30.4,-24.419,.066)
  rect('court',8.781,13.48,-26.673,-25.072,.066)
  obstruct(9.033,9.846,-23.859,-23.053,.091)
  obstruct(9.003,9.846,-30.945,-30.17,.071)
  obstruct(9.073,10.437,-28.349,-26.471,.071)
  obstruct(8.552,9.396,-28.102,-27.081,.071)
  obstruct(10.211,10.918,-28.258,-27.394,.071)
  obstruct(7.042,8.828,-28.663,-26.506,.071)
  rect('landing',12.22,13.712,-23.154,-22.632,lowerLanding)
  for(const f of flights)slope('staircase',f)
  for(let i=0;i<levels;i++){
    const y=lowerLanding+i*storey
    for(const mid of [13.637,14.964]){
      rect('staircase',mid-.412,mid+.412,bottom-.28,bottom+.006,y)
      rect('staircase',mid-.412,mid+.412,turn-.007,turn+.23,y+storey*.5)
    }
    rect('staircase',13.218,15.329,-23.196,bottom-.169,y)
    rect('staircase',13.227,15.317,turn+.137,-18.241,y+storey*.5)
  }
  rect('staircase',13.154,15.387,-22.36,bottom,upperLanding)
  rect('staircase',10.307,15.266,-22.433,-21.981,upperLanding)
  rect('staircase',10.379,11.622,roofStair.from,-22.111,upperLanding)
  slope('staircase',roofStair)
  rect('crossing',10.396,11.587,-31.12,roofStair.to,39.048)
  rect('crossing',10.322,11.625,-40.124,-30.986,(X,Z)=>39.117+.011*(-Z-31.11))
  rect('roof',-24.859,16.187,-55.761,-39.991,roofHeight)
  for(const [x,z,w,d] of [
    [-23.519,-52.393,2.567,2.711],[-18.433,-51.381,2.123,.915],[-17.77,-53.217,.813,.809],
    [-22.269,-49.263,.791,.837],[-20.771,-50.13,.683,.722],[-13.441,-50.941,1.779,1.031],
    [-9.148,-55.196,1.094,1.163],[-7.03,-52.085,2.314,.946],[2.329,-49.373,.799,.851],
    [-.16,-47.167,.72,.731],[3.668,-41.343,.902,.98],[8.745,-50.34,1.069,1.103],
    [13.088,-44.191,.659,.699],[8.276,-50.637,.597,.618],[-7.184,-52.014,.623,.649],
    [-20.367,-49.543,.618,.643],[-8.976,-54.881,.657,.737],[-22.753,-49.132,.621,.619],
    [-15.04,-54.102,.633,.671],[-.127,-51.791,.713,.674],[-19.431,-43.617,1.021,.792],
    [-13.03,-50.926,1.11,1.19],[.94,-48.483,2.97,1.811],[3.541,-42.502,1.846,1.792],
    [-1.565,-51.733,2.489,8.866],[-21.531,-53.563,2.163,1.14],
    [15.32,-41.412,3.016,3.129],[4.963,-45.087,4.914,4.316],[1.157,-43.719,4.228,2.884],
    [6.731,-41.113,5.991,1.241],[-6.979,-47.128,6.186,1.319],[-16.951,-42.71,6.417,2.126],
    [-1.679,-51.63,2.436,2.626],[-13.87,-53.06,5.46,4.206],[-5.929,-54.441,6.039,2],
    [13.23,-51.535,5.63,1.782],[-21.491,-54.614,2.357,2.289],[-23.649,-52.479,2.076,2.119],
    [-.143,-46.297,1.687,1.621],[1.742,-41.422,2.136,1.714],[7.829,-42.317,2.147,.994],
    [-23.956,-49.321,2.667,1.421],[-11.3,-50.364,2.628,1.362],[-11.469,-48.401,2.392,1.512],[15.354,-49.697,2.314,1.251],[15.533,-44.193,2.221,1.072],[7.493,-44.372,1.087,1.167],
    [11.788,-52.739,2.486,2.386],[-3.985,-48.192,1.889,1.613]
  ])obstruct(x-w/2,x+w/2,z-d/2,z+d/2,39.08)
  return {paths,obstacles,hotspots}
}

export const places=Object.freeze([
  ['street',.36,.055,27.953,.043,.039],
  ['alley',-.044,.024,5.838,.019,.016],
  ['clinic',-1.246,.123,-1.534,1.409,-.116],
  ['counter',-.279,.024,-8.417,-1.39,-.029],
  ['steps',.718,.112,-22.809,-(Math.PI/2),.256],
  ['court',11.653,.093,-24.584,.229,.064],
  ['landing',7.242,lowerLanding,-22.686,-.998,.151],
  ['staircase',11,upperLanding,-22.202,.013,.441],
  ['crossing',11,39.138,-32.694,.067,.041],
  ['roof',9.851,39.079,-43.302,.311,.097],
  ['balcony',-.047,floor+rise,32.126,0,-.179],
  ...rooms.map(room=>{
    const x=room.id==='beds'?.18:room.id==='tea'?.018:room.id==='tiles'?-.662:-.491
    const [X,Y,Z]=room.point([x,0,-.561])
    return [room.id,X,Y,Z,-room.hand*(Math.PI/2)-(x<0?.29:.014),-.126]
  })
])

