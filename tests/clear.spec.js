import {test,expect} from '@playwright/test'
import {key} from '../src/save.js'
import {catalog} from '../src/language.js'

// Exercise the production game through DOM controls. Only the frame clock and
// random seed are controlled here. No debug endpoints or level skips.
for(const lang of ['zh','en'])test(lang+' · 从零存档到火焰山结缘，再消费灵玉并验证重载',async({page})=>{
  test.setTimeout(65000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{
    let seed=99,frameNo=0
    Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2**32)
    const callbacks=new Map()
    window.requestAnimationFrame=callback=>{callbacks.set(++frameNo,callback);return frameNo}
    window.cancelAnimationFrame=id=>callbacks.delete(id)
    let clock=0
    window.stepFrames=()=>{
      clock=Math.max(clock+101,performance.now()+101)
      const batch=Array.from(callbacks.values())
      callbacks.clear()
      for(const fn of batch)fn(clock)
    }
  })
  await page.goto('./')
  const book=catalog(lang)
  if(lang==='en')await page.evaluate(()=>document.querySelector('#language').click())
  await page.evaluate(()=>document.querySelector('#go').click())
  await page.waitForFunction(()=>!document.querySelector('#fight').hidden,undefined,{polling:40})
  const result=await page.evaluate(all=>{
    const $=q=>document.querySelector(q)
    const press=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))
    const order=[0,4,1,3,2,5,8,7,6,13,11,9,12,10]
    const screens=[]
    let events=0,levels=0,boss=false
    for(let i=0;i<1700;i++){
      if($('#paper').open){
        screens.push($('#paper').innerText)
        if($('.card')){
          const score=node=>order.indexOf(all.indexOf(node.querySelector('strong').textContent))
          const pool=Array.from(document.querySelectorAll('.card'))
          pool.sort((a,b)=>score(a)-score(b))[0].click()
          levels++
        }else if($('.opt')){
          $('.opt').click();events++
        }else break
      }
      const a=i*.105,x=Math.round(Math.sin(a)),y=Math.round(Math.cos(a))
      press('KeyD',x>0);press('KeyA',x<0);press('KeyS',y>0);press('KeyW',y<0)
      if(i<700||i>900)press('KeyE',true)
      window.stepFrames()
      if(!$('.boss').hidden)boss=true
    }
    return {events,levels,boss,screens,title:$('#heading')?.textContent,words:$('#paper').textContent}
  },book.arts.map(([name])=>name))
  expect(result.title).toBe(book.t.win)
  expect(result.words).toContain(book.heroes[3].name)
  expect(result.screens.join(' ')).toContain(book.maps[0].vow)
  if(lang==='en')expect(result.screens.join(' ')+result.words).not.toMatch(/\p{Script=Han}/u)
  expect(result.events).toBe(1)
  expect(result.levels).toBeGreaterThan(7)
  expect(result.boss).toBeTruthy()
  await page.evaluate(()=>{
    document.querySelector('[data-action="home"]').click()
    document.querySelector('[data-action="train"]').click()
    document.querySelector('[data-action="buy"]').click()
  })
  await page.reload()
  const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
  expect(saved.lang).toBe(lang)
  expect(saved.roots[0]).toBe(1)
  expect(saved.friends).toBe(1)
  expect(saved.jade).toBe(saved.results[0].jade-6)
  expect(await page.locator('.locked').count()).toBe(2)
  expect(errors).toEqual([])
})
