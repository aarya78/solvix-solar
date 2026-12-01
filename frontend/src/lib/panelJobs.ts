import type { PanelInput } from './panelDesigner'

export type PanelJob = { publicId: string; name: string; data: Omit<PanelInput, 'name'> }

export const DEFAULT_PANEL_DATA: PanelJob['data'] = {
  qty: 1, H: 800, W: 600, D: 250, t: 1.6, doors: 1, mount: 'wall',
  wastage: 1.3, fabRate: 180, diversity: 0.7, material: 'al',
  feeders: [
    { type: 'MCB', poles: 'TPN', rating: 32, qty: 4 },
    { type: 'MCB', poles: 'SP', rating: 16, qty: 6 },
    { type: 'MCCB', poles: 'TPN', rating: 63, qty: 1 },
  ],
  costs: { busbar: 4500, wiring: 2200, switchgear: 0, accessories: 1500, labour: 2500 },
  profitPct: 15, gstPct: 18,
}
