import * as zh from './book.js'

// Match the numeric IDs used in saved games. Keep all art references, relic
// origins and synergy requirements in the original catalog.
const characters = [
  {
    name:'Sun Wukong', title:'The Monkey King', style:'Melee sweeps',
    quote:'A mountain full of demons? I was hoping for a challenge.',
    skills:[
      ['Golden Staff','Sweep your staff in a circle. Every third swing deals double damage.'],
      ['Fiery Eyes','Gain 15 percentage points of critical chance. Critical hits deal double damage.'],
      ['Havoc in Heaven','Send nearby enemies flying and swing twice as fast for 8 seconds.']
    ]
  },
  {
    name:'Nezha', title:'Marshal of the Three Altars', style:'Piercing strikes',
    quote:'Once these wheels catch fire, who can keep up?',
    skills:[
      ['Fire Spear','Launch a jet of flame through enemies. Every third strike splits into three.'],
      ['Windfire Wheels','Dash burns enemies in your path and recharges 1 second faster.'],
      ['Six Arms','Fire six volleys of flaming spears in all directions. Each spear pierces enemies.']
    ]
  },
  {
    name:'Lü Dongbin', title:'Master of Pure Yang', style:'Ranged swords',
    quote:'One jug of wine, one sword. How many autumns have I missed?',
    skills:[
      ['Yang Blade','Send a sword flying at a distant enemy. It can pierce up to three targets.'],
      ['Wine Gourd','Take a sip after every 10 kills to restore 5 HP.'],
      ['Sword Rain','Call down 24 flying swords in quick succession, targeting bosses first.']
    ]
  },
  {
    name:'Princess Iron Fan', title:'The Rakshasa Queen', style:'Wind control',
    quote:'You want to borrow my fan? Ask the wind first.',
    skills:[
      ['Palm Fan','Send three blades of wind through the crowd, slowing enemies and pushing them back.'],
      ['Wind Rider','Move 18% faster and collect drops from farther away.'],
      ['Sky Gale','Blast the entire arena with wind. Enemies freeze in place for 4 seconds, bosses for 2.']
    ]
  },
  {
    name:'Yang Jian', title:'Lord Erlang', style:'Boss hunter',
    quote:'Where will you hide when my third eye opens?',
    skills:[
      ['Trident Blade','Send a piercing slash forward. It deals double damage to elites and bosses.'],
      ['Sky Hound','Your hound lunges at a nearby enemy every 2 seconds.'],
      ['Heaven’s Eye','Strike the strongest enemy with lightning. The shock wave hits nearby enemies.']
    ]
  },
  {
    name:'He Xiangu', title:'Lotus Immortal', style:'Healing',
    quote:'One lotus in bloom is enough to carry us across the storm.',
    skills:[
      ['Jade Lotus','Throw a lotus at the nearest enemy. It blooms on impact and hits nearby enemies.'],
      ['Jade Dew','Recover 1 HP every second.'],
      ['Lotus Path','Recover 40% of your maximum HP. Six lotuses bloom in turn, dealing damage and clearing enemy projectiles.']
    ]
  }
]
const maps = [
  {
    name:'Flaming Mountain', source:'Journey to the West', tier:'Easy', boss:'Bull Demon King', foes:['Fire Imp','Black Boar'],
    desc:'Fires rage across the pass. Dodge the eruptions and watch for the Bull Demon King’s charge.',
    tale:'Borrow the Fan', story:'Princess Iron Fan blocks the pass. She’ll lend you her fan if you can prove yourself in a fight.',
    vow:'Face the Gale', risk:'Eruptions come in pairs. Your dash recharges 1 second faster.',
    ending:'The flames die down. At the foot of the mountain, rain patters on the banana leaves at last.'
  },
  {
    name:'Zhaoge', source:'Investiture of the Gods', tier:'Normal', boss:'Nine-Tailed Fox', foes:['Lost Soul','Shadow Guard'],
    desc:'Phantoms haunt the palace. Dodge the magic seals and foxfire to find the Nine-Tailed Fox.',
    tale:'The Bronze Mirror', story:'A figure steps out of the shadows on the city wall. Yang Jian hands you a mirror that reveals demons. Your own face stares back.',
    vow:'Break the Illusion', risk:'Shadow Guards fire two extra shots. You deal 25% more damage.',
    ending:'The drums fall silent. In the lantern light beneath the tower, the last wisp of foxfire fades.'
  },
  {
    name:'Dragon Palace', source:'Journey to the East', tier:'Hard', boss:'Dragon King', foes:['Crab General','Spear Guard'],
    desc:'The Eight Immortals cross the East Sea. Dodge the geysers and weave through the Dragon King’s volleys.',
    tale:'The Lotus Boat', story:'He Xiangu plucks a lotus petal and slips it beneath a sinking fishing boat. Beyond the reef, another wave is rising.',
    vow:'Brave the Tide', risk:'Enemies move 25% faster. You recover 1 HP per second.',
    ending:'The tide retreats and the lotus boat touches shore. On the horizon, eight figures sail past Penglai.'
  }
]
const arts = [
  ['Diamond Rings','Golden rings orbit you. Each rank adds a ring and increases damage.'],
  ['Samadhi Fire','Hurl a fireball that explodes among your enemies.'],
  ['Divine Whip','Lightning leaps between enemies. Each rank adds a jump.'],
  ['Crimson Sash','Bind nearby enemies in red silk and deal damage.'],
  ['Flying Swords','Summon flying swords to hunt the strongest enemy.'],
  ['Sacred Lotus','A lotus blooms at intervals, damaging enemies and healing you.'],
  ['Mastery','Your basic attack deals 35% more damage.'],
  ['Swift Strikes','Your basic attack fires 20% faster.'],
  ['Might','Deal 18% more damage from all sources.'],
  ['Peach of Life','Gain 22 maximum HP and heal 38 HP now.'],
  ['Cloud Step','Move 10% faster and increase pickup range by 35.'],
  ['Heart Guard','Take 10% less damage.'],
  ['Gather Qi','Gain 1.5% extra ultimate charge per second.'],
  ['Keen Eye','Gain 10 percentage points of critical chance.']
]
const pairs = [
  ['Blades & Rings','Gain two more rings and twice as many flying swords.'],
  ['Lotus Fire','Fireballs explode in a wider area. Your sash sets enemies ablaze.'],
  ['Lotus Storm','Lightning jumps three more times. Sacred Lotus heals twice as much.']
]
const roots = [
  ['Vitality','Start with 12 more HP.'],['Strength','Deal 6% more damage.'],
  ['Agility','Move 4% faster.'],['Focus','Increase pickup range by 15.']
]
function withIcons(entries,translations){
  return entries.map(([,icon,,...attributes],i)=>{
    const [name,description]=translations[i]
    return [name,icon,description,...attributes]
  })
}
export const english={
  maps,
  heroes:zh.heroes.map((h,i)=>({
    ...characters[i],color:h.color,skills:withIcons(h.skills,characters[i].skills)
  })),
  arts:withIcons(zh.arts,arts),
  pairs:zh.pairs.map(([a,b],i)=>[a,b,...pairs[i]]),
  roots:withIcons(zh.roots,roots)
}
