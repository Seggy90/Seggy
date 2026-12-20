'use strict'
const ports = ['Tanjung Merak','Pulau Rusa','Teluk Kayu','Nila Atoll','Gunung Bintang',
  'Tanjung Pala','Selat Arus','Pelabuhan Timur','Pulau Damai']
const fleet = [
  {name:'Merpati Amphib', cruise:67, stall:24, roll:2.2, burn:.48, color:0xff6416, info:'Balanced • low approach speed'},
  {name:'Elang Bush', cruise:76, stall:22, roll:3, burn:.61, color:0xe8322c, info:'Agile • short field specialist'},
  {name:'Garuda Cargo', cruise:61, stall:27, roll:1.7, burn:.39, color:0xffab16, info:'Heavy • fuel efficient'}
]
const missions = ['First Light','The Mangrove Call','Reef Passage','Smoke on Bintang',
  'Monsoon Window','Cargo for Arus','The Last Ferry','Merpati Homecoming'].map((name,i)=>{
  const people = [0,4,0,0,6,0,8,0][i]
  const fire = i===3 || i===7
  const weather = ['Clear','Amber dusk','Trade winds','Dry heat','Monsoon','Clear','Monsoon','Amber dusk'][i]
  return {name,i,people,fire,weather,storm:weather==='Monsoon',from:ports[i],to:ports[i+1],
    job:people?'Board '+people+' evacuees':fire?'Release water':'Drop medicine',
    length:3500+i*170+(people?600:0), wind:[0,2,-4,4,8,-5,-9,6][i]}
})
const refits = [
  ['Wing cuffs','Lower stall speed'],['Fuel servo','Reduce burn'],['Oil cooler','Less heat'],
  ['Wide flaps','More landing drag'],['Rudder trim','Faster yaw'],['Ailerons','Faster roll'],
  ['Tank liner','More fuel'],['De-icer','Reduce icing'],['Gyro','Less turbulence'],
  ['Dampers','Softer touchdowns'],['Floats','Wider water tolerance'],['Release sight','Larger drop zone'],
  ['Turbo','More power'],['Light frame','Less mass'],['Firewall','Less engine damage'],
  ['Pitch servo','Faster elevator'],['Crosswind kit','Less drift'],['Slipstream fairing','Quicker acceleration']
]
const medals = [...missions.map(m=>m.name),'First delivery','Fire crew','Rescue crew','Captain • grade A',
  'Hand flown','Fuel saver • 50% left','Untouched • 100 hull','Elang pilot','Garuda pilot','Three refits','All refits','Archipelago hero']
const career = {best:{},parts:[],awards:[],credits:0,muted:false}
try {
  const saved=JSON.parse(localStorage.getItem('merpati-season-1'))
  if(saved && Array.isArray(saved.parts) && Array.isArray(saved.awards) && saved.best &&
    Number.isFinite(saved.credits)) Object.assign(career,saved)
} catch {}
function save(){
  try {localStorage.setItem('merpati-season-1',JSON.stringify(career))} catch {}
}
function award(id){
  if(!career.awards.includes(id)) career.awards.push(id)
}
function record(f){
  if(f.state!=='won') return 0
  const m=f.m, first=!career.best[m.i]
  if(first || f.grade<career.best[m.i]) career.best[m.i]=f.grade
  award(m.i)
  award(m.people?10:m.fire?9:8)
  if(f.grade==='A') award(11)
  if(!f.usedAssist) award(12)
  if(f.fuel>=f.initialFuel/2) award(13)
  if(f.health===100) award(14)
  if(f.type) award(14+f.type)
  if(Object.keys(career.best).length===8) award(19)
  const pay=(first?450:200)+(f.grade==='A'?100:50)
  career.credits+=pay
  save()
  return pay
}
