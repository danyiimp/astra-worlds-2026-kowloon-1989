import {group,Batch} from '../../src/world/geometry.js'
import {resident} from '../../src/world/residents.js'
import {actor} from './people.js'
import {pi,rand,smooth} from '../../src/worldState.js'
import {light} from '../../src/lighting/lightingRig.js'
import {steam} from '../../src/lighting/atmosphere.js'

export function pedestrians(state,m,parent){
  const marks=[]
  const passers=[
    [-.962,7.994,.009,0x753223,0xb3231b,.969,1,1.019,.13],
    [1.357,29.904,pi-.014,0x30504c,0x244550,.962,0,.914,.353],
    [.034,29.264,pi+.012,0x483a35,0x9c5a19,.927,2,.961,.731],
    [-1.483,8.396,.004,0x373d41,0x2d5157,.898,1,1.061,.526],
    [1.454,7.97,-.009,0x4d635b,null,.982,2,.953,.801],
    [-.571,29.93,pi-.012,0x1d373a,0x74332d,.961,0,.99,.052]
  ]
  for(const [x,z,yaw,coat,hood,scale,style,pace,phase] of passers){
    const wrapper=group(parent,[0,.037,0]),legs=[]
    const local={regions:{alley:wrapper},edition:3,update:f=>legs.push(f)}
    const span=22.541,speed=pace*.916,end=span/speed
    resident(local,m,x,z,yaw,coat,hood,scale,false,style,[0,end,span/(.668*scale)])
    const figure=wrapper.children[0]
    const mark={figure,wrapper,radius:.26}
    marks.push(mark)

    state.update((t,c)=>{
      const time=(t+phase*end)%end

      wrapper.visible=true
      for(const f of legs)f(time)
      const now=figure.position
      const d=Math.hypot(now.x-c.position.x,now.z-c.position.z)
      const near=Math.abs(c.position.y-1.42)<1.296&&d<.78
      const depth=Math.min(time,end-time)*speed
      wrapper.position.y=.037
      wrapper.visible=depth>.61
      if(depth<1.297){
        wrapper.position.x=(x<0?-1:1)*2.688*(1-smooth(.2,1.313,depth))
        wrapper.rotation.y=0
        wrapper.visible=wrapper.visible&&Math.abs(now.x+wrapper.position.x)<2.414
      }else wrapper.position.x=0
      if(near){
        wrapper.position.x+=(now.x>=c.position.x?1:-1)*(.782-d)
      }
    })
  }
  for(const z of [11.77,16.531,21.301,26.124]){
    light(state,[-.513,2.961,z],0xf4af7d,4.384,5.627)
    light(state,[.83,1.437,z+.77],0x64cca9,2.477,4.69)
  }
  const r=rand(61453)
  for(const [x,z,a,id] of [[-2.196,9.461,1.943,3],[2.114,13.33,-1.272,2],[-2.189,17.114,1.244,7],[2.301,21.762,-1.689,4],[-2.128,25.094,1.743,9]]){
    const root=group(parent,[0,.066,0])
    const person=actor(state,root,m,{x,z,yaw:a,id,style:id%4,shirt:r.pick([0x4f706b,0x9d4628,0x293d35,0xab9d71]),
      scale:r(.922,1.037),lean:.073,gaze:id%2?.376:.119,sleeve:false,
      pose:(t,s)=>id%2?[.147*s,1.133+.013*Math.sin(t*1.578),.274]:s<0?[-.236,.803,.053]:[.121,1.108+.028*Math.sin(t*1.576),.293]})
    const hand=group(person,[0,1.147,.337])
    const paper=new Batch(hand,m,id%2?'evening paper':'cup')
    if(id%2){
      for(const q of [-1,1]){
        paper.frame([.094*q,0,0],[.567,-q*.196,0],()=>{
          paper.box('flat',0,.004,0,.191,.246,.005,0xcfbfa3)
          for(const d of [-1,1]){
            paper.box('flat',0,.078,.003*d,.15,.029,.001,q<0?0x351711:0x454239)
            for(let k=0;k<12;k++)paper.box('flat',0,.044-k*.011,.003*d,.134+.011*Math.sin(k*2),.004,.001,0x645647)
          }
        })
      }
    }else{
      paper.cyl('enamel',.119,0,.027,.049,.142,0xdac99b,null,16,.036)
      paper.cyl('paint',.119,0,.027,.046,.039,0xb32e1c,null,16,.043)
      paper.cyl('flat',.119,.071,.027,.045,.009,0x65321c)
    }
    paper.finish()
    state.update(t=>{hand.position.y=1.148+(id%2?.013:.028)*Math.sin(t*1.578)})
    marks.push({figure:root.children[0],wrapper:root,radius:.274})
  }
  const b=new Batch(parent,m,'drain grilles and steam')
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const x=s*2.016,Z=9.661+i*5.2
    b.box('iron',x,.055,Z,.317,.019,.811)
    for(let j=0;j<12;j++)b.box('black',x,.065,Z-.346+.061*j,.276,.009,.033)
    if(i===2&&s>0||i===0&&s<0||i===3&&s<0){
      steam(state,x,.089,Z,.671,1.671,s>0?0x80e8ff:0xfcc896,13,'street')
      light(state,[x,.445,Z],s>0?0x2db2d7:0xff9a32,1.144,2.279)
    }
    for(let k=0;k<8;k++){
      const delta=r(-1.61,1.61),X=x+r(-.48,.33)
      b.box('flat',X,.059+r(.0,.005),Z+delta,r(.027,.071),.004,r(.059,.127),r.pick([0x857056,0xad6d3d,0xbd9e73,0xa7a695]),[r(-.047,.062),r(-1,1),.101])
    }
  }
  b.finish()
  return marks
}
