export const key = 'sanjie-huijuan:1'
const valid = (n,max=1e8) => Number.isInteger(n) && n>=0 && n<=max
const int = (n,max) => valid(n,max)?n:0
export function read(data) {
  let a
  try { a=JSON.parse(data) } catch {}
  a=a||{}
  const results=Array.isArray(a.results)?a.results.filter(r=>r&&valid(r.hero,5)&&valid(r.map,2)&&
    valid(r.kills)&&valid(r.seconds)&&valid(r.jade)&&valid(r.clears,3)&&typeof r.chain==='boolean'&&typeof r.win==='boolean').slice(0,16):[]
  return {
    lang:a.lang==='en'?'en':'zh',
    hero:int(a.hero,5), map:int(a.map,2), jade:int(a.jade), friends:int(a.friends,7), clears:int(a.clears,7),
    chain:a.chain===true, roots:Array.from({length:4},(_,i)=>int(a.roots?.[i],5)), results,
    sound:a.sound!==false,music:a.music!==false,numbers:a.numbers!==false,motion:a.motion!==false
  }
}
export function load(){
  try{return read(localStorage.getItem(key))}catch{return read(null)}
}
export function save(profile) {
  try{localStorage.setItem(key,JSON.stringify(profile));return true}catch{return false}
}
export const owns = (profile,i) => i<3 || !!(profile.friends & 1<<(i-3))
export const cost = rank=>6+rank*5
export function train(profile,i) {
  const rank=profile.roots[i]
  if(!Number.isInteger(i)||rank===undefined||rank>=5||profile.jade<cost(rank))return false
  profile.jade-=cost(rank)
  profile.roots[i]++
  return true
}
export function settle(profile,game) {
  if(game.settled)return
  game.settled=true
  const {hero,start,chain,kills,elapsed,clears,phase,earned,friends,completed}=game
  const win=phase==='win'
  const jade=Math.floor(kills/8)+earned+(win&&chain?24:0)
  const entry={hero,map:start,chain,kills,seconds:Math.floor(elapsed),jade,clears,win}
  profile.jade+=jade
  profile.friends|=friends
  profile.clears|=completed
  profile.results=[entry,...profile.results.slice(0,15)]
  return entry
}
