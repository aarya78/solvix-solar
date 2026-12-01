export type Field =
  | { id: string; label: string; kind: 'input'; placeholder: string }
  | { id: string; label: string; kind: 'select'; options: string[] }

export type ServiceKind = 'solar' | 'electrical' | 'electronics' | 'bess' | 'wind'

export const SERVICE_FORMS: Record<ServiceKind, { name: string; fields: Field[] }> = {
  solar: {
    name: 'Solar',
    fields: [
      { id: 'systemSize', label: 'System size (kW)', kind: 'input', placeholder: 'e.g. 5' },
      { id: 'inverter', label: 'Inverter brand', kind: 'input', placeholder: 'e.g. Growatt, Solis' },
      {
        id: 'issue',
        label: 'Problem',
        kind: 'select',
        options: [
          'Low generation',
          'Inverter error / not starting',
          'Panel cleaning',
          'Wiring, MC4 or earthing',
          'Net-meter / DISCOM issue',
          'Annual maintenance (AMC)',
          'Other',
        ],
      },
    ],
  },
  electrical: {
    name: 'Electrical',
    fields: [
      {
        id: 'equipment',
        label: 'Equipment',
        kind: 'select',
        options: [
          'LT / HT panel',
          'APFC panel',
          'MCC / PCC panel',
          'DB / PDB',
          'DG set',
          'Transformer',
          'UPS / stabilizer',
          'Wiring & earthing',
        ],
      },
      {
        id: 'issue',
        label: 'Problem',
        kind: 'select',
        options: [
          'Breakdown / no power',
          'Frequent tripping',
          'Power factor penalty on bill',
          'Overheating / burning smell',
          'New installation',
          'Annual maintenance (AMC)',
          'Other',
        ],
      },
      {
        id: 'rating',
        label: 'Rating (kVA / A), if known',
        kind: 'input',
        placeholder: 'e.g. 125 kVA',
      },
    ],
  },
  electronics: {
    name: 'Electronics & Lighting',
    fields: [
      {
        id: 'item',
        label: 'Item',
        kind: 'select',
        options: [
          'LED street light',
          'High mast',
          'Flood light',
          'Solar street light',
          'Indoor panel / COB lights',
          'Charger / power supply',
        ],
      },
      { id: 'quantity', label: 'Quantity', kind: 'input', placeholder: 'e.g. 12' },
      {
        id: 'issue',
        label: 'Problem',
        kind: 'select',
        options: [
          'Not working',
          'Flickering',
          'Battery replacement (solar light)',
          'Driver replacement',
          'New installation',
          'Lighting AMC',
          'Other',
        ],
      },
    ],
  },
  bess: {
    name: 'Battery / BESS',
    fields: [
      { id: 'capacity', label: 'Battery capacity (kWh)', kind: 'input', placeholder: 'e.g. 10' },
      {
        id: 'chemistry',
        label: 'Battery type',
        kind: 'select',
        options: ['Lithium', 'Lead-acid', 'Not sure'],
      },
      {
        id: 'issue',
        label: 'Need',
        kind: 'select',
        options: [
          'Backup time too low',
          'Not charging',
          'BMS / inverter alarm',
          'Size a new battery',
          'Annual maintenance (AMC)',
          'Other',
        ],
      },
    ],
  },
  wind: {
    name: 'Wind / Hybrid',
    fields: [
      { id: 'systemSize', label: 'System size (kW)', kind: 'input', placeholder: 'e.g. 3' },
      {
        id: 'issue',
        label: 'Need',
        kind: 'select',
        options: [
          'Low output',
          'Noise / vibration',
          'Controller fault',
          'New solar–wind hybrid',
          'Annual maintenance (AMC)',
          'Other',
        ],
      },
    ],
  },
}

export const URGENCY = [
  'Normal (within 3 days)',
  'Urgent (within 24 hours)',
  'Emergency (system down)',
]

export const CUSTOMER_TYPE = [
  'New customer',
  'Existing Solvix customer',
  'Existing AMC customer',
]

/** SVX-261129-A4K2 — short enough to read out on a phone call. */
export function makeReference(prefix: string): string {
  const d = new Date()
  const date =
    String(d.getFullYear()).slice(2) +
    String(d.getMonth() + 1).padStart(2, '0') +
    String(d.getDate()).padStart(2, '0')
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `${prefix}-${date}-${rand}`
}
