import { pi, TAU } from '../worldState.js'

export function grille(b,x,y,z,w,h,bars=8,color=0x92816d,ornate=true){
  for(const s of [-1,1]){
    b.box('iron',x+s*w/2,y,z,.035,h,.036,color)
    b.box('iron',x,y+s*h/2,z,w,.035,.036,color)
    b.box('iron',x,y+s*h*.24,z,w,.017,.018,color)
  }
  for(let i=1;i<bars;i++){
    const X=x-w/2+w*i/bars
    b.rod('steel',[X,y-h/2,z],[X,y+h/2,z],.007,color,6)
    if(ornate&&i%2){
      b.beam('iron',[X-w/bars*.65,y,z],[X,y+h*.22,z],.011,.012,color)
      b.beam('iron',[X+w/bars*.65,y,z],[X,y+h*.22,z],.011,.012,color)
      b.beam('iron',[X-w/bars*.65,y,z],[X,y-h*.22,z],.011,.012,color)
      b.beam('iron',[X+w/bars*.65,y,z],[X,y-h*.22,z],.011,.012,color)
    }
  }
}

export function acUnit(b,x,y,z,w=.82,detailed=true){
  const s=w/.82
  const row=0xbeb9a3
  b.box('metal',x,y,z,w,.544*s,.57*s,0xf0ebd8)
  const front=z+.295*s
  b.box('black',x-w*.139,y,front,.453*s,.442*s,.018,row)
  b.box('iron',x+w*.302,y,front,.221*s,.394*s,.014,0xffffff)
  for(let j=0;j<9;j++)b.box('pvc',x+w*.302,y+s*(-.164+j*.041),front+.023,.193*s,.019*s,.03,0xffffff)
  const X=x-w*.139
  b.cyl('rubber',X,y,front+.024,.209*s,.023,0xffffff,[pi/2,0,0],20)
  if(detailed){
    for(let j=0;j<5;j++){
      const a=TAU*j/5
      b.ball('iron',X+.116*s*Math.cos(a),y+.116*s*Math.sin(a),front+.045,.181*s,.089*s,.024,0xf1eddd,[0,0,a+.31],8)
    }
    for(let j=1;j<=6;j++)b.ring('iron',X,y,front+.069,j*.033*s,.0046*s,0xffffff,null,20)
    for(let j=0;j<4;j++){
      const a=pi*j/4,u=.205*s*Math.cos(a),v=.205*s*Math.sin(a)
      b.rod('iron',[X-u,y-v,front+.074],[X+u,y+v,front+.074],.005*s,0xffffff,5)
    }
    b.box('paint',x+w*.311,y+.216*s,front+.016,.122*s,.035*s,.009,0xab2822)
  }else{
    for(let j=-4;j<=4;j++)b.box('pvc',X,y+j*.043*s,front+.043,.405*s,.014,.018,0xa9a391)
  }
  for(const sign of [-1,1]){
    const off=x+sign*.293*s
    b.box('iron',off,y-.293*s,z,.046,.039,.693*s,0xffffff)
    b.rod('iron',[off,y-.298*s,z+.233*s],[off,y-.529*s,z-.29*s],.021,0xffffff)
  }
}

export function crate(b,x,y,z,color=0xb63529,w=.54,h=.31,d=.371){
  b.box('flat',x,y+.018,z,w,.033,d,color)
  for(const side of [-1,1]){
    for(const k of [.04,.21,.97]){
      b.box('paint',x,y+k*h,z+side*d/2,w,.026,.023,color)
      b.box('paint',x+side*w/2,y+k*h,z,.024,.027,d,color)
    }
    for(let j=0;j<=8;j++)b.box('paint',x-w*.5+w*j/8,y+h/2,z+side*d*.5,.029,h,.021,color)
    for(let j=0;j<=5;j++)b.box('paint',x+side*w*.5,y+h/2,z-d*.5+d*j/5,.019,h,.029,color)
  }
}

export function pipeJoint(b,x,y,z,r,axis=0){
  const rot=axis===1?[pi/2,0,0]:axis===2?[0,0,pi/2]:null
  b.cyl('metal',x,y,z,r*1.21,.119,0xd7d3b9,rot)
  b.cyl('iron',x,y,z,r*1.26,.033,0xffffff,rot)
}
