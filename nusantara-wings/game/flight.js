'use strict'
// Metres, seconds, radians. North is increasing d, rendered on the negative Z axis.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
const mix=(a,b,t)=>a+(b-a)*t
const degrees=180/Math.PI
const step=1/60
function createFlight(index,type=0,fuel=80,assist=false){
  const m=missions[index], plane=fleet[type], has=id=>career.parts.includes(id)
  const initialFuel=fuel*(has(6)?1.2:1)
  const gate={x:0,d:490,y:150,name:'Gold gate'}
  const site={x:0,d:m.people?1900:1540,y:m.people?0:84,name:m.to,water:!!m.people}
  const base={x:0,d:m.length,y:3,name:m.people?m.from:m.to+' • RWY 36'}
  const alternate={x:460,d:m.length-440,y:0,name:'Shelter Bay',water:true}
  return {m,plane,type,has,gate,site,base,alternate,target:gate,phase:'gate',state:'flying',
    x:0,d:0,y:160,v:50,throttle:.65,pitch:0,roll:-.29,heading:.029,vs:0,wind:0,
    gear:false,flaps:false,assist,usedAssist:assist,fuel:initialFuel,initialFuel,health:100,
    time:0,heat:35,ice:0,loaded:false,decision:0,boarding:0,takeoff:0,
    distance:0,top:0,low:160,sink:0,error:0,grade:'–',note:'',until:0,events:[],drops:0}
}
function range(f,t=f.target){return Math.hypot(t.x-f.x,t.d-f.d)}
function bearing(f,t=f.target){return angle(Math.atan2(t.x-f.x,t.d-f.d)-f.heading)}
function message(f,s,event='ping'){
  f.note=s
  f.until=f.time+3.3
  f.events.push(event)
}
function fail(f,reason,advice){
  f.state='lost'
  f.reason=reason
  f.advice=advice
  f.grade='F'
  f.events.push('loss')
}
function chooseRoute(f,n){
  if(!f.m.wind || f.phase!=='land' || f.decision) return
  f.decision=n
  if(n===2) f.target=f.alternate
  message(f,n===2?'Shelter Bay • water lane • gear UP':'Direct • runway 36 • gear DOWN')
}
function beginLanding(f){
  f.phase='land'
  f.target=f.base
}
function dropRadius(f){return (f.m.i===0?165:125)+(f.has(11)?35:0)}
function canDrop(f){return f.phase==='drop' && range(f)<=dropRadius(f) && f.y>=24 && f.y<=135}
function release(f){
  if(f.phase!=='drop') return
  if(!canDrop(f)) return message(f,'Over target • 24–135 m • circle back if missed','warn')
  f.drops++
  f.release={x:f.x,d:f.d,y:f.y,time:f.time}
  beginLanding(f)
  message(f,f.m.fire?'Fire contained • return to base':'Medicine delivered • proceed to runway','success')
}
function stallSpeed(f){
  return f.plane.stall+(f.loaded?3:0)+f.fuel*.025+f.ice*.04-(f.flaps?5:0)
    -(f.has(0)?2:0)-(f.has(13)?1:0)
}
function contact(f){
  const t=f.target, water=t.water, cross=Math.abs(f.x-t.x), along=f.d-t.d
  const yaw=Math.abs(angle(f.heading))*degrees, bank=Math.abs(f.roll)*degrees
  const sink=-f.vs, limit=(f.m.i?6:8)+(f.has(9)?2:0)
  const width=water?48+(f.has(10)?15:0):31
  f.sink=sink
  f.error=cross
  if(cross>width || along< -205 || along>280)
    return fail(f,'Off strip • '+Math.round(cross)+' m lateral / '+Math.round(along)+' m long','Aim between the lights. Hold altitude until final, heading 360°.')
  if(f.gear===!!water) return fail(f,'Gear '+(f.gear?'down on water':'up on pavement'),'G • Gear up for water, down for runway.')
  if(sink>limit || f.v>48 || bank>23 || yaw>32 || !f.flaps)
    return fail(f,'Unstable • '+sink.toFixed(1)+' m/s sink / '+Math.round(f.v)+' m/s / '+Math.round(yaw)+'° drift',
      'F • Extend flaps. Speed ≤48, sink ≤'+limit+' m/s, bank ≤23°, heading within 32° of north.')
  const score=cross*.65+sink*3+yaw*.6+bank+Math.max(0,f.v-37)
  const grade=score<18?'A':score<30?'B':score<45?'C':score<60?'D':'E'
  f.grade=f.grade==='–'?grade:[grade,f.grade].sort()[1]
  if(f.phase==='pickup'){
    f.boarding=4
    f.v=0
    f.vs=0
    message(f,'Boarding '+f.m.people+' survivors • automatic departure','success')
  } else {
    f.state='won'
    f.events.push('success')
  }
}
// Feedback controller commands the same surfaces and power as manual flight.
function instructor(f){
  const t=f.target, remaining=t.d-f.d
  const landing=f.phase==='pickup'||f.phase==='land'
  if(!f.rejoin && (remaining< -15 || (remaining<210 && Math.abs(t.x-f.x)>65)))
    f.rejoin={x:t.x+400,d:t.d-(landing?1250:850)}
  if(f.rejoin && range(f,f.rejoin)<190) f.rejoin=null
  const point=f.rejoin || t
  const aim=Math.atan2(point.x-f.x,Math.min(point.d-f.d,landing?300:420))
  const correction=Math.asin(clamp(f.wind/Math.max(23,f.v),-.5,.5))
  const turn=angle(aim-f.heading-correction*Math.cos(aim))
  const close=landing && !f.rejoin && remaining<1000
  f.gear=close && !t.water
  f.flaps=close
  let y=t.y, speed=52
  if(landing){
    y=t.y+Math.min(100,Math.max(-3,(remaining-18)*.074))
    speed=close?Math.max(34,stallSpeed(f)+6):49
  }
  if(f.rejoin) y=125
  const slope=landing&&!f.rejoin&&remaining<1360?-.074:0
  const pitch=clamp((y-f.y)/Math.max(85,f.v*2.7)+slope,-.19,.20)
  const power=(speed-14+(f.flaps?10:0)+(f.gear?3:0)+pitch*29+(f.loaded?4:0))/f.plane.cruise
  f.throttle=clamp(power+(speed-f.v)*.023,0,1)
  if(f.phase==='drop' && canDrop(f) && range(f)<55) release(f)
  return {bank:clamp(turn*1.65,-.84,.84),pitch,yaw:clamp(turn*1.8,-1,1)}
}
function tick(f,input,ground){
  if(f.state!=='flying') return
  const dt=step, m=f.m, has=f.has
  f.time+=dt
  if(f.boarding>0){
    f.boarding-=dt
    if(f.boarding<=0){
      f.loaded=true
      f.takeoff=8
      beginLanding(f)
      message(f,'All aboard • climbing with extra mass')
    }
    return
  }
  const front=clamp((f.d-520)/550,0,1)*clamp((m.length-f.d-80)/850,0,1)
  const storm=m.storm?front:0
  f.wind=m.wind*front*(has(16)?.7:1)*(f.decision===2?.32:1)
  const gust=storm*(has(8)?.3:1)*Math.sin(f.time*2.2)
  f.ice=clamp(f.ice+dt*(storm*(has(7)?.55:1.9)-.54),0,100)
  let controls=input
  const launching=f.takeoff>0
  if(launching){
    f.takeoff-=dt
    f.throttle=1
    f.flaps=true
    f.gear=false
    controls={bank:0,pitch:f.v>stallSpeed(f)+3?.21:0,yaw:0}
  } else if(f.assist){
    f.usedAssist=true
    controls=instructor(f)
  } else f.throttle=clamp(f.throttle+input.power*dt*.43,0,1)
  const {bank,pitch,yaw}=controls
  f.roll+=dt*((bank-f.roll)*f.plane.roll*(has(5)?1.25:1)+gust*.17)
  f.pitch+=dt*((pitch-f.pitch)*(has(15)?3.3:2.5)+gust*.045)
  f.heading=angle(f.heading+dt*(Math.tan(f.roll)*9.81/Math.max(f.v,20)+yaw*(has(4)?.25:.19)))
  const thrust=f.fuel>0?f.throttle:0
  f.heat=clamp(f.heat+dt*((thrust-.8)*13-(has(2)?1.8:0)),22,110)
  if(f.heat>99) f.health-=dt*(has(14)?1:3)
  if(f.health<=0) return fail(f,'Engine failure • '+Math.round(f.heat)+'°C','Reduce power below 80% when hot.')
  f.fuel=Math.max(0,f.fuel-dt*f.plane.burn*(.28+thrust)*(has(1)?.77:1))
  const mass=1+f.fuel*.002+(f.loaded?m.people*.045:0)-(has(13)?.12:0)
  const trim=14+thrust*(f.plane.cruise+(has(12)?5:0))-f.pitch*29-(f.flaps?(has(3)?13:10):0)
    -(f.gear?3:0)-(f.loaded?4:0)-f.ice*.05
  f.v=Math.max(0,f.v+dt*(trim-f.v)*(has(17)?.55:.42)/mass)
  f.stall=Math.max(0,stallSpeed(f)-f.v)
  f.vs=f.v*Math.sin(f.pitch)-f.stall*1.35-Math.abs(f.roll)*.55
  if(launching && f.y<=2 && f.vs<0) f.vs=0
  f.y+=dt*f.vs
  const speed=f.v*Math.cos(f.pitch)
  f.x+=dt*(speed*Math.sin(f.heading)+f.wind)
  f.d+=dt*speed*Math.cos(f.heading)
  f.distance+=dt*speed
  f.top=Math.max(f.v,f.top)
  f.low=Math.min(f.low,f.y)
  if(f.phase==='gate' && Math.abs(f.d-f.gate.d)<4 && Math.hypot(f.x,f.y-f.gate.y)<57){
    f.phase=m.people?'pickup':'drop'
    f.target=f.site
    message(f,'Gate cleared • '+m.job,'success')
  }
  if(f.phase==='gate' && f.d>f.gate.d+5 && !f.missedGate){
    f.missedGate=true
    message(f,'Gate missed • turn back or press H to rejoin','warn')
  }
  if(f.phase==='land' && m.wind && !f.decision && f.base.d-f.d<1550) chooseRoute(f,1)
  const h=ground(f.x,f.d)
  if(f.y<=h+2 && !launching){
    if((f.phase==='land'||f.phase==='pickup') && range(f)<410) contact(f)
    else fail(f,(f.fuel===0?'Fuel exhausted':f.stall?'Stall':h>0?'Terrain strike':'Water impact')+
      ' • '+Math.round(f.v)+' m/s at '+Math.round(f.y)+' m','Keep above terrain. Pull up with ↓ and add power with W. H engages instructor.')
  }
}
