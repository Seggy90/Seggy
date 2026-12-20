'use strict'
const audio=(()=>{
  let ac,master,wind,motor
  const rotors=[]
  function start(){
    if(!window.AudioContext) return
    if(ac){ac.resume();return}
    ac=new AudioContext()
    master=ac.createGain()
    master.gain.value=0
    master.connect(ac.destination)
    motor=ac.createGain()
    motor.gain.value=.1
    motor.connect(master)
    for(const hz of [49,50.2,98,148]){
      const osc=ac.createOscillator()
      osc.type=hz<60?'triangle':'sine'
      osc.frequency.value=hz
      osc.connect(motor)
      osc.start()
      rotors.push({hz,osc})
    }
    const buffer=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate)
    const data=buffer.getChannelData(0)
    for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1
    const noise=ac.createBufferSource(),filter=ac.createBiquadFilter()
    wind=ac.createGain()
    filter.type='lowpass'
    filter.frequency.value=970
    noise.buffer=buffer
    noise.loop=true
    noise.connect(filter).connect(wind).connect(master)
    noise.start()
  }
  function cue(event){
    if(!ac || career.muted) return
    const notes={success:[523,659,784,1047],loss:[294,220,146],warn:[290,290],ping:[659,880]}[event]
    notes.forEach((hz,i)=>{
      const at=ac.currentTime+.105*i
      const tone=ac.createOscillator(), gain=ac.createGain()
      tone.frequency.value=hz
      gain.gain.setValueAtTime(.001,at)
      gain.gain.exponentialRampToValueAtTime(.22,at+.018)
      gain.gain.exponentialRampToValueAtTime(.001,at+.36)
      tone.connect(gain).connect(master)
      tone.start(at)
      tone.stop(at+.37)
    })
  }
  function update(f,active){
    if(!ac) return
    const now=ac.currentTime
    master.gain.setTargetAtTime(career.muted?0:.43,now,.05)
    motor.gain.setTargetAtTime(active&&f.fuel?.043+f.throttle*.05:0,now,.14)
    wind.gain.setTargetAtTime(active?f.v*.0037:0,now,.1)
    for(const {hz,osc} of rotors) osc.frequency.setTargetAtTime(hz*(.65+f.throttle*.79),now,.08)
    while(f.events.length) cue(f.events.shift())
  }
  return {start,update}
})()
