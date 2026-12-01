import { z } from 'zod'

const cost = z.number().min(0).max(1_000_000_000)
export const panelData = z.object({
  qty: z.number().int().min(1).max(10000),
  H: z.number().positive().max(20000),
  W: z.number().positive().max(20000),
  D: z.number().positive().max(20000),
  t: z.number().positive().max(50),
  doors: z.number().int().min(1).max(20),
  mount: z.enum(['wall', 'floor']),
  wastage: z.number().min(1).max(5),
  fabRate: cost,
  diversity: z.number().positive().max(1),
  material: z.enum(['al', 'cu']),
  feeders: z.array(z.object({
    type: z.enum(['MCB', 'MCCB', 'Motor']),
    poles: z.enum(['SP', 'DP', 'TP', 'TPN', 'FP']),
    rating: z.number().positive().max(10000),
    qty: z.number().int().min(1).max(10000),
  }).strict()).max(100),
  costs: z.object({ busbar: cost, wiring: cost, switchgear: cost, accessories: cost, labour: cost }).strict(),
  profitPct: z.number().min(0).max(100),
  gstPct: z.number().min(0).max(100),
}).strict()

export const panelJobInput = z.object({
  name: z.string().trim().min(1, 'Enter a panel design name.').max(160),
  data: panelData,
  published: z.boolean(),
}).strict()

export type PanelJobInput = z.infer<typeof panelJobInput>
export type PublicPanelJob = { publicId: string; name: string; data: z.infer<typeof panelData> }
