import { cmsValue } from '@/lib/cms'
export type Field =
  | { id: string; label: string; kind: 'input'; placeholder: string }
  | { id: string; label: string; kind: 'select'; options: string[] }

export type ServiceKind = 'solar' | 'electrical' | 'electronics' | 'bess' | 'wind'

export function getSERVICE_FORMS(): Record<ServiceKind, { name: string; fields: Field[] }> { return {
  solar: {
    name: cmsValue("site.serviceRequest", "name_Solar", "Solar"),
    fields: [
      { id: 'systemSize', label: cmsValue("site.serviceRequest", "label_System_size_kW", "System size (kW)"), kind: 'input', placeholder: cmsValue("site.serviceRequest", "placeholder_eg_5", "e.g. 5") },
      { id: 'inverter', label: cmsValue("site.serviceRequest", "label_Inverter_brand", "Inverter brand"), kind: 'input', placeholder: cmsValue("site.serviceRequest", "placeholder_eg_Growatt_Solis", "e.g. Growatt, Solis") },
      {
        id: 'issue',
        label: cmsValue("site.serviceRequest", "label_Problem", "Problem"),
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
    name: cmsValue("site.serviceRequest", "name_Electrical", "Electrical"),
    fields: [
      {
        id: 'equipment',
        label: cmsValue("site.serviceRequest", "label_Equipment", "Equipment"),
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
        label: cmsValue("site.serviceRequest", "label_Problem", "Problem"),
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
        label: cmsValue("site.serviceRequest", "label_Rating_kVA_A_if_known", "Rating (kVA / A), if known"),
        kind: 'input',
        placeholder: cmsValue("site.serviceRequest", "placeholder_eg_125_kVA", "e.g. 125 kVA"),
      },
    ],
  },
  electronics: {
    name: cmsValue("site.serviceRequest", "name_Electronics_Lighting", "Electronics & Lighting"),
    fields: [
      {
        id: 'item',
        label: cmsValue("site.serviceRequest", "label_Item", "Item"),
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
      { id: 'quantity', label: cmsValue("site.serviceRequest", "label_Quantity", "Quantity"), kind: 'input', placeholder: cmsValue("site.serviceRequest", "placeholder_eg_12", "e.g. 12") },
      {
        id: 'issue',
        label: cmsValue("site.serviceRequest", "label_Problem", "Problem"),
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
    name: cmsValue("site.serviceRequest", "name_Battery_BESS", "Battery / BESS"),
    fields: [
      { id: 'capacity', label: cmsValue("site.serviceRequest", "label_Battery_capacity_kWh", "Battery capacity (kWh)"), kind: 'input', placeholder: cmsValue("site.serviceRequest", "placeholder_eg_10", "e.g. 10") },
      {
        id: 'chemistry',
        label: cmsValue("site.serviceRequest", "label_Battery_type", "Battery type"),
        kind: 'select',
        options: ['Lithium', 'Lead-acid', 'Not sure'],
      },
      {
        id: 'issue',
        label: cmsValue("site.serviceRequest", "label_Need", "Need"),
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
    name: cmsValue("site.serviceRequest", "name_Wind_Hybrid", "Wind / Hybrid"),
    fields: [
      { id: 'systemSize', label: cmsValue("site.serviceRequest", "label_System_size_kW", "System size (kW)"), kind: 'input', placeholder: cmsValue("site.serviceRequest", "placeholder_eg_3", "e.g. 3") },
      {
        id: 'issue',
        label: cmsValue("site.serviceRequest", "label_Need", "Need"),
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
