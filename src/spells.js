import {heroes,paired,pairs} from './book.js'
import {tau,aim,along,distance} from './run.js'

const bolt=(g,angle,type,damage,color,width=13,speed=560,life=.83,pierce=20,origin=g.p)=>{
  g.shots.push({x:origin.x,y:origin.y-6,angle,type,damage,color,width,speed,life,pierce,seen:new Set()})
}
function repeat(g,n,interval,fire){
  for(let i=0;i<n;i++)g.queue.push({at:g.t+i*interval,fire:()=>fire(i)})
}
function drop(g,enemy,damage,color,type='sword'){
  if(!enemy)return
  const a=type==='hound'?aim(g.p,enemy):Math.PI*.61
  const pos=type==='hound'?g.p:along(enemy,a,-138)
  g.emit(type,enemy.x,enemy.y,.245,{x0:pos.x,y0:pos.y,a,color})
  g.hit(enemy,damage,color,5)
}
export function ultimate(g){
  g.energy=0;g.invincible=1.1;g.flash=.52;g.sound('ult')
  const {p,hero,color}=g
  g.power=hero===0?8:1.2
  g.announcements.unshift({text:heroes[hero].skills[2][0],left:1.25})
  g.emit('seal',p.x,p.y,1.05,{r:244,color})
  if(hero===0)g.pulse(p.x,p.y,310,225,color,76,'sweep')
  if(hero===1)repeat(g,6,.17,i=>{
    for(let j=0;j<10;j++)bolt(g,(j+.43*i)*tau/10,'fire',61,color,22)
  })
  if(hero===2)repeat(g,24,.079,()=>drop(g,g.strongest(),35,color))
  if(hero===3){
    g.pulse(p.x,p.y,1170,292,color,115,'wind')
    for(const e of g.enemies)e.stop=e.boss?2:4
  }
  if(hero===4){
    const e=g.strongest()||p
    g.emit('thunder',e.x,e.y,.62,{color,x0:e.x+30,y0:e.y-610})
    g.pulse(e.x,e.y,315,288,color,34)
    if(e!==p)g.hit(e,535,color)
  }
  if(hero===5){
    g.heal(g.max*.4)
    repeat(g,6,.2,i=>{
      const pos=along(g.p,tau*i/6,107)
      g.pulse(pos.x,pos.y,168,85,color,4,'lotus')
      g.shots=g.shots.filter(b=>!b.hostile)
    })
  }
}

function basic(g,target){
  const {p,hero,color,rank}=g
  const a=aim(p,target)
  p.attack=0;p.combo++;p.angle=a
  p.face=Math.cos(a)>0?1:-1
  const third=p.combo%3===0
  const damage=[39,40,33,24,58,39][hero]*(1+rank[6]*.35)
  g.cool=[.57,.43,.36,.57,.52,.63][hero]/(1+rank[7]*.2)/(hero===0&&g.power>0?2:1)
  g.sound(hero===0?'swing':'cast')
  if(hero===0){
    const r=third?154:125
    g.emit('sweep',p.x,p.y,.28,{r,a,color:third?'#ff7728':color,reverse:p.combo%2})
    for(const e of g.enemies)if(distance(e,p)<=r+e.size)g.hit(e,damage*(third?2:1),color,third?27:4)
  }
  if(hero===1){
    for(const offset of third?[-.26,0,.26]:[0])bolt(g,a+offset,'fire',damage,color,18,770,.51)
  }
  if(hero===2)bolt(g,a,'blade',damage,color,14,825,.75,3)
  if(hero===3)for(let i=-1;i<=1;i++)bolt(g,a+i*.37,'wind',damage,color,26,434,1.15)
  if(hero===4)bolt(g,a,'moon',damage,color,39,648,.53)
  if(hero===5)bolt(g,a,'flower',damage,color,20,490,1.28,1)
}
export function halos(g){
  const n=g.rank[0]+1+(paired(g.rank,pairs[0])?2:0)
  if(!g.rank[0])return []
  return Array.from({length:n},(_,i)=>along(g.p,g.t*3.15+i*tau/n,93))
}
function chain(g,n,link){
  const used=new Set(),color='#a4eaff'
  let source=g.p
  for(let i=0;i<n+2+(link?3:0);i++){
    const e=g.nearest(source,350,used)
    if(!e)return
    used.add(e)
    g.emit('thunder',e.x,e.y-16,.268,{x0:source.x,y0:source.y-16,color})
    g.hit(e,30+n*16,color)
    source=e
  }
}
export function cast(g,dt) {
  const {p,timers:c,rank:r,hero}=g
  if(g.cool<=0&&p.dash<=0){
    let target=g.nearest(p,[195,383,522,417,327,490][hero])
    if(hero===0&&target&&distance(target,p)>125+target.size)target=null
    if(target)basic(g,target)
  }
  for(let i=0;i<c.length;i++)c[i]-=dt
  if(hero===4&&c[6]<=0){
    const target=g.nearest(p,450)
    if(target){drop(g,target,80,'#aaf0ff','hound');c[6]=2}
  }
  if(r[0])for(const ring of halos(g))for(const e of g.enemies){
    if((e.lastRing||0)>g.t||distance(e,ring)>e.size+16)continue
    e.lastRing=g.t+.34
    g.hit(e,12+r[0]*8,'#ffcf75')
  }
  const fireLink=paired(r,pairs[1]),waterLink=paired(r,pairs[2])
  if(r[1]&&c[1]<=0){
    const e=g.nearest(p,505)
    if(e){
      const pos={x:e.x,y:e.y}
      g.emit('comet',pos.x,pos.y,.25,{color:'#ff7830'})
      g.queue.push({at:g.t+.25,fire:()=>g.pulse(pos.x,pos.y,(fireLink?154:91)+r[1]*8,60+28*r[1],'#ff813d',0,'blast')})
      c[1]=2.95-.24*r[1]
    }
  }
  if(r[2]&&c[2]<=0){chain(g,r[2],waterLink);c[2]=2.53-r[2]*.21}
  if(r[3]&&c[3]<=0){
    const radius=142+r[3]*12
    for(const e of g.enemies)if(distance(p,e)<radius+e.size){
      e.stop=e.boss?.34:1.32
      if(fireLink)g.hit(e,89,'#ff882a')
    }
    g.pulse(p.x,p.y,radius,18+18*r[3],'#ff4f54',0,'ribbon');c[3]=3.81-r[3]*.29
  }
  if(r[4]&&c[4]<=0){
    repeat(g,(1+r[4])*(paired(r,pairs[0])?2:1),.095,()=>drop(g,g.strongest(),18+5*r[4],'#71ffd8'))
    c[4]=2.37-r[4]*.16
  }
  if(r[5]&&c[5]<=0){
    g.pulse(p.x,p.y,132+r[5]*11,22+18*r[5],'#ffa6cf',2,'lotus')
    g.heal((r[5]+2)*(waterLink?2:1));c[5]=4.9-r[5]*.31
  }
  g.queue=g.queue.filter(q=>{
    if(g.t<q.at)return true
    q.fire();return false
  })
}

export function advanceSpells(g,dt){
  g.shots=g.shots.filter(b=>{
    if((b.life-=dt)<=0)return false
    Object.assign(b,along(b,b.angle,dt*b.speed))
    if(b.hostile){
      if(distance(b,g.p)<b.width+14){g.hurt(13+g.map*2);return false}
      return true
    }
    for(const e of g.enemies){
      if(e.dead||b.seen.has(e)||distance(b,e)>b.width+e.size)continue
      if(b.type==='flower'){
        g.pulse(b.x,b.y,91,b.damage,b.color,0,'lotus')
        return false
      }
      b.seen.add(e)
      if(b.type==='wind')e.slow=1.45
      g.hit(e,b.damage*(b.type==='moon'&&(e.elite||e.boss)?2:1),b.color,b.type==='wind'?28:0)
      if(--b.pierce<=0)return false
    }
    return true
  })
}
