'use strict'
const hud=document.querySelector('#hud'), ctx=hud.getContext('2d')
const gold='#ffcd54', mint='#66f5d3', white='#fbfcf4', pale='#b8d5df', coral='#ff825f'
const glass='rgba(4,25,44,.87)'
function badge(x,y,w,h,r=10,fill=glass,line='#b9efff47'){
  ctx.beginPath()
  ctx.roundRect(x,y,w,h,r)
  ctx.fillStyle=fill
  ctx.fill()
  if(line){ctx.strokeStyle=line;ctx.lineWidth=1;ctx.stroke()}
}
function textAt(str,x,y,size,color=white,align='left',weight=700){
  ctx.font=weight+' '+size+'px Arial,sans-serif'
  ctx.fillStyle=color
  ctx.textAlign=align
  ctx.textBaseline='middle'
  ctx.fillText(str,x,y)
}
function line(points,color,width=1){
  ctx.beginPath()
  for(const [x,y] of points) ctx.lineTo(x,y)
  ctx.lineWidth=width
  ctx.strokeStyle=color
  ctx.stroke()
}
function polygon(points,color){
  ctx.beginPath()
  for(const [x,y] of points) ctx.lineTo(x,y)
  ctx.fillStyle=color
  ctx.fill()
}
function emblem(x,y){
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const a=x+s*3,b=x+s*(24-5*i),top=y-9+6*i
      polygon([[a,top+3],[b,top],[b-s*4,top+5],[a,top+7]],gold)
    }
  }
  polygon([[x,y-13],[x+4,y],[x,y+13],[x-4,y]],white)
}
function direction(a){return String((360+Math.round(a*degrees))%360).padStart(3,'0')+'°'}
function compass(f,X){
  badge(X-180,20,360,61)
  ctx.save()
  ctx.clip()
  const h=f.heading*degrees
  for(let k=Math.floor(h/5)-9;k<=Math.floor(h/5)+9;k++){
    const x=X+(5*k-h)*4.5, deg=(k*5+360)%360
    line([[x,74],[x,k%3?68:62]],pale,1.6)
    if(k%3===0) textAt(({0:'N',90:'E',180:'S',270:'W'})[deg]||deg,x,42,15,pale,'center')
  }
  const bug=X+clamp(bearing(f)*degrees*4.5,-169,169)
  polygon([[bug-6,79],[bug+6,79],[bug,70]],gold)
  badge(X-44,22,88,40,6,'#112d42',gold)
  textAt(direction(f.heading),X,44,27,white,'center',900)
  ctx.restore()
}
function mapDisplay(f,land,x,y){
  ctx.save()
  ctx.translate(x,y)
  ctx.beginPath()
  ctx.arc(0,0,95,0,Math.PI*2)
  ctx.fillStyle='#083853'
  ctx.fill()
  ctx.strokeStyle='#e7fcffab'
  ctx.lineWidth=2
  ctx.stroke()
  ctx.clip()
  const scale=.052
  const point=p=>[(p.x-f.x)*scale,24-(p.d-f.d)*scale]
  for(const i of land.islands){
    polygon(i.rings[12].map(point),'#218184')
    polygon(i.rings[9].map(point),'#d2bf89')
    polygon(i.rings[8].map(point),'#46956e')
    polygon(i.rings[5].map(point),'#25695f')
  }
  for(let i=-2;i<=2;i++){
    line([[i*39,-96],[i*39,96]],'#cbffff1f')
    line([[-96,i*39],[96,i*39]],'#cbffff1f')
  }
  const route=[f.gate,f.site,f.decision===2?f.alternate:f.base]
  ctx.setLineDash([5,4])
  line(route.map(point),white,2)
  line([[0,24],point(f.target)],gold,2)
  ctx.setLineDash([])
  for(const p of route){
    const [a,b]=point(p)
    badge(a-4,b-4,8,8,4,p===f.target?gold:white,null)
  }
  const [a,b]=point(f.target)
  const ratio=Math.min(1,80/Math.hypot(a,b))
  ctx.beginPath()
  ctx.arc(a*ratio,b*ratio,7,0,Math.PI*2)
  ctx.strokeStyle=gold
  ctx.lineWidth=2
  ctx.stroke()
  ctx.translate(0,24)
  ctx.rotate(f.heading)
  polygon([[0,-15],[3,-6],[14,1],[14,4],[3,2],[2,9],[6,12],[-6,12],[-2,9],[-3,2],[-14,4],[-14,1],[-3,-6]],white)
  ctx.restore()
  badge(x-12,y-99,24,24,12,'#143345')
  textAt('N',x,y-86,14,gold,'center')
}
function instrument(x,y,label,value,foot,ratio,color){
  badge(x,y,156,116,10)
  textAt(label,x+16,y+20,13,pale)
  textAt(value,x+14,y+55,43,white,'left',900)
  textAt(label==='AIRSPEED'?'M/S':'M',x+139,y+63,14,pale,'right')
  for(let j=0;j<22;j++) badge(x+16+5.7*j,y+81,4,7,1,j/22<ratio?color:'#426071',null)
  textAt(foot,x+16,y+102,13,color)
}
function operation(f){
  const t=f.target, dist=range(f), yaw=bearing(f)*degrees
  if(f.boarding>0) return 'BOARDING   /   '+f.m.people+' SURVIVORS'
  if(f.takeoff>0) return 'AUTO TAKEOFF   /   '+f.m.people+' ABOARD'
  if(f.stall>0) return 'STALL   •   W POWER   /   LOWER NOSE'
  if(f.heat>91) return 'ENGINE HOT   •   S REDUCE POWER'
  if(f.fuel<=0) return 'FUEL EMPTY   •   GLIDE'
  if(f.phase==='land' && f.m.wind && !f.decision) return '1  PUSH ON    /    2  DIVERT TO SHELTER BAY'
  if(Math.abs(yaw)>65 && dist>80) return (yaw>0?'TURN RIGHT':'TURN LEFT')+'  '+Math.round(Math.abs(yaw))+'°   •   REJOIN'
  if(f.phase==='gate') return 'FLY THROUGH   /   ALT 150 M'
  if(f.phase==='drop' && dist<=dropRadius(f) && f.y>135) return 'TOO HIGH   •   DESCEND BELOW 135 M'
  if(f.phase==='drop' && f.y<24) return 'TOO LOW   •   CLIMB ABOVE 24 M'
  if(f.phase==='drop') return canDrop(f)?'SPACE   •   RELEASE NOW':'SPACE   /   24–135 M   •   WITHIN '+dropRadius(f)+' M'
  const path=Math.min(100,Math.max(0,(t.d-f.d)*.074))
  const cue=f.y>path+13?'DESCEND':f.y<path-13?'CLIMB':'ON PATH'
  return cue+'   /   34 M/S   •   F FLAPS   •   G '+(t.water?'UP':'DOWN')
}
function drawHUD(f,land,inside){
  if(hud.width!==innerWidth||hud.height!==innerHeight){
    hud.width=innerWidth
    hud.height=innerHeight
  }
  const k=Math.min(innerWidth/1280,innerHeight/710)
  const W=innerWidth/k,H=innerHeight/k,X=W/2
  ctx.setTransform(k,0,0,k,0,0)
  ctx.clearRect(0,0,W,H)
  badge(22,20,337,120,12)
  emblem(60,44)
  textAt('N U S A N T A R A   W I N G S',96,45,14,gold)
  line([[40,65],[339,65]],'#89d3dc50')
  textAt('0'+(f.m.i+1),41,91,24,gold)
  textAt(f.m.name,85,91,23,white,'left',900)
  const stage=f.phase==='gate'?1:f.phase==='land'?3:2
  textAt(stage+' / 3    '+(stage===1?'Cross gold gate':stage===2?f.m.job:'Land at '+f.target.name.split(' •')[0]),42,122,15,mint)
  compass(f,X)
  badge(W-277,20,255,82)
  textAt(f.m.weather.toUpperCase(),W-259,43,16,white)
  textAt(f.time.toFixed(0)+' S',W-40,43,15,gold,'right')
  textAt('WIND '+(f.wind<0?'←':'→')+' '+Math.abs(f.wind).toFixed(1)+' M/S',W-259,76,14,pale)
  textAt('ICE '+Math.round(f.ice)+'%',W-40,76,14,f.ice>35?coral:pale,'right')
  const d=range(f)
  const dist=d>=1000?(d/1000).toFixed(2)+' KM':Math.round(d)+' M'
  const title=f.target.name.toUpperCase()+'    /    '+dist
  const prompt=operation(f)
  const ready=canDrop(f)
  badge(X-196,96,392,65,10,'rgba(3,26,45,.91)',ready?mint:gold)
  textAt(title,X,116,17,ready?mint:gold,'center',900)
  textAt(prompt,X,143,15,white,'center')
  if(f.time<f.until){
    badge(X-193,170,386,32,6,glass,null)
    textAt(f.note,X,187,15,mint,'center')
  }
  // On final, show actual lateral deviation even when the nose hides the threshold.
  if((f.phase==='land'||f.phase==='pickup') && d<1200 && !f.boarding && f.takeoff<=0){
    const delta=f.target.x-f.x
    const aligned=Math.abs(delta)<(f.target.water?48:31)
    const color=aligned?mint:gold
    const yy=f.time<f.until?222:185
    badge(X-135,yy-16,270,32,7,glass)
    line([[X-118,yy],[X-8,yy]],pale)
    line([[X-63,yy-8],[X-63,yy+8]],white,2)
    const bug=X-63+clamp(delta*.84,-54,54)
    polygon([[bug,yy-7],[bug+5,yy],[bug,yy+7],[bug-5,yy]],color)
    textAt((Math.abs(delta)<3?'CENTRE':(delta>0?'R ':'L ')+Math.round(Math.abs(delta))+' M')+
      '  /  '+(f.target.water?'SEA':'36'),X+63,yy,14,color,'center')
  }
  const y=H*.39
  instrument(22,y,'AIRSPEED',Math.round(f.v),'STALL  '+Math.ceil(stallSpeed(f))+' M/S',f.v/80,f.stall?coral:mint)
  instrument(W-178,y,'ALTITUDE',Math.round(f.y),'V/S  '+(f.vs>=0?'+':'')+f.vs.toFixed(1)+' M/S',f.y/270,f.vs< -7?coral:mint)
  badge(22,H-246,221,175)
  textAt(f.plane.name.toUpperCase(),39,H-222,16,gold)
  const readings=[['THR',f.throttle],['FUEL',f.fuel/100],['HULL',f.health/100],['TEMP',f.heat/100]]
  readings.forEach(([label,r],i)=>{
    const yy=H-191+i*26
    textAt(label,39,yy,13,pale)
    badge(88,yy-4,82,7,3,'#335065',null)
    badge(88,yy-4,82*clamp(r,0,1),7,3,i===3?r>.9?coral:gold:i===1&&r<.2?coral:mint,null)
    textAt(Math.round(r*100)+(i===3?'°C':'%'),227,yy,14,white,'right')
  })
  textAt((f.gear?'GEAR ↓':'GEAR ↑')+'    /    FLAPS '+(f.flaps?'ON':'OFF'),39,H-87,14,white)
  mapDisplay(f,land,W-126,H-169)
  if(!inside){
    ctx.save()
    ctx.translate(X,H-115)
    for(let i=-4;i<=4;i++){
      ctx.save()
      ctx.rotate(i*Math.PI/12)
      line([[0,-51],[0,i%2?-56:-60]],white,2)
      ctx.restore()
    }
    ctx.rotate(-f.roll)
    line([[-57,0],[-16,0],[0,7],[16,0],[57,0]],gold,3)
    ctx.restore()
  }
  const assistX=inside?W-119:X
  const assistY=inside?112:H-97
  badge(assistX-97,assistY,194,30,6,glass)
  textAt(f.assist?'H   INSTRUCTOR ON':'H   MANUAL FLIGHT',assistX,assistY+16,14,f.assist?mint:white,'center')
  badge(22,H-54,W-44,40,8,'rgba(3,22,38,.94)')
  const keys=[['W S','Power'],['A D','Yaw'],['↕ ↔','Pitch / bank'],['G','Gear'],['F','Flaps'],
    ['SPACE','Drop'],['C',inside?'Chase':'Cockpit'],['M',career.muted?'Unmute':'Mute'],['P','Pause'],['R','Retry']]
  let x=43
  for(const [key,name] of keys){
    const w=key.length*10+13
    badge(x,H-46,w,24,4,'#28465a',null)
    textAt(key,x+w/2,H-33,13,gold,'center')
    textAt(name,x+w+7,H-33,14,white)
    x+=w+name.length*7.6+(W-926)/10
  }
}
