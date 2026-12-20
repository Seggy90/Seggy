'use strict'
const menu=document.querySelector('#menu')
let mode='home',flight,land,view,craft,inside=false
let selected=Math.min(7,missions.findIndex(m=>!career.best[m.i]))
if(selected<0) selected=7
let type=0,fuel=80,assist=false,accumulator=0,last=performance.now(),elapsed=0
const logo=`<svg viewBox="0 0 64 40" aria-hidden="true"><path d="M0 8L28 13V19L6 15ZM9 19L28 22V28L15 25ZM64 8L36 13V19L58 15ZM55 19L36 22V28L49 25Z"/><path fill="#fff" d="M32 1L37 21L32 38L27 21Z"/></svg>`
const brand=`<div class="eyebrow">${logo} Nusantara Wings</div>`
const controls=`<div class="hint"><kbd>W / S</kbd> Power &nbsp; <kbd>A / D</kbd> Rudder &nbsp; <kbd>← →</kbd> Bank &nbsp; <kbd>↑ / ↓</kbd> Dive / climb<br>
<kbd>DRAG</kbd> Pitch & bank &nbsp; <kbd>G</kbd> Gear &nbsp; <kbd>F</kbd> Flaps &nbsp; <kbd>SPACE</kbd> Release<br>
<kbd>H</kbd> Assist &nbsp; <kbd>C</kbd> Camera &nbsp; <kbd>1 / 2</kbd> Direct / divert &nbsp; <kbd>M</kbd> Sound<br>
<kbd>P / ESC</kbd> Pause &nbsp; <kbd>R</kbd> Retry</div>`
function button(id,label,style=''){
  return `<button id="${id}" class="${style}">${label}</button>`
}
function show(page,content){
  clearInput()
  mode=page
  menu.className=page
  menu.hidden=false
  menu.innerHTML=content
  menu.scrollTop=0
  hud.hidden=true
}
function menuCard(title,content,small=false){
  return `<article class="${small?'small':''}"><header><div>${brand}<h2>${title}</h2></div>
    ${button('home','Main menu')}</header>${content}</article>`
}
function prepare(i,plane,auto){
  if(view){
    dispose(view.root)
    dispose(craft.root)
    dispose(craft.pit.root)
  }
  flight=createFlight(i,plane,fuel,auto)
  land=terrain(flight)
  view=scenery(flight,land)
  craft=aircraft(flight)
  inside=false
  accumulator=0
}
function home(){
  if(!flight || mode!=='home') prepare(0,0,false)
  show('home',`<section class="hero"><div class="eyebrow">${logo} Indonesia &nbsp; / &nbsp; Air Rescue</div>
    <h1>NUSANTARA<span>WINGS</span></h1><h2>Merpati Rescue</h2>
    <p>Eight flights across the islands. Deliver medicine, fight wildfires and bring people home.</p>
    ${button('brief','Mission briefing &nbsp; →','primary')}
    <div class="actions">${button('guide','Flight school')}${button('hangar','Hangar')}${button('career','Logbook')}</div>
    <footer>${Object.keys(career.best).length} / 8 MISSIONS &nbsp; • &nbsp; ${career.credits} CR &nbsp; • &nbsp; @seggy-dm</footer></section>`)
}
function briefing(){
  const m=missions[selected]
  const list=missions.map((mission,i)=>`<button data-mission="${i}" class="${selected===i?'selected':''}">
    <b>0${i+1}</b> &nbsp; ${mission.name} ${career.best[i]?' ✓':''}</button>`).join('')
  const planes=fleet.map((p,i)=>`<button data-plane="${i}" class="${type===i?'selected':''}">
    ${p.name}<small>${p.info} &nbsp; / &nbsp; stall ${p.stall} m/s</small></button>`).join('')
  show('briefing',menuCard('Mission briefing',`
    <div class="grid four">${list}</div>
    <div class="columns"><div><h3>${m.from} → ${m.to}</h3>
      <small>${m.weather} &nbsp; / &nbsp; ${(m.length/1000).toFixed(1)} km &nbsp; / &nbsp; RWY 36</small>
      <div class="panel"><p><strong>01</strong> &nbsp; Cross the gold gate at 150 m.</p>
      <p><strong>02</strong> &nbsp; ${m.people?'Land between buoys, gear UP. Board '+m.people+' evacuees. Automatic departure.':m.job+' over the cross at 24–135 m with SPACE.'}</p>
      <p><strong>03</strong> &nbsp; Land northbound. Flaps ON, gear DOWN for runway, UP for water. Aim for 34 m/s.</p></div>
      ${controls}</div><div><h3>Aircraft</h3><div class="stack">${planes}</div>
      <label>Fuel <input id="fuel" type="range" min="25" max="100" step="5" value="${fuel}"><b id="litres">${fuel}%</b></label>
      <div class="hint">More fuel adds mass. Low fuel can cut a sortie short.</div>
      <div class="actions">${button('assist',assist?'✓ Instructor ON':'Instructor OFF',assist?'selected':'')}
      ${button('fly','Launch flight →','primary')}</div>
      <p class="hint">Instructor flies every phase. Move the controls to take over.</p>
    </div></div>`))
}
function guide(){
  show('guide',menuCard('Flight school',`
    <div class="columns"><div><h3>01 &nbsp; Hold your line</h3>
    <p>Start in the air. Tap the arrows or drag with the left button. Pull down to climb. Release to level out. Bank to turn and trim with rudder. Keep the gold compass marker in the middle.</p>
    <h3>02 &nbsp; Complete the call</h3>
    <p>Fly inside the ring. For drops, descend toward 85 m and press Space when cleared. Missed it? Turn back, then line up again from the south.</p>
    <p>In crosswinds choose 1 for the runway or 2 for a shorter, sheltered water approach. The direct route is selected automatically on final.</p></div>
    <div><h3>03 &nbsp; Bring it home</h3>
    <p>Start final 1.3 km south at 100 m. Extend flaps, set gear and reduce to about 45% power. Tap ↑ to descend about 3 m/s. Level near the surface. Aim between the lights, within 32° of north.</p>
    <p>Stay below 48 m/s with sink under 6 m/s and bank under 23°. Gear UP for water, DOWN for land. Watch for ice raising stall speed. Cool the engine below 80% power.</p>
    <div class="panel">${controls}</div></div></div>
    <div class="actions">${button('lesson','Fly First Light with Instructor','primary')}${button('brief','Briefing')}</div>`))
}
function hangar(){
  const cards=refits.map(([name,info],i)=>{
    const own=career.parts.includes(i)
    return `<button data-part="${i}" ${own||career.credits<200?'disabled':''}>${name} &nbsp;
      <b>${own?'FITTED':'200 CR'}</b><small>${info}</small></button>`
  }).join('')
  show('hangar',menuCard('Hangar  /  '+career.credits+' CR',`
    <p>Permanent fleet refits. Earn credits on each successful flight.</p>
    <div class="grid">${cards}</div><div class="actions">${button('brief','Mission briefing →','primary')}</div>`))
}
function logbook(){
  show('career',menuCard('Logbook  /  '+career.awards.length+' of 20',`
    <p>Career awards and best landing grades</p>
    <div class="grid four">${medals.map((name,i)=>`<div class="medal ${career.awards.includes(i)?'earned':''}">
    ${career.awards.includes(i)?'★':'◇'} &nbsp; ${name} ${career.best[i]?' / '+career.best[i]:''}</div>`).join('')}</div>
    <div class="actions">${button('brief','Mission briefing','primary')}${button('hangar','Refit fleet')}</div>`))
}
function resume(){
  clearInput()
  menu.hidden=true
  hud.hidden=false
  mode='flight'
  last=performance.now()
}
function launch(){
  audio.start()
  prepare(selected,type,assist)
  resume()
}
function toggleMute(){
  career.muted=!career.muted
  save()
}
function pause(){
  show('pause',menuCard('Flight paused',`<p>${flight.m.name} &nbsp; / &nbsp; ${flight.plane.name}</p>
    <div class="panel">${controls}</div>
    <div class="actions">${button('resume','Resume','primary')}${button('retry','Retry')}
    ${button('mute',career.muted?'Unmute':'Mute')}${button('brief','Briefing')}</div>`,true))
}
function result(){
  const f=flight, won=f.state==='won',pay=record(f)
  const complete=Object.keys(career.best).length===8
  const stats=[['Landing',f.grade],['Flight time',Math.round(f.time)+' s'],['Distance',(f.distance/1000).toFixed(2)+' km'],
    ['Peak IAS',Math.round(f.top)+' m/s'],['Sink',Math.max(0,-f.vs).toFixed(1)+' m/s'],['Fuel used',Math.ceil(f.initialFuel-f.fuel)+' L']]
  show('result',menuCard(won?complete?'Season complete':'Mission complete':'Flight lost',`
    <h3>${f.m.name} &nbsp; / &nbsp; ${f.plane.name}</h3>
    <div class="panel">${won?`<strong>+${pay} CR</strong> &nbsp; ${f.loaded?f.m.people+' evacuees safe':f.m.fire?'Wildfire contained':'Medicine received'}
      <p>${f.target.name} • ${f.error.toFixed(1)} m off centre • ${f.usedAssist?'Instructor assisted':'Hand flown'}</p>
      ${complete?'All eight missions complete. The islands are safe.':''}`:`<strong>${f.reason}</strong><p>${f.advice}</p>`}</div>
    <small>Flight recorder</small><p></p>
    <div class="stats">${stats.map(([name,v])=>`<div><small>${name}</small>${v}</div>`).join('')}</div>
    <div class="actions">${won?button('next',complete?'Logbook':'Next mission','primary'):''}
      ${button('retry','Retry',won?'':'primary')}${button('brief','Briefing')}${button('hangar','Hangar')}</div>`,true))
}
menu.addEventListener('input',e=>{
  if(e.target.id==='fuel'){
    fuel=Number(e.target.value)
    document.querySelector('#litres').textContent=fuel+'%'
  }
})
menu.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled) return
  const {mission,plane,part}=b.dataset
  if(mission!==undefined){selected=+mission;briefing();return}
  if(plane!==undefined){type=+plane;briefing();return}
  if(part!==undefined && career.credits>=200 && !career.parts.includes(+part)){
    career.parts.push(+part)
    career.credits-=200
    if(career.parts.length>=3) award(17)
    if(career.parts.length===18) award(18)
    save()
    hangar()
    return
  }
  const actions={home,brief:briefing,guide,hangar,career:logbook,fly:launch,resume,retry:launch,
    lesson(){selected=0;type=0;fuel=80;assist=true;launch()},
    assist(){assist=!assist;briefing()},
    mute(){toggleMute();pause()},
    next(){
      if(Object.keys(career.best).length===8) return logbook()
      selected=(selected+1)%8
      if(career.best[selected]) selected=missions.findIndex(m=>!career.best[m.i])
      briefing()
    }}
  actions[b.id]?.()
})
// Read-only telemetry for the host and accessibility tools.
Object.defineProperty(window,'merpati',{get(){
  const f=flight
  return Object.freeze({mode,mission:f.m.name,phase:f.phase,state:f.state,
    aircraft:f.plane.name,assist:f.assist,cockpit:inside,seconds:f.time,
    distance:range(f),altitude:f.y,speed:f.v,grade:f.grade,reason:f.reason})
}})
function frame(now){
  const delta=clamp((now-last)/1000,0,.25)
  last=now
  elapsed+=delta
  if(mode==='flight'){
    accumulator+=delta
    while(accumulator>=step && flight.state==='flying'){
      tick(flight,readInput(),land.height)
      accumulator-=step
    }
    if(flight.state!=='flying') result()
  }
  audio.update(flight,mode==='flight')
  const title=mode==='home'
  if(title||mode==='flight'){
    const t=title?elapsed:flight.time
    craft.update(t,inside,title)
    view.update(t)
    renderer.render(scene,camera)
    if(!title) drawHUD(flight,land,inside)
  }
  requestAnimationFrame(frame)
}
home()
requestAnimationFrame(frame)
