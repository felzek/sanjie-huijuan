import {heroes,arts,time,face,url} from './book.js'
import {announcement,catalog} from './language.js'
import {seal,icon} from './icons.js'
import {frame} from './paint.js'
const $=s=>document.querySelector(s)
const movement=['KeyW','KeyS','KeyD','KeyA','ArrowLeft','ArrowRight','ArrowUp','ArrowDown']
function label(selector,content){
  const el=$(selector)
  if(el.textContent!==String(content))el.textContent=content
}
const bar=(selector,x)=>$(selector+' b').style.transform=`scaleX(${Math.max(0,Math.min(1,x))})`
export class Battle{
  constructor(profile,audio,interrupt){
    this.settings=profile;this.audio=audio;this.interrupt=interrupt;this.images={}
    this.keys=new Set()
    const canvas=this.canvas=$('#field')
    this.c=canvas.getContext('2d',{alpha:false})
    const pause=()=>{if(this.running)interrupt('pause')}
    addEventListener('blur',pause)
    document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
    addEventListener('resize',()=>{if(this.running)this.resize()})
    addEventListener('keydown',e=>{
      if(!this.running||e.metaKey||e.ctrlKey||e.altKey)return
      if(['KeyP','Escape'].includes(e.code)){
        e.preventDefault()
        if(!e.repeat)pause()
        return
      }
      if(movement.includes(e.code))this.keys.add(e.code)
      else if(e.code==='Space')this.dash=true
      else if(e.code==='KeyE')this.ult=true
      else return
      e.preventDefault()
    })
    addEventListener('keyup',e=>this.keys.delete(e.code))
    for(const k of ['dash','ult']){
      $('#'+k).addEventListener('pointerdown',e=>{if(this.running){e.preventDefault();this[k]=true}})
      $('#'+k).addEventListener('click',e=>{if(e.detail===0&&this.running)this[k]=true})
    }
    const stick=$('#stick')
    canvas.addEventListener('pointerdown',e=>{
      if(!this.running||this.finger!=null)return
      canvas.setPointerCapture(e.pointerId)
      this.finger=e.pointerId;this.origin=[e.clientX,e.clientY]
      stick.hidden=false;stick.style.left=e.clientX+'px';stick.style.top=e.clientY+'px'
      stick.firstElementChild.style.transform='none'
    })
    canvas.addEventListener('pointermove',e=>{
      if(this.finger!==e.pointerId)return
      const dx=e.clientX-this.origin[0],dy=e.clientY-this.origin[1],d=Math.max(32,Math.hypot(dx,dy))
      this.dx=dx/d;this.dy=dy/d
      stick.firstElementChild.style.transform=`translate(${35*this.dx}px,${35*this.dy}px)`
    })
    for(const name of ['pointerup','lostpointercapture','pointercancel'])canvas.addEventListener(name,e=>{
      if(e.pointerId===this.finger)this.resetStick()
    })
  }
  resetStick(){
    this.dx=this.dy=0;this.finger=null;$('#stick').hidden=true
  }
  async load(map){
    await Promise.all(['chibi','yaoguai','ground'+map].map(async key=>{
      if(this.images[key])return
      const image=new Image()
      image.src=url(key+'.webp')
      await image.decode()
      this.images[key]=image
    }))
  }
  resize(){
    const rect=this.canvas.getBoundingClientRect()
    this.width=rect.width;this.height=rect.height
    this.dpr=Math.min(devicePixelRatio,2,2340/Math.max(this.width,this.height))
    this.canvas.width=Math.round(this.dpr*this.width);this.canvas.height=Math.round(this.dpr*this.height)
  }
  start(run){
    this.run=run
    run.onSound=name=>this.audio.cue(name)
    $('#avatar').style.backgroundImage=`url("${url(face(run.hero))}")`
    $('#ult i').innerHTML=icon(heroes[run.hero].skills[2][1])
    this.audio.cue('level')
  }
  resume(){
    this.stop();this.resize()
    this.running=true;this.anchor=performance.now();this.remaining=0
    this.buildKey=''
    this.loop(this.anchor)
  }
  stop(){
    cancelAnimationFrame(this.request)
    this.running=this.dash=this.ult=false
    this.keys.clear();this.resetStick()
  }
  loop(now){
    if(!this.running)return
    const g=this.run,step=1/60
    this.remaining+=Math.max(0,Math.min(.1,(now-this.anchor)/1000))
    this.anchor=now
    const down=(a,b)=>this.keys.has(a)||this.keys.has(b)
    const x=this.dx+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')
    const y=this.dy+down('KeyS','ArrowDown')-down('KeyW','ArrowUp')
    while(this.remaining>=step&&g.phase==='fight'){
      g.tick(step,{x,y,dash:this.dash,ult:this.ult})
      this.dash=this.ult=false;this.remaining-=step
    }
    frame(this.c,g,this.images,this.settings,this.width,this.height,this.dpr)
    this.hud(g);this.audio.step()
    if(g.phase!=='fight')return this.interrupt(g.phase)
    this.request=requestAnimationFrame(t=>this.loop(t))
  }
  hud(g){
    const book=catalog(this.settings.lang)
    const {maps,t}=book
    label('#heroName',book.heroes[g.hero].name)
    label('#health',Math.ceil(g.hp)+' / '+g.max)
    label('#lvl',t.lv+' '+g.level);label('#time',time(g.elapsed));label('#score',g.kills)
    const boss=g.boss
    label('#goal',boss?maps[g.map].boss+(boss.ward>0?' · '+t.ward:''):(g.wave===2?t.boss:t.elite)+' · '+t.countdown(Math.ceil(g.goal-g.t)))
    $('.boss').hidden=!boss
    if(boss)bar('.boss',boss.hp/boss.max)
    bar('.health',g.hp/g.max);bar('.xp',g.xp/g.need)
    label('#dash b',g.dashCd>0?g.dashCd.toFixed(1):'')
    label('#ult b',g.energy<100?Math.floor(g.energy)+'%':'')
    $('#ult').style.setProperty('--energy',Math.floor(g.energy)+'%')
    $('#ult').classList.toggle('ready',g.energy>=100)
    label('#notice',announcement(book,g.announcements[0]))
    label('#hint',g.elapsed<7&&!g.p.step?(matchMedia('(pointer:coarse)').matches?t.touch:t.keyboard):'')
    const k=g.rank.slice(0,6).join('')
    if(this.buildKey!==k){
      $('#build').innerHTML=arts.slice(0,6).map((a,i)=>g.rank[i]?seal(a[1]).replace('</span>',`<b>${g.rank[i]}</b></span>`):'').join('')
      this.buildKey=k
    }
  }
}
