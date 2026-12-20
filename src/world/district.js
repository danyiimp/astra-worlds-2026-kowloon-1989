import { rand, pi, TAU } from '../worldState.js'
import { footprint } from '../settings/kowloon.js'
import { urbanBatch } from './districtMaterials.js'

const wall=[0xe9d296,0xa9d2c8,0xf4dbbd,0xacc5bb,0xc0ad92,0xb0a984,0xeccd8c,0xc4decf,0xf0e2c8,0xb7bdba,0xbab5a5,0xd7b59d]
const roof=[0x8c7971,0x949696,0x57616a,0x587a83,0x747775,0x616969,0xb0aa99,0x857465,0x6a6e70,0xb06548,0x7b9687]
const canopies=[0x314e51,0x226966,0xa84231,0xb89c67,0x585350,0xe6cbaa]
const dark=0x323535
const iron=0x636661
const panel=0xd4c9ae
const angle=[0,0,0]
const neutral=[0,0,0,0]
const half=pi/2

function rooftops(b,site,r){
  const {id,x,z,w,d}=site
  const top=(stage=0)=>[id,3,stage,0]
  const edge=r(.107,.481), coping=roof[Math.floor(site.variation*roof.length)]
  b.box(x,.057,z,w+.14,.158,d+.16,r.pick(roof.slice(0,8)),angle,top(),48)
  for(const s of [-1,1]){
    b.box(x+s*(w*.5-.07),.13+edge*.5,z,.15,edge,d,coping,angle,top(2))
    b.box(x,.12+edge*.5,z+s*(d*.5-.085),w-.17,edge,.158,coping,angle,top(2))
  }
  const pitch=r(.229,.393)
  for(const s of [-1,1])b.box(x,.114+pitch*d*.225,z+s*d*.248,w+1.02,.198,d*.585,r.pick([0x4f5656,0x6f4841,0x60615c,0x855c53]),[s*pitch,0,0],top(1),50)
  const side=r()<.5?1:-1
  const sx=x+w*.178*side,sz=z-d*.136
  const c=r.pick(roof),h=r(1.7,2.88),width=w*r(.387,.569),depth=d*r(.361,.554)
  if(r()>.155){
    const shed=top(7)
    const ay=r(-.065,.064)
    b.box(sx,.14+h/2,sz,width,h,depth,c,[0,ay,0],shed,49)
    b.box(sx,h+.225,sz,width+.353,.161,depth+.34,r.pick(roof),[.042,ay,r(-.029,.026)],shed,49)
    b.box(sx+.078*width,h*.497+.145,sz+depth*.501,width*.285,h*.89,.158,dark,[0,ay,0],shed,53)
    b.box(sx-.29*width,h*.59+.132,sz+depth*.521,width*.285,h*.39,.112,0x273432,angle,shed,54)
    for(const f of [-1,1])b.box(sx+f*width*.49,h*.51+.1,sz+depth*.501,.087,h,.089,iron,angle,shed)
    if(r()<.459)b.box(sx+.25*width,.183+h*.5,sz+depth*.65,width*.45,.09,1.66,r.pick(canopies),[.17,0,.01],shed,51)
  }
  const tx=x-w*.298*side,tz=z+d*r(-.34,.271)
  if(r()>.166){
    const water=top(8)
    const diam=r(1.171,2.109),tall=r(1.201,1.998)
    const steel=r.pick([0x668483,0xcebaa0,0x969da0,0x76807e,0xa0907f])
    b.box(tx,.326,tz,diam+.141,.377,diam+.141,iron,angle,water,48)
    b.part('cyl',tx,.5+tall*.5,tz,diam,tall,diam,steel,angle,water)
    for(let i=0;i<4;i++)b.part('cyl',tx,.53+i*(tall-.06)/3,tz,diam+.059,.05,diam+.059,0x3e4844,angle,water)
    b.part('cyl',tx,.58+tall,tz,diam*.34,.16,diam*.34,iron,angle,water)
    b.box(tx+.54*diam,.42+tall*.49,tz,.092,tall+.54,.091,panel,angle,water)
    if(r()<.21){
      b.part('cyl',tx,.49+tall*.39,tz+diam*.877,diam*.692,tall*.78,diam*.692,steel,angle,water)
      b.box(tx,.324,tz+diam*.877,diam*.757,.37,diam*.757,iron,angle,water)
    }
  }
  for(let i=0,n=r.int(1,4);i<n;i++){
    const a=top(9),px=x+w*r(-.46,.425),pz=z+d*r(-.456,.41),py=r(3.616,6.85)
    const yaw=r(-1.3,1.44),length=r(1.272,2.416)
    b.box(px,.141+py*.5,pz,.042,py,.042,dark,angle,a)
    b.box(px,.262,pz,.339,.292,.339,iron,angle,a)
    b.box(px,py+.11,pz,length,.052,.04,dark,[0,yaw,0],a)
    for(let j=0;j<5;j++){
      const u=(j/4-.5)*length
      b.box(px+u*Math.cos(yaw),py+.116,pz-u*Math.sin(yaw),.035,.037,1.05-.121*j,iron,[0,yaw,0],a)
    }
    if(i===0)b.rod([px,py*.62,pz],[px+.733,.15,pz-.61],.023,iron,a)
  }
  if(r()<.48){
    const walk=top(10)
    b.box(x,.286,z+d*.337,w*.96,.14,1.207,0x8a6544,angle,walk,54)
    for(const s of [-1,1]){
      b.box(x+w*s*.414,.79,z+d*.404,.061,1.024,.061,iron,angle,walk)
      b.box(x+w*s*.384,.26,z+d*.337,.317,.232,1.14,iron,angle,walk)
    }
    b.box(x,1.317,z+d*.404,w*.886,.062,.054,iron,angle,walk)
  }
  for(let j=0;j<r.int(2,7);j++){
    const px=x+r(-.398,.398)*w,pz=z+r(.21,.41)*d
    const h=r(.094,.61)
    b.box(px,.139+h*.5,pz,r(.364,1.3),h,r(.37,1.31),r.pick(roof),[0,r(-.12,.374),0],top(6),48)
  }
}

function elevation(b,site,side,r){
  const {id,x,z,d,w,stories,height}=site
  const horizontal=side%2===0
  const span=horizontal?w:d
  const s=Math.round(Math.sin(side*half)),c=Math.round(Math.cos(side*half))
  const face=(material,along,y,out,width,height,depth,color,stage,base,rot=angle,tile=-1,repeat=1,key=0,emission=0)=>{
    const delta=out+(horizontal?d:w)*.5
    b.part(material,x+along*c+delta*s,y,z-along*s+delta*c,width,height,depth,color,[rot[0],rot[1]+half*side,rot[2],'YXZ'],[id,2,stage,base],tile,repeat,key,emission)
  }
  const awning=r.pick(canopies)
  const panelColor=r.pick(wall)
  const bayCount=span<7.9?2:r.pick([2,3])
  const frontBay=span/bayCount
  for(let j=1;j<stories;j++){
    const base=2.94*j,y=base+1.415
    const over=r(.315,.817)
    face('box',0,base,.17,span,.132,.513,panelColor,2,base)
    for(let k=0;k<bayCount;k++){
      const X=frontBay*(k-(bayCount-1)*.5),width=frontBay*r(.784,.975)
      const lip=over+r(-.157,.19)
      const shade=r.pick(canopies)
      if(r()<.71){
        face('box',X,y-.818,lip*.525,width,.133,lip+.142,iron,4,base)
        face('box',X,y+1.041,lip*.592,width+.141,.081,lip+.218,shade,2,y,[.148,0,0],51)
        face('box',X,y+.009,lip+.087,width,.052,.063,dark,5,y)
        face('box',X,y-.584,lip+.087,width,.042,.063,dark,5,y)
        const bars=r.int(6,10)
        for(let l=0;l<=bars;l++)face('box',X+width*(l/bars-.5),y+.076,lip+.087,.034,1.786,.034,
          l%2?iron:dark,5,y)
        if(r()<.257){
          for(let t=0;t<3;t++){
            const h=r(.325,.731)
            face('box',X+width*(t-1)*.274,y-h*.5,lip+.144,width*r(.098,.199),h,.035,r.pick([0x5b858e,0xb7833c,0x944840,0x646e60,0xe5dac2]),5,y)
          }
        }
      }
      if(r()<.68){
        const loc=X+frontBay*r(-.24,.26)
        face('box',loc,base+.285,.281,.755,.51,.574,r.pick([0x988d7d,0xc9bca9,0x847b71,0xe2d6c6]),6,base)
        face('box',loc-.086,base+.282,.577,.489,.38,.032,0x54585a,6,base,angle,53)
      }
    }
  }
  for(const f of [-1,1]){
    const position=f*(span*.5-.15)
    face('box',position,height*.5,.34,.141,height,.771,0x8a8275,2,.19)
    for(const side of [-1,1])face('box',position+side*.111,height*.5,.728,.078,height,.081,side<0?0xc1bba4:0x606769,6,.22)
    for(let j=1;j<stories;j++)face('box',position,j*2.94+.161,.774,.45,.087,.078,dark,6,j*2.94)
  }
  for(const f of [-1,1]){
    const X=f*span*.25
    const store=(site.id*7+side*2+(f>0?4:1))%8
    face('box',X,1.251,.142,span*.48,2.502,.373,0x525451,2,1.3,angle,53)
    if(r()<.7){
      face('box',X,1.305,.353,span*.445,2.342,.17,0x997e66,3,1.59,angle,54)
      face('box',X,2.185,.49,span*.431,.11,.08,0xffdba6,3,2.159,angle,64,3.54,0,.42)
      for(let j=0;j<5;j++)face('box',X+span*(j-2)*.107,1.19,.47,.057,2.259,.053,dark,3,1.54)
    }
    face('box',X,2.827,.457,span*.49,.841,.412,0xf9eed2,3,2.8,angle,32+store)
    face('box',X,2.41,1.116,span*.497,.091,1.653,awning,3,2.41,[.143,0,0],49)
    face('box',X,2.221,1.938,span*.491,.199,.097,awning,3,2.337)
    if(r()<.548){
      const ext=r(1.457,2.231),size=r(3.082,6.8),up=3.14+size*.5+r(.055,2.97)
      for(const q of [-1,1])face('box',X,up+q*size*.413,ext*.5,.081,.099,ext,iron,3,up)
      face('box',X,up,ext+.177,1.191,size,.267,0xfff0d7,3,up,angle,40+store)
      if(side===0&&r()<.36)face('box',X-.11,up+.6,1.61,1.85,size*.887,.219,0xfff4e3,3,up,[0,half,0],40+store)
    }
  }
}

function magistracy(b,r){
  const x=8.5,z=-28
  b.box(x,.047,z,31.7,.231,25.9,0x908571,angle,neutral,52)
  for(const [x,z,width,depth] of [[8.9,-36.4,16.3,5.04],[8.9,-28.1,14.4,4.52],[8.9,-19.9,15.2,4.61],[-2.2,-28.1,4.2,19.65],[19.1,-28.12,3.6,18.86]]){
    const wide=width>depth
    const span=wide?width:depth,eaves=wide?depth:width
    b.box(x,1.705,z,width,3.24,depth,0xae9e87,angle,neutral,52)
    for(const s of [-1,1]){
      b.box(x+(wide?0:s*width*.252),3.893,z+(wide?s*depth*.252:0),span+.984,.173,eaves*.668,0x4b5957,[.381*s,wide?0:half,0,'YXZ'],neutral,50)
      b.box(x+(wide?0:s*width*.537),3.27,z+(wide?s*depth*.537:0),span+1.46,.193,.821,0x65736c,wide?angle:[0,half,0],neutral,50)
    }
    b.box(x,4.417,z,wide?width+1.36:.34,.371,wide?.34:depth+1.36,0x65817b)
    for(let k=0;k<7;k++){
      const t=span*(k/6-.5)
      const ax=x+(wide?t:eaves*.51),az=z+(wide?eaves*.51:t)
      b.box(ax,1.77,az,.223,3.234,.23,0xa03924)
      if(k%2===0)b.part('cyl',ax,2.85,az+.211,.461,.72,.461,0xff6331,angle,neutral,64,2.37,0,.25)
    }
  }
  for(let i=0;i<28;i++){
    const X=r.pick([-4.4,21.5])+r(-1,1),Z=r(-37,-18)
    b.part('tree',X,r(2.84,5.3),Z,3.46,r(2.1,3.6),3.16,0x4c613f,[r(),r(),r()])
  }
}

export function buildDistrict(parent,materials,plan){
  const b=urbanBatch(parent,materials,'Kowloon')
  const r=rand(23890)
  const {west,east,north,south}=footprint
  b.box(0,-.071,(south+north)*.5,east-west,.142,south-north,0x887563,angle,neutral,52)
  magistracy(b,r)
  for(const site of plan){
    const {id,i,j,w,d,height,x,z}=site
    const tint=r.pick(wall)
    const walls=[id,1,0,0]
    b.box(x,height*.5-.018,z,w,height+.037,d,tint,[0,r(-.011,.011),0],walls,r.int(0,7),1,r())
    rooftops(b,site,r)
    details(b,site,rand(id*7237+19))
    if(j===13)elevation(b,site,0,r)
    if(i===25)elevation(b,site,1,r)
    if(j===0)elevation(b,site,2,r)
    if(i===0)elevation(b,site,3,r)
  }
  entrance(b)
  b.finish()
}

function entrance(b){
  const frame=[0,4,1960,.003]
  b.box(0,2.798,39.789,4.987,1.084,1.521,0x263839,angle,frame,49)
  b.box(0,2.862,40.596,4.513,.724,.191,0xe8edca,angle,frame,35)
  b.box(0,2.249,40.677,4.682,.066,.136,0xb7ffe1,angle,frame,64,3.951,0,.81)
  for(const side of [-1,1]){
    b.box(side*2.176,1.168,39.84,.579,2.319,1.899,0x364946,angle,frame,52)
    b.box(side*1.954,1.181,40.819,.041,2.116,.046,0xd1ffd9,angle,frame,64,2.59,0,.67)
    b.box(side*2.226,1.325,40.812,.337,1.657,.043,0xba5131,angle,frame,45)
    for(let i=0;i<5;i++){
      const delta=39.268+i*.306
      b.box(side*1.837,1.19,delta,.091,2.319,.096,0x505c52)
      b.box(0,2.175,delta,3.675,.137,.107,0x384343)
      b.box(0,.09,delta,3.693,.086,.306,0x2c3634)
    }
  }
}

function details(b,site,r){
  const {id,x,z,w,d}=site
  const side=site.j===13?1:site.j===0?-1:r.pick([-1,1])
  const stage=[id,8,11,0]
  const bamboo=r.pick([0xbd8749,0xcaa565,0xa58359])
  const Z=z+side*(d*.5+.62)
  if(site.j===13||site.j===0||r()<.411){
    const spacing=w/5
    for(let i=0;i<6;i++)b.box(x-w*.5+spacing*i,5.241,Z,.078,10.48,.078,bamboo,angle,stage)
    for(let i=0;i<7;i++)b.box(x,1.12+1.398*i,Z,w+.247,.068,.07,bamboo,angle,stage)
    for(let i=0;i<3;i++){
      const y=.526+3.082*i
      b.rod([x-w*.49,y,Z+.098],[x+w*.49,y+3.157,Z+.098],.067,bamboo,stage)
      b.rod([x-w*.49,y+3.157,Z+.098],[x+w*.49,y,Z+.098],.067,bamboo,stage)
    }
    if(r()<.524)b.box(x,5.993,Z-.046*side,w*.93,2.671,.081,r.pick([0x38766e,0x457576,0x4c7a6a]),angle,stage,51)
  }
  for(const s of [-1,1]){
    for(let k=0;k<4;k++){
      const X=x+w*(k/3-.5)*.873
      b.box(X,9.3,z+s*d*.427,.084,2.6,.084,0x705335,angle,stage)
    }
  }
  const growth=[id,3,6,0],huts=[id,3,1,0]
  for(let i=0;i<3;i++){
    const Z=z+r(.04,.456)*d
    const width=r(.31,.67)
    b.box(x-w*.466,width*.5+.138,Z,width,width,width,iron,angle,growth,53)
  }
  for(let j=0;j<2;j++){
    const Z=z+r(-.437,.42)*d
    const paint=r.pick([0xb0a890,0x5f685e,0x68828a])
    b.box(x,.265,Z,w*.9,.115,.093,paint,angle,growth)
    b.box(x+w*.451,.266,Z-.314,.11,.119,.738,paint,angle,growth)
  }
  if(r()<.53){
    const X=x+w*.345
    b.box(X,d*.102,z+.164,.411,d*.218,.39,0x53463c,angle,huts,52)
    b.box(X,d*.213,z+.164,.58,.152,.566,iron,angle,huts)
  }
  if(r()<.65){
    const cross=[id,3,10,0]
    const tx=x+r(-.164,.076)*w,tz=z+d*.392
    const yaw=r(-.324,.249)
    const dd=r(.672,1.418)
    for(let i=0;i<3;i++){
      const h=r(.456,.94),pos=tx+.641*i
      b.part('cyl',pos,.143+h*.5,tz,dd*.44,h,dd*.44,r.pick(roof),angle,cross)
      b.part('cyl',pos,.14+h,tz,dd*.461,.071,dd*.461,0x3e433e,angle,cross)
    }
    b.box(tx-1.24,.509,tz,1.046,.727,1.029,r.pick(roof),[0,yaw,0],cross,53)
  }
}
