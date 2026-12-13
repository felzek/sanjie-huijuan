import {aim,tau} from './run.js'
import {hero,monster} from './puppet.js'
import {halos} from './spells.js'
const {sin,cos,PI}=Math

function oval(c,x,y,r,h,fill,stroke,w=1) {
  c.beginPath();c.ellipse(x,y,r,h,0,0,tau)
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
}
function glow(c,x,y,r,color){
  const grad=c.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,color+'ce');grad.addColorStop(.46,color+'56');grad.addColorStop(1,color+'00')
  c.fillStyle=grad;c.fillRect(x-r,y-r,r*2,r*2)
}
function star(c,x,y,r,color){
  c.beginPath()
  for(let i=0;i<8;i++){
    const v=i%2?r*.24:r
    c.lineTo(x+cos(i*PI/4)*v,y+sin(i*PI/4)*v)
  }
  c.fillStyle=color;c.fill()
}
function flower(c,r,color){
  for(let i=0;i<8;i++){
    c.rotate(PI/4)
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(r*.5,-r*.47,r,0)
    c.quadraticCurveTo(r*.5,r*.47,0,0)
    c.fillStyle=color+'76';c.fill();c.strokeStyle='#fff3eb';c.lineWidth=1.4;c.stroke()
  }
}
function slash(c,r,color,phase){
  c.rotate(phase*5)
  for(let i=0;i<3;i++){
    c.rotate(tau/3)
    c.beginPath();c.arc(0,0,r,0,2.4)
    c.quadraticCurveTo(-.5*r,1.11*r,.22*r,.74*r)
    c.quadraticCurveTo(.87*r,.52*r,r,0)
    c.fillStyle=color+'ae';c.fill()
    c.beginPath();c.arc(0,0,r,.31,2.27)
    c.lineWidth=3;c.strokeStyle='#fff7c8';c.stroke()
    c.beginPath();c.arc(0,0,r+5,.7,1.46)
    c.lineWidth=2;c.strokeStyle=color;c.stroke()
  }
}
function light(c,e,n){
  const {color,type,x0,y0,x,y}=e
  if(type==='thunder'){
    c.beginPath();c.moveTo(x0-x,y0-y)
    for(let i=1;i<9;i++){
      const s=1-i/9,j=sin(i*133+x+y+n*3)*14
      c.lineTo((x0-x)*s+j,(y0-y)*s+sin(j)*9)
    }
    c.lineTo(0,0);c.lineWidth=8;c.strokeStyle=color+'ad';c.stroke()
    c.lineWidth=2.3;c.strokeStyle='#ffffff';c.stroke()
  }else{
    const d=Math.max(0,1-n*2)
    c.translate((x0-x)*d,(y0-y)*d)
    c.rotate(e.a);c.fillStyle=color
    c.beginPath();c.moveTo(19,0);c.lineTo(-42,-6);c.lineTo(-18,0);c.lineTo(-42,6);c.fill()
    if(type==='hound'){
      c.fillStyle='#18202e';c.strokeStyle=color;c.lineWidth=2
      const h=new Path2D('M-15 -5 L-38 -15 L-29 -1 L-38 9 L-10 5 L6 12 L20 13 L10 -1 L23 -3 L15 -11 L7 -18 L6 -8Z')
      c.fill(h);c.stroke(h);star(c,13,-6,3,'#ffff88')
    }
  }
}
function effect(c,e,numbers) {
  const {type,x,y,color,r}=e
  if(type==='text'&&!numbers)return
  const n=1-e.left/e.life,k=1-(1-n)**3
  c.save();c.translate(x,y);c.globalAlpha=Math.min(1,(1-n)*2)
  if(type==='text'){
    const font=e.crit?28:18
    c.font='bold '+font+'px Georgia';c.textAlign='center'
    c.lineWidth=3;c.strokeStyle='#2b1313';c.fillStyle=color
    c.strokeText(e.text,0,-40*k);c.fillText(e.text,0,-40*k)
  }else if(type==='dash'){
    c.rotate(e.a);c.fillStyle=(e.fire?'#ff7431':color)+'c1'
    for(let i=-1;i<=1;i++){
      c.beginPath();c.moveTo(-78,i*18);c.lineTo(4,i*15-9);c.lineTo(10,i*15);c.fill()
    }
  }else if(type==='spark'||type==='smoke'){
    c.rotate(e.seed||0)
    for(let i=0;i<7;i++){
      c.rotate(2.696)
      if(type==='spark')star(c,4+22*k,0,(1-n)*7,i%2?color:'#fff8c0')
      else oval(c,k*e.size*1.4,0,6+12*k,6+12*k,i%2?'#24182077':'#ffefc459')
    }
  }else if(type==='thunder'||type==='sword'||type==='hound')light(c,e,n)
  else if(type==='comet'){
    c.translate(70*(1-n),-240*(1-n))
    glow(c,0,0,32,color);oval(c,0,0,10,12,'#fff2a7')
  }else{
    c.globalCompositeOperation='lighter'
    const radius=r*(.3+.7*k)
    if(type==='seal'){
      c.rotate(1.5*n)
      for(let i=0;i<3;i++)oval(c,0,0,radius-i*6,radius-i*6,null,color+'c0',2)
      c.strokeStyle='#ffedac';c.lineWidth=2
      for(let i=0;i<8;i++){
        c.rotate(PI/4);c.strokeRect(-radius*.704,-radius*.704,radius*1.408,radius*1.408)
        c.rotate(.04);star(c,radius*.86,0,14,'#fff3c8')
      }
    }else if(type==='lotus')flower(c,radius,color)
    else if(['wind','sweep','ribbon'].includes(type)){
      c.scale(e.reverse?-1:1,.85);c.rotate(e.a||0)
      slash(c,radius,color,n)
      if(type==='sweep')slash(c,radius*.81,color,n+.63)
    }else{
      glow(c,0,0,radius*1.16,color);oval(c,0,0,radius,radius,null,color,5*(1-n))
      for(let i=0;i<15;i++){
        c.rotate(2.414);star(c,radius*(.78+i%3*.13),0,9*(1-n),i%2?color:'#fff6d4')
      }
    }
  }
  c.restore()
}
function shot(c,b){
  c.save();c.translate(b.x,b.y-7);c.rotate(b.angle)
  const color=b.hostile?'#ff4337':b.color
  if(b.hostile){
    glow(c,0,0,b.width*2.7,color)
    oval(c,0,0,b.width,b.width,'#d40626','#ffcb8a',2)
    oval(c,0,0,b.width*.5,b.width*.5,'#ffffd9')
  }else if(b.type==='flower'){flower(c,24,color)}
  else{
    c.globalCompositeOperation='lighter'
    const curved=b.type==='moon'||b.type==='wind'
    glow(c,0,0,curved?34:24,color)
    const path=new Path2D(curved?'M-19 -40 Q16 0 -19 40 Q42 0 -19 -40':'M-71 -6 L20 0 L-71 6 L-39 0Z')
    c.fillStyle=color;c.fill(path);c.strokeStyle='#fff6d4';c.lineWidth=1.7;c.stroke(path)
  }
  c.restore()
}
function danger(c,g){
  for(const z of g.zones){
    oval(c,z.x,z.y,z.r,z.r,'#db152037','#ff9e89',2.5)
    oval(c,z.x,z.y,z.r*(1-z.left/z.delay),z.r*(1-z.left/z.delay),'#ff221d76','#ff514b',1)
  }
  for(const e of g.enemies){
    if(e.kind&&e.cd>0&&e.cd<.63&&e.stop<=0){
      const f=1-e.cd/.63
      glow(c,e.x,e.y-e.size*1.62,14+f*24,'#ff7f46')
      star(c,e.x,e.y-e.size*1.62,6+10*f,'#fff6ac')
    }
    if(e.charge>.46){
      c.save();c.translate(e.x,e.y);c.rotate(e.heading)
      c.fillStyle='#ff251b77';c.fillRect(0,-54,396,108)
      c.strokeStyle='#ffb781';c.lineWidth=2.4;c.strokeRect(0,-54,396,108);c.restore()
    }
  }
}
function foliage(c,g,w,h){
  const t=g.elapsed*32
  for(let i=1;i<48;i++){
    const y=((i*57+t*(1+i%5*.3))%(h+40))-20
    const x=(i*319+w*4+cos(.018*t+i)*57-.41*y)%w
    c.save();c.translate(x,y);c.rotate(y*.016+i)
    oval(c,0,0,1.6+i%5,1.38,[i%2?'#ffb450bb':'#ee481cc9','#ffb8e0b0','#aefbf5b0'][g.map])
    c.restore()
  }
}
export function frame(c,g,textures,settings,width,height,dpr){
  const {p,t}=g
  const zoom=Math.max(width/1260,height/1260,Math.min(width/580,height/654))
  const w=width/zoom,h=height/zoom
  const clamp=(v,k)=>Math.min(651-k*.5,Math.max(-651+k*.5,v))
  const shake=settings.motion?Math.max(0,g.wound*16,g.flash*11):0
  const cx=clamp(p.x,w)+shake*sin(t*125)
  // Keep a full figure between the top edge of the arena and the clock.
  const clearance=Math.min(330,119+(width<630?140:87)/zoom)
  const cy=Math.min(clamp(p.y-24,h),p.y+h/2-clearance)+shake*cos(t*103)
  c.setTransform(dpr*zoom,0,0,dpr*zoom,0,0)
  c.save();c.translate(w*.5-cx,h*.5-cy)
  if(cy-h/2< -663){
    c.save();c.translate(0,-1338);c.scale(1,-1)
    c.drawImage(textures['ground'+g.map],-669,-669,1338,1338)
    c.fillStyle='#180f1aaa';c.fillRect(-669,-669,1338,1338);c.restore()
  }
  c.drawImage(textures['ground'+g.map],-669,-669,1338,1338)
  c.fillStyle='#170b1823';c.fillRect(-669,-669,1338,1338)
  danger(c,g)
  for(const l of g.loot){
    if(l.peach){
      oval(c,l.x,l.y,9,8,'#ff6c89','#ffee95',1.5);oval(c,l.x+4,l.y-8,5,2,'#aff270')
    }else{
      glow(c,l.x,l.y,17,'#20dfdf')
      c.save();c.translate(l.x,l.y);c.rotate(PI/4)
      c.fillStyle='#37ede4';c.fillRect(-4,-4,8,8)
      c.strokeStyle='#d2ffff';c.lineWidth=1.5;c.strokeRect(-4,-4,8,8);c.restore()
    }
  }
  for(const e of g.enemies){
    if(e.dead)continue
    oval(c,e.x,e.y,e.size*1.4,e.size*.46,'#0f071772',e.elite||e.boss?'#ff6739':null,2.5)
  }
  oval(c,p.x,p.y,37,17,'#21142398',g.color,2)
  for(const e of g.enemies.slice().sort((a,b)=>a.y-b.y))if(!e.dead)monster(c,g,e,textures.yaoguai)
  for(const ring of halos(g)){
    glow(c,ring.x,ring.y,25,'#ffcf48')
    oval(c,ring.x,ring.y,14,14,null,'#ffb127',5);oval(c,ring.x,ring.y,14,14,null,'#fff7bb',2)
  }
  for(const b of g.shots)shot(c,b)
  for(const e of g.fx)if(e.type!=='text')effect(c,e,settings.numbers)
  hero(c,g,textures.chibi)
  for(const e of g.fx)if(e.type==='text')effect(c,e,settings.numbers)
  const boss=g.boss
  if(boss&&(Math.abs(boss.x-cx)>w*.5||Math.abs(boss.y-cy)>h*.5)){
    c.save();c.translate(p.x,p.y);c.rotate(aim(p,boss));c.fillStyle='#ff7170';c.fill(new Path2D('M85 -10 L106 0 85 10Z'));c.restore()
  }
  c.restore()
  if(settings.motion)foliage(c,g,w,h)
  const v=c.createRadialGradient(w*.5,h*.5,h*.21,w*.5,h*.5,Math.hypot(w,h)*.52)
  v.addColorStop(0,'#17121a00');v.addColorStop(.6,'#17121a03')
  v.addColorStop(1,g.wound>0?'#d1121288':'#0e0618a5')
  c.fillStyle=v;c.fillRect(0,0,w,h)
}
