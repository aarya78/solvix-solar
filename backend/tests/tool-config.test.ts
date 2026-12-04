import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import test from 'node:test'
import {calcSolar,calcWind,calcBattery,type SolarInput,type WindInput,type BatteryInput} from '../src/tools/calculators.js'
import {calcPanel,type PanelInput} from '../src/tools/panelDesigner.js'
import {calcPanelAdvanced,type AdvancedInput} from '../src/tools/panelAdvanced.js'
import {toolContentDefaults,toolSchemas,solarConfig,windConfig,batteryConfig,panelConfig,advancedConfig} from '../src/tools/config.js'

test('all calculator configs validate and 70 captured legacy outputs remain identical',async()=>{
  for(const[key,value]of Object.entries(toolContentDefaults)){const parsed=toolSchemas[key as keyof typeof toolSchemas].safeParse(value);assert.equal(parsed.success,true,`${key}: ${parsed.success?'':JSON.stringify(parsed.error.issues)}`)}
  const cases=JSON.parse(await readFile(new URL('fixtures/calculator-baseline.json',import.meta.url),'utf8')) as {kind:string;inputs:unknown;results:Record<string,unknown>}[]
  for(const sample of cases){
    const result=sample.kind==='solar'?calcSolar(sample.inputs as SolarInput,solarConfig):sample.kind==='wind'?calcWind(sample.inputs as WindInput,windConfig):sample.kind==='battery'?calcBattery(sample.inputs as BatteryInput,batteryConfig):sample.kind==='panel'?calcPanel(sample.inputs as PanelInput,panelConfig):calcPanelAdvanced(sample.inputs as AdvancedInput,advancedConfig)
    const legacyFields=Object.fromEntries(Object.keys(sample.results).map(key=>[key,(result as unknown as Record<string,unknown>)[key]]))
    assert.deepEqual(legacyFields,sample.results,`${sample.kind}: ${JSON.stringify(sample.inputs)}`)
  }
})
