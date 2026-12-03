import {advancedConfig,behavior,type AdvancedConfig} from './config.js'
export type AdvancedFeeder = {id:number;type:string;poles:string;rating:number;qty:number}
export type AdvancedInput = {
  feeders:AdvancedFeeder[];diversity:number;h:number;w:number;d:number;wastage:number;
  tBody:number;tDoor:number;tPlate:number;tGland:number;busMat:string;rFab:number;rPc:number;
  rCnc:number;rBus:number;rWire:number;rCtl:number;rAcc:number;rLab:number;rTest:number;
  mounting:string;swBy:string;rSw:number;swMargin:number;profit:number;gst:number;
  extras:{id:number;label:string;amount:number}[];qty:number
}
/** Extracted verbatim from PanelDesignerPage's independent advanced model. */
export function calcPanelAdvanced(i:AdvancedInput,c:AdvancedConfig=advancedConfig) {
  i={...i,mounting:behavior(c.options.mounting,i.mounting),busMat:behavior(c.options.busMat,i.busMat),swBy:behavior(c.options.swBy,i.swBy)}
  const p=c.parameters
  const {feeders,diversity,h,w,d,wastage,tBody,tDoor,tPlate,tGland,busMat,rFab,rPc,rCnc,rBus,rWire,rCtl,rAcc,rLab,rTest,mounting,swBy,rSw,swMargin,profit,gst,extras,qty}=i
  const ways = feeders.reduce((s, f) => s + f.qty, 0)
  const connected = feeders.reduce((s, f) => s + f.rating * f.qty, 0)
  const design = connected * diversity
  const incomer = [...c.standardRatings].sort((a,b)=>a-b).find((a) => a >= design) ?? p.fallbackIncomer
  const m2 = ((2 * (h * d) + 2 * (w * d) + h * w) / 1e6) * wastage
  const bodyKg = m2 * tBody * p.steelDensity
  const doorKg = ((h * w) / 1e6) * tDoor * p.steelDensity
  const plateKg = ((h * w) / 1e6) * tPlate * p.steelDensity
  const glandKg = ((w * d) / 1e6) * tGland * p.steelDensity
  const steelKg = bodyKg + doorKg + plateKg + glandKg
  const busDensity = busMat === 'al' ? p.alCurrentDensity : p.cuCurrentDensity
  const busKg = (incomer / busDensity / 1000) * (w / 1000) * p.busbarRuns * (busMat === 'al' ? p.alMassDensity : p.cuMassDensity)
  const fab = steelKg * rFab
  const paint = m2 * rPc
  const bus = busKg * rBus
  const wire = ways * p.wireMetresPerWay * rWire
  const base = mounting === 'floor' ? p.floorBaseCost : 0
  const switchgear = swBy === 'us' ? rSw * (1 + swMargin / 100) : 0
  const cost = fab + paint + rCnc + bus + wire + rCtl + rAcc + rLab + rTest + base + switchgear
  const sell = cost * (1 + profit / 100)
  const sellGst = sell * (1 + gst / 100)
  const extrasTotal = extras.reduce((s, e) => s + e.amount, 0)
  const orderTotal = (sell * qty + extrasTotal) * (1 + gst / 100)
  const phases:number[] = [0, 0, 0]
  feeders.forEach((f, index) => {
    if (f.poles === '1P') {
      for (let k = 0; k < f.qty; k++) phases[(index + k) % 3]! += f.rating
    } else {
      const each = (f.rating * f.qty) / 3
      phases[0]! += each; phases[1]! += each; phases[2]! += each
    }
  })
  return {ways,connected,design,incomer,m2,steelKg,busKg,fab,paint,bus,wire,base,switchgear,cost,sell,sellGst,extrasTotal,orderTotal,phases}
}
