import { z } from 'zod'
import { panelData } from '../panels/validation.js'
import { calcSolar, calcWind, calcBattery } from '../tools/calculators.js'
import { calcPanel } from '../tools/panelDesigner.js'

const propertyType = z.enum(['home', 'biz'])
const bill = z.number().min(500).max(500000)
const tariff = z.number().min(3).max(12)
const windSpeed = z.number().min(3).max(9)
const solar = z.object({
  mode: z.enum(['bill', 'land']), propertyType, mount: z.enum(['roof', 'ground']), bill, tariff,
  area: z.number().positive().max(10000000), unit: z.enum(['acre', 'hectare', 'sqft', 'sqm', 'dismil']),
  stateCode: z.enum(['CG', 'UP', 'OT']), includeBess: z.boolean(),
}).strict()
const wind = z.object({
  propertyType, mode: z.enum(['bill', 'size']), bill, size: z.number().positive().max(10000),
  speed: windSpeed, tariff, includeBess: z.boolean(),
}).strict()
const battery = z.object({
  load: z.number().min(0.1).max(1000000), hours: z.number().min(0.5).max(24),
  loadPct: z.number().min(30).max(100), daytimeHours: z.number().min(0).max(12),
  source: z.enum(['solar', 'wind', 'hybrid']), windSpeed, windShare: z.number().min(10).max(90),
  chemistry: z.enum(['lfp', 'la']),
}).strict()

export const toolSubmission = z.discriminatedUnion('tool', [
  z.object({ id: z.uuid(), tool: z.literal('solar'), inputs: solar }).strict(),
  z.object({ id: z.uuid(), tool: z.literal('wind'), inputs: wind }).strict(),
  z.object({ id: z.uuid(), tool: z.literal('battery'), inputs: battery }).strict(),
  z.object({ id: z.uuid(), tool: z.literal('panel'), inputs: panelData.extend({ name: z.string().max(160) }) }).strict(),
])
export type ToolSubmission = z.infer<typeof toolSubmission>

export function calculate(submission: ToolSubmission): Record<string, unknown> {
  switch (submission.tool) {
    case 'solar': return { ...calcSolar(submission.inputs) }
    case 'wind': return { ...calcWind(submission.inputs) }
    case 'battery': return { ...calcBattery(submission.inputs) }
    case 'panel': return { ...calcPanel(submission.inputs) }
  }
}
