export const lowerLanding=3.094
export const upperLanding=34.837
export const levels=11
export const storey=(upperLanding-lowerLanding)/levels
export const bottom=-21.572
export const turn=-19.412
export const flights=Object.freeze(Array.from({length:levels*2},(_,i)=>{
  const outbound=i%2===0
  return Object.freeze({x:outbound?13.637:14.964,
    from:outbound?bottom:turn,to:outbound?turn:bottom,
    y:lowerLanding+i*.5*storey,height:storey*.5,width:1.291,count:8})
}))
export const descent=Object.freeze({x:7.904,from:-21.882,to:-18.088,y:lowerLanding,height:.101-lowerLanding,width:1.593,count:17})
export const roofStair=Object.freeze({x:11,from:-23.772,to:-29.514,y:upperLanding,height:4.163,width:1.886,count:22})
