'use strict'
function scenery(f,land){
  const root=group(scene), sky=atmosphere(root,f.m)
  const rand=randomSource(375+f.m.i)
  const ground=batch(root), bright=batch(root), buildings=batch(root)
  const add=buildings.add, mark=bright.add
  const xyz=p=>[p.x,p.y,-p.d]
  for(const {a,b,c,color} of land.faces){
    const target=a.y<.5 && b.y<.5?bright:ground
    target.tri(xyz(a),xyz(b),xyz(c),new T.Color(color).multiplyScalar(.83+rand()*.24))
  }
  ground.finish()
  function palm(x,y,z,s){
    add('cube',0x875128,x+s*.4,y+4*s,z,.65*s,8*s,.67*s,0,0,-.1)
    for(let k=0;k<6;k++){
      const a=k*1.047+z
      add('cone',k%2?0x137443:0x71b926,x+s*(.8+Math.cos(a)*2),y+8*s,z-Math.sin(a)*2*s,
        2*s,5.8*s,1.4*s,0,a,-1.8)
    }
  }
  function hut(x,y,z,s=1){
    add('cube',0x704333,x,y+1,z,8*s,2,6*s)
    add('cube',rand()<.5?0xffe3a0:0xe8f7ea,x,y+4*s,z,10*s,5*s,8*s)
    add('roof',rand()<.7?0xe04a29:0x169699,x,y+8*s,z,13*s,4*s,11*s)
    add('cube',0x24445a,x,y+4*s,z+4*s,7*s,2*s,.2)
  }
  for(const [i,isle] of land.islands.entries()){
    if(isle.flat || i>13) continue
    const {rings}=isle
    for(let k=0;k<46;k++){
      const p=rings[6+k%3][Math.floor(rand()*rings[0].length)]
      const x=p.x+rand()*20, d=p.d+rand()*20, y=land.height(x,d)
      if(y<1) continue
      if(k%5===0) palm(x,y,-d,.8+rand())
      else add('rock',k%3?0x267844:0x579c2c,x,y+4,-d,11+rand()*18,19+rand()*17,16)
    }
    if(i>7) continue
    const coast=rings[10][isle.x>0?Math.floor(rings[0].length/2):0]
    const x=coast.x-Math.sign(isle.x)*18,z=-coast.d
    add('cube',0xab7443,x,1,z,9,2,151)
    add('cube',0xae7842,x,1,z,90,2,6)
    for(let k=-4;k<=4;k++){
      hut(x+9,1,z+k*16,1.15)
      if(k%2) hut(x-10,1,z+k*16)
    }
  }
  for(let i=0;i<27;i++){
    const x=(i%2?-1:1)*(63+rand()*460),z=-rand()*f.m.length
    if(land.height(x,-z)>0) continue
    const s=rand()*1.4+.55
    add('rock',0xfff4d3,x,.75,z,6*s,4*s,21*s)
    add('cube',0xd93e20,x,2.6*s,z,4*s,2*s,8*s)
    add('cube',0xffffff,x,5*s,z,.35,7*s,.35)
    for(const sign of [-1,1])
      mark('cone',0xcefffa,x+sign*4*s,.32,z+20*s,2.6*s,28*s,1.1,-Math.PI/2,0,sign*.2)
  }
  const z=-f.base.d
  add('cube',0x354153,0,3.06,z,62,.12,595)
  for(let k=-12;k<=12;k++){
    mark('cube',0xffffff,0,3.16,z+k*19,1.8,.06,10)
    for(const sign of [-1,1]){
      mark('cube',0xffe8a4,sign*29,3.17,z+k*23,1,.06,20)
      mark('cube',0xfffcac,sign*32,4,z+k*23,1.5,1.4,1.5)
    }
  }
  for(let k=-5;k<=5;k++){
    if(k) mark('cube',0xffffff,k*4.9,3.18,z+270,3,.05,21)
    hut(114,3,z+k*38,2)
    palm(-69,3,z+k*38,1.8)
  }
  for(const [x,digit] of [[-8,'abcdg'],[8,'acdefg']]){
    const segments={a:[0,-10,10,2],b:[5,-5,2,10],c:[5,5,2,10],d:[0,10,10,2],
      e:[-5,5,2,10],f:[-5,-5,2,10],g:[0,0,10,2]}
    for(const key of digit){
      const [dx,dz,w,l]=segments[key]
      mark('cube',0xffffff,x+dx,3.19,z+242+dz,w,.08,l)
    }
  }
  add('cube',0xf2e5c8,-88,18,z,14,32,14)
  add('cube',0x214961,-88,36,z,23,9,23)
  add('roof',0xf45321,-88,43,z,28,6,28)
  for(const lane of [f.alternate,...(f.m.people?[f.site]:[])]){
    for(let i=-8;i<=10;i++) for(const s of [-1,1]){
      const x=lane.x+s*48, z=-lane.d+i*23
      add('cone',0xff5b12,x,2,z,5,6,5)
      mark('rock',0xffffa1,x,5,z,2,2,2)
    }
    add('cube',0x96613b,lane.x-76,1,-lane.d,22,2,145)
    for(let i=-3;i<=3;i++) hut(lane.x-76,2,-lane.d+18*i)
  }
  const siteZ=-f.site.d
  if(!f.m.people){
    for(let i=0;i<18;i++){
      const a=i*Math.PI/9
      hut(Math.cos(a)*84,3,siteZ+Math.sin(a)*93,1.45)
      palm(Math.cos(a)*102,3,siteZ+Math.sin(a)*115,1.4)
    }
    mark('cube',0xfff9e4,0,3.2,siteZ,68,.2,68)
    mark('cube',0xf83230,0,3.4,siteZ,15,.2,48)
    mark('cube',0xf83230,0,3.4,siteZ,48,.2,15)
  }
  buildings.finish()
  bright.finish(true)
  const clouds=batch(root)
  for(let i=0;i<43;i++){
    const x=rand()*9600-4800,z=rand()*10000-7300,y=470+rand()*780
    for(let j=0;j<8;j++){
      const size=125+rand()*345
      clouds.add('rock',f.m.storm?0x7992ac:0xffffff,x+rand()*770,y+rand()*95,z+rand()*380,
        size*1.65,size*.64,size)
    }
  }
  const cloudLayer=clouds.finish()
  const ring=group(root,0,f.gate.y,-f.gate.d)
  function hoop(g,r){
    mesh(g,new T.TorusGeometry(r,.84,6,80),0xfffcbb,0,0,0,true)
    for(let i=0;i<12;i++){
      const arc=mesh(g,new T.TorusGeometry(r,2.45,8,10,.446),0xffac08,0,0,0,true)
      arc.rotation.z=i*Math.PI/6
      const a=arc.rotation.z-.038
      box(g,0xffffdf,Math.cos(a)*r,Math.sin(a)*r,0,8,2,3,true).rotation.z=a
    }
  }
  hoop(ring,57)
  for(let k=0;k<3;k++) for(const s of [-1,1])
    box(ring,0xfff595,s*5,-38+k*7,0,12,2.8,2,true).rotation.z=-s*.48
  const marker=group(root,0,4,siteZ)
  if(!f.m.people){
    hoop(marker,68)
    const perimeter=new T.RingGeometry(dropRadius(f)-3,dropRadius(f),72)
    mesh(marker,perimeter,new T.MeshBasicMaterial({color:0xffed82,side:T.DoubleSide}))
  }
  marker.rotation.x=-Math.PI/2
  const smoke=group(root,0,6,siteZ)
  if(f.m.fire) for(let i=0;i<32;i++){
    const r=8+rand()*21
    oval(smoke,i<12?i%2?0xff5d00:0xffbe0b:i%2?0x514954:0x837375,
      rand()*75-37,0,rand()*68-34,r,r*1.4,r,i<12)
  }
  const payload=group(root)
  if(f.m.fire){
    for(let i=0;i<24;i++) oval(payload,0xbdf9ff,rand()*36-18,rand()*19,rand()*50-25,2,5,2)
  } else {
    box(payload,0xff7012,0,0,0,6,6,6)
    oval(payload,0xfff2cc,0,15,0,11,5,11)
    for(const s of [-1,1]) rod(payload,0xffffff,[0,0,0],[s*10,15,0],.14)
  }
  // Approach lighting and the touchdown zone use the same station as the flight model.
  const guidance=group(root)
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const bar=box(guidance,0xffd03b,s*7,.62,i*32,15,.48,2.8,true)
      bar.rotation.y=-s*.54
    }
    box(guidance,0x76ffba,s*21,.73,0,5,.5,32,true)
  }
  let rain
  if(f.m.storm){
    const streaks=[]
    for(let i=0;i<680;i++){
      const x=rand()*110-55,y=rand()*90-45,z=rand()*110-55
      streaks.push(x,y,z,x+.14,y-1,z+.19)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(streaks,3))
    rain=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xeaffff,transparent:true,opacity:.39}))
    root.add(rain)
  }
  const trail=group(root)
  for(let i=0;i<32;i++) box(trail,0xffdc5d,0,0,0,1,2,1,true)
  let cleared=null
  function update(t){
    timeUniform.value=t
    guidance.visible=f.phase==='land'||f.phase==='pickup'
    guidance.position.set(f.target.x,f.target.y,-f.target.d)
    if(rain){
      rain.position.copy(camera.position)
      rain.position.y+=12-(t*38)%24
    }
    sky.sky.position.copy(camera.position)
    sky.ocean.position.set(camera.position.x,0,camera.position.z)
    cloudLayer.position.x=Math.sin(t*.026)*150
    ring.visible=f.phase==='gate'
    if(!ring.visible && cleared===null) cleared=t
    trail.visible=cleared!==null && t-cleared<1.3
    if(trail.visible) trail.children.forEach((o,i)=>{
      const r=(t-cleared)*23+5
      o.position.set(Math.sin(i*2)*r,150+Math.cos(i*2)*r,-490-i*2)
      o.rotation.x=i+t*5
    })
    marker.visible=!f.drops
    marker.rotation.z=t*.23
    smoke.visible=!f.drops
    smoke.children.forEach((o,i)=>{
      o.position.y=i<12?8+Math.sin(i+t*7)*6:(i*17+t*26)%185
      if(i>=12) o.position.x=o.position.y*.44+Math.sin(i*8)*19
    })
    payload.visible=!!f.release
    if(f.release){
      const p=f.release, age=t-p.time
      payload.position.set(p.x,Math.max(6,p.y-age*age*8),-p.d-Math.min(55,age*27))
    }
  }
  return {root,update}
}
