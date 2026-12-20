'use strict'
// Cross sections are [longitudinal position, half beam, half height, centre height].
function hull(parent,color,sections){
  const points=[],indices=[], n=14
  sections.forEach(([z,w,h,y],i)=>{
    for(let j=0;j<n;j++){
      const a=2*Math.PI*j/n
      points.push(w*Math.cos(a),y+h*Math.sin(a),z)
      if(i){
        const u=i*n+j,v=i*n+(j+1)%n
        indices.push(u-n,v-n,u,u,v-n,v)
      }
    }
  })
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return mesh(parent,geo,color)
}
function aircraft(f){
  const root=group(scene), body=group(root), paint=f.plane.color
  const ivory=0xfff5d6, navy=0x102739, metal=0x627988, red=0xe82925
  const props=[],gears=[],surfaces=[],lamps=[]
  const cabin=[[-6,.03,.03,-.18],[-5.6,.67,.56,-.11],[-4.3,1.04,.92,0],
    [-3.2,1.15,1.22,0],[1.5,1.15,1.25,0],[3.2,.86,.96,.18],[6,.43,.54,.58],[7.5,.06,.13,.8]]
  hull(body,ivory,cabin)
  hull(body,paint,cabin.map(([z,w,h,y])=>[z,w*1.016,h*.65,y-h*.39]))
  hull(body,navy,[[-4.8,.13,.15,.49],[-4.05,1,.51,.55],[-3.18,1.17,.63,.6],[-2.5,1.13,.56,.58]])
  box(body,paint,0,1.22,-1,2.5,.29,3.6)
  for(const s of [-1,1]){
    for(let i=0;i<5;i++) box(body,navy,s*1.13,.38,-2.2+i*.84,.07,.64,.64)
    box(body,paint,s*1.16,-.12,-.45,.06,.18,4.6)
    const wing=group(body,0,1.26,-.83)
    wing.rotation.z=s*.042
    // Tapered cambered wing with painted safety bands and outboard aileron.
    const span=f.type===2?11.7:f.type===1?9.4:10.7
    for(const [a,b,color] of [[0,1.9,paint],[1.9,5.9,ivory],[5.9,6.38,navy],
      [6.38,6.66,ivory],[6.66,7.42,paint],[7.42,span-1.15,ivory],[span-1.15,span,paint]]){
      const section=x=>[s*x,1.75-.064*x,.31-.011*x,0]
      const panel=hull(wing,color,[section(a),section(b)])
      // Map local beam to chord, thickness to vertical, station to span.
      panel.rotation.set(0,Math.PI/2,0)
      panel.position.z=.4
      if(b===span) oval(wing,paint,s*span,0,.4,.26,.2,1.07)
    }
    const flap=box(wing,metal,s*5.1,-.02,1.42,4.55,.13,.46)
    surfaces.push(flap)
    box(wing,paint,s*8.22,0,1.35,1.52,.12,.32)
    // Rescue crosses on the wings.
    box(wing,red,s*4.82,.255,.34,1.32,.065,.44)
    box(wing,red,s*4.82,.26,.34,.44,.066,1.48)
    const lamp=oval(wing,s<0?0xff1313:0x27ffb6,s*span,0,.21,.16,.13,.18,true)
    lamps.push(lamp)
    const engine=group(body,s*3.07,1.4,-1.1)
    hull(engine,paint,[[-2.5,.48,.5,0],[-2.1,.68,.69,0],[.38,.64,.64,0],[1.7,.38,.46,0],[2,.04,.06,0]])
    rod(engine,navy,[0,0,-2.53],[0,0,-2.1],.58,.68)
    oval(engine,ivory,0,0,-2.74,.34,.34,.48)
    const disc=group(engine,0,0,-2.65)
    props.push(disc)
    mesh(disc,new T.CircleGeometry(1.96,44),new T.MeshBasicMaterial({
      color:0xe4f7ff,transparent:true,opacity:.17,side:T.DoubleSide,depthWrite:false}))
    mesh(disc,new T.TorusGeometry(1.9,.035,5,36),new T.MeshBasicMaterial({
      color:0xffd78c,transparent:true,opacity:.58}))
    for(let k=0;k<3;k++){
      const arm=group(disc)
      arm.rotation.z=k*Math.PI*2/3
      box(arm,new T.MeshBasicMaterial({color:navy,transparent:true,opacity:.38}),0,1,0,.18,1.82,.05)
      box(arm,0xffbb13,0,1.8,0,.19,.25,.06)
    }
    for(const z of [-2.3,1.6]){
      rod(body,metal,[s*.8,-.62,z],[s*2.12,-1.78,z],.096)
      rod(body,ivory,[s*2.12,-1.78,z],[s*6,1.5,z*.42-.39],.085)
    }
    const pontoon=group(body,s*2.12,-1.78,-.22)
    const floats=[[-5.48,.01,.04,.47],[-4.1,.51,.45,.07],[-2.8,.61,.53,0],
      [1.9,.56,.45,0],[4.5,.34,.3,.16],[5.05,.05,.07,.3]]
    hull(pontoon,paint,floats)
    hull(pontoon,navy,floats.map(([z,w,h,y])=>[z,w*1.02,h*.6,y-h*.46]))
    box(pontoon,ivory,0,.46,-.33,.61,.07,5.25)
    const gear=group(pontoon)
    gears.push(gear)
    for(const z of [-2.7,1.4]){
      rod(gear,metal,[0,0,z],[0,-.73,z],.11)
      rod(gear,navy,[-.17,-.72,z],[.17,-.72,z],.4)
    }
    const tail=group(body,0,.93,5.75)
    tail.rotation.y=-s*.17
    box(tail,paint,s*2,0,0,4,.19,1.6)
    box(tail,ivory,s*3.15,.01,0,.55,.21,1.61)
    box(tail,navy,s*2,-.03,.81,3.7,.13,.11)
  }
  const fin=new T.Shape()
  fin.moveTo(3.4,.67)
  fin.lineTo(6.42,4.02)
  fin.lineTo(7.61,4.02)
  fin.lineTo(7.25,.68)
  fin.closePath()
  const rudder=mesh(body,new T.ExtrudeGeometry(fin,{depth:.23,bevelEnabled:false}),paint,.115,0,0)
  rudder.rotation.y=-Math.PI/2
  box(body,red,0,3.66,6.84,.255,.36,1.31)
  box(body,0xffffff,0,3.3,6.84,.26,.36,1.31)
  box(body,navy,0,2.67,6.56,.27,.23,1.8)
  // Rear-facing paint wraps around the trailing edge of the rudder.
  box(body,red,0,3.66,7.56,.29,.36,.08).rotation.x=.1
  box(body,0xfff9ed,0,3.30,7.52,.29,.36,.08).rotation.x=.1
  const beacon=oval(body,red,0,4.08,7.1,.135,.135,.13,true)
  const pit=cockpit(paint)
  const shade=group(root)
  const shadowMat=new T.MeshBasicMaterial({color:0x052935,transparent:true,opacity:.29,depthWrite:false})
  for(const [w,h,z] of [[10.5,1.55,-.8],[1.26,6.9,0],[4,.91,5.8]]){
    const patch=mesh(shade,new T.CircleGeometry(1,16),shadowMat,0,0,z)
    patch.rotation.x=-Math.PI/2
    patch.scale.set(w,h,1)
  }
  function update(t,inside,title){
    root.position.set(f.x,f.y,-f.d)
    root.rotation.set(f.pitch,-f.heading,-f.roll,'YXZ')
    for(const p of props) p.rotation.z=t*(22+f.throttle*48)
    for(const gear of gears) gear.scale.y=mix(gear.scale.y,f.gear?1:.04,.16)
    for(const flap of surfaces) flap.rotation.x=f.flaps?.49:0
    for(const light of lamps) light.visible=t%1.4<1
    beacon.visible=t%.92<.26
    shade.visible=f.y<65 && !inside
    if(shade.visible){
      const ground=land.height(f.x,f.d)
      shade.quaternion.copy(root.quaternion).invert()
      shade.position.copy(V(.25*(f.y-ground),ground+.42-f.y,0).applyQuaternion(shade.quaternion))
      shade.rotateY(-f.heading)
      shadowMat.opacity=clamp(.36-f.y*.005,0,.33)
    }
    body.visible=!inside
    pit.root.visible=inside
    const altitude=Math.min(1,f.y/55)
    const arm=title?V(-18+Math.sin(t*.23)*5,7,24):V(5.8,6.6+altitude*4,34.8)
    if(inside){
      camera.position.copy(V(0,.86,-3.2).applyQuaternion(root.quaternion)).add(root.position)
      camera.quaternion.copy(root.quaternion)
      camera.rotateX(-.11)
      pit.update(f)
    } else {
      arm.multiplyScalar(Math.max(1,1.6/camera.aspect))
      arm.applyAxisAngle(V(0,1,0),-f.heading)
      camera.position.copy(root.position).add(arm)
      camera.lookAt(root.position.clone().add(V(0,title?1.6:3.85,0)))
      camera.rotateZ(f.roll*.22)
      if(title) camera.rotateY(.21)
    }
  }
  return {root,pit,update}
}
function cockpit(paint){
  const root=group(camera), dark=0x101f2d
  oval(root,paint,0,-.94,-3.4,1.42,.53,2.1)
  for(const s of [-1,1]){
    rod(root,dark,[s*.82,-.53,-1.15],[s*.45,.63,-1.16],.052)
    rod(root,0x51697b,[s*.78,-.53,-1.155],[s*.41,.63,-1.17],.013)
  }
  box(root,dark,0,-.54,-1.1,2.5,.72,.23)
  box(root,0x3a5160,0,-.18,-1.1,2.5,.027,.25)
  const canvas=document.createElement('canvas')
  canvas.width=1200
  canvas.height=240
  const c=canvas.getContext('2d'), tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace
  const strip=mesh(root,new T.PlaneGeometry(5,1),new T.MeshBasicMaterial({map:tex}),0,0,-.97)
  function update(f){
    // Match the HUD's logical viewport, leaving 260 units per side and 70 below.
    const height=Math.max(710,1280/camera.aspect)
    const dial=Math.min((height*camera.aspect-520)/5,height*.215)
    const units=-2*strip.position.z*Math.tan(camera.fov*Math.PI/360)/height
    strip.scale.setScalar(dial*units)
    strip.position.y=(70+dial/2-height/2)*units
    c.fillStyle='#101f2d'
    c.fillRect(0,0,1200,240)
    const data=[['IAS',f.v,90],['ALT',f.y,400],['ATT',0,1],['V/S',f.vs+20,40],['RPM',f.throttle*26,30]]
    data.forEach(([name,v,max],i)=>{
      c.save()
      c.translate(120+i*240,120)
      function disk(r,color){
        c.beginPath()
        c.arc(0,0,r,0,Math.PI*2)
        c.fillStyle=color
        c.fill()
      }
      disk(115,'#536472')
      disk(108,'#04101b')
      if(i===2){
        disk(98,'#42a4cf')
        c.save()
        c.clip()
        c.rotate(f.roll)
        c.fillStyle='#b16b34'
        c.fillRect(-160,f.pitch*215,320,220)
        c.fillStyle='white'
        c.fillRect(-110,f.pitch*215,220,4)
        c.restore()
        c.fillStyle='#ffb112'
        c.fillRect(-70,-3,140,7)
      } else {
        for(let j=0;j<=32;j++){
          c.save()
          c.rotate(-2.4+j*.15)
          c.fillStyle='#edffed'
          c.fillRect(-2,-97,4,j%4?10:21)
          c.restore()
        }
        c.save()
        c.rotate(-2.4+clamp(v/max,0,1)*4.8)
        c.fillStyle='#ff8c19'
        c.fillRect(-4,-82,8,97)
        c.restore()
        disk(10,'#e2e9dc')
        c.textAlign='center'
        c.fillStyle='#91ffdc'
        c.font='bold 24px monospace'
        c.fillText(name,0,-32)
        c.font='bold 32px monospace'
        c.fillText(Math.round(i===3?v-20:v),0,61)
      }
      c.restore()
    })
    tex.needsUpdate=true
  }
  return {root,update}
}
