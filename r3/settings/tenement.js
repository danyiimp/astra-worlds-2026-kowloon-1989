export const pitch=5.2
export const rise=3.24
export const width=2.95
export const depth=5.32
export const floor=.08

const west=[
  ['herbs','Herbalist','廣安藥行','HERBALIST','jadePaper',0xbdc7a6,0xffbb65],
  ['salon','Barber shop','光明理髮','BARBER','red',0x87aca0,0xecfff8],
  ['fish','Goldfish shop','金魚水族','GOLDFISH','azure',0x92bcc2,0x6dedea],
  ['lights','Lantern maker','永興燈籠','LANTERNS','cinnabar',0xce9462,0xff9949],
  ['home','Family flat','陳宅','101','pearl',0xb7af8c,0xffba70],
  ['sewing','Sewing room','永新製衣','102','jadePaper',0x96a99b,0xffe6ad],
  ['tiles','Mahjong room','富貴麻雀','103','red',0x506651,0xffb779],
  ['office','Back office','順利行','104','gold',0x8e6345,0xffb66b]
]
const east=[
  ['arcade','Arcade','金龍遊戲','ARCADE','pink',0x643550,0x967aff],
  ['bakery','Bakery','大華餅家','BAKERY','gold',0xe8cda3,0xffca7e],
  ['repair','Radio repair','聲記電器','RADIO','jade',0x97aaa1,0x8bdace],
  ['tea','Tea house','龍津茶室','TEA HOUSE','cinnabar',0xba785b,0xffac54],
  ['beds','Lodging house','長樂居','105','pearl',0xa2b9ae,0xc3dfe2],
  ['photo','Darkroom','麗影沖印','106','cinnabar',0x9e7569,0xff2a1a],
  ['records','Record library','飛聲唱片','107','jade',0x778588,0xc88652],
  ['studio','Ink studio','文墨堂','108','ivory',0xe4c89e,0xffcf86]
]
export const rooms=Object.freeze([west,east].flatMap((side,i)=>side.map(([id,name,han,latin,theme,tint,lamp],index)=>{
  const hand=i===0?-1:1,level=Math.floor(index/4),bay=index%4
  const y=level*rise+floor,z=10.4+pitch*bay
  const point=([a,b,c])=>[hand*(width-c),y+b,z+hand*a]
  const local=([a,b,c])=>[hand*(c-z),b-y,width-hand*a]
  return Object.freeze({id,index,name,han,latin,theme,tint,lamp,hand,level,bay,y,z,point,local,angle:-hand*Math.PI/2})
})))
export const roomById=id=>rooms.find(r=>r.id===id)
export function roomView(id,pose){
  const room=roomById(id)
  return [...room.point(pose.slice(0,3)),...room.point(pose.slice(3,6)),...pose.slice(6)]
}
