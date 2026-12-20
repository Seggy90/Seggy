'use strict'
function randomSource(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
// Store the rendered triangles in a sparse spatial index for terrain contacts.
function terrain(f){
  const rand=randomSource(1945+f.m.i*67)
  const islands=[], cells=new Map(), faces=[]
  function index(x,d){return Math.floor(x/120)*100000+Math.floor(d/120)}
  function face(a,b,c,color){
    faces.push({a,b,c,color})
    if(Math.max(a.y,b.y,c.y)<=0) return
    for(let x=Math.min(a.x,b.x,c.x);x<Math.max(a.x,b.x,c.x)+120;x+=120){
      for(let d=Math.min(a.d,b.d,c.d);d<Math.max(a.d,b.d,c.d)+120;d+=120){
        const key=index(x,d)
        if(!cells.has(key)) cells.set(key,[])
        cells.get(key).push([a,b,c])
      }
    }
  }
  function height(x,d){
    let top=0
    for(const [a,b,c] of cells.get(index(x,d))||[]){
      const u=b.x-a.x,v=b.d-a.d,w=c.x-a.x,z=c.d-a.d
      const det=u*z-w*v
      if(!det) continue
      const s=((x-a.x)*z-(d-a.d)*w)/det
      const t=((d-a.d)*u-(x-a.x)*v)/det
      if(s>=0 && t>=0 && s+t<=1) top=Math.max(top,a.y+s*(b.y-a.y)+t*(c.y-a.y))
    }
    return top
  }
  function island(x,d,rx,rd,h,flat=false){
    const rings=[], n=h>160?46:30, seed=rand()*6
    const profile=[0,.09,.16,.24,.39,.57,.71,.83,.91,.96,1,1.018,1.045,1.17,1.29]
    const levels=[.67,.81,1,.81,.54,.32,.16,.056,.019,0,0,0,0,0,0]
    for(let j=0;j<profile.length;j++){
      const row=[]
      for(let i=0;i<n;i++){
        const a=i*2*Math.PI/n
        const ridge=Math.sin(a*5+seed)+.52*Math.cos(a*9-seed)+.4*Math.sin(a*13)
        const r=profile[j]*(1+ridge*.074+(rand()-.5)*.038)
        const y=j>=9?[2,.65,.25,.13,.085,.045][j-9]:
          flat?3:3+h*levels[j]*(1+(j?ridge*.115+(rand()-.5)*.16:0))
        row.push({x:x+Math.cos(a)*rx*r,d:d+Math.sin(a)*rd*r,y})
      }
      rings.push(row)
      if(!j) continue
      const palette=[0,0x544e47,0x80786a,0x435c48,0x18604c,0x138156,0x239754,
        0x63b744,0x94cc50,0xfad991,0xffedb6,0xf4ffff,0x56eedc,0x1bdccb,0x11bdc2]
      const color=flat && j<9?0x8ccb58:h<120&&j<5?0x238650:palette[j]
      for(let i=0;i<n;i++){
        const k=(i+1)%n, p=rings[j-1]
        if(j>1) face(p[i],row[i],p[k],color)
        face(p[k],row[i],row[k],color)
      }
    }
    islands.push({x,d,rx,rd,h,rings,flat})
  }
  const L=f.m.length, side=f.m.i%2?-1:1
  island(-side*430,310,312,535,127)
  island(side*610,620,461,550,218)
  island(-side*1170,1850,890,1050,610+rand()*200)
  island(side*1350,2370,715,1020,460)
  island(-side*350,2350,185,294,89)
  island(side*260,1150,123,205,39)
  island(-side*197,862,87,115,24)
  if(!f.m.people) island(0,1540,156,188,0,true)
  else island(-159,1900,85,243,26)
  island(0,L,234,490,0,true)
  island(-860,L+460,594,880,327)
  island(1100,L+100,417,611,235)
  if(L>4100) island(-615,L-1130,413,540,119)
  for(let i=0;i<20;i++){
    const a=i*2.4, r=3200+rand()*2500
    island(Math.cos(a)*r,L*.5+Math.sin(a)*r,620+rand()*900,790,200+rand()*740)
  }
  return {islands,faces,height}
}
