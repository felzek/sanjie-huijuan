import test from 'node:test'
import assert from 'node:assert/strict'
import {Run,edge} from '../src/run.js'
import {heroes,paired,pairs} from '../src/book.js'
import {halos} from '../src/spells.js'
import {read,settle,owns,train} from '../src/save.js'

const seeded=(seed=99)=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2**32)
function create(hero=0,map=0,chain=false){return new Run({...read(null),hero,map,chain},seeded())}
function run(g,vow=true){
  for(let ticks=0;ticks<27000;ticks++){
    if(g.phase==='level'){
      const order=[0,4,1,3,2,5,8,7,6,13,11,9,12,10]
      assert.equal(new Set(g.options).size,g.options.length)
      assert.ok(g.options.every(i=>g.rank[i]<5))
      const id=g.options.slice().sort((x,y)=>order.indexOf(x)-order.indexOf(y))[0]
      g.choose(g.options.indexOf(id))
    }
    if(g.phase==='event')g.choose(vow?0:1)
    if(g.phase==='chapter')g.enter((g.map+1)%3)
    if(g.phase!=='fight')return
    const a=g.t*1.05
    g.tick(1/60,{x:Math.sin(a),y:Math.cos(a),ult:g.t>90||g.t<70})
    assert.ok(Number.isFinite(g.hp)&&g.hp<=g.max)
    assert.ok(Math.hypot(g.p.x,g.p.y)<=edge+.01)
  }
  assert.fail('战局超时')
}
for(const [i,h] of heroes.entries())test(h.name+'可通关每个单卷',()=>{
  for(let m=0;m<3;m++){
    const g=create(i,m)
    run(g)
    assert.equal(g.phase,'win')
    assert.equal(g.clears,1)
    assert.equal(g.completed,1<<m)
    assert.equal(g.friends,1<<m)
    assert.ok(g.kills>110&&g.level>=8&&g.elapsed>90)
  }
})
test('三卷连战保留法宝并结缘三人，结算只发放一次',()=>{
  const g=create(0,0,true),save=read(null)
  run(g)
  assert.equal(g.phase,'win')
  assert.ok(g.elapsed>270)
  assert.ok(g.level>20)
  const result=settle(save,g)
  assert.equal(result.clears,3)
  assert.ok(result.jade>100)
  assert.equal(save.clears,7)
  assert.equal(save.friends,7)
  assert.ok(heroes.every((_,i)=>owns(save,i)))
  assert.equal(settle(save,g),undefined)
  assert.equal(save.jade,result.jade)
  assert.deepEqual(read(JSON.stringify(save)),save)
})
test('调息路线可通关但不会解锁角色',()=>{
  const g=create()
  run(g,false)
  assert.equal(g.phase,'win')
  assert.equal(g.friends,0)
  assert.equal(g.earned,29)
})
test('奇遇和升级时战场暂停，选项不能越界，改换次数有限',()=>{
  const g=create()
  g.t=29.999;g.tick(1/60);assert.equal(g.phase,'event')
  g.choose(2);assert.equal(g.phase,'event')
  g.choose(0);assert.equal(g.vow,true)
  g.xp=g.need;g.tick(1/60)
  assert.equal(g.phase,'level')
  const time=g.t
  g.tick(1/60,{dash:true});assert.equal(g.t,time)
  g.choose(3);g.choose(3)
  const opts=g.options
  g.choose(3);g.choose(-1)
  assert.equal(g.rolls,0);assert.equal(opts,g.options)
  assert.equal(g.phase,'level')
  g.choose(2);assert.equal(g.phase,'fight')
  assert.equal(g.rank[opts[2]],1)
  const s=read(null)
  settle(s,g);assert.equal(s.friends,0)
})
test('合鸣需要两件法宝，金环实际增加两枚',()=>{
  const g=create();g.rank[0]=1
  assert.equal(halos(g).length,2)
  assert.equal(paired(g.rank,pairs[0]),false)
  g.rank[4]=1
  assert.equal(halos(g).length,4)
  assert.equal(paired(g.rank,pairs[0]),true)
})
test('每种神通都需蓄满并消耗能量，身法冷却时不能连发',()=>{
  heroes.forEach((_,i)=>{
    const g=create(i)
    g.energy=90;g.tick(1/60,{ult:true})
    assert.ok(g.energy>=90)
    g.energy=100;g.tick(1/60,{ult:true,dash:true,x:1})
    assert.ok(g.energy<50&&g.power>0&&g.p.dash>0)
    const delay=g.dashCd
    g.tick(1/60,{dash:true});assert.ok(g.dashCd<delay)
    g.hurt(500);assert.equal(g.hp,g.max)
  })
})
test('失败不会颁发未完成的结缘',()=>{
  const g=create()
  g.vow=true;g.invincible=0;g.hurt(5000);g.tick(1/60)
  assert.equal(g.phase,'lost')
  const s=read(null);settle(s,g)
  assert.equal(s.friends,0);assert.equal(s.results[0].win,false)
})
test('修行最高五重，异常存档重置无效值',()=>{
  const s=read('{"hero":99,"map":"0","jade":-1,"roots":[-7,"5",3],"friends":32,"results":[{},null]}')
  assert.deepEqual(s.roots,[0,0,3,0])
  assert.equal(s.hero+s.map+s.jade+s.friends+s.results.length,0)
  assert.equal(train(s,3),false)
  s.jade=150
  for(let i=0;i<5;i++)assert.equal(train(s,3),true)
  assert.equal(train(s,3),false)
  assert.equal(s.jade,70)
  assert.equal(train(s,-1),false)
  assert.deepEqual(read('not json'),read(null))
})
