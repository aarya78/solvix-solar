import {z} from 'zod'
import {toolDefaults,type ToolKind,type ToolConfigs,type InputField,type ToolOption} from './config.js'
import {calcSolar,calcWind,calcBattery,type SolarInput,type WindInput,type BatteryInput} from './calculators.js'
import {calcPanel,type PanelInput} from './panelDesigner.js'
import {calcPanelAdvanced,type AdvancedInput} from './panelAdvanced.js'

type ConfigShape={defaults:Record<string,unknown>;fields:Record<string,InputField>;options?:Record<string,ToolOption[]>;states?:{code:string}[];areaUnits?:{value:string}[];chemistries?:{value:string}[];busbarMaterials?:{value:string}[];mounts?:ToolOption[];enclosureMaterials?:{value:string}[];finishes?:ToolOption[]}
export function inputOptions(config:ToolConfigs[ToolKind],path:string):ToolOption[]{
 const c=config as unknown as ConfigShape
 const rows=path==='stateCode'?c.states?.map(row=>({value:row.code,label:('name'in row?String(row.name):row.code),behavior:row.code})):path==='unit'?c.areaUnits:path==='chemistry'?c.chemistries:path==='material'&&c.busbarMaterials?c.busbarMaterials:path==='mount'&&c.mounts?c.mounts:path==='enclosureMaterial'?c.enclosureMaterials:path==='finish'?c.finishes:c.options?.[path]
 return(rows??[]).map(row=>({value:row.value,label:'label'in row?String(row.label):row.value,behavior:'behavior'in row?String(row.behavior):row.value}))
}
export function toolInputSchema(kind:ToolKind,config:ToolConfigs[ToolKind]=toolDefaults[kind]):z.ZodType<Record<string,unknown>>{
 const c=config as unknown as ConfigShape
 function field(value:unknown,path:string):z.ZodType{
  if(typeof value==='number'){
   const key=path.split('.').at(-1)!,meta=c.fields[path]??c.fields[key]
   const positive=/^(bill|tariff|load|hours|speed|windSpeed|size|area|H|W|D|h|w|d|t|tBody|tDoor|tPlate|tGland|rating|qty|doors|diversity)$/.test(key)
   let min=Math.max(positive?.000001:0,meta?.min??0),max=Math.min(meta?.max??1e9,1e9)
   if(key==='qty'||key==='doors'){min=1;max=key==='doors'?20:10000}
   if(key==='rating')max=10000
   let result=z.number().finite().min(min).max(max)
   if(['qty','doors','id'].includes(key))result=result.int()
   return result
  }
  if(typeof value==='boolean')return z.boolean()
  if(typeof value==='string'){
   const options=inputOptions(config,path)
   return z.string().max(path==='name'?160:2000).refine(v=>!options.length||options.some(o=>o.value===v),'Choose an enabled option.')
  }
  if(Array.isArray(value)){
   const sample=value[0]??(path==='feeders'?{type:'MCB',poles:'TPN',rating:32,qty:1}:'')
   return z.array(field(sample,path)).max(100)
  }
  return z.object(Object.fromEntries(Object.entries(value as Record<string,unknown>).map(([key,v])=>[key,field(v,path?`${path}.${key}`:key)]))).strict()
 }
 let schema=field(c.defaults,'') as z.ZodObject
 if(kind==='panel')schema=schema.extend({
   enclosureMaterial:z.string().max(80).refine(v=>inputOptions(config,'enclosureMaterial').some(o=>o.value===v)).optional(),
   finish:z.string().max(80).refine(v=>inputOptions(config,'finish').some(o=>o.value===v)).optional(),
   sheetRate:z.number().finite().min(0).max(1e9).optional(),finishRate:z.number().finite().min(0).max(1e9).optional(),
   features:z.array(z.object({id:z.string().max(80),label:z.string().max(500),qty:z.number().int().min(1).max(10000),unitCost:z.number().finite().min(0).max(1e9)}).strict()).max(100).optional(),
 })
 return schema as z.ZodType<Record<string,unknown>>
}
export function calculateTool<K extends ToolKind>(kind:K,inputs:unknown,config:ToolConfigs[K]=toolDefaults[kind]):Record<string,unknown>{
 const parsed=toolInputSchema(kind,config).parse(inputs)
 const result=kind==='solar'?calcSolar(parsed as SolarInput,config as ToolConfigs['solar']):kind==='wind'?calcWind(parsed as WindInput,config as ToolConfigs['wind']):kind==='battery'?calcBattery(parsed as BatteryInput,config as ToolConfigs['battery']):kind==='panel'?calcPanel(parsed as PanelInput,config as ToolConfigs['panel']):calcPanelAdvanced(parsed as AdvancedInput,config as ToolConfigs['panelAdvanced'])
 const finite=(v:unknown):boolean=>typeof v==='number'?Number.isFinite(v):v&&typeof v==='object'?Object.values(v).every(finite):true
 if(!finite(result))throw new Error('These inputs/configuration do not produce finite results.')
 return {...result}
}
