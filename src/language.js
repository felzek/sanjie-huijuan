import * as chinese from './book.js'
import {english} from './english.js'
const {numerals}=chinese

// Each entry holds Simplified Chinese and English. Format whole phrases so
// word order, counts and punctuation can differ between languages.
const messages={
  title:['三界绘卷 · 西游｜封神｜东游','Scrolls of the Three Realms'],
  description:['西游记、封神演义、东游记汇成一卷。选一位仙家，混搭三界法宝，闯过火焰山、朝歌城与东海龙宫。免登录，打开即玩。','Choose a hero, combine relics from three Chinese classics and battle demons across three realms. Play solo in English or Simplified Chinese.'],
  brand:['三界绘卷','Scrolls of the Three Realms'],
  menu:['游历菜单','Main menu'], training:['修行','Train'], journal:['游记','Journal'],
  guide:['玩法','How to play'],settings:['设置','Settings'],language:['语言','Language'],
  profile:['人物介绍','Hero details'], roster:['选择人物','Hero selection'], chooseHero:['择一仙家','Choose a hero'],
  friends:['结缘录','Hero unlocks'],start:['出战','Battle setup'],go:['入画降妖','Enter battle'],locked:['结缘条件','How to unlock'],
  fight:['降妖','Battle'],pause:['暂停','Pause'],dash:['身法','Dash'],space:['空格','Space'],ult:['神通','Ultimate'],
  close:['关闭','Close'],done:['知道了','Got it'],back:['返回','Back'],jade:['灵玉','Jade'],
  noStorage:['浏览器存储不可用，进度将仅保留到本次游玩结束。','Browser storage is unavailable. Progress will last only for this session.'],
  types:[['本命 · 自动','天赋 · 常驻','神通 · 蓄满后按 E'],['Basic · Automatic','Passive · Always active','Ultimate · Press E at full charge']],
  single:['单卷 · 约两分钟','One scroll · ~2 min'],chain:['三卷连战','Three-scroll run'],
  first:[name=>'首卷 · '+name,name=>'Start in '+name],
  tier:[(i,name)=>'第'+numerals[i+1]+'卷 · '+name,(i,name)=>'Scroll '+(i+1)+' · '+name],
  chooseMap:['择卷而行','Choose a scroll'],cleared:['已镇伏','Cleared'],confirmMap:['选定此卷','Confirm'],
  course:[(a,b,c)=>`从${a}起，${b}、${c}接续。带着本局法宝闯过三卷。`,
    (a,b,c)=>`Start in ${a}, then take your relics to ${b} and ${c}.`],
  objective:['第三十秒遇奇缘，第九十秒首领现身。击败首领即可过关。','Meet a hero at 30 seconds. Defeat the boss that appears at 90 seconds to clear the scroll.'],
  instructions:['入画须知','How to play'],
  move:['拖动屏幕、按方向键或 WASD 移动。角色自动出招，避开红圈与飞弹，击败每卷第 90 秒现身的首领。','Drag, use the arrow keys or press WASD to move. Your hero attacks automatically. Dodge red circles and projectiles. Defeat the boss that appears 90 seconds into each scroll.'],
  controls:['按空格施展身法，短暂免伤。神通蓄满后按 E。手机可点右下角的两个按钮。按 Esc 或 P 暂停。','Press Space to dash through danger and E to unleash your ultimate at full charge. On mobile, tap the two buttons at the bottom right. Use Esc or P to pause.'],
  items:['拾取青色灵光升级，用数字 1、2、3 或点选法宝。蟠桃能回血。集齐下列任意一对法宝，即可触发合鸣。','Collect turquoise orbs to level up. Tap a card or press 1, 2 or 3 to choose an upgrade. Peaches restore HP. Collect both relics in a pair to activate their synergy.'],
  unlockGuide:['第三十秒会遇见一位仙家。应下邀约并击败本卷首领，即可结缘。结算所得灵玉可在修行里永久强化人物。','At 30 seconds, accept a hero’s challenge and defeat the boss to unlock that hero. Spend your Jade in Training to strengthen every hero permanently.'],
  unlockIntro:['在奇遇中答应邀约，再击败该卷首领。','Accept a hero’s challenge, then defeat the boss in that scroll.'],
  defeat:[name=>'击败'+name,name=>'Defeat the '+name],
  select:['出战','Select'],seek:['前往','Go'],
  seekHint:['选择「前往」会为你备好对应书卷和同卷的初始仙家。','Select Go to choose that scroll and its starting hero.'],
  practice:['修行','Training'], sanctuary:['洞府','Sanctuary'],
  ranks:['每项最多五重，所有仙家永久受益。','Each upgrade has five ranks and permanently benefits every hero.'],
  max:['圆满','Max'],earn:['每斩八妖得一枚灵玉，精英和首领另有赏赐。','Earn 1 Jade for every 8 kills, with extra rewards for elites and bosses.'],
  records:['近十六战','Last 16 runs'],showFriends:['查看结缘录','See hero unlocks'],clear:['通关','Victory'],partial:['未过关','Not cleared'],
  scrolls:['过卷','Scrolls'],kills:['斩妖','Kills'],clock:['时辰','Time'],level:['境界','Level'],lv:['境界','Lv.'],
  empty:['笔墨已备，待你写下第一战。','Your first run will appear here.'],
  tweaks:[{music:'斗法配乐',sound:'音效',motion:'飘叶与震屏',numbers:'伤害数字'},
    {music:'Battle music',sound:'Sound effects',motion:'Falling leaves and screen shake',numbers:'Damage numbers'}],
  on:['开','On'],off:['关','Off'],
  storage:['进度仅保存在当前浏览器中。请勿清除本站数据。','Progress is saved only in this browser. Clearing site data erases your save.'],
  loading:['展卷中','Loading'],wait:['山海入画，且候片刻…','Unrolling the scroll…'],
  failed:['画卷尚未展开','Couldn’t open the scroll'],error:['加载失败','Loading failed'],
  retryHint:['检查网络连接后再试一次。','Check your connection and try again.'],retry:['重试','Try again'],
  upgrade:['择一法宝','Choose an upgrade'],active:['合鸣中','Active'],activate:['触发','Activate'],
  link:[name=>'与'+name+'合鸣',name=>'Pairs with '+name],pair:['合鸣','Synergy'],
  new:['初得','New'],rank:[n=>'第'+numerals[n]+'重',n=>'Rank '+n],boost:['修为','Training'],reroll:['改换机缘','Reroll'],
  encounter:['奇遇','Encounter'],consequence:['此次选择将影响本卷余下的战斗。','Your choice lasts for the rest of this scroll.'],
  joined:['已结缘','Unlocked'],reward:['过关后可结缘','Unlock on victory'],firstOption:['一','1'],rest:['二 · 歇脚调息','2 · Rest'],
  restEffect:['回复 45 点气血，额外获得 6 枚灵玉。本卷不结缘。','Recover 45 HP and earn 6 extra Jade. You won’t unlock a hero this scroll.'],
  paused:['歇脚片刻','Paused'],noGear:['拾取青色灵光，提升境界。','Collect turquoise orbs to level up.'],
  endQuestion:['收卷归山','End this run?'],quit:['结束此局','End run'],resume:['继续降妖','Resume'],keep:['继续','Keep playing'],
  settle:['现在结算灵玉和已完成的结缘。','End this run and keep the Jade and heroes you’ve earned so far.'],confirmEnd:['确认结算','End run'],
  winAll:['三界归宁','All three realms saved'],win:['降妖功成','Victory'],lost:['惜败阵前','Defeat'],ended:['收卷归山','Run ended'],
  defeatHint:['身法可以躲过致命一击。下次试试搭配不同的法宝。','Dash to avoid a fatal hit. Try a different relic pairing next time.'],
  settled:['本局修行所得已结算。','You’ve collected your rewards for this run.'],gained:['结缘成功','Hero unlocked'],
  home:['返回画卷','Main menu'],again:['再战一局','Play again'],chapter:['此卷已平','Scroll cleared'],
  nextHint:['带上已得法宝，回复一半气血。下一卷群妖更强。','Keep your upgrades and recover half your maximum HP. Stronger enemies await.'],
  collect:['收卷结算','Take rewards'],next:[map=>'前往'+map,map=>'Next · '+map],
  ward:['护体','Shielded'],boss:['首领','Boss'],elite:['精英','Elite'],countdown:[n=>n+' 秒',n=>n+'s'],
  touch:['拖动屏幕移动，靠近青色灵光升级','Drag to move. Collect turquoise orbs to level up.'],
  keyboard:['WASD 或方向键移动，拾取青色灵光升级','Move with WASD or the arrow keys. Collect orbs to level up.'],
  arrived:[name=>name+' · 现身',name=>'The '+name+' appears'],
  approaching:[name=>'精英出没 · '+name,name=>'Elite · '+name]
}
const labels=index=>Object.fromEntries(Object.entries(messages).map(([key,values])=>[key,values[index]]))
const zh={...chinese,t:labels(0)}
const en={...english,t:labels(1)}
export const catalog=language=>language==='en'?en:zh

// Queued notices stay in the simulation as IDs so a paused run can change
// language even if a message is already on screen.
export function announcement(book,item){
  if(!item)return ''
  const {t,maps,heroes,pairs}=book
  const {kind,id}=item
  switch(kind){
    case 'map':return maps[id].name+' · '+maps[id].source
    case 'vow':return maps[id].vow+' · '+t.defeat(maps[id].boss)
    case 'pair':return t.pair+' · '+pairs[id][2]
    case 'boss':return t.arrived(maps[id].boss)
    case 'elite':return t.approaching(maps[id].foes[1])
    case 'ultimate':return heroes[id].skills[2][0]
    default:return ''
  }
}
