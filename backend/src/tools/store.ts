import {createHash} from 'node:crypto'
import {and,eq,inArray,isNull} from 'drizzle-orm'
import {db as productionDb} from '../db/index.js'
import {cmsBlocks} from '../db/schema.js'
import {toolDefaults,toolKinds,resolveToolConfig,configKey,privatePanelSettings,toolSchemas,type ToolConfigs} from './config.js'

export async function readToolConfigs(db:Pick<typeof productionDb,'select'>=productionDb){
 const rows=await db.select({key:cmsBlocks.key,value:cmsBlocks.publishedValue}).from(cmsBlocks).where(and(inArray(cmsBlocks.key,toolKinds.map(configKey)),eq(cmsBlocks.published,true),isNull(cmsBlocks.deletedAt)))
 const values=new Map(rows.map(row=>[row.key,row.value]))
 const configs=Object.fromEntries(toolKinds.map(kind=>[kind,resolveToolConfig(kind,values.get(configKey(kind)))])) as ToolConfigs
 const versions=Object.fromEntries(toolKinds.map(kind=>[kind,createHash('sha256').update(JSON.stringify(configs[kind])).digest('hex')])) as Record<keyof ToolConfigs,string>
 return{configs,versions}
}
export async function readPanelSettings(db:Pick<typeof productionDb,'select'>=productionDb){
 const [row]=await db.select({value:cmsBlocks.publishedValue}).from(cmsBlocks).where(and(eq(cmsBlocks.key,'panel.settings'),eq(cmsBlocks.published,true),isNull(cmsBlocks.deletedAt)))
 const parsed=toolSchemas['panel.settings'].safeParse(row?.value)
 return(parsed.success?parsed.data:privatePanelSettings) as typeof privatePanelSettings
}
