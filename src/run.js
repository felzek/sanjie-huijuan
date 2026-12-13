import {arts,heroes,maps,paired,partner} from './book.js'
import {cast,advanceSpells,ultimate} from './spells.js'

export const edge=545, tau=2*Math.PI
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export const aim=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)
export const along=(p,a,d)=>({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d})
export function confine(p,r=edge) {
  const d=Math.hypot(p.x,p.y)
  if(d>r){p.x*=r/d;p.y*=r/d}
  return p
}
export class Run {
  constructor({hero,map,chain,roots},rng=Math.random){
    this.start=map;this.hero=hero;this.chain=chain;this.roots=[...roots];this.random=rng
    this.level=1;this.xp=0;this.kills=0;this.elapsed=0;this.earned=0
    this.completed=0;this.clears=0;this.friends=0;this.rolls=2
    this.rank=arts.map(()=>0);this.serial=0
    this.max=[125,108,100,106,115,105][hero]+roots[0]*12
    this.hp=this.max
    this.enter(map)
  }
  enter(map){
    this.map=map;this.t=0;this.wave=0;this.phase='fight'
    this.vow=false;this.nextSpawn=1.35;this.hazard=11;this.dashCd=0
    this.p={x:0,y:0,dir:0,face:1,step:0,move:0,attack:1,combo:0,dash:0}
    this.enemies=[];this.loot=[];this.shots=[];this.zones=[];this.fx=[]
    this.invincible=1;this.power=0;this.energy=40;this.wound=0;this.flash=0
    this.timers=Array(9).fill(0);this.cool=0;this.queue=[];this.announcements=[]
    this.hp=Math.min(this.max,this.hp+this.max*.5)
    this.notice(maps[map].name+' · '+maps[map].source,2)
    for(let i=0;i<8;i++)this.spawn(0,tau*i/8-.2,154+(i%3)*82)
  }
  get need(){return 4+this.level*2}
  get dashDelay(){return 3.4-(this.hero===1?1:0)-(this.vow&&this.map===0?1:0)}
  get boss(){return this.enemies.find(e=>e.boss&&!e.dead)}
  get color(){return heroes[this.hero].color}
  get goal(){return [30,60,90][this.wave]??90}
  notice(text,duration=1.7){this.announcements.push({text,left:duration})}
  emit(type,x,y,life,props={}){this.fx.push({type,x,y,life,left:life,color:this.color,...props})}
  sound(name){this.onSound?.(name)}
  strongest(){
    let best
    for(const e of this.enemies)if(!e.dead&&(!best||e.max>best.max))best=e
    return best
  }
  nearest(source=this.p,range=Infinity,skip){
    let target
    for(const e of this.enemies){
      if(e.dead||skip?.has(e))continue
      const d=distance(source,e)
      if(d<range){target=e;range=d}
    }
    return target
  }
  spawn(kind=0,angle=this.random()*tau,r=395,elite=false) {
    const boss=kind===2
    let where=along(this.p,angle,r)
    if(Math.hypot(where.x,where.y)>edge&&Math.hypot(this.p.x,this.p.y)>200)
      where=along(this.p,aim(this.p,{x:0,y:0})+(this.random()-.5)*2.65,r)
    const factor=(1+.23*this.map)*(1+this.clears*1.37)
    const hp=Math.round((boss?4040:elite?365+150*this.wave:(kind?47:24)+this.t*.66)*factor)
    const foe={...confine(where,edge+15),kind,boss,elite,hp,max:hp,serial:++this.serial,
      size:boss?48:elite?34:kind?23:17,speed:(boss?51:elite?71:kind?56:77+this.t*.59)*(1+this.random()*.15),
      stage:0,ward:0,age:0,cd:boss?.9:2+this.random(),slow:0,stop:0,flash:0,charge:0,action:0,pattern:0}
    this.enemies.push(foe)
    return foe
  }
  heal(value){
    const n=Math.min(this.max-this.hp,value)
    this.hp+=n
    if(n>1)this.emit('text',this.p.x,this.p.y-68,.72,{text:'+'+Math.round(n),color:'#95ffc3'})
  }
  hurt(amount){
    if(this.invincible>0||this.hp<=0)return
    this.hp=Math.max(0,this.hp-amount*(1-this.rank[11]*.1))
    this.invincible=.58;this.wound=.32;this.sound('hurt')
    this.emit('text',this.p.x,this.p.y-55,.75,{text:'−'+Math.round(amount*(1-this.rank[11]*.1)),color:'#ff705b',crit:true})
  }
  hit(e,amount,color=this.color,knock=0) {
    if(!e||e.dead||e.ward>0)return
    const crit=this.random()<.07+(this.hero===0?.15:0)+this.rank[13]*.1
    const mult=1+this.roots[1]*.06+this.rank[8]*.18+(this.vow&&this.map===1?.25:0)
    const n=Math.ceil(amount*(crit?2:1)*mult)
    e.hp-=n;e.flash=.115
    if(knock&&!e.boss)Object.assign(e,confine(along(e,aim(this.p,e),knock*(e.elite?.35:1)),edge+12))
    this.emit('spark',e.x,e.y-19,.18,{color,seed:e.serial})
    this.emit('text',e.x+(this.random()-.5)*22,e.y-e.size*1.6,.53,{color:crit?'#ffd14b':'#fff9e6',text:n,crit})
    if(e.boss&&e.stage<2&&e.hp<=e.max*(2-e.stage)/3){
      e.hp=e.max*(2-e.stage)/3
      e.stage++
      e.ward=.88;e.cd=0;e.stop=0
      this.emit('seal',e.x,e.y,.88,{r:125,color:'#ff7242'})
    }
    if(e.hp>0)return
    e.dead=true;this.kills++
    this.energy=Math.min(100,this.energy+1.35)
    this.emit('smoke',e.x,e.y-12,.36,{color,size:e.size})
    if(this.hero===2&&this.kills%10===0)this.heal(5)
    this.loot.push({...confine({x:e.x,y:e.y}),value:e.elite?8:e.kind?2:1})
    if(this.random()<.032&&!e.elite)this.loot.push({x:e.x-8,y:e.y,peach:true})
    if(e.elite){
      this.earned+=4;this.heal(18)
      for(const l of this.loot)l.magnet=true
      this.sound('level')
    }
    if(e.boss){
      this.completed|=1<<this.map
      if(this.vow)this.friends|=1<<this.map
      this.earned+=15+5*this.map;this.clears++
      this.phase=this.chain&&this.clears<3?'chapter':'win'
    }
  }
  pulse(x,y,r,amount,color,knock=0,style='burst'){
    this.emit(style,x,y,.45,{r,color})
    for(const e of this.enemies)if(!e.dead&&distance(e,{x,y})<r+e.size)this.hit(e,amount,color,knock)
  }
  move(dt,input){
    const p=this.p,len=Math.hypot(input.x||0,input.y||0)
    if(len>.05)p.dir=Math.atan2(input.y,input.x)
    if(input.dash&&this.dashCd<=0){
      this.dashCd=this.dashDelay;p.dash=.187;p.dashDir=p.dir;this.invincible=.35
      this.sound('dash');p.dashHits=new Set()
    }
    const dashing=p.dash>0
    const speed=dashing?825:len?180*Math.min(len,1)*(1+this.rank[10]*.1+this.roots[2]*.04+(this.hero===3?.18:0)):0
    Object.assign(p,confine(along(p,dashing?p.dashDir:p.dir,speed*dt)))
    p.step+=speed*dt*.081
    p.move+=(Number(!!speed)-p.move)*(1-Math.exp(-dt*19))
    if(len&&p.attack>.23&&Math.abs(input.x)>.12)p.face=Math.sign(input.x)
    if(dashing){
      if(!p.print||p.print<=0){
        this.emit('dash',p.x,p.y,.25,{a:p.dashDir,fire:this.hero===1});p.print=.032
      }
      p.print-=dt
      if(this.hero===1)for(const e of this.enemies){
        if(!p.dashHits.has(e)&&distance(e,p)<e.size+44){p.dashHits.add(e);this.hit(e,65,'#ff823e')}
      }
    }
    p.dash-=dt;p.attack+=dt
    if(input.ult&&this.energy>=100)ultimate(this)
  }
  collect(dt){
    const reach=148+this.rank[10]*35+this.roots[3]*15+(this.hero===3?45:0)
    this.loot=this.loot.filter(l=>{
      const d=distance(l,this.p)
      if(d<=reach)l.magnet=true
      if(!l.magnet)return true
      if(d>16+dt*560){Object.assign(l,along(l,aim(l,this.p),dt*560));return true}
      if(l.peach)this.heal(17)
      else this.xp+=l.value
      this.sound('pick');return false
    })
  }
  roll(){
    const pool=arts.map((_,i)=>i).filter(i=>this.rank[i]<5)
    const draw=a=>a[Math.floor(this.random()*a.length)]
    const want=pool.filter(i=>i<6&&!this.rank[i]&&partner(i).slice(0,2).some(k=>this.rank[k]))
    this.options=[]
    if(this.level===2)this.options.push(draw(pool.filter(i=>i<6)))
    else if(want.length&&this.random()<.42)this.options.push(draw(want))
    while(this.options.length<3){
      const next=pool.filter(i=>!this.options.includes(i))
      if(!next.length)break
      this.options.push(draw(next))
    }
  }
  choose(index){
    if(this.phase==='event'&&(index===0||index===1)){
      this.vow=index===0
      if(!this.vow){this.heal(45);this.earned+=6}
      else this.notice(maps[this.map].vow+' · 击败'+maps[this.map].boss,2.5)
    }else if(this.phase==='level'){
      if(index===3&&this.rolls>0){this.rolls--;this.roll();return}
      const id=this.options[index]
      if(id===undefined)return
      this.rank[id]++
      if(id===9){this.max+=22;this.heal(38)}
      const pair=partner(id)
      if(this.rank[id]===1&&paired(this.rank,pair))this.notice('合鸣 · '+pair[2],2.5)
    }else return
    this.phase='fight';this.invincible=Math.max(this.invincible,.6)
  }
  tick(dt,input={}){
    if(this.phase!=='fight')return
    this.t+=dt;this.elapsed+=dt
    for(const k of ['invincible','wound','flash','cool','power','dashCd'])this[k]-=dt
    for(const e of this.fx)e.left-=dt
    this.fx=this.fx.filter(e=>e.left>0).slice(-420)
    if(this.announcements.length&&(this.announcements[0].left-=dt)<=0)this.announcements.shift()
    this.energy=Math.min(100,this.energy+dt*(2.85+1.5*this.rank[12]))
    this.heal(dt*((this.hero===5?1:0)+(this.map===2&&this.vow?1:0)))
    waves(this,dt)
    if(this.phase!=='fight')return
    this.move(dt,input)
    cast(this,dt)
    advanceSpells(this,dt)
    if(this.phase!=='fight')return
    advanceEnemies(this,dt)
    this.enemies=this.enemies.filter(e=>!e.dead)
    if(this.hp<=0){this.phase='lost';return}
    this.collect(dt)
    if(this.xp>=this.need&&this.rank.some(n=>n<5)){
      this.xp-=this.need;this.level++;this.phase='level';this.roll();this.sound('level')
    }
  }
}


function danger(g,pos,r,delay,damage) {
  g.zones.push({x:pos.x,y:pos.y,r,delay,left:delay,damage})
}
function waves(g,dt){
  if(g.t>=g.goal&&g.wave<3){
    const boss=g.wave===2
    g.spawn(boss?2:1,g.random()*tau,boss?310:290,!boss)
    g.wave++
    g.notice(boss?maps[g.map].boss+' · 现身':'精英出没 · '+maps[g.map].foes[1])
    if(g.wave===1){g.phase='event';return}
  }
  g.nextSpawn-=dt
  if(g.nextSpawn<=0){
    if(g.enemies.length<90){
      const angle=g.random()*tau
      const count=g.wave===3?2:2+Math.floor(Math.min(g.t,89)/22)
      for(let i=0;i<count;i++)g.spawn(g.random()<.12+g.map*.035?1:0,angle+tau*i/count,335+100*g.random())
    }
    g.nextSpawn=g.wave===3?2.7:1.53
  }
  if((g.hazard-=dt)<=0){
    const p=g.p
    danger(g,p,63+g.map*4,1.16,16)
    if((g.vow&&g.map===0)||g.map>0)danger(g,along(p,p.dir,135),54,1.36,16)
    g.hazard=7-g.map
  }
}
function volley(g,e,n,arc,angle,speed){
  for(let i=0;i<n;i++){
    const a=angle+arc*(i-(n-1)/2)/Math.max(1,n-1)
    g.shots.push({x:e.x,y:e.y-10,angle:a,speed,life:4,hostile:true,width:e.boss?11:8})
  }
  e.action=.29
}
function startPattern(g,e,a){
  e.cd=e.boss?2.4:e.elite?2.5:3.4
  if(!e.boss){
    const extra=g.vow&&g.map===1?2:0
    volley(g,e,(e.elite?3:1)+extra,(e.elite?.65:0)+extra*.29,a,173+g.map*10)
  }else if(g.map===0&&e.pattern%2===0){
    e.charge=1.34;e.heading=a
  }else if(g.map===1&&e.pattern%2===0){
    for(let i=0;i<3;i++)danger(g,along(g.p,g.p.dir,85*i),76,1+i*.25,23)
    for(let i=0;i<3;i++)g.spawn(0,i*tau/3,260)
  }else{
    const n=[7,11,16][g.map]
    volley(g,e,n,tau*(n-1)/n,a,158)
    if(g.map===2)for(let i=0;i<4;i++)danger(g,along(g.p,i*tau/4,70),57,1.2,19)
  }
  e.pattern++
}
function advanceEnemies(g,dt){
  const p=g.p
  for(const e of g.enemies){
    if(e.dead)continue
    e.age+=dt;e.ward-=dt;e.action-=dt;e.flash-=dt;e.stop-=dt;e.slow-=dt
    if(e.stop>0||e.age<.26)continue
    const a=aim(e,p),d=distance(e,p)
    e.cd-=dt
    if(e.kind&&e.cd<=0&&d<440)startPattern(g,e,a)
    if(e.charge>0){
      e.charge-=dt
      if(e.charge<.46)Object.assign(e,along(e,e.heading,860*dt))
    }else if(d>(e.kind===1?162:e.size+3)){
      const speed=e.speed*(e.slow>0?.48:1)*(g.map===2&&g.vow?1.25:1)
      Object.assign(e,along(e,a,speed*dt))
    }
    confine(e,edge+10)
    if(distance(e,p)<e.size+12)g.hurt(e.boss?26:e.elite?18:11+g.map)
  }
  // Resolve overlap softly so clustered mobs can still be hit by one sweep.
  const list=g.enemies
  for(let i=1;i<list.length;i++){
    const e=list[i]
    for(let j=0;j<i;j++){
      const other=list[j],dx=e.x-other.x,dy=e.y-other.y,r=(e.size+other.size)*.8
      if(Math.abs(dx)>r||Math.abs(dy)>r)continue
      const d=Math.sqrt(dx*dx+dy*dy)||1
      if(d>=r)continue
      const push=(r-d)/d*Math.min(.4,dt*10)
      if(!e.boss){e.x+=dx*push;e.y+=dy*push}
      if(!other.boss){other.x-=dx*push;other.y-=dy*push}
    }
  }
  g.zones=g.zones.filter(z=>{
    if((z.left-=dt)>0)return true
    if(distance(z,p)<=z.r+5)g.hurt(z.damage)
    g.emit('blast',z.x,z.y,.42,{r:z.r,color:['#ff6733','#db74ff','#73ebff'][g.map]})
    return false
  })
}
