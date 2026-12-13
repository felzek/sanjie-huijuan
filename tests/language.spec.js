import {test,expect} from '@playwright/test'
import {key} from '../src/save.js'
import {english} from '../src/english.js'

const button=(page,name)=>page.getByRole('button',{name,exact:true})
const start=async page=>{
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('./')
  await expect(page.locator('#language')).toHaveText('English')
  await page.evaluate(()=>document.fonts.ready)
  return errors
}
test('The header switch relabels every hero, skill, map and saved run without erasing progress',async({page})=>{
  const prior={hero:3,map:2,chain:true,roots:[2,1,0,0],friends:5,clears:1,jade:118,
    results:[{hero:0,map:0,chain:false,win:true,seconds:113,kills:217,clears:1,jade:47}]}
  await page.addInitScript(({key,prior})=>{
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(prior))
  },{key,prior})
  const errors=await start(page)
  await button(page,'English').click()
  await expect(page.locator('html')).toHaveAttribute('lang','en')
  await expect(page).toHaveTitle('Scrolls of the Three Realms')
  await page.reload()
  await expect(page.locator('h1')).toContainText('Princess Iron Fan')
  expect(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)).toMatchObject({...prior,lang:'en'})
  await button(page,'Journal').click()
  await expect(page.locator('#paper')).toContainText('Flaming Mountain')
  await expect(page.locator('#paper')).toContainText('Kills 217')
  await button(page,'See hero unlocks').click()
  await expect(page.locator('#paper')).toContainText('Dragon King')
  await button(page,'Close').click()
  for(const h of english.heroes){
    await button(page,h.name).click()
    await page.locator('#skills button').first().click()
    for(const [name,,text] of h.skills){
      await expect(page.locator('#paper')).toContainText(name)
      await expect(page.locator('#paper')).toContainText(text)
    }
    await button(page,'Close').click()
  }
  await page.locator('#location').click()
  for(const [i,m] of english.maps.entries()){
    await page.locator('.realm').nth(i).click()
    await expect(page.locator('#paper')).toContainText(m.desc)
    await expect(page.locator('#paper')).toContainText(m.boss)
  }
  await button(page,'Confirm').click()
  for(const name of ['How to play','Train']){
    await button(page,name).click()
    await expect(page.locator('#paper')).not.toContainText(/\p{Script=Han}/u)
    await button(page,'Close').click()
  }
  await button(page,'中文').click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang','zh-Hans')
  await expect(page.locator('h1')).toContainText('何仙姑')
  await expect(page.locator('#money')).toHaveText('118')
  expect(errors).toEqual([])
})

test('Language change while paused keeps the same run and updates its HUD, notices and journal',async({page})=>{
  const errors=await start(page)
  await button(page,'入画降妖').click()
  await expect(page.locator('#fight')).toBeVisible()
  await button(page,'暂停').click()
  const before=await page.locator('.stats b').allTextContents()
  await button(page,'设置').click()
  await button(page,'English').click()
  await expect(button(page,'English')).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('#heroName')).toHaveText('Sun Wukong')
  await expect(page.locator('#notice')).toContainText('Journey to the West')
  await button(page,'Back').click()
  expect(await page.locator('.stats b').allTextContents()).toEqual(before)
  await button(page,'Resume').click()
  await expect(page.locator('#dash')).toContainText('Dash')
  await expect(page.locator('#goal')).toContainText('Elite')
  await button(page,'Pause').click()
  await button(page,'End run').click()
  await button(page,'End run').click()
  await expect(page.locator('#heading')).toHaveText('Run ended')
  await button(page,'Main menu').click()
  await button(page,'中文').click()
  await button(page,'游记').click()
  await expect(page.locator('#paper .row')).toHaveCount(1)
  await expect(page.locator('#paper')).toContainText('孙悟空')
  expect(errors).toEqual([])
})

test('Touch language controls and English layouts fit compact screens',async({browser,baseURL})=>{
  const page=await browser.newPage({baseURL,viewport:{width:320,height:568},hasTouch:true,isMobile:true})
  try{
    const errors=await start(page)
    await button(page,'English').tap()
    await button(page,'Princess Iron Fan').tap()
    for(const [width,height] of [[320,568],[360,740],[390,844],[768,1024],[844,390],[1024,768],[1440,900]]){
      await page.setViewportSize({width,height})
      const ok=await page.evaluate(()=>{
        const box=q=>document.querySelector(q).getBoundingClientRect()
        const fits=q=>document.querySelector(q).scrollWidth<=document.querySelector(q).clientWidth+1
        return box('#logo').right<box('nav').left&&box('#go').bottom<=innerHeight&&
          box('#skills').bottom<box('#roster').top&&box('#go').right<=innerWidth&&
          box('#language').right<innerWidth&&fits('#go')&&fits('#location')&&fits('h1')
      })
      expect(ok,String(width)).toBeTruthy()
    }
    await page.setViewportSize({width:320,height:568})
    await button(page,'Settings').tap()
    await button(page.getByRole('dialog'),'中文').tap()
    await expect(page.locator('#heading')).toHaveText('设置')
    expect(errors).toEqual([])
  }finally{await page.close()}
})

test('A saved play link launches even when standalone translation modules are unavailable',async({page})=>{
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/src/english.js*',route=>route.fulfill({contentType:'text/javascript',body:'export {}'}))
  await page.goto('./?v=1.1.0')
  expect(errors).toEqual([])
  await expect(page.locator('h1')).toContainText('孙悟空')
  await button(page,'English').click()
  await expect(page.locator('h1')).toContainText('Sun Wukong')
  await button(page,'Enter battle').click()
  await expect(page.locator('#fight')).toBeVisible()
  await expect(page.locator('#score')).toHaveText(/^[1-9]\d*$/,{timeout:10000})
  expect(errors).toEqual([])
})
