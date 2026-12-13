import {paired,time,portrait,face,url} from './book.js'
import {catalog} from './language.js'
import {icon,seal} from './icons.js'
import {load,owns,save,cost,train,settle} from './save.js'
import {Music} from './music.js'
import {Battle} from './battle.js'
import {Run} from './run.js'

const $=q=>document.querySelector(q)
const profile=load(), audio=new Music(profile)
const home=$('#home'), paper=$('#paper')
const battle=new Battle(profile,audio,interrupt)
let pane='home',game,saved=true,timer,request=0,previous='home',acquired=0
let {heroes,maps,arts,pairs,roots,t}=catalog(profile.lang)
const hero=()=>heroes[profile.hero]
function localize(){
  const en=profile.lang==='en'
  document.documentElement.lang=en?'en':'zh-Hans'
  document.title=t.title
  $('meta[name="description"]').content=t.description
  for(const node of document.querySelectorAll('[data-label]'))node.textContent=t[node.dataset.label]
  for(const node of document.querySelectorAll('[data-aria]'))node.setAttribute('aria-label',t[node.dataset.aria])
  for(const node of document.querySelectorAll('[data-title]'))node.title=t[node.dataset.title]
  if(en)$('#logo span').innerHTML='<small>Scrolls of the</small>Three Realms'
  const switcher=$('#language')
  switcher.lang=en?'zh-Hans':'en'
  switcher.dataset.lang=en?'zh':'en'
  switcher.title=en?'切换到简体中文':'Switch to English'
  switcher.querySelector('span').textContent=en?'中文':'English'
  refresh()
}
function language(_,b){
  const lang=b.dataset.lang
  if(!['zh','en'].includes(lang)||lang===profile.lang)return
  profile.lang=lang
  ;({heroes,maps,arts,pairs,roots,t}=catalog(lang))
  localize();persist()
  if(game)battle.hud(game)
  if(pane==='settings'){
    settings()
    paper.querySelector('[aria-pressed="true"]').focus({preventScroll:true})
  }
}
const tag=(a,n='')=>`data-action="${a}" data-n="${n}"`
const close=()=>paper.close()
const button=(a,text,n='',cls='outlined',blocked=false)=>`<button class="${cls}" ${tag(a,n)} ${blocked?'disabled':''}>${text}</button>`
const finishButton=(text=t.done)=>button('close',text,'','red full')
const bal=()=>`<span class="bal">${icon('玉')} ${profile.jade} ${t.jade}</span>`
const picture=i=>`<img src="${url(face(i))}" alt="" draggable="false">`
const landscape=i=>`<span class="land" style="--y:${i*50}%"></span>`
const stats=values=>`<div class="stats">${values.map(([k,v])=>`<div><b>${v}</b><small>${k}</small></div>`).join('')}</div>`
const route=(m,chain)=>chain?t.chain:maps[m].name
const build=()=>`<p>${game.rank.map((r,i)=>r?`<span class="tag">${arts[i][0]} ${r}</span>`:'').join('')||t.noGear}</p>${pairs.filter(p=>paired(game.rank,p)).map(p=>`<em>✦ ${p[2]} </em>`).join('')}`
function toast(text){
  clearTimeout(timer);$('#toast').textContent=text;$('#toast').className='shown'
  timer=setTimeout(()=>$('#toast').className='',3000)
}
function persist(){
  $('#money').textContent=profile.jade
  if(!save(profile)&&saved){toast(t.noStorage);saved=false}
}
function panel(key,title,kicker,html,wide=false,locked=false){
  pane=key;paper.className=wide?'wide':''
  paper.innerHTML=`${locked?'':`<button class="close" aria-label="${t.close}" data-action="close">${icon('闭')}</button>`}
    <div class="kicker">${kicker}</div><h2 id="heading">${title}</h2>${html}`
  if(!paper.open)paper.showModal()
  paper.scrollTop=0
  paper.focus({preventScroll:true})
}
function refresh(animate=false){
  const h=hero(),i=profile.hero,m=profile.map
  const art=$('#painting')
  art.style.backgroundImage=`url("${url(portrait(i))}")`
  art.style.setProperty('--at',[48,55,52,43,42,59][i]+'%')
  if(animate){art.classList.remove('reveal');void art.offsetTop;art.classList.add('reveal')}
  const name=profile.lang==='en'?h.name:[...h.name].map(c=>`<span>${c}</span>`).join('')
  const longName=h.name.length>(profile.lang==='en'?12:3)
  $('#profile').innerHTML=`<div class="origin"><strong>${maps[i%3].source}</strong><b class="dia"></b>${h.style}</div>
    <h1 class="${longName?'long':''}">${name}<small class="stamp">${h.title}</small></h1>
    <p>${h.quote}</p><div id="skills">${h.skills.map(([name,k],idx)=>button('skills',seal(k)+name,idx,'')).join('')}</div>`
  $('#roster').innerHTML=heroes.map((o,j)=>`<button ${tag('select',j)} aria-label="${o.name}" title="${o.name}" aria-pressed="${j===i}" class="choice ${i===j?'active':''} ${owns(profile,j)?'':'locked'}">${picture(j)}${owns(profile,j)?'':icon('锁')}</button>`).join('')
  $('#location').innerHTML=landscape(m)+`<span><small>${profile.chain?t.first(maps[m].name):t.tier(m,maps[m].tier)}</small><strong>${route(m,profile.chain)}</strong></span>${icon('右')}`
  $('#go').textContent=owns(profile,i)?t.go:t.locked
  $('#money').textContent=profile.jade
}
function lobby(){
  battle.stop();game=null;pane='home';audio.stop();close()
  $('#fight').hidden=true;home.hidden=false;refresh()
}
function skills(idx){
  panel('skills',hero().name,hero().title,hero().skills.map(([title,k,desc],j)=>`<div class="row ${j===idx?'on':''}">${seal(k)}<div><strong>${title}</strong> <small>${t.types[j]}</small><p>${desc}</p></div></div>`).join('')+finishButton())
}
function world(){
  const {map:m,chain}=profile,r=maps[m]
  panel('world',t.chooseMap,t.brand,`<div class="grid">${maps.map((z,i)=>
    button('map',landscape(i)+`<span>${z.source} · ${z.tier}</span><strong>${z.name}</strong><small>${z.boss}${profile.clears&1<<i?' · '+t.cleared:''}</small>${i===m?icon('勾'):''}`,i,'realm '+(i===m?'on':''))).join('')}</div>
    <p>${r.desc}</p><div class="actions">${[t.single,t.chain].map((label,i)=>button('mode',label,i,'outlined '+(+chain===i?'on':''))).join('')}</div>
    <p>${chain?t.course(r.name,maps[(m+1)%3].name,maps[(m+2)%3].name):t.objective}</p>${finishButton(t.confirmMap)}`,true)
}
function guide(){
  panel('guide',t.instructions,t.brand,`<div class="guide">
    <p>${t.move}</p><p>${t.controls}</p><p>${t.items}</p>
    ${pairs.map(([a,b,title,desc])=>`<p><em>${title}</em>　${arts[a][0]} + ${arts[b][0]}<br>${desc}</p>`).join('')}
    <p>${t.unlockGuide}</p></div>${finishButton()}`)
}
function friends(){
  panel('friends',t.friends,t.brand,`<p>${t.unlockIntro}</p>${maps.map((m,i)=>`<div class="row ${profile.hero===i+3?'on':''}">${picture(i+3)}<div><strong>${heroes[i+3].name}</strong><p>${m.name} · ${m.vow}<br>${t.defeat(m.boss)}</p></div>${owns(profile,i+3)?button('select',t.select,i+3):button('seek',t.seek,i)}</div>`).join('')}<p>${t.seekHint}</p>`)
}
function practice(){
  panel('train',t.practice,t.sanctuary,bal()+`<p>${t.ranks}</p>${roots.map(([name,k,desc],i)=>{
    const rank=profile.roots[i]
    return `<div class="row">${seal(k)}<div><strong>${name}</strong> <small>${rank}/5</small><p>${desc}</p></div>${button('buy',rank===5?t.max:icon('玉')+cost(rank),i,'outlined',rank>=5||cost(rank)>profile.jade)}</div>`
  }).join('')}<p>${t.earn}</p>`)
}
function journal(){
  panel('journal',t.journal,t.records,button('friends',t.showFriends)+profile.results.map(r=>`<div class="row">${picture(r.hero)}<div><strong>${heroes[r.hero].name}</strong> <small>${r.win?t.clear:r.chain?t.scrolls+' '+r.clears+'/3':t.partial}</small><p>${route(r.map,r.chain)} · ${time(r.seconds)}</p></div><span>${t.kills} ${r.kills}<br><small>${t.jade} +${r.jade}</small></span></div>`).join('')+(profile.results.length?'':`<p>${t.empty}</p>`))
}
function settings(){
  const picker=`<div class="row language-row"><span>${t.language}</span>
    <div role="group" aria-label="${t.language}">
      <button data-action="language" lang="zh-Hans" data-lang="zh" aria-pressed="${profile.lang==='zh'}">中文</button>
      <button data-action="language" lang="en" data-lang="en" aria-pressed="${profile.lang==='en'}">English</button>
    </div>
  </div>`
  panel('settings',t.settings,t.brand,picker+Object.entries(t.tweaks).map(([k,label])=>`<button data-action="toggle" data-key="${k}" role="switch" aria-checked="${profile[k]}" class="row">${label}<em>${profile[k]?t.on:t.off}</em></button>`).join('')+`<p>${t.storage}</p>`+finishButton(t.back))
}

async function play(next=false){
  if(!owns(profile,profile.hero))return friends()
  const m=next?(game.map+1)%3:profile.map,token=++request
  panel('loading',maps[m].name,t.loading,`<p>${t.wait}</p>`,false,true)
  try{
    await battle.load(m)
    if(token!==request)return
    if(next)game.enter(m)
    else {game=new Run(profile);acquired=profile.friends}
    home.hidden=true;$('#fight').hidden=false
    battle.start(game)
    resume()
  }catch(e){
    console.error(e)
    panel('error',t.failed,t.error,`<p>${t.retryHint}</p>`+button(next?'next':'go',t.retry))
  }
}
function promptLevel(){
  panel('level',t.upgrade,t.level+' · '+game.level,`<div class="grid">${game.options.map((id,i)=>{
    const [name,k,desc,source]=arts[id],rank=game.rank[id],pair=pairs.find(([a,b])=>a===id||b===id)
    const mate=pair&&pair[pair[0]===id?1:0]
    const detail=!pair?'':game.rank[mate]?`${rank?t.active:t.activate} · ${pair[2]}<br>${pair[3]}`:t.link(arts[mate][0])
    return button('choose',`<kbd>${i+1}</kbd>${seal(k)}<small>${maps[source]?.source||t.boost} · ${rank?t.rank(rank+1):t.new}</small><strong>${name}</strong><p>${desc}${detail?`<em>${detail}</em>`:''}</p>`,i,'card')
  }).join('')}</div><div class="actions">${button('choose',icon('换')+t.reroll+' · '+game.rolls,3,'outlined',!game.rolls)}</div>`,true,true)
}
function event(){
  const m=maps[game.map],n=game.map+3
  panel('event',m.tale,t.encounter+' · '+m.name,`<div class="row">${picture(n)}<div><strong>${heroes[n].name}</strong><p>${m.story}</p></div></div>
    <p>${t.consequence}</p><div class="stack">
      ${button('choose',`<strong>${t.firstOption} · ${m.vow}</strong><small>${m.risk}</small><em>${owns(profile,n)?t.joined:`${t.reward} · ${heroes[n].name}`}</em>`,0,'opt')}
      ${button('choose',`<strong>${t.rest}</strong><small>${t.restEffect}</small>`,1,'opt')}
    </div>`,false,true)
}
function pause(){
  if(!['fight','confirm','settings'].includes(pane)||!game)return
  battle.stop();audio.stop()
  panel('pause',t.paused,route(game.map,game.chain)+' · '+hero().name,stats([[t.clock,time(game.elapsed)],[t.kills,game.kills],[t.level,game.level]])+build()+
   (game.vow?`<p>${maps[game.map].vow} · ${t.defeat(maps[game.map].boss)}</p>`:'')+
   `<div class="actions">${button('settings',t.settings)}${button('quit',t.quit)}</div>${button('resume',t.resume,'','red full')}`)
}
function resume(){
  close();pane='fight';audio.start(game.map);battle.resume()
}
function conclude(){
  const r=settle(profile,game)
  if(!r)return
  battle.stop();audio.stop();audio.cue(r.win?'win':'lose');persist()
  const gained=heroes.slice(3).filter((_,i)=>(profile.friends&~acquired)&1<<i)
  panel('end',r.win?r.chain?t.winAll:t.win:game.phase==='lost'?t.lost:t.ended,hero().name+' · '+route(r.map,r.chain),
    stats([[t.clock,time(game.elapsed)],[t.kills,r.kills],[t.scrolls,r.clears],[t.jade,'+'+r.jade]])+
    `<p>${r.win?maps[game.map].ending:game.phase==='lost'?t.defeatHint:t.settled}</p>${gained.map(h=>`<em>${t.gained} · ${h.name}　</em>`).join('')}${build()}
    <div class="actions">${button('home',t.home)}${button('go',t.again,'','red')}</div>`)
}
function interrupt(reason){
  if(pane!=='fight')return
  if(reason==='pause')return pause()
  battle.stop();audio.stop()
  if(reason==='level')return promptLevel()
  if(reason==='event')return event()
  if(reason==='chapter'){
    const m=maps[game.map]
    profile.friends|=game.friends;profile.clears|=game.completed;persist()
    panel('chapter',t.chapter,m.name,`<p>${m.ending}</p>${game.vow?`<em>${t.joined} · ${heroes[game.map+3].name}</em>`:''}
     <p>${t.nextHint}</p><div class="actions">${button('end',t.collect)}${button('next',t.next(maps[(game.map+1)%3].name),'','red')}</div>`,false,true)
    return
  }
  conclude()
}
function back(){
  if(['level','event','chapter','loading'].includes(pane))return
  if(pane==='pause')return resume()
  if(pane==='confirm'||(pane==='settings'&&previous==='pause'))return pause()
  if(pane==='error'&&game&&!game.settled)return conclude()
  lobby()
}
const actions={
  language,home:lobby,close:back,train:practice,journal,guide,friends,world,skills,pause,resume,
  go:()=>play(),next:()=>play(true),end:conclude,
  quit:()=>panel('confirm',t.endQuestion,t.quit,`<p>${t.settle}</p><div class="actions">`+button('resume',t.keep)+button('end',t.confirmEnd,'','red')+'</div>'),
  select(i){if(heroes[i]){profile.hero=i;close();pane='home';persist();refresh(true)}},
  seek(i){profile.hero=profile.map=i;profile.chain=false;persist();lobby()},
  map(i){profile.map=i;persist();world()},
  mode(i){profile.chain=!!i;persist();world()},
  settings(){previous=pane;settings()},
  toggle(_,b){
    const k=b.dataset.key
    if(!Object.hasOwn(t.tweaks,k))return
    profile[k]=!profile[k];persist()
    document.body.classList.toggle('calm',!profile.motion)
    b.setAttribute('aria-checked',profile[k])
    b.querySelector('em').textContent=profile[k]?t.on:t.off
  },
  buy(i){if(train(profile,i)){persist();audio.cue('level');practice()}},
  choose(i){
    if(!['level','event'].includes(pane))return
    game.choose(i)
    if(game.phase==='level')promptLevel()
    else if(game.phase==='fight')resume()
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-action]')
  if(!b||b.disabled||!Object.hasOwn(actions,b.dataset.action))return
  audio.unlock();audio.cue('click')
  actions[b.dataset.action](Number(b.dataset.n),b)
})
paper.addEventListener('cancel',e=>{e.preventDefault();back()})
paper.addEventListener('click',e=>{
  const r=paper.getBoundingClientRect()
  if(e.target===paper&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))back()
})
document.addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
  if(pane==='home'&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();actions.select((profile.hero+(e.key==='ArrowRight'?1:5))%6)
  }else if(pane==='home'&&e.key==='Enter'&&document.activeElement===document.body)$('#go').click()
  else if((pane==='level'||pane==='event')&&/^[123]$/.test(e.key))actions.choose(+e.key-1)
  else if(pane==='pause'&&e.code==='KeyP')resume()
})
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon))
document.documentElement.style.setProperty('--lands',`url("${url('panoramas.webp')}")`)
$('#motes').innerHTML=Array.from({length:19},(_,i)=>`<span style="left:${30+(i*137)%95}%;scale:${.21+(i%6)/8};animation-duration:${8+i%9}s;animation-delay:-${(i*43)%29}s"></span>`).join('')
if(matchMedia('(prefers-reduced-motion:reduce)').matches)profile.motion=false
document.body.classList.toggle('calm',!profile.motion)
localize()
