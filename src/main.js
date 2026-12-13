import {heroes,maps,arts,pairs,partner,paired,roots,numerals,time,portrait,face,url} from './book.js'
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
const hero=()=>heroes[profile.hero]
const tag=(a,n='')=>`data-action="${a}" data-n="${n}"`
const close=()=>paper.close()
const button=(a,text,n='',cls='outlined',blocked=false)=>`<button class="${cls}" ${tag(a,n)} ${blocked?'disabled':''}>${text}</button>`
const finishButton=(text='知道了')=>button('close',text,'','red full')
const bal=()=>`<span class="bal">${icon('玉')} ${profile.jade} 灵玉</span>`
const picture=i=>`<img src="${url(face(i))}" alt="" draggable="false">`
const landscape=i=>`<span class="land" style="--y:${i*50}%"></span>`
const stats=values=>`<div class="stats">${values.map(([k,v])=>`<div><b>${v}</b><small>${k}</small></div>`).join('')}</div>`
const route=(m,chain)=>chain?'三卷连战':maps[m].name
const build=()=>`<p>${game.rank.map((r,i)=>r?`<span class="tag">${arts[i][0]} ${r}</span>`:'').join('')||'拾取青色灵光，提升境界。'}</p>${pairs.filter(p=>paired(game.rank,p)).map(p=>`<em>✦ ${p[2]} </em>`).join('')}`
function toast(text){
  clearTimeout(timer);$('#toast').textContent=text;$('#toast').className='shown'
  timer=setTimeout(()=>$('#toast').className='',3000)
}
function persist(){
  $('#money').textContent=profile.jade
  if(!save(profile)&&saved){toast('浏览器存储不可用，进度将仅保留到本次游玩结束。');saved=false}
}
function panel(key,title,kicker,html,wide=false,locked=false){
  pane=key;paper.className=wide?'wide':''
  paper.innerHTML=`${locked?'':`<button class="close" aria-label="关闭" data-action="close">${icon('闭')}</button>`}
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
  $('#profile').innerHTML=`<div class="origin"><strong>${maps[i%3].source}</strong><b class="dia"></b>${h.style}</div>
    <h1 class="${h.name.length>3?'long':''}">${[...h.name].map(t=>`<span>${t}</span>`).join('')}<small class="stamp">${h.title}</small></h1>
    <p>${h.quote}</p><div id="skills">${h.skills.map(([name,k],idx)=>button('skills',seal(k)+name,idx,'')).join('')}</div>`
  $('#roster').innerHTML=heroes.map((o,j)=>`<button ${tag('select',j)} aria-label="${o.name}" title="${o.name}" aria-pressed="${j===i}" class="choice ${i===j?'active':''} ${owns(profile,j)?'':'locked'}">${picture(j)}${owns(profile,j)?'':icon('锁')}</button>`).join('')
  $('#location').innerHTML=landscape(m)+`<span><small>${profile.chain?'首卷 · '+maps[m].name:'第'+numerals[m+1]+'卷 · '+maps[m].tier}</small><strong>${route(m,profile.chain)}</strong></span>${icon('右')}`
  $('#go').textContent=owns(profile,i)?'入画降妖':'结缘条件'
  $('#money').textContent=profile.jade
}
function lobby(){
  battle.stop();game=null;pane='home';audio.stop();close()
  $('#fight').hidden=true;home.hidden=false;refresh()
}
function skills(idx){
  panel('skills',hero().name,hero().title,hero().skills.map(([title,k,desc],j)=>`<div class="row ${j===idx?'on':''}">${seal(k)}<div><strong>${title}</strong> <small>${['本命 · 自动','天赋 · 常驻','神通 · 蓄满后按 E'][j]}</small><p>${desc}</p></div></div>`).join('')+finishButton())
}
function world(){
  const {map:m,chain}=profile,r=maps[m]
  panel('world','择卷而行','三界绘卷',`<div class="grid">${maps.map((z,i)=>
    button('map',landscape(i)+`<span>${z.source} · ${z.tier}</span><strong>${z.name}</strong><small>${z.boss}${profile.clears&1<<i?' · 已镇伏':''}</small>${i===m?icon('勾'):''}`,i,'realm '+(i===m?'on':''))).join('')}</div>
    <p>${r.desc}</p><div class="actions">${['单卷 · 约两分钟','三卷连战'].map((t,i)=>button('mode',t,i,'outlined '+(+chain===i?'on':''))).join('')}</div>
    <p>${chain?`从${r.name}起，${maps[(m+1)%3].name}、${maps[(m+2)%3].name}接续。带着本局法宝闯过三卷。`:'第三十秒遇奇缘，第九十秒首领现身。击败首领即可过关。'}</p>${finishButton('选定此卷')}`,true)
}
function guide(){
  panel('guide','入画须知','三界绘卷',`<div class="guide">
    <p>拖动屏幕、按方向键或 WASD 移动。角色自动出招，避开红圈与飞弹，击败每卷第 90 秒现身的首领。</p>
    <p>按空格施展身法，短暂免伤。神通蓄满后按 E。手机可点右下角的两个按钮。按 Esc 或 P 暂停。</p>
    <p>拾取青色灵光升级，用数字 1、2、3 或点选法宝。蟠桃能回血。集齐下列任意一对法宝，即可触发合鸣。</p>
    ${pairs.map(([a,b,title,desc])=>`<p><em>${title}</em>　${arts[a][0]} ＋ ${arts[b][0]}<br>${desc}</p>`).join('')}
    <p>第三十秒会遇见一位仙家。应下邀约并击败本卷首领，即可结缘。结算所得灵玉可在修行里永久强化人物。</p></div>${finishButton()}`)
}
function friends(){
  panel('friends','结缘录','三界绘卷',`<p>在奇遇中答应邀约，再击败该卷首领。</p>${maps.map((m,i)=>`<div class="row ${profile.hero===i+3?'on':''}">${picture(i+3)}<div><strong>${heroes[i+3].name}</strong><p>${m.name} · ${m.vow}<br>击败${m.boss}</p></div>${owns(profile,i+3)?button('select','出战',i+3):button('seek','前往',i)}</div>`).join('')}<p>选择「前往」会为你备好对应书卷和同卷的初始仙家。</p>`)
}
function practice(){
  panel('train','修行','洞府',bal()+`<p>每项最多五重，所有仙家永久受益。</p>${roots.map(([name,k,desc],i)=>{
    const rank=profile.roots[i]
    return `<div class="row">${seal(k)}<div><strong>${name}</strong> <small>${rank}/5</small><p>${desc}</p></div>${button('buy',rank===5?'圆满':icon('玉')+cost(rank),i,'outlined',rank>=5||cost(rank)>profile.jade)}</div>`
  }).join('')}<p>每斩八妖得一枚灵玉，精英和首领另有赏赐。</p>`)
}
function journal(){
  panel('journal','游记','近十六战',button('friends','查看结缘录')+profile.results.map(r=>`<div class="row">${picture(r.hero)}<div><strong>${heroes[r.hero].name}</strong> <small>${r.win?'通关':r.chain?'过卷 '+r.clears+'/3':'未过关'}</small><p>${route(r.map,r.chain)} · ${time(r.seconds)}</p></div><span>斩妖 ${r.kills}<br><small>灵玉 +${r.jade}</small></span></div>`).join('')+(profile.results.length?'':'<p>笔墨已备，待你写下第一战。</p>'))
}
const tweaks={music:'斗法配乐',sound:'音效',motion:'飘叶与震屏',numbers:'伤害数字'}
function settings(){
  panel('settings','设置','三界绘卷',Object.entries(tweaks).map(([k,label])=>`<button data-action="toggle" data-key="${k}" role="switch" aria-checked="${profile[k]}" class="row">${label}<em>${profile[k]?'开':'关'}</em></button>`).join('')+'<p>进度仅保存在当前浏览器中。请勿清除本站数据。</p>'+finishButton('返回'))
}


async function play(next=false){
  if(!owns(profile,profile.hero))return friends()
  const m=next?(game.map+1)%3:profile.map,token=++request
  panel('loading',maps[m].name,'展卷中','<p>山海入画，且候片刻…</p>',false,true)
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
    panel('error','画卷尚未展开','加载失败','<p>检查网络连接后再试一次。</p>'+button(next?'next':'go','重试'))
  }
}
function promptLevel(){
  panel('level','择一法宝','境界 · '+game.level,`<div class="grid">${game.options.map((id,i)=>{
    const [name,k,desc,source]=arts[id],rank=game.rank[id],pair=partner(id)
    const mate=pair&&pair[pair[0]===id?1:0]
    const detail=!pair?'':game.rank[mate]?`${rank?'合鸣中':'触发'} · ${pair[2]}<br>${pair[3]}`:`与${arts[mate][0]}合鸣`
    return button('choose',`<kbd>${i+1}</kbd>${seal(k)}<small>${maps[source]?.source||'修为'} · ${rank?'第'+numerals[rank+1]+'重':'初得'}</small><strong>${name}</strong><p>${desc}${detail?`<em>${detail}</em>`:''}</p>`,i,'card')
  }).join('')}</div><div class="actions">${button('choose',icon('换')+' 改换机缘 · '+game.rolls,3,'outlined',!game.rolls)}</div>`,true,true)
}
function event(){
  const m=maps[game.map],n=game.map+3
  panel('event',m.tale,'奇遇 · '+m.name,`<div class="row">${picture(n)}<div><strong>${heroes[n].name}</strong><p>${m.story}</p></div></div>
    <p>此次选择将影响本卷余下的战斗。</p><div class="stack">
      ${button('choose',`<strong>一 · ${m.vow}</strong><small>${m.risk}</small><em>${owns(profile,n)?'已结缘':`过关后可结缘 · ${heroes[n].name}`}</em>`,0,'opt')}
      ${button('choose','<strong>二 · 歇脚调息</strong><small>回复 45 点气血，额外获得 6 枚灵玉。本卷不结缘。</small>',1,'opt')}
    </div>`,false,true)
}
function pause(){
  if(!['fight','confirm','settings'].includes(pane)||!game)return
  battle.stop();audio.stop()
  panel('pause','歇脚片刻',route(game.map,game.chain)+' · '+hero().name,stats([['时辰',time(game.elapsed)],['斩妖',game.kills],['境界',game.level]])+build()+
   (game.vow?`<p>${maps[game.map].vow} · 击败${maps[game.map].boss}</p>`:'')+
   `<div class="actions">${button('settings','设置')}${button('quit','结束此局')}</div>${button('resume','继续降妖','','red full')}`)
}
function resume(){
  close();pane='fight';audio.start(game.map);battle.resume()
}
function conclude(){
  const r=settle(profile,game)
  if(!r)return
  battle.stop();audio.stop();audio.cue(r.win?'win':'lose');persist()
  const gained=heroes.slice(3).filter((_,i)=>(profile.friends&~acquired)&1<<i)
  panel('end',r.win?r.chain?'三界归宁':'降妖功成':game.phase==='lost'?'惜败阵前':'收卷归山',hero().name+' · '+route(r.map,r.chain),
    stats([['时辰',time(game.elapsed)],['斩妖',r.kills],['过卷',r.clears],['灵玉','+'+r.jade]])+
    `<p>${r.win?maps[game.map].ending:game.phase==='lost'?'身法可以躲过致命一击。下次试试搭配不同的法宝。':'本局修行所得已结算。'}</p>${gained.map(h=>`<em>结缘成功 · ${h.name}　</em>`).join('')}${build()}
    <div class="actions">${button('home','返回画卷')}${button('go','再战一局','','red')}</div>`)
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
    panel('chapter','此卷已平',m.name,`<p>${m.ending}</p>${game.vow?`<em>已结缘 · ${heroes[game.map+3].name}</em>`:''}
     <p>带上已得法宝，回复一半气血。下一卷群妖更强。</p><div class="actions">${button('end','收卷结算')}${button('next','前往'+maps[(game.map+1)%3].name,'','red')}</div>`,false,true)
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
  home:lobby,close:back,train:practice,journal,guide,friends,world,skills,pause,resume,
  go:()=>play(),next:()=>play(true),end:conclude,
  quit:()=>panel('confirm','收卷归山','结束此局','<p>现在结算灵玉和已完成的结缘。</p><div class="actions">'+button('resume','继续')+button('end','确认结算','','red')+'</div>'),
  select(i){if(heroes[i]){profile.hero=i;close();pane='home';persist();refresh(true)}},
  seek(i){profile.hero=profile.map=i;profile.chain=false;persist();lobby()},
  map(i){profile.map=i;persist();world()},
  mode(i){profile.chain=!!i;persist();world()},
  settings(){previous=pane;settings()},
  toggle(_,b){
    const k=b.dataset.key
    if(!Object.hasOwn(tweaks,k))return
    profile[k]=!profile[k];persist()
    document.body.classList.toggle('calm',!profile.motion)
    b.setAttribute('aria-checked',profile[k])
    b.querySelector('em').textContent=profile[k]?'开':'关'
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
refresh()
