import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog,announcement} from '../src/language.js'
import {read} from '../src/save.js'

test('Saves from the Chinese release keep all progress, invalid language falls back to Chinese',()=>{
  const prior={hero:4,map:2,roots:[1,4,3,2],jade:502,friends:7,clears:3,chain:true}
  const current=read(JSON.stringify(prior))
  assert.equal(current.lang,'zh')
  assert.deepEqual(read(JSON.stringify({...prior,lang:'unknown'})),current)
  assert.deepEqual(read(JSON.stringify({...prior,lang:'en'})),{...current,lang:'en'})
  for(const [k,v] of Object.entries(prior))assert.deepEqual(current[k],v)
})
test('Both catalogs use identical skill icons, relic IDs, sources and synergy requirements',()=>{
  const en=catalog('en'),zh=catalog('zh')
  assert.equal(en.heroes.length,zh.heroes.length)
  assert.equal(en.maps.length,zh.maps.length)
  const check=(a,b)=>assert.deepEqual(a.map(([,icon,,...extra])=>[icon,...extra]),b.map(([,icon,,...extra])=>[icon,...extra]))
  en.heroes.forEach((h,i)=>check(h.skills,zh.heroes[i].skills))
  check(en.arts,zh.arts)
  check(en.roots,zh.roots)
  assert.deepEqual(en.pairs.map(p=>p.slice(0,2)),zh.pairs.map(p=>p.slice(0,2)))
  for(const [name,value] of Object.entries(en.t))assert.ok(value,name)
})
test('Every queued battle announcement can render in either language',()=>{
  for(const [kind,n] of Object.entries({map:3,vow:3,boss:3,elite:3,pair:3,ultimate:6})){
    for(let id=0;id<n;id++){
      const cue={kind,id}
      assert.match(announcement(catalog('zh'),cue),/\p{Script=Han}/u)
      const english=announcement(catalog('en'),cue)
      assert.match(english,/[a-z]/i)
      assert.doesNotMatch(english,/\p{Script=Han}|undefined/u)
    }
  }
})
