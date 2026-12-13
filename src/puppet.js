// All coordinates are relative to the ankle line. Head, arms, robe, sash,
// two feet and held item have separate pivots and share the combat clock.
const {sin,cos,PI}=Math
const ink='#23171ced',gold='#ffd170'
const fabrics=[
  ['#ac2c12','#34232b','#ecaa32'],['#eb3534','#ac1321','#ffecac'],
  ['#5cb59a','#f3eddd','#116968'],['#af1323','#102823','#5faa80'],
  ['#25369c','#373d60','#c7e8ff'],['#f89cac','#ffedda','#269489']
]
const sections=[
  [6,8,493,472],[512,42,501,428],[1026,0,510,511],
  [6,512,496,494],[514,495,504,518],[1028,514,502,503]
]
function stroke(c,path,fill,line=ink,w=1.8){
  const outline=new Path2D(path)
  if(fill){c.fillStyle=fill;c.fill(outline)}
  if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(outline)}
}
function band(c,x1,y1,x2,y2,color,w){
  c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2)
  c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
function rod(c,id,accent,swing,t){
  c.save()
  c.rotate(([-.75,-.53,-.87,-.55,-.6,-.68][id])+swing*(id===0?2.8:.97)+sin(t*4)*.039)
  const length=[54,51,39,34,49,31][id],base=[-45,-39,-9,-12,-37,-11][id]
  band(c,base,0,length,0,ink,7)
  band(c,base,0,length,0,id<2?'#d3341c':id===5?'#29694d':'#252036',4.3)
  band(c,base,-1,length,-1,'#ffda78',.97)
  if(id===0){
    for(const x of [-1,1]){
      const n=x>0?length:base
      band(c,n,0,n-x*11,0,gold,5)
      band(c,n,-1,n-x*11,-1,'#fff4c6',1.6)
      band(c,n-x*16,-2,n-x*16,2,gold,2.4)
    }
  }else if(id===1||id===4){
    c.translate(length-7,0)
    stroke(c,'M-1 0 Q-8 9 -20 11 L-11 4 L-18 2 L-6 -5Z',id===1?'#ff331b':'#4361bf')
    if(id===4)stroke(c,'M-2 0 Q3 -11 18 -12 L11 -5 L17 0 L11 5 L18 12 Q2 10 -2 0','#a3cfeb')
    stroke(c,'M-1 0 L8 -5 L28 0 L8 5Z','#fff4d7')
    band(c,3,0,18,0,accent,2)
  }else if(id===2){
    stroke(c,'M8 -4 L42 -4 L57 0 L42 4 L8 4Z','#c5fffa')
    band(c,9,0,49,0,'#477b99',1.4);band(c,7,-8,7,8,gold,4)
  }else if(id===3){
    stroke(c,'M11 0 Q24 -25 54 -12 L46 -6 L56 -7 L60 5 Q32 28 11 0','#228463')
    stroke(c,'M10 0 Q31 4 56 0 M22 0 L30 -10 M34 1 L40 9 M39 1 L46 -7',null,gold,1.3)
  }else{
    c.translate(length,0)
    for(let i=-2;i<=2;i++){
      c.save();c.rotate(i*.61)
      stroke(c,'M0 0 Q2 -10 16 0 Q4 10 0 0','#ffa4bc','#862d49',1.4)
      c.restore()
    }
  }
  c.restore()
}
export function hero(c,g,heads){
  const {p,hero:id,elapsed:t}=g
  const [sash,coat,trim]=fabrics[id]
  const beat=sin(p.step)*p.move,air=id===5||id===2
  const swing=Math.max(0,1-p.attack/.259)
  const jab=sin(swing*PI)
  const ult=Math.max(0,g.flash)*2
  const lean=.12*beat+.41*(p.dash>0)+.19*jab
  const bounce=air?5+sin(t*4)*3:Math.abs(beat)*4+sin(t*3)*1.6
  c.save();c.translate(p.x,p.y);c.scale(p.face,1)
  c.translate(0,-bounce-13*ult)
  c.lineJoin=c.lineCap='round'
  // A two-phase trail keeps the free end behind the shoulder on a stride.
  for(const i of [1,-1]){
    const flap=sin(5*t+i*1.9)*8+6*beat,reach=48+16*p.move+7*i
    const end=-22+i*8+flap-(p.dash>0?14:0)
    c.beginPath();c.moveTo(1,-40)
    c.bezierCurveTo(-25,-46,-29,end-12,-reach,end)
    c.quadraticCurveTo(-reach+9,end,-reach+3,end+8)
    c.bezierCurveTo(-29,end-9,-25,-27,1,-33)
    c.fillStyle=sash;c.fill();c.lineWidth=1.5;c.strokeStyle=ink;c.stroke()
    c.lineWidth=.9;c.strokeStyle=gold;c.stroke()
  }
  if(id===0){
    stroke(c,'M-7 -23 C-28 -20 -22 1 -38 -6 Q-47 -14 -38 -17',null,ink,6)
    stroke(c,'M-7 -23 C-28 -20 -22 1 -38 -6 Q-47 -14 -38 -17',null,'#be6323',3)
  }
  for(const i of [-1,1]){
    c.save();c.translate(i*7,-20)
    c.rotate(i*(.37+.81*beat)+.36*(p.dash>0))
    stroke(c,'M-6 -2 L6 -2 L5 10 Q14 14 11 20 L-5 20Z',id===5?'#904156':'#302436')
    stroke(c,'M-6 4 L6 7 L5 12 L-5 10Z',trim,ink,1)
    band(c,-4,19,10,19,'#ffd491',1.65)
    if(id===1){
      c.strokeStyle='#ffbb39';c.lineWidth=2.5;c.beginPath();c.arc(2,16,10,0,PI*2);c.stroke()
      stroke(c,'M-5 22 L-23 17 L-8 14 L-16 10 L0 9Z','#ff711e','#ffdc64',1)
    }
    c.restore()
  }
  c.translate(0,-21);c.rotate(lean)
  c.save();c.rotate(-beat*.14)
  stroke(c,air||id===3?'M-10 -10 L11 -10 L19 13 L1 18 L-25 10Z':'M-10 -9 L10 -9 L18 6 L3 11 L-18 6Z',coat)
  if(air||id===3){
    stroke(c,'M-10 -7 Q-21 6 -29 7 L-17 13 L7 17 Q-7 5 -7 -6Z',trim)
    stroke(c,'M0 -7 Q-3 7 -7 9 L6 16 L15 13 Q9 4 9 -6Z',coat)
    stroke(c,'M5 -3 L10 12 M-22 8 L-11 12 L-7 9 M0 13 L9 15 L17 11',null,gold,1.35)
    stroke(c,'M-6 -7 L-4 6 L0 11 L2 -6Z',sash,trim,1)
  }else{
    for(const i of [-1,1]){
      c.save();c.scale(i,1)
      stroke(c,'M6 -6 L13 -6 L22 6 L10 10Z',trim)
      stroke(c,'M8 -2 L14 -3 L18 5 L11 7Z',coat,'#ffffcc',1)
      stroke(c,'M9 2 L15 0 M11 5 L17 3',null,trim,1.4);c.restore()
    }
    stroke(c,'M-9 -6 L8 -6 L11 8 L4 14 L-7 10Z',sash)
    stroke(c,'M-5 -6 L6 -7 L7 6 L3 10 L-3 7Z',coat,trim,1.6)
    stroke(c,'M0 -5 L4 -3 L2 6Z',gold,null)
  }
  c.restore()
  stroke(c,'M-11 -4 L-17 -25 Q1 -34 17 -24 L11 -4Z',coat)
  stroke(c,'M-13 -24 L4 -6 L14 -23 L8 -8',null,trim,4)
  stroke(c,'M-12 -23 L5 -8 L15 -23 M-11 -14 L-5 -9 L-11 -10',null,'#ffe7a9',1.28)
  stroke(c,'M-14 -7 L13 -9 L14 -4 L-13 -2Z',sash)
  stroke(c,'M0 -6 L5 -10 L9 -6 L5 -2Z',gold)
  const handX=19+12*jab,handY=-17+5*beat-20*ult
  for(const i of [-1,1]){
    const x=i<0?(-19+5*beat):handX,y=i<0?(-9+6*beat-23*ult):handY
    band(c,i*12,-23,x,y,ink,15)
    band(c,i*12,-23,x,y,coat,12)
    c.save()
    c.translate(i*13,-22)
    c.scale(i,1);c.rotate(Math.atan2(y+22,(x-i*13)*i))
    if(air||id===3){
      stroke(c,'M-4 -7 Q2 -10 12 -7 L17 8 L7 15 L-3 8Z',coat)
      stroke(c,'M8 -7 L13 8 L6 13 L2 9',null,trim,3)
      stroke(c,'M10 -7 L15 8 L8 14',null,'#ffdc91',1)
    }else{
      stroke(c,'M-6 -6 L1 -10 L8 -7 L10 1 L4 8 L-5 7Z',trim)
      stroke(c,'M-4 -6 L0 -7 L7 -5 L6 0 L1 5 L-4 4Z',coat,gold,1.4)
      stroke(c,'M-2 0 L1 -5 L4 -1 L0 3Z','#ffde84',null)
    }
    c.restore()
    band(c,x-4,y-4,x+2,y-3,trim,3)
    if(i>0){c.save();c.translate(x,y);rod(c,id,trim,jab,t);c.restore()}
    c.save();c.translate(x,y)
    stroke(c,'M-5 -4 L-2 -6 L4 -4 L6 1 L3 5 L-4 4 L-6 1Z',id===0?'#a84e22':coat,ink,1.6)
    stroke(c,'M-4 -2 L3 -4 L4 -1 L-3 1Z',trim,null)
    band(c,-3,2,4,1,gold,1.2);c.restore()
  }
  stroke(c,'M-18 -25 Q0 -16 16 -25 L13 -18 Q0 -12 -16 -19Z',sash)
  c.translate(1,-45);c.rotate(-lean*.5+.044*sin(t*3)-.16*jab)
  const [x,y,w,h]=sections[id]
  c.drawImage(heads,x,y,w,h,-30,-32,60,58)
  c.restore()
}

// Tight UVs avoid the colored fringe from adjacent sprites on the atlas.
const tiles=[
  [25,44,336,352],[405,45,400,357],[774,0,480,405],
  [0,444,373,375],[353,408,405,414],[791,407,463,416],
  [0,868,404,364],[390,867,430,384],[763,822,491,432]
]
// Neighboring props interleave in the sheet. Separate them in atlas space.
const masks=[
  null,'M405 45H805V203L746 237V402H405Z','M774 0H1254V405H774V208L810 170V42Z',
  'M0 444H373V636L357 669V819H0Z','M353 408H758V822H353V705L361 665L404 590V435Z',null,
  'M0 868H404V1050L386 1123V1232H0Z','M390 867H820V971L768 1023V1251H390V1104L410 1064V913Z',
  'M824 822H1254V1254H763V1103L824 1014Z'
].map(d=>d?new Path2D(d):null)
export function monster(c,g,e,atlas){
  const {boss,elite,kind,size,x,y}=e
  const id=g.map*3+kind,[sx,sy,sw,sh]=tiles[id]
  const stride=e.stop>0?0:sin(e.age*(boss?7:11.5)+e.serial)
  const rise=Math.min(1,.38+e.age*3)
  const h=(boss?164:elite?100:kind?70:53)*rise,w=h*sw/sh
  const bob=stride*(kind===0&&g.map===1?6:2)
  c.save();c.translate(x,y+4)
  if(e.elite||boss){
    c.fillStyle='#29151c';c.fillRect(-size,-h-9,2*size,5)
    c.fillStyle='#f45839';c.fillRect(-size,-h-9,2*size*e.hp/e.max,5)
  }
  c.translate(0,-h*.39+bob)
  c.scale(x>g.p.x?-1:1,1)
  c.rotate(.038*stride+.32*e.action-.99*e.flash-(e.charge>.46?.16:0))
  c.globalAlpha=rise
  if(e.ward>0||e.stop>0)c.globalAlpha=.73
  if(e.flash>.045)c.globalAlpha=.63
  c.scale(w/sw,h/sh)
  c.translate(-sx-sw*.5,-sy-sh*.61)
  if(masks[id])c.clip(masks[id])
  c.drawImage(atlas,sx,sy,sw,sh,sx,sy,sw,sh)
  c.restore()
}
