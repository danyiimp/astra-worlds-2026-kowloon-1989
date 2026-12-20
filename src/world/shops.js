import { Batch, face, solid, group } from './geometry.js'
import { paint } from './textures.js'
import { light } from '../lighting/lightingRig.js'
import { pi, TAU, rand } from '../worldState.js'
import { print } from './signage.js'
import { garment, kitchenPortrait } from './residents.js'

const font='"Kaiti TC","Songti TC","Noto Serif CJK TC","PingFang TC",serif'
const fonts='"PingFang TC","Noto Sans CJK TC",sans-serif'

function wallArt(b,map,x,y,z,w,h,angle,frame=0x5c4832){
  b.box('wood',x,y,z,w+.043,h+.049,.032,frame,[0,angle,0])
  face(b.parent,solid(0xfffcf6,.63,0,{map}),x+Math.sin(angle)*.018,y,z+Math.cos(angle)*.018,w,h,angle)
}

function toothChart(){
  return paint(512,704,(ctx,w,h)=>{
    ctx.fillStyle='#ded9b9'
    ctx.fillRect(0,0,w,h)
    ctx.lineWidth=5
    ctx.strokeStyle='#676750'
    ctx.strokeRect(13,13,w-26,h-26)
    ctx.fillStyle='#9b231c'
    ctx.textAlign='center'
    ctx.font='900 48px '+font
    ctx.fillText('牙 齒 保 健',256,81)
    ctx.font='bold 17px Georgia,serif'
    ctx.fillStyle='#2d483b'
    ctx.fillText('O R A L    H Y G I E N E',256,118)
    ctx.fillRect(33,137,446,4)
    for(const s of [-1,1]){
      ctx.save()
      ctx.translate(256,351)
      ctx.scale(1,s)
      ctx.beginPath()
      ctx.ellipse(0,17,163,148,0,0,pi)
      ctx.ellipse(0,17,103,84,0,pi,0,true)
      ctx.closePath()
      ctx.fillStyle='#9b4e45';ctx.fill()
      for(let i=0;i<16;i++){
        const a=pi*(i+.5)/16
        const l=Math.sin(a)
        ctx.save()
        ctx.translate(131*Math.cos(a),17+115*l)
        ctx.rotate(a-pi/2)
        ctx.fillStyle='#fff9dc';ctx.strokeStyle='#715248';ctx.lineWidth=2.2
        ctx.beginPath();ctx.roundRect(-11,-17+l*9,22,32-l*13,5);ctx.fill();ctx.stroke()
        ctx.strokeStyle='#927263'
        ctx.beginPath();ctx.moveTo(-7,1);ctx.lineTo(-2,3);ctx.lineTo(1,-2);ctx.lineTo(6,1);ctx.stroke()
        ctx.restore()
        ctx.beginPath();ctx.moveTo(163*Math.cos(a),17+146*l)
        ctx.lineTo(188*Math.cos(a),17+178*l);ctx.lineWidth=1.6;ctx.stroke()
        ctx.save()
        ctx.scale(1,s)
        ctx.fillStyle='#395846';ctx.font='15px Arial'
        ctx.fillText(16-i,199*Math.cos(a),s*(17+190*l)+4)
        ctx.restore()
      }
      ctx.restore()
    }
    ctx.font='bold 24px '+fonts;ctx.fillStyle='#383218'
    ctx.fillText('早晚刷牙　定期檢查',256,601)
    ctx.fillStyle='#286961';ctx.fillRect(38,624,436,51)
    ctx.fillStyle='#fff6d9';ctx.font='bold 25px '+font
    ctx.fillText('愛護牙齒　保持健康',256,658)
  })
}

function calendar(){
  return paint(384,544,(ctx,w,h)=>{
    ctx.fillStyle='#f9edce';ctx.fillRect(0,0,w,h)
    ctx.fillStyle='#a63220';ctx.fillRect(0,0,w,118)
    ctx.textAlign='center'
    ctx.fillStyle='#ffecc2';ctx.font='bold 43px '+font
    ctx.fillText('萬年藥行',w/2,58)
    ctx.font='bold 27px '+fonts;ctx.fillText('一九八九年',w/2,99)
    ctx.fillStyle='#353632';ctx.font='bold 36px '+font
    ctx.fillText('九 月',w/2,171)
    ctx.fillStyle='#b6321e';ctx.font='bold 221px Georgia,serif'
    ctx.fillText('15',w/2,367)
    ctx.fillStyle='#391d14';ctx.font='bold 31px '+fonts
    ctx.fillText('星期五　八月十六',w/2,424)
    ctx.fillStyle='#a63220';ctx.fillRect(28,446,328,4)
    ctx.font='bold 27px '+font;ctx.fillText('龍津路　九龍城',w/2,504)
  })
}

export function fittings(b,state,z){
  const rng=rand(1974)
  wallArt(b,toothChart(),-2.616,1.646,z+1.583,.703,.994,pi,0x956b4b)
  wallArt(b,calendar(),-2.769,1.781,z-1.583,.452,.639,0,0x593225)
  b.box('metal',-1.718,1.573,z-1.542,.462,.59,.096,0xcac7b9)
  b.box('enamel',-1.718,1.571,z-1.479,.403,.53,.039,0xf2eee6)
  b.box('paint',-1.718,1.573,z-1.458,.208,.061,.012,0xaf251c)
  b.box('paint',-1.718,1.573,z-1.457,.062,.197,.012,0xaf251c)
  b.cyl('iron',-3.661,2.079,z-1.559,.221,.07,0xffffff,[pi/2,0,0],40)
  b.cyl('enamel',-3.661,2.079,z-1.516,.207,.046,0xe9e9d8,[pi/2,0,0],40)
  for(let k=0;k<12;k++){
    const a=TAU*k/12
    b.box('black',-3.661+.181*Math.cos(a),2.079+.181*Math.sin(a),z-1.489,.029,.008,.01,0xffffff,[0,0,a])
  }
  b.rod('black',[-3.661,2.079,z-1.48],[-3.817,2.044,z-1.48],.006)
  b.rod('paint',[-3.661,2.079,z-1.479],[-3.607,2.155,z-1.479],.009,0x7d2018)
  {
    const x=-2.875
    b.cyl('metal',x,.349,z+.902,.034,.435,0xbcc9c1)
    b.ball('vinyl',x,.576,z+.902,.415,.118,.415,0x1b524c,null,24)
    b.ring('steel',x,.529,z+.902,.166,.014,0xc1baad,[pi/2,0,0])
    for(let i=0;i<4;i++){
      const a=i*pi/2+.189
      const end=[x+Math.cos(a)*.215,.214,z+.902+Math.sin(a)*.215]
      b.rod('steel',[x,.284,z+.902],end,.017,0xabb4b2)
      b.ball('rubber',end[0],.169,end[2],.067,.084,.071,0xffffff)
    }
  }
  for(const [Y,Z] of [[1.256,-1.061],[1.541,1.042],[1.235,.734]]){
    const y=Y
    if(Y>1.3)b.box('wood',-3.891,Y-.037,z+Z,.35,.061,.916,0x977965)
    for(let i=0;i<6;i++){
      const x=-3.78+rng(-.074,.042),d=z+Z+(i-2.5)*.117
      const bottom=Y>1.3?y:1.101
      const height=rng(.122,.221)
      b.cyl('paint',x,bottom+height*.456,d,.043,height*.907,rng.pick([0x52321e,0x30484c,0xaab4a8,0x857051]),null,14)
      b.cyl('enamel',x,bottom+height*.516,d,.0452,height*.38,0xe9e2c6,null,14)
      b.cyl('paint',x,bottom+height,d,.033,.036,rng.pick([0xf2efe1,0x316768,0xc55026]),null,14)
      b.box('paint',x+.046,bottom+height*.584,d,.004,.012,.057,i%2?0xa63721:0x24414b)
    }
  }
  const stand=[-2.278,1.052,z-.819]
  b.cyl('metal',stand[0],.647,stand[2],.027,.968,0xc5c8bd)
  b.cyl('metal',stand[0],.166,stand[2],.195,.063,0xa6a7a5)
  b.rounded('steel',...stand,.429,.073,.486,.032,0x9ea9aa)
  b.box('enamel',stand[0],1.091,stand[2],.374,.012,.447,0xb2c2bf)
  for(let j=0;j<4;j++){
    const x=stand[0]+(j-1.5)*.071
    b.rod('steel',[x,1.109,stand[2]-.126],[x+.016,1.109,stand[2]+.086],.009,0xb0baba)
    b.ring('steel',x+.018,1.111,stand[2]+.112,.024,.004,0xbbcac7,[pi/2,0,0])
  }
  b.rounded('enamel',-2.818,.833,z-.326,.276,.326,.426,.051,0xcccdbd)
  for(let i=0;i<3;i++){
    const offset=i*.081
    b.curve('pvc',[[-2.711,.889,z-.36+offset],[-2.61,.547,z-.263+offset],[-2.591,.359,z-.413+offset],[-2.489,.413,z-.467+offset],[-2.439,1.038,z-.698+offset]],.014,0x8c9392,24,8)
    b.rod('steel',[-2.439,1.038,z-.698+offset],[-2.463,1.198,z-.702+offset],.018,0xf9ead9)
  }
  b.curve('rubber',[[-3.682,.552,z-.74],[-3.157,.179,z-.754],[-2.689,.153,z-.953],[-2.224,.173,z-.578],[-2.132,.233,z+.046]],.018,0xffffff,21,6)
  for(const s of [-1,1]){
    const x=-2.08+s*.179
    b.curve('steel',[[x,1.814,z-.12],[x+s*.094,1.802,z-.128],[x+s*.084,1.681,z-.116],[x,1.701,z-.12]],.014,0xdedbc8)
  }
  b.box('wood',-4.044,1.443,z+.044,.305,.058,1.051,0xc3b09a)
  for(let i=0;i<7;i++){
    const Z=z-.318+i*.118
    b.cyl('enamel',-3.978,1.528,Z,.043,.107,0xe0ded3)
    b.cyl('paint',-3.978,1.59,Z,.037,.019,i%2?0x967130:0x344c51)
  }
  b.cyl('metal',-1.513,.292,z+1.247,.176,.427,0x98b9ad,null,24,.136)
  b.ring('steel',-1.513,.505,z+1.247,.172,.011,0xdac9bf,[pi/2,0,0])
  b.cyl('iron',-1.513,.502,z+1.247,.158,.008)
  light(state,[-2.125,1.515,z-.116],0xf0fffb,.774,1.612)
}

function chalkboard(fish){
  return paint(448,642,(ctx,w,h)=>{
    const rng=rand(1094)
    ctx.fillStyle='#15392f';ctx.fillRect(0,0,w,h)
    for(let i=0;i<420;i++){
      ctx.fillStyle='rgba(190,193,154,'+rng(.013,.109)+')'
      ctx.fillRect(rng(-129,w),rng(0,h),rng(11,170),rng(1,4))
    }
    ctx.strokeStyle='#dbc393';ctx.lineWidth=4
    ctx.strokeRect(14,14,w-28,h-28)
    ctx.font='900 62px '+font;ctx.fillStyle='#f6d394'
    ctx.textAlign='center'
    ctx.fillText(fish?'新鮮魚蛋':'竹昇雲吞麵',w/2,104)
    ctx.fillStyle='#eee2bd';ctx.font='600 42px '+font
    const names=fish?['魚蛋粉','牛腩麵','炸魚皮','雲吞麵','鮮魚湯','涼茶']:['雲吞麵','雲吞湯','撈麵','牛丸麵','蒸腸粉','豆漿']
    for(let i=0;i<6;i++){
      const y=188+72*i
      ctx.textAlign='left';ctx.fillText(names[i],45,y)
      ctx.textAlign='right';ctx.fillText(['四','六','三','五','四','一'][i]+'元',w-44,y)
      ctx.fillStyle='#aaa585';ctx.fillRect(47,y+12,354,2);ctx.fillStyle='#eee2bd'
    }
    ctx.fillStyle='#fbc78b';ctx.font='29px '+font;ctx.textAlign='center';ctx.fillText('歡 迎 光 臨',224,602)
  })
}

function stallKeeper(b,state,s,z){
  const root=group(b.parent,[s*(state.edition===2?2.798:2.497),0,z-.234],[0,-s*1.741,0])
  const figure=new Batch(root,b.materials,'shopkeeper',false)
  const skin=0xb17a59,shirt=0x726958
  const turn=kitchenPortrait(root,b.materials,s)
  garment(figure,shirt,[[.184,.762],[.201,.941],[.191,1.073],[.212,1.21],[.231,1.339],[.221,1.411],[.141,1.465],[.067,1.487]],0,1,.697)
  figure.rod('flat',[0,1.421,.028],[.003,1.599,.125],.066,skin,22)
  figure.cyl('cloth',0,1.463,.051,.094,.069,0x494639,[.301,0,0],24,.136)
  figure.rounded('cloth',0,1.182,.135,.323,.467,.04,.019,0x929785,[.066,0,0])
  figure.box('cloth',0,1.385,.174,.327,.023,.014,0xa79d88)
  figure.box('cloth',0,1.117,.166,.201,.104,.017,0x817e69)
  figure.box('cloth',0,1.166,.177,.206,.014,.011,0xb7af97)
  for(const a of [-1,1]){
    figure.curve('cloth',[[a*.129,1.382,.171],[a*.094,1.471,.118],[a*.088,1.496,.047],[a*.101,1.444,-.049]],.015,0xb8ab94)
    figure.ball('metal',a*.129,1.372,.174,.018,.018,.009,0xb49052)
    figure.ball('cloth',a*.205,1.358,.028,.169,.207,.194,shirt,[-.28,0,a*.312],20)
    figure.rod('cloth',[a*.208,1.369,.019],[a*.27,1.157,.159],.08,shirt,19)
    for(let i=0;i<3;i++)figure.cyl('cloth',a*(.259-i*.005),1.186+i*.016,.149-.01*i,.086,.029,i%2?0xa69277:0x928672,[-.587,0,a*.196],24,.09)
    const dx=a===1?.108:-.156,Y=a===1?1.267:1.168
    const elbow=[a*.262,1.143,.164]
    figure.ball('flat',...elbow,.121,.137,.131,skin,null,18)
    figure.ball('flat',a*.224,(1.143+Y)*.5,.257,.122,.119,.201,skin,[-(Y-1.143)*3.9,-a*.476,0],18)
    figure.curve('flat',[elbow,[a*.226,1.148+(Y-1.143)*.31,.221],[a*.179,Y-.024,.311],[dx,Y,.373]],.043,skin,16,14)
    figure.ball('flat',dx,Y,.392,.089,.058,.103,skin,[.036,a*-.427,0],18)
    for(let i=0;i<4;i++){
      figure.ball('flat',dx+.017*(i-1.5),Y-.011,.435,.017,.041,.045,skin,[-.49,0,0],12)
    }
    figure.ball('flat',dx-.033*a,Y+.009,.422,.031,.033,.053,skin,[-.36,-.57*a,0],14)
  }
  figure.cyl('enamel',-.069,1.149,.436,.116,.093,0xddd4b5,null,24,.059)
  figure.ring('paint',-.069,1.184,.436,.112,.005,0x254556,[pi/2,0,0],26)
  figure.cyl('flat',-.069,1.198,.436,.099,.009,0x996c34,null,24)
  for(let i=0;i<2;i++)figure.rod('wood',[.191,1.348,.411+i*.018],[-.061,1.207,.424+i*.008],.005,0x93542b)
  figure.finish()
  state.update(t=>{
    turn(t)
    root.rotation.y=-s*1.741+.093*Math.sin(t*1.77+1.3)
    root.position.y=.009*Math.cos(t*3.71)
    root.position.z=z-.234+.067*Math.sin(t*1.38)
  })
}

export function cookware(b,state,s,z){
  const rng=rand(4537+s)
  for(const d of [-1,1]){
    const center=z+.68*d
    b.panel('occlusion',s*1.59,.993,center,.957,.932,0xffffff,0,-pi/2)
    b.ring('metal',s*1.59,1.125,center,.269,.012,0xa2845e,[pi/2,0,0],32)
    b.ring('steel',s*1.59,1.391,center,.286,.008,0xe2c69a,[pi/2,0,0],32)
    for(const k of [-1,1]){
      const a=center+k*.283
      b.curve('iron',[[s*1.498,1.408,a],[s*1.51,1.409,a+.083*k],[s*1.685,1.409,a+.083*k],[s*1.697,1.413,a]],.012,0xd9c8b3)
      b.cyl('metal',s*1.309,1.396,center+k*.092,.015,.029,0xd1bb93,[0,0,pi/2],9)
    }
    for(let i=0;i<48;i++){
      const angle=rng(.0,TAU),r=rng(.046,.258)
      const x=s*1.59+Math.cos(angle)*r,q=center+Math.sin(angle)*r
      b.box('flat',x,1.518,q,.013,.008,.027,i%4?0x476328:0xd9c37a,[rng(-.5,.5),angle,.041])
      if(i<11)b.ball('vinyl',x,1.514,q,.019,.016,.018,0xf5c778,null,8)
    }
    const a=1.592*s
    if(s*d>0){
      for(let j=0;j<22;j++){
        const noodle=[]
        for(let i=0;i<12;i++){
          const angle=i*.536+j*1.156,r=.076+.009*Math.sin(angle*5.428)+.005*j
          noodle.push([a+r*Math.cos(angle),1.531+.014*Math.sin(angle*3.2+j),center+r*Math.sin(angle)])
        }
        b.curve('flat',noodle,.0046,0xf8d587,21,5)
      }
    }
    b.ring('paint',a,1.11,center,.241,.021,0x453123,[pi/2,0,0],26)
    for(let i=0;i<19;i++){
      const t=TAU*i/19
      b.ball('light',a+.242*Math.cos(t),1.114,center+.242*Math.sin(t),.042,rng(.036,.073),.04,0x3757fb,null,7)
    }
    const x=s*1.325,q=z+1.121*d
    b.cyl('paint',x,1.077,q,.085,.173,0xb14a2a,null,22,.074)
    b.cyl('paint',x,1.129,q,.089,.014,0xe3ae59,null,22)
    b.cyl('black',x,1.165,q,.073,.004)
    for(let i=0;i<22;i++){
      const h=rng(.173,.238)
      b.rod('wood',[x+rng(-.043,.043),1.164,q+rng(-.037,.037)],[x+rng(-.071,.068),1.164+h,q+rng(-.069,.071)],.0065,0xf9ce91,6)
    }
    const holder=d>0?.992:-1.004
    b.cyl('glass',s*1.764,1.105,z+holder,.067,.219,0x8c6545,null,18)
    b.cyl('paint',s*1.764,1.239,z+holder,.027,.059,0xae2c11,null,14,.054)
    b.cyl('flat',s*1.764,1.119,z+holder,.068,.091,0xf0cd69,null,18)
    b.cyl('paint',s*1.764,1.257,z+holder,.031,.031,0xbd3020)
    b.cyl('iron',s*1.206,.838,center,.06,.073,0xffffff,[0,0,pi/2],20)
    b.cyl('paint',s*1.151,.838,center,.042,.049,0xb5281a,[0,0,pi/2],20)
    b.box('flat',s*1.121,.841,center,.021,.015,.061,0xf4ddaa,[.849,0,0])
  }
  b.panel('occlusion',s*1.393,.993,z,.422,.422,0xffffff,0,-pi/2)
  for(let i=0;i<4;i++){
    const Y=1.076+i*.047
    b.ring('paint',s*1.393,Y,z,.128,.0046,0x1e5164,[pi/2,0,0],32)
    b.ring('paint',s*1.393,Y-.017,z,.116,.0033,0x276371,[pi/2,0,0],32)
  }
  b.cyl('flat',s*1.393,1.241,z,.103,.004,0x7f4e21,null,24)
  for(let i=0;i<8;i++){
    const u=i*.785
    b.ball('flat',s*1.393+.069*Math.sin(u),1.244,z+.069*Math.cos(u),.043,.047,.046,0xeac88e,null,11)
  }
  for(let i=0;i<2;i++)b.rod('wood',[s*1.448,1.268,z-.132+i*.019],[s*1.306,1.268,z+.147+i*.019],.0078,0xa33820)
  wallArt(b,chalkboard(s===1),s*2.09,1.671,z+1.539,.747,1.063,pi)
  wallArt(b,chalkboard(s===-1),s*2.316,1.688,z-1.542,.782,1.153,0)
  for(const k of [-1,1]){
    const side=z+k*1.394
    b.box('wood',s*1.233,1.537,side,.072,1.241,.086,0x844a21)
    b.box('metal',s*1.234,1.563,side,.084,.076,.099,0x71624e)
    print(b,k>0?'手打魚蛋':'鮮蝦雲吞',s*1.091,1.692,z+k*1.15,.202,.7,'jadePaper',-s*pi/2,'',.081,true)
    b.rod('wood',[s*1.113,2.127,z+k*1.15],[s*1.113,1.419,z+k*1.15],.021,0x8e5027)
  }
  b.rod('metal',[s*1.802,2.061,z-1.471],[s*1.802,2.061,z+1.471],.015,0x736144)
  for(let i=0;i<4;i++){
    const q=z+(i<2?-1:1)*(.821+.209*(i%2))
    const x=s*1.849
    b.ring('iron',s*1.802,2.061,q,.027,.005,0xa08a69,[0,0,0],12)
    b.rod('steel',[s*1.802,2.04,q],[x,1.724,q],.012,0xbda387)
    b.rod('wood',[s*1.802,2.024,q],[s*1.816,1.912,q],.021,0x916343)
    b.ball('steel',x,1.702,q,.062,.157,.142,0x9b947f,null,19)
  }
  b.cyl('wood',s*1.843,1.019,z-.037,.229,.05,0xc08a59,null,24)
  b.box('wood',s*2.045,.76,z,.144,.639,2.658,0x6f4a27)
  for(let i=0;i<6;i++)b.rod('flat',[s*1.733,1.064+i*.007,z-.119+i*.014],[s*1.992,1.067+i*.007,z+.109-i*.007],.016,0x4b742b,7)
  stallKeeper(b,state,s,z)
}


const labels=new Map()
function tinLabel(kind){
  if(labels.has(kind))return labels.get(kind)
  const map=paint(768,220,(ctx,w,h)=>{
    const rng=rand(378+kind)
    const color=['#a61c11','#244e45','#163f64','#af2c25','#286052','#894717'][kind]
    const copy=['廣記','雙喜','九龍','花生油','香片','烏龍'][kind]
    ctx.fillStyle='#efe2b9';ctx.fillRect(0,0,w,h)
    ctx.fillStyle=color
    for(const y of [5,194])ctx.fillRect(0,y,w,21)
    for(const y of [30,186])ctx.fillRect(0,y,w,4)
    for(let i=0;i<3;i++){
      const x=128+i*256
      ctx.fillStyle=color
      ctx.font='bold 78px '+font
      ctx.textAlign='center'
      ctx.fillText(copy,x,132,203)
      ctx.font='bold 22px '+fonts
      ctx.fillText('香港製造',x,169)
      ctx.beginPath();ctx.arc(x,57,14,0,TAU);ctx.fill()
      ctx.fillRect(x+116,41,3,136)
    }
    for(let i=0;i<1207;i++){
      ctx.fillStyle='rgba(20,12,8,'+rng(.04,.31)+')'
      ctx.fillRect(rng(0,w),rng(0,h),rng(.6,5),rng(1,2))
    }
  })
  const mat=solid(0xfff9ea,.633,.041,{map})
  labels.set(kind,mat)
  return mat
}

export function provisions(b,s,z,h,k,bay){
  const m=tinLabel((k+bay)%6)
  b.cyl(m,s*1.134,1.072+h*.51,z,.0779,h*.667,0xffffff,[0,k*2.813,0],24)
  for(const d of [-1,1]){
    const q=z+.147*d
    const tone=(k+bay)%3===1?0x67391c:(k+bay)%3===0?0x333f24:0x33392c
    const high=1.146+.084*(1+Math.sin(k*41.7+bay+d))
    b.cyl('vinyl',s*1.142,(high+1.062)*.5,q,.048,high-1.062,tone,null,14)
    b.cyl('vinyl',s*1.142,high+.022,q,.019,.052,tone,null,15,.048)
    b.cyl('vinyl',s*1.142,high+.079,q,.018,.069,tone,null,15)
    b.cyl('metal',s*1.142,high+.117,q,.022,.021,0xb68846)
    b.cyl(tinLabel((bay+2)%6),s*1.142,(high+1.063)*.5,q,.0485,(high-1.062)*.63,0xffffff,[0,k+q,0],16)
  }
}

function broom(b,x,z,tilt,rng){
  b.frame([x,0,z],[0,tilt,-.093],()=>{
    b.rod('wood',[0,.247,0],[0,1.361,.267],.018,0xe6bc79)
    for(let k=0;k<69;k++){
      const X=rng(-.043,.043),Z=rng(-.022,.022)
      b.rod('wood',[X,.363,Z],[X*3.97,rng(.022,.065),Z*2.46],rng(.003,.011),rng.pick([0xbd8932,0xbc8e48,0xb6824c,0xcca55b]),5)
    }
    for(let k=0;k<3;k++)b.cyl('paint',0,.329-.028*k,0,.061+k*.012,.025,0x7d2a16,null,16)
    b.ring('rubber',0,1.337,.277,.032,.006,0xffffff,[0,pi/2,0])
  })
}

function paper(b,rng){
  const map=paint(768,512,(ctx,w,h)=>{
    ctx.fillStyle='#c8b99a';ctx.fillRect(0,0,w,h)
    ctx.fillStyle='#3b332c'
    ctx.font='900 72px '+font;ctx.fillText('九龍晚報',76,84)
    ctx.font='bold 25px '+fonts;ctx.fillText('第 三 版　　一 九 八 九 年',398,79)
    ctx.fillRect(22,99,w-46,8)
    ctx.font='21px '+font
    const copy='城寨風物街坊消息手工麵家啟德機場香港天台九龍生活通告龍津街光明街'
    for(let i=0;i<28;i++)for(let j=0;j<14;j++){
      ctx.fillText(copy[rng.int(0,copy.length-1)],21+i*26,137+j*26)
    }
    for(let i=0;i<100;i++){
      ctx.clearRect(rng(0,735),rng(-57,6),rng(6,87),rng(7,79))
      ctx.clearRect(rng(0,735),rng(444,510),rng(6,45),88)
    }
  })
  const mat=solid(0xbdb7a5,.29,.02,{map,alphaTest:.5})
  for(const [x,z,r] of [[.704,4.157,.19],[-.673,.129,2.1],[.741,-5.511,.2],[-.705,-13.492,.47],[.699,-17.29,1.41],[-.61,-22.1,1.74]]){
    const w=rng(.151,.321)
    b.panel(mat,x,.014,z,w,w*.69,0xffffff,0,-pi/2,r)
  }
}

function junction(b,s,z,y,rng){
  b.frame([s*1.008,y,z],[0,-s*pi/2,0],()=>{
    for(let k=0;k<3;k++){
      const x=k*.149
      b.box('metal',x,0,0,.131,.224,.069,0x82806a)
      b.box('paint',x,0,.036,.106,.168,.026,k===1?0x856445:0x415656)
      for(let j=0;j<3;j++)b.box('iron',x,.027-j*.034,.056,.073,.012,.017,0x302926)
      b.box('flat',x,.075,.051,.07,.027,.009,0xc0ad8e)
      for(const d of [-1,1]){
        const end=rng(2.478,2.811)-y
        b.curve('rubber',[[x+d*.031,.102,0],[x+d*.037,.251,.054],[x+d*.053,.411,.069],[x+.553,.485,.017],[x+.573,end,.074]],rng(.007,.013),0xffffff,19)
      }
    }
    for(const a of [-1,1]){
      b.curve('metal',[[.114+a*.133,-.092,0],[.143+a*.154,-.245,.02],[.571+a*.089,-.333,.03],[.651+a*.052,-.416,.062],[.652+a*.071,-y+.214,.031]],.014,0x9b816a,12)
    }
  })
}

export function laneDetails(b,state){
  const rng=rand(198711)
  print(b,'龍津路',-1.072,1.132,4.643,1.046,.352,'azure',pi/2,'LUNG TSUN RD',.441)
  b.box('metal',-1.098,1.132,4.643,.049,.401,1.089,0x8c7458)
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    const x=-.939+i*.089,z=4.046+j*.109
    const color=rng.pick([0x4e3a23,0x303924,0x61311a])
    b.cyl('vinyl',x,.494,z,.04,.183,color,null,16)
    b.cyl('vinyl',x,.604,z,.018,.062,color,null,16,.041)
    b.cyl('vinyl',x,.672,z,.018,.103,color,null,16)
    b.cyl('metal',x,.726,z,.022,.014,0xf6de7c)
    b.cyl(tinLabel(3),x,.552,z,.041,.067,0xffffff,[0,i*j,0],18)
  }
  for(const j of [0,1]){
    const x=-.675
    b.box('paint',x,.156+j*.284,4.206,.012,.102,.378,j?0x7a1917:0x12514f)
    print(b,j?'廣記':'汽水',x+.009,.154+j*.286,4.206,.266,.086,'jadePaper',pi/2)
  }
  junction(b,1,3.682,1.795,rng)
  junction(b,-1,1.281,1.31,rng)
  junction(b,1,-1.197,1.348,rng)
  junction(b,-1,-11.999,1.721,rng)
  junction(b,-1,-19.813,1.593,rng)
  broom(b,.867,3.261,-.21,rng)
  broom(b,-.93,-13.332,-.75,rng)
  broom(b,.91,-20.408,.22,rng)
  paper(b,rng)
  for(const [s,z,y] of [[-1,3.546,2.012],[1,-.971,1.839],[-1,-6.572,1.737],[1,-12.201,1.69],[-1,-19.803,2.144]]){
    for(let i=0;i<4;i++){
      const r=.136+.009*i
      b.ring('rubber',s*(.981-i*.018),y,z,r,.011,0xffffff,[0,pi/2,0],26)
    }
    b.rod('iron',[s*1.18,y+.152,z],[s*.884,y+.152,z],.019)
    b.curve('rubber',[[s*.966,y,z+.145],[s*.964,y-.267,z+.066],[s*.935,y-.423,z+.316],[s*.982,y-.336,z+.548],[s*1.02,2.691,z+.551]],.011,0xffffff,22)
  }
  for(let j=0;j<8;j++){
    const s=j%2===0?1:-1,z=4.551-j*3.573
    for(let i=0;i<3;i++){
      const y=.209+i*.082
      b.rod('pvc',[s*1.047,y,z],[s*1.047,y,z-1.357],.022,0x716867)
      b.curve('pvc',[[s*1.047,y,z],[s*1.043,y,z+.087],[s*1.179,y+.068,z+.117]],.022,0x716867)
      b.cyl('metal',s*1.047,y,z-.169,.032,.049,0xbda577,[pi/2,0,0])
    }
    for(let i=0;i<5;i++){
      const X=s*rng(.673,.855),Z=z+rng(-.64,.261)
      b.cyl('flat',X,.018,Z,.009,.067,rng.pick([0xad8e58,0xb18961,0xd7b482]),[pi/2,rng(-pi,pi),0],7)
    }
  }
  light(state,[.741,.713,2.149],0xff4728,.324,1.88)
  light(state,[-.874,.657,3.565],0x41ffe9,.322,1.785)
}

