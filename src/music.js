// Pentatonic plucked voices, quiet low drum, and short action cues.
const scale = [0,2,4,7,9,12,14,16,19,21,24]
const tunes=[
  [0,4,3,2,0,2,1,-1,0,3,4,5,7,5,4,2],
  [2,4,7,5,4,-1,2,1,0,1,2,4,5,4,2,-1],
  [0,1,3,4,5,-1,8,7,5,7,4,-1,3,4,2,1]
]
const sounds={
  click:[540,390,.068,.04],dash:[385,72,.19,.055],ult:[89,680,.43,.12],cast:[744,206,.123,.023],
  swing:[230,48,.14,.095],pick:[995,1150,.063,.016],hurt:[140,44,.19,.12]
}
export class Music {
  constructor(settings){this.settings=settings;this.next=0;this.i=0;this.last=0}
  unlock(){
    try{
      if(!window.AudioContext)return
      this.a??=new AudioContext()
      if(this.a.state==='suspended')this.a.resume().catch(()=>{})
    }catch{}
  }
  note(f,end,duration,volume,delay=0,type='sine'){
    const a=this.a
    if(!a||a.state!=='running')return
    const o=a.createOscillator(),v=a.createGain(),t=a.currentTime+delay
    o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+duration)
    v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(volume,t+.009)
    v.gain.exponentialRampToValueAtTime(.0001,t+duration)
    o.connect(v).connect(a.destination);o.start(t);o.stop(t+duration+.02)
  }
  cue(id){
    if(!this.settings.sound||!this.a)return
    if(id==='pick'){
      if(this.a.currentTime-this.last<.068)return
      this.last=this.a.currentTime
    }
    if(sounds[id])this.note(...sounds[id])
    else (id==='lose'?[330,277,196,130]:id==='win'?[392,494,587,784,988,1174]:[587,784,880]).forEach((f,i)=>this.note(f,f,.82,.073,.086*i,'triangle'))
  }
  start(map){
    if(map!==this.map)this.i=0
    this.map=map;this.next=this.a?.currentTime||0
  }
  stop(){this.next=Infinity}
  step(){
    if(!this.a||!this.settings.music||this.a.currentTime<this.next)return
    this.next=this.a.currentTime+[.252,.286,.232][this.map]
    const i=this.i++%32,key=tunes[this.map][i%16],root=[196,174.61,220][this.map]
    if(key>=0){
      const f=root*2**(scale[key+(i>=16?1:0)]/12)
      this.note(f,f*.999,1.12,.043,0,'triangle');this.note(2*f,2*f,.54,.013,.006)
    }
    if(i%4===0){
      this.note(122,35,.28,.078)
      const f=root*(i%16<8?.5:.75)
      this.note(f,f,1.85,.068)
    }
  }
}
