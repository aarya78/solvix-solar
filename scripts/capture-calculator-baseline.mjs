// One-time pre-refactor snapshot, never a second implementation of the formulas.
import fs from 'node:fs'
import {calcSolar,calcWind,calcBattery} from '../backend/src/tools/calculators.ts'
import {calcPanel} from '../backend/src/tools/panelDesigner.ts'
import {calcPanelAdvanced} from '../backend/src/tools/panelAdvanced.ts'
const cases=[]
const add=(kind,inputs,fn)=>cases.push({kind,inputs,results:fn(inputs)})
for(const mode of ['bill','land'])for(const propertyType of ['home','biz'])for(const stateCode of ['CG','UP','OT'])for(const includeBess of [false,true])add('solar',{mode,propertyType,mount:stateCode==='OT'?'ground':'roof',bill:3000,tariff:6.5,area:1,unit:'acre',stateCode,includeBess},calcSolar)
for(const propertyType of ['home','biz'])for(const mode of ['bill','size'])for(const speed of [3,4.5,5.5,9])add('wind',{propertyType,mode,bill:3000,size:3,speed,tariff:6.5,includeBess:true},calcWind)
for(const chemistry of ['lfp','la'])for(const source of ['solar','wind','hybrid'])for(const load of [1,100,10000])add('battery',{load,hours:8,loadPct:100,daytimeHours:8,source,windSpeed:5,windShare:30,chemistry},calcBattery)
for(const mount of ['wall','floor'])for(const material of ['al','cu'])for(const qty of [1,32])add('panel',{name:'Baseline panel',qty,H:800,W:600,D:250,t:1.6,doors:1,mount,wastage:1.3,fabRate:180,diversity:.7,material,feeders:[{type:'MCB',poles:'TPN',rating:32,qty:4},{type:'Motor',poles:'SP',rating:3,qty:1}],costs:{busbar:4500,wiring:2200,switchgear:0,accessories:1500,labour:2500},profitPct:15,gstPct:18},calcPanel)
fs.mkdirSync('backend/tests/fixtures',{recursive:true})
for(const mounting of ['wall','floor'])for(const busMat of ['al','cu'])add('panelAdvanced',{feeders:[{id:1,type:'MCB',poles:'1P',rating:16,qty:6},{id:2,type:'MCCB',poles:'4P',rating:100,qty:1}],diversity:.7,h:1200,w:800,d:300,wastage:1.3,tBody:1.6,tDoor:1.6,tPlate:2,tGland:2,busMat,rFab:180,rPc:90,rCnc:600,rBus:320,rWire:9,rCtl:400,rAcc:1200,rLab:1800,rTest:300,mounting,swBy:'cust',rSw:0,swMargin:2.5,profit:20,gst:18,extras:[{id:1,label:'Transport to site',amount:18000}],qty:32},calcPanelAdvanced)
fs.writeFileSync('backend/tests/fixtures/calculator-baseline.json',JSON.stringify(cases,null,2)+'\n')
console.log(`Captured ${cases.length} pre-refactor calculator outputs.`)
