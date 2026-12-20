import {BufferGeometry,Float32BufferAttribute,DoubleSide,Mesh,MeshBasicMaterial} from 'three'
import {Batch,group,basic,face} from '../../src/world/geometry.js'
import {rand,pi,TAU,smooth} from '../../src/worldState.js'
import {paint} from '../../src/world/textures.js'
import {sign} from '../../src/world/signage.js'
import {clothesline,householdMaterials} from '../../src/world/domestic.js'
import {acUnit} from '../../src/world/fixtures.js'
import {treeArtist} from './planting.js'
import {lantern} from './garden.js'

function swifts(scene){
  const flock=group(scene),r=rand(731)
  const wing=new BufferGeometry()
  wing.setAttribute('position',new Float32BufferAttribute([
    -.03,.074,.086, -.169,.102,.056, -.357,.162,-.124,
    -.28,.12,-.097,-.177,.066,-.079,-.04,.046,-.104, 0,0,0
  ],3))
  wing.setIndex([0,1,6,6,1,5,1,4,5,1,3,4,1,2,3])
  const mat=basic(0x19171b,1,{side:DoubleSide})
  const birds=Array.from({length:31},()=>{
    const root=group(flock)
    const shape=new Batch(root,{},'swifts',false)
    shape.ball(mat,0,.033,0,.087,.07,.29,0xffffff,null,7)
    shape.box(mat,0,.032,-.153,.076,.026,.097,0xffffff,[.037,0,.213])
    shape.finish()
    const pair=[-1,1].map(s=>{
      const mesh=new Mesh(wing,mat);mesh.scale.x=s
      root.add(mesh);return mesh
    })
    root.scale.setScalar(r(1.09,1.66))
    return {root,pair,x:r(-14,14),y:r(-5.4,6.6),z:r(-13,15),phase:r(0,TAU),speed:r(.73,1.22)}
  })
  return time=>{
    const f=time-1.42
    flock.visible=time<6
    if(!flock.visible)return
    for(const {root,pair,x,y,z,phase,speed} of birds){
      const a=phase+time*1.371
      const u=f*speed
      root.position.set(17+x+u*13.85,72.18+y+u*.36+Math.sin(a),137+z-u*10.215)
      const flap=.129+.97*Math.sin(time*23.881+phase)*smooth(.014,.621,Math.sin(.66*a))
      root.rotation.set(-.223*Math.cos(a),2.206+.082*Math.cos(a),.338*Math.sin(.778*a),'YXZ')
      pair[0].rotation.z=flap;pair[1].rotation.z=-flap
    }
  }
}

function steamMap(){
  const r=rand(883)
  return paint(256,256,(c,w,h)=>{
    for(let i=0;i<236;i++){
      const radius=r(6,43),a=r(0,TAU),d=r(0,86)
      const x=w/2+Math.cos(a)*d,y=h/2+Math.sin(a)*d
      const g=c.createRadialGradient(x,y,0,x,y,radius)
      g.addColorStop(0,'#ffffff3b');g.addColorStop(.52,'#ffffff13');g.addColorStop(1,'#ffffff00')
      c.fillStyle=g;c.fillRect(x-radius,y-radius,2*radius,2*radius)
    }
  })
}

function rooftopSteam(scene,settings,materials){
  const r=rand(188)
  const plumes=group(scene),smoke=steamMap()
  const steam=[]
  for(let k=0;k<18;k++){
    const site=r.pick(settings.plan),base=r(0,TAU)
    for(let i=0;i<4;i++){
      const mat=new MeshBasicMaterial({map:smoke,color:r.pick([0xffc28e,0xffdb9c,0xa9d0dc,0xc0ad98]),transparent:true,opacity:.08,depthWrite:false})
      const plane=face(plumes,mat,site.x,site.height,site.z,1,1)
      steam.push({site,plane,base,i,speed:r(.157,.271)})
    }
  }
  return (t,y,camera)=>{
    plumes.visible=y>1954&&y<1992
    if(!plumes.visible)return
    const alpha=smooth(1954,1959,y)*(1-smooth(1990,1992,y))
    for(const {site,plane,base,i,speed} of steam){
      const a=(t*speed+base+i/4)%1
      const h=materials.uniforms.urbanState.value.image.data[site.id*16+2]
      plane.position.set(site.x+a*5.12+Math.sin(t*1.324+base),h+1.019+9*a,site.z-.541*a)
      plane.quaternion.copy(camera.quaternion)
      plane.rotateZ(base+a*1.893)
      plane.material.opacity=.052*Math.sin(pi*a)*alpha*(1-.64*materials.uniforms.night.value)
      plane.scale.setScalar(4.69+10.14*a)
    }
  }
}

export function buildFrontage(scene,state,m,settings,materials){
  const r=rand(8332)
  const street=group(scene,[0,0,37.417])
  const items={...m}
  householdMaterials(state,items)
  const b=new Batch(street,items,'southern balconies')
  const aerial=swifts(scene),steam=rooftopSteam(scene,settings,materials)
  const signs=[
    [-72,9.3,'玉成茶樓','jade'],[-55.5,12.6,'永興餅家','red'],[-40,9.87,'廣安藥行','azure'],
    [-28.8,11.3,'大眾舞廳','pink'],[-16.1,10.063,'龍津茶室','gold'],[-6.72,13.07,'光明理髮','jade'],
    [7.6,8.252,'無痛脫牙','red'],[19.3,11.63,'文記麵家','jade'],[33.677,12.7,'長樂旅館','gold'],
    [48.35,11.57,'永發電器','azure'],[62.54,10.58,'金魚水族','red'],[81.164,11.164,'娛樂戲院','jade']
  ]
  for(const [x,y,text,theme] of signs){
    const L=r(5.712,8.772)
    for(const s of [-1,1]){
      const H=y+s*L*.388
      b.box('metal',x,H,1.981,.104,.173,4.27,0x535e5a)
      b.rod('iron',[x,H-.66,.091],[x,H,3.737],.049)
      b.rod('iron',[x,H+.947,.456],[x,H,4.011],.037)
    }
    const a=sign(b,state,{text,theme,x,y,z:3.913,w:1.886,h:L,ry:-1.161,neon:true,power:4.513,bulb:0})
    a.emissiveIntensity=2.833
    for(let k=0;k<5;k++)b.sag('rubber',[x,y+2.118+k*.061,4.087],[x+2.212,y+2.9+k*.071,.672],.54,.022)
  }
  for(const site of settings.plan.filter(p=>p.j===13)){
    const {x,w,stories}=site
    const col=r.pick([0x734339,0x357169,0x436a74,0xc68a53,0x858068])
    const X=x-w*.417
    b.rod('metal',[X,.17,1.329],[X,site.height,1.329],.069,col)
    for(let k=1;k<stories;k++){
      const Y=k*2.94
      if(r()<.489){
        const Z=r(1.45,1.93)
        b.rod('iron',[x-w*.386,Y+2.161,.487],[x-w*.386,Y+2.161,Z],.026)
        b.rod('iron',[x+w*.298,Y+2.33,.429],[x+w*.298,Y+2.33,Z],.026)
        clothesline(b,[x-w*.386,Y+2.161,Z],[x+w*.298,Y+2.33,Z],r(.177,.311),r.int(4,8),r)
      }
      if(r()<.33)acUnit(b,x+r(-2.127,2.127),Y+.294,1.081,r(.711,1.117),false)
      if(r()<.256){
        const dx=r(-1.899,1.833),shade=r.pick([0xd98657,0x628078,0x8c4b38,0xc29969])
        b.box('sheet',x+dx,Y+2.452,1.147,r(2.84,4.188),.113,1.771,shade,[.201,0,.018])
        for(let l=0;l<3;l++){
          const H=Y+.922+r(-.1,.1)
          b.cyl('paint',x+dx+l*.311,H,1.483,.136,.239,0xab5532,null,9,.112)
          b.ball('flat',x+dx+l*.311,H+.221,1.483,.284,.421,.277,0x41653d,null,6)
        }
        b.box('metal',x+dx+.301,Y+.702,1.44,1.727,.102,.687,0x71624e)
      }
      if(k%2===0)b.box('metal',X,Y+.155,.723,.177,.176,1.474,0x6a726f)
      if(r()<.273)b.sag('rubber',[x-w*.5,Y+1.719,1.38],[x+w*.501,Y+.75,1.22],.81,.024)
    }
    if(site.i%3===0){
      const d=r(3.127,4.873)
      for(const s of [-1,1]){
        const ax=x+s*2.38
        b.rod('iron',[ax,5.771,.04],[ax,5.993,2.667],.077)
        b.rod('iron',[ax,7.551,.11],[ax,6.173,2.391],.053)
      }
      for(let j=0;j<7;j++){
        const X=x+d*(j/6-.5),Y=5.647+.681*((j-3)/3)**2
        lantern(b,X,Y,2.487,1.149)
        b.rod('iron',[X,Y+.285,2.487],[X,6.807,2.487],.019)
      }
      b.rod('metal',[x-2.624,6.813,2.487],[x+2.624,6.813,2.487],.053,0x52463c)
    }
  }
  b.finish()
  const bank=group(scene)
  const tree=treeArtist(items),grove=new Batch(bank,items,'chinese banyans')
  for(let k=0;k<28;k++)tree(grove,r,-101+k*7.35+r(-1.67,1.67),r(58.78,62.76),r(4.47,8.163),r()<.4?0:1)
  for(const s of [-1,1])for(let i=0;i<21;i++)tree(grove,r,s*r(127.4,130.3),35.97-i*5.938,r(5.34,8.07),i%2)
  grove.finish()
  for(const item of state.regions.horizon.children){
    if(item.material?.uniforms?.layer){
      item.scale.y=2.32
      item.material.fragmentShader=item.material.fragmentShader.replace('col,emergence),1.);','mix(col,horizon,.21+.27*fragUV.y),emergence),1.);')
    }
  }
  return (time,year,camera)=>{
    street.visible=year>1978&&year<1991.98
    street.position.z=36.133+1.284*smooth(1978,1984,year)
    street.scale.z=.001+.999*smooth(1978,1984,year)*(1-smooth(1991.3,1991.98,year))
    aerial(time)
    steam(time,year,camera)
  }
}
