'use strict'
const held=new Set()
let drag=null
function clearInput(){
  held.clear()
  drag=null
}
function readInput(){
  const axis=(a,b)=>Number(held.has(a))-Number(held.has(b))
  return {
    bank:clamp(axis('ArrowRight','ArrowLeft')+(drag?.x||0),-1,1)*.84,
    pitch:clamp(axis('ArrowDown','ArrowUp')+(drag?.y||0),-1,1)*.245,
    yaw:axis('KeyD','KeyA'),power:axis('KeyW','KeyS')
  }
}
function takeControl(){
  if(flight.assist && flight.takeoff<=0 && flight.boarding<=0){
    flight.assist=false
    message(flight,'Your controls • manual flight')
  }
}
addEventListener('keydown',e=>{
  const code=e.code
  if(e.ctrlKey||e.metaKey||e.altKey) return
  if(mode==='pause' && ['Escape','KeyP'].includes(code)){
    if(!e.repeat) resume()
    return
  }
  if(mode==='result' && code==='KeyR'){launch();return}
  if(mode!=='flight') return
  e.preventDefault()
  if(e.repeat) return
  const f=flight
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyA','KeyD','KeyW','KeyS'].includes(code)){
    takeControl()
    held.add(code)
  }
  switch(code){
    case 'KeyH':
      clearInput()
      f.assist=!f.assist
      f.rejoin=null
      message(f,f.assist?'Instructor has control':'Your controls • manual flight')
      break
    case 'KeyG': takeControl(); f.gear=!f.gear; break
    case 'KeyF': takeControl(); f.flaps=!f.flaps; break
    case 'Space': release(f); break
    case 'KeyC': inside=!inside; break
    case 'KeyM': toggleMute(); break
    case 'Digit1': chooseRoute(f,1); break
    case 'Digit2': chooseRoute(f,2); break
    case 'KeyP': case 'Escape': pause(); break
    case 'KeyR': launch(); break
  }
})
addEventListener('keyup',e=>held.delete(e.code))
renderer.domElement.addEventListener('pointerdown',e=>{
  if(mode!=='flight'||e.button!==0) return
  takeControl()
  drag={startX:e.clientX,startY:e.clientY,x:0,y:0}
  renderer.domElement.setPointerCapture(e.pointerId)
})
addEventListener('pointermove',e=>{
  if(!drag) return
  drag.x=(e.clientX-drag.startX)/140
  drag.y=(e.clientY-drag.startY)/140
})
for(const event of ['pointerup','pointercancel']) addEventListener(event,()=>drag=null)
addEventListener('blur',()=>{
  clearInput()
  if(mode==='flight') pause()
})
