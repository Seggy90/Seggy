'use strict'
const T=THREE, V=(x,y,z)=>new T.Vector3(x,y,z)
const renderer=new T.WebGLRenderer({canvas:document.querySelector('#world'),antialias:true,alpha:false})
const camera=new T.PerspectiveCamera(52,1,.08,13500)
const scene=new T.Scene()
scene.add(camera)
function resize(){
  renderer.setSize(innerWidth,innerHeight,false)
  camera.aspect=innerWidth/innerHeight
  camera.updateProjectionMatrix()
}
resize()
addEventListener('resize',resize)
function group(parent,x=0,y=0,z=0){
  const g=new T.Group()
  parent.add(g)
  g.position.set(x,y,z)
  return g
}
function mesh(parent,geometry,color,x=0,y=0,z=0,basic=false){
  const mat=color.isMaterial?color:basic?new T.MeshBasicMaterial({color}):
    new T.MeshStandardMaterial({color,roughness:.63,flatShading:true,side:T.DoubleSide})
  const o=new T.Mesh(geometry,mat)
  parent.add(o)
  o.position.set(x,y,z)
  return o
}
function box(g,color,x,y,z,w,h,l,basic=false){
  return mesh(g,new T.BoxGeometry(w,h,l),color,x,y,z,basic)
}
function oval(g,color,x,y,z,w,h,l,basic=false){
  const o=mesh(g,new T.SphereGeometry(1,16,10),color,x,y,z,basic)
  o.scale.set(w,h,l)
  return o
}
function rod(g,color,a,b,r,r2=r){
  const p=new T.Vector3(...a), q=new T.Vector3(...b), mid=p.clone().lerp(q,.5)
  const o=mesh(g,new T.CylinderGeometry(r2,r,p.distanceTo(q),10),color,...mid.toArray())
  o.quaternion.setFromUnitVectors(V(0,1,0),q.sub(p).normalize())
  return o
}
function dispose(g){
  if(!g) return
  g.removeFromParent()
  g.traverse(o=>{
    if(o.geometry) o.geometry.dispose()
    if(o.material){o.material.map?.dispose();o.material.dispose()}
  })
}
// Bake static objects into vertex-coloured batches.
function batch(parent){
  const positions=[],colors=[]
  function tri(a,b,c,col){
    positions.push(...a,...b,...c)
    for(let k=0;k<3;k++) colors.push(col.r,col.g,col.b)
  }
  const dummy=new T.Object3D(), v=new T.Vector3()
  const shapes={
    cube:new T.BoxGeometry(), rock:new T.DodecahedronGeometry(.5),
    cone:new T.ConeGeometry(.5,1,6), roof:new T.CylinderGeometry(.01,.71,1,4).rotateY(Math.PI/4)
  }
  function add(kind,color,x,y,z,w,h,l,rx=0,ry=0,rz=0){
    const geo=shapes[kind], pos=geo.attributes.position, index=geo.index
    dummy.position.set(x,y,z)
    dummy.scale.set(w,h,l)
    dummy.rotation.set(rx,ry,rz)
    dummy.updateMatrix()
    const col=new T.Color(color)
    for(let i=0;i<(index?index.count:pos.count);i++){
      v.fromBufferAttribute(pos,index?index.getX(i):i).applyMatrix4(dummy.matrix)
      positions.push(v.x,v.y,v.z)
      colors.push(col.r,col.g,col.b)
    }
  }
  function finish(unlit=false){
    if(!positions.length) return
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geo.computeVertexNormals()
    const params={vertexColors:true,side:T.DoubleSide}
    return mesh(parent,geo,unlit?new T.MeshBasicMaterial(params):new T.MeshLambertMaterial(params))
  }
  return {add,tri,finish}
}
const sunlight=new T.DirectionalLight(0xfff1cd,2.15)
sunlight.position.set(-600,840,350)
scene.add(sunlight,new T.HemisphereLight(0xfffdff,0x9acddd,1.92))
const timeUniform={value:0}
function atmosphere(g,m){
  const dusk=m.weather==='Amber dusk'
  const haze=m.storm?0xadcaca:dusk?0xffcc91:0xb5edff
  scene.fog=new T.FogExp2(haze,m.storm?.00049:.000265)
  sunlight.color.set(dusk?0xffb061:0xffefd1)
  sunlight.intensity=m.storm?1.12:2.12
  const uniforms={clock:timeUniform,haze:{value:new T.Color(haze)},
    zenith:{value:new T.Color(m.storm?0x354976:dusk?0x57488e:0x075dd6)},
    sea:{value:new T.Color(m.storm?0x075477:dusk?0x166793:0x0078ae)}}
  function shader(geo,code){
    return mesh(g,geo,new T.ShaderMaterial({side:T.DoubleSide,uniforms,
      vertexShader:`varying vec3 p;
      void main(){p=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:`varying vec3 p;
      uniform float clock;
      uniform vec3 zenith,haze,sea;
      float hash(vec2 q){return fract(43758.5453*sin(dot(q,vec2(15.17,87.37))));}
      float noise(vec2 q){
        vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
        mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec3 dir=normalize(p-cameraPosition);
        vec3 rgb;
        ${code}
        gl_FragColor=vec4(rgb,1.);
        #include <colorspace_fragment>
      }`}))
  }
  const sky=shader(new T.SphereGeometry(10800,32,18),`
    float sun=distance(dir,normalize(vec3(-.43,.175,-1.)));
    rgb=mix(haze,zenith,1.-exp(-max(0.,dir.y)*5.5));
    rgb+=vec3(1.,.65,.31)*(.23*exp(-sun*6.)+1.45*exp(-sun*33.)+1.-smoothstep(.034,.036,sun));`)
  const ocean=shader(new T.PlaneGeometry(20000,20000).rotateX(-Math.PI/2),`
    vec2 uv=p.xz;
    float reef=noise(uv*.003)+.32*noise(uv*.014)+.08*noise(uv*.05);
    float wave=noise(uv*vec2(.12,.53)+vec2(clock*.37,clock*.57));
    rgb=mix(sea,vec3(.002,.68,.67),smoothstep(.32,1.16,reef));
    rgb+=vec3(.05,.13,.14)*(wave-.48);
    float glitter=smoothstep(.8,.96,wave)*(.25+1.65*exp(-abs(dir.x+.41)*8.));
    rgb+=vec3(.87,1.,1.)*glitter;
    rgb=mix(rgb,haze,smoothstep(800.,5800.,length(p-cameraPosition))*.91);`)
  return {sky,ocean}
}
