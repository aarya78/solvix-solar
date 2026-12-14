import { z } from "zod";
import { toolLabels, toolText } from "./config-text.js";

export type InputField = {
  label: string;
  unit: string;
  help: string;
  min: number;
  max: number;
  step: number;
  integer?: boolean;
  labelKey?: string;
};
export type ToolOption = { value: string; label: string; behavior: string };
const numberField = (
  label: string,
  unit: string,
  min: number,
  max: number,
  step = 1,
  help = "",
  labelKey?: string,
): InputField => ({
  label,
  unit,
  min,
  max,
  step,
  help:
    help || `Enter ${label.toLowerCase()} in ${unit || "the displayed units"}.`,
  ...(labelKey ? { labelKey } : {}),
});
const option = (
  value: string,
  label: string,
  behavior = value,
): ToolOption => ({ value, label, behavior });
const commonFields = {
  bill: numberField(
    "Average monthly electricity bill",
    "INR/month",
    500,
    500000,
    500,
  ),
  tariff: numberField("Electricity tariff per unit", "INR/kWh", 3, 12, 0.5),
};
export const solarConfig = {
  schemaVersion: 1,
  parameters: {
    generationPerKwMonth: 120,
    roofM2PerKw: 9.29,
    groundM2PerKw: 16.19,
    roofSqftPerKw: 100,
    co2KgPerKwh: 0.71,
    billMinKw: 1,
    billRoundingFactor: 2,
    smallArrayLimit: 10,
    mediumArrayLimit: 1000,
    largeArrayStep: 10,
    homeBatteryMinimum: 2.5,
    homeBatteryStep: 2.5,
    homeBatteryPerKw: 1.67,
    usableBatteryFraction: 0.9,
    businessStorageFraction: 0.3,
    batteryLargeThreshold: 500,
    batterySmallStep: 5,
    batteryLargeStep: 50,
    batteryMinimum: 5,
    storageHours: 2,
    daysPerMonth: 30,
  },
  subsidySlabs: [
    { fromKw: 0, toKw: 2, perKw: 30000 },
    { fromKw: 2, toKw: 3, perKw: 18000 },
  ],
  centralCap: 78000,
  states: [
    { code: "CG", name: "Chhattisgarh", perKw: 15000, cap: 30000, tariff: 6.5 },
    {
      code: "UP",
      name: "Uttar Pradesh",
      perKw: 15000,
      cap: 30000,
      tariff: 6.5,
    },
    {
      code: "OT",
      name: "Other state (central subsidy only)",
      perKw: 0,
      cap: 0,
      tariff: 6.5,
    },
  ],
  areaUnits: [
    { value: "acre", label: "Acre", m2: 4046.86 },
    { value: "hectare", label: "Hectare", m2: 10000 },
    { value: "sqft", label: "Sq ft", m2: 0.092903 },
    { value: "sqm", label: "Sq m", m2: 1 },
    { value: "dismil", label: "Decimal (dismil)", m2: 40.4686 },
  ],
  options: {
    mode: [option("bill", "Monthly bill"), option("land", "Land / roof area")],
    propertyType: [
      option("home", "Residential"),
      option("biz", "Commercial / Industrial"),
    ],
    mount: [
      option("roof", "Rooftop"),
      option("ground", "Ground-mounted (open land)"),
    ],
  },
  defaults: {
    mode: "bill",
    propertyType: "home",
    mount: "ground",
    bill: 3000,
    tariff: 6.5,
    area: 1,
    unit: "acre",
    stateCode: "CG",
    includeBess: true,
  },
  fields: {
    ...commonFields,
    area: numberField(
      "Available area",
      "selected area unit",
      0.000001,
      10000000,
      0.1,
    ),
  },
  labels: toolLabels.solar,
  text: toolText.solar,
};
export const windConfig = {
  schemaVersion: 1,
  parameters: {
    capacityFactorCap: 0.33,
    cubeCoefficient: 0.001,
    windExponent: 3,
    hoursPerMonth: 720,
    rotorWattsPerM2: 285,
    solarUnitsPerKwMonth: 120,
    lowWindThreshold: 4.5,
    goodWindThreshold: 5.5,
    homeStorageFraction: 0.4,
    businessStorageFraction: 0.3,
    homeBatteryMinimum: 2.5,
    homeBatteryStep: 2.5,
    usableBatteryFraction: 0.9,
    batteryLargeThreshold: 500,
    batterySmallStep: 5,
    batteryLargeStep: 50,
    batteryMinimum: 5,
    storageHours: 2,
    daysPerMonth: 30,
  },
  turbineSizes: {
    home: [1, 2, 3, 5, 10, 20],
    biz: [10, 20, 30, 50, 100, 250, 500, 1000],
  },
  hubHeights: [
    { maxKw: 10, label: "12–18 m" },
    { maxKw: 100, label: "20–30 m" },
    { maxKw: 1000000000, label: "40–60 m" },
  ],
  options: {
    propertyType: solarConfig.options.propertyType,
    mode: [option("bill", "Monthly bill"), option("size", "Turbine size")],
  },
  defaults: {
    propertyType: "home",
    mode: "bill",
    bill: 3000,
    size: 3,
    speed: 4.5,
    tariff: 6.5,
    includeBess: true,
  },
  fields: {
    ...commonFields,
    size: numberField("Turbine size", "kW", 0.1, 10000, 0.5),
    speed: numberField(
      "Average wind speed at hub height",
      "m/s",
      3,
      9,
      0.5,
      "Most of Chhattisgarh: about 3.5–4.5 m/s at 20 m. Open hilltops and coasts: 6 m/s and above. We measure your site before final design.",
    ),
  },
  labels: toolLabels.wind,
  text: toolText.wind,
};
export const batteryConfig = {
  schemaVersion: 1,
  parameters: {
    ageingMargin: 1.15,
    loadSurgeFactor: 1.25,
    refillSunHours: 5.5,
    pcsSmallLimit: 20,
    pcsStep: 5,
    lowVoltageLimit: 15,
    mediumVoltageLimit: 250,
    lowVoltage: 48,
    mediumVoltage: 512,
    highVoltage: 768,
    leadModuleKwh: 2.4,
    smallLithiumLimit: 60,
    smallLithiumModuleKwh: 5.12,
    mediumLithiumLimit: 3000,
    mediumLithiumModuleKwh: 215,
    largeLithiumModuleKwh: 5000,
    capacityFactorCap: 0.33,
    cubeCoefficient: 0.001,
    windExponent: 3,
    solarUnitsPerKwDay: 4,
    solarRoundLimit: 10,
    solarLargeStep: 5,
    solarRoundingFactor: 2,
    solarMinimum: 1,
    largeWindThreshold: 1000,
    mediumTurbineKw: 100,
    largeTurbineKw: 500,
    solarSurplusFactor: 0.67,
    sunnyDayHours: 6.5,
    lowWindThreshold: 4.5,
    roofSqftPerKw: 100,
    groundAcresPerMw: 4,
    rotorWattsPerM2: 285,
  },
  chemistries: [
    {
      value: "lfp",
      label: "Lithium (LFP)",
      behavior: "lfp",
      dod: 0.9,
      eff: 0.9,
      life: "10–15 yrs",
      cycles: "~6,000 cycles",
      cMax: 0.5,
    },
    {
      value: "la",
      label: "Lead-acid",
      behavior: "la",
      dod: 0.5,
      eff: 0.85,
      life: "3–5 yrs",
      cycles: "~1,200 cycles",
      cMax: 0.15,
    },
  ],
  smallTurbines: [1, 2, 3, 5, 10, 20],
  hubHeights: windConfig.hubHeights,
  options: {
    source: [
      option("solar", "Solar"),
      option("wind", "Wind"),
      option("hybrid", "Solar + Wind"),
    ],
  },
  defaults: {
    load: 100,
    hours: 8,
    loadPct: 100,
    daytimeHours: 8,
    source: "solar",
    windSpeed: 5,
    windShare: 30,
    chemistry: "lfp",
  },
  fields: {
    load: numberField("Load to back up", "kW", 0.1, 1000000, 0.1),
    hours: numberField("Backup needed", "hours", 0.5, 24, 0.5),
    loadPct: numberField(
      "Average load during backup",
      "%",
      30,
      100,
      5,
      "Most sites don't run every machine at full load. 60–80% is typical; use 100% for a fixed load.",
    ),
    daytimeHours: numberField(
      "Hours the same load also runs in daytime (on the plant)",
      "hours",
      0,
      12,
      1,
      "Set 0 if the plant should only charge the battery.",
    ),
    windSpeed: numberField("Average wind speed at site", "m/s", 3, 9, 0.5),
    windShare: numberField(
      "Share of energy from wind",
      "%",
      10,
      90,
      5,
      "Solar covers the rest. Wind's night and monsoon output means a hybrid needs less of each.",
    ),
  },
  labels: toolLabels.battery,
  text: toolText.battery,
};
export const panelConfig = {
  schemaVersion: 1,
  parameters: {
    flangeMm: 25,
    glandWidthClearanceMm: 100,
    glandDepthClearanceMm: 60,
    glandCutoutClearanceMm: 40,
    plateClearanceMm: 100,
    plateFlangeMm: 40,
    baseDevelopedMm: 150,
    motorThreePhaseAmpsPerHp: 1.4,
    motorSinglePhaseAmpsPerHp: 5,
    motorStartFactor: 1.25,
    maxBusbarRuns: 4,
    mcbMaxAmps: 63,
    mccbMaxAmps: 630,
    acbDepthMm: 400,
    largeDepthThresholdAmps: 250,
    largeDepthMm: 250,
    mccbDepthMm: 200,
    smallDepthMm: 150,
    usualThicknessMin: 0.8,
    usualThicknessMax: 4,
    wallHeightWarningMm: 1400,
    smallDimensionWarningMm: 200,
    wastageWarningMin: 1,
    wastageWarningMax: 2,
    diversityWarningMin: 0.4,
    diversityWarningMax: 1,
    profitWarningPct: 60,
  },
  standardRatings: [
    6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 320, 400,
    500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3200, 4000,
  ],
  gstSlabs: [18, 12, 5, 28],
  busbarMaterials: [
    {
      value: "al",
      label: "Aluminium",
      abbreviation: "Al",
      currentDensity: 0.8,
      massDensity: 2.7,
      sections: [
        { width: 20, thickness: 5 },
        { width: 25, thickness: 5 },
        { width: 25, thickness: 10 },
        { width: 30, thickness: 10 },
        { width: 40, thickness: 10 },
        { width: 50, thickness: 10 },
        { width: 60, thickness: 10 },
        { width: 80, thickness: 10 },
        { width: 100, thickness: 10 },
      ],
    },
    {
      value: "cu",
      label: "Copper",
      abbreviation: "Cu",
      currentDensity: 1.6,
      massDensity: 8.9,
      sections: [
        { width: 15, thickness: 3 },
        { width: 20, thickness: 3 },
        { width: 20, thickness: 5 },
        { width: 25, thickness: 5 },
        { width: 25, thickness: 10 },
        { width: 30, thickness: 10 },
        { width: 40, thickness: 10 },
        { width: 50, thickness: 10 },
        { width: 60, thickness: 10 },
        { width: 80, thickness: 10 },
        { width: 100, thickness: 10 },
      ],
    },
  ],
  enclosureMaterials: [
    { value: "crca", label: "CRCA steel", density: 7.85 },
    { value: "ss", label: "Stainless steel", density: 7.85 },
  ],
  mounts: [option("wall", "Wall-mounted"), option("floor", "Floor-standing")],
  finishes: [option("powder", "Powder coated"), option("plain", "Unfinished")],
  standardFeatures: [
    {
      value: "ip54",
      label: "IP54 protection",
      description: "Ingress-protection specification",
    },
    {
      value: "outdoor",
      label: "Outdoor canopy",
      description: "Weather protection canopy",
    },
  ],
  options: {
    material: [option("al", "Aluminium"), option("cu", "Copper")],
    mount: [option("wall", "Wall-mounted"), option("floor", "Floor-standing")],
    "feeders.type": [
      option("MCB", "MCB"),
      option("MCCB", "MCCB"),
      option("Motor", "Motor"),
    ],
    "feeders.poles": ["SP", "DP", "TP", "TPN", "FP"].map((value) =>
      option(value, value),
    ),
  },
  defaults: {
    name: "",
    qty: 1,
    H: 0,
    W: 0,
    D: 0,
    t: 1.6,
    doors: 1,
    mount: "wall",
    wastage: 1.3,
    fabRate: 0,
    diversity: 0.7,
    material: "al",
    feeders: [] as {
      type: string;
      poles: string;
      rating: number;
      qty: number;
    }[],
    costs: { busbar: 0, wiring: 0, switchgear: 0, accessories: 0, labour: 0 },
    profitPct: 15,
    gstPct: 18,
  },
  fields: {
    qty: numberField("Quantity", "panels", 1, 10000),
    H: numberField("Height", "mm", 0.1, 20000),
    W: numberField("Width", "mm", 0.1, 20000),
    D: numberField("Depth", "mm", 0.1, 20000),
    t: numberField("Sheet thickness", "mm", 0.1, 50, 0.1),
    doors: numberField("Doors", "doors", 1, 20),
    wastage: numberField("Wastage factor", "multiplier", 1, 5, 0.1),
    fabRate: numberField("Fabrication rate", "INR/kg", 0, 1e9, 0.1),
    diversity: numberField("Diversity", "fraction", 0.01, 1, 0.05),
    profitPct: numberField("Profit markup", "%", 0, 100, 0.1),
    gstPct: numberField("GST", "%", 0, 100, 0.1),
  },
  labels: toolLabels.panel,
  text: toolText.panel,
};
export const advancedConfig = {
  schemaVersion: 1,
  parameters: {
    steelDensity: 7.85,
    alCurrentDensity: 0.8,
    cuCurrentDensity: 1.6,
    alMassDensity: 2.7,
    cuMassDensity: 8.9,
    busbarRuns: 3,
    wireMetresPerWay: 2.5,
    floorBaseCost: 2400,
    fallbackIncomer: 1000,
  },
  standardRatings: [63, 100, 125, 160, 200, 250, 400, 630, 800],
  defaults: {
    qty: 32,
    h: 1200,
    w: 800,
    d: 300,
    diversity: 0.7,
    wastage: 1.3,
    tBody: 1.6,
    tDoor: 1.6,
    tPlate: 2,
    tGland: 2,
    busMat: "al",
    rFab: 180,
    rPc: 90,
    rCnc: 600,
    rBus: 320,
    rWire: 9,
    rCtl: 400,
    rAcc: 1200,
    rLab: 1800,
    rTest: 300,
    mounting: "wall",
    swBy: "cust",
    rSw: 0,
    swMargin: 2.5,
    profit: 20,
    gst: 18,
    feeders: [
      { id: 1, type: "MCB", poles: "1P", rating: 16, qty: 6 },
      { id: 2, type: "MCB", poles: "2P", rating: 32, qty: 3 },
      { id: 3, type: "MCCB", poles: "4P", rating: 100, qty: 1 },
      { id: 4, type: "Socket", poles: "3P", rating: 63, qty: 2 },
    ],
    extras: [{ id: 1, label: "Transport to site", amount: 18000 }],
  },
  options: {
    mounting: panelConfig.mounts,
    busMat: panelConfig.options.material,
    swBy: [option("cust", "Customer (excluded)"), option("us", "Our firm")],
    panelType: panelConfig.standardFeatures.map((row) =>
      option(row.value, row.label),
    ),
    "feeders.type": [
      "MCB",
      "MCCB",
      "RCBO",
      "Motor (DOL)",
      "Motor (S/D)",
      "Socket",
    ].map((value) => option(value, value)),
    "feeders.poles": ["1P", "2P", "3P", "4P"].map((value) =>
      option(value, value),
    ),
  },
  panelTypes: ["SPDB", "PDB", "MLDB", "MCC", "PCC", "APFC", "ACDB", "DCDB"],
  fields: Object.fromEntries(
    Object.entries({
      qty: 32,
      h: 1200,
      w: 800,
      d: 300,
      diversity: 0.7,
      wastage: 1.3,
      tBody: 1.6,
      tDoor: 1.6,
      tPlate: 2,
      tGland: 2,
      rFab: 180,
      rPc: 90,
      rCnc: 600,
      rBus: 320,
      rWire: 9,
      rCtl: 400,
      rAcc: 1200,
      rLab: 1800,
      rTest: 300,
      rSw: 0,
      swMargin: 2.5,
      profit: 20,
      gst: 18,
    }).map(([key]) => [
      key,
      numberField(
        key,
        /^(h|w|d|tBody|tDoor|tPlate|tGland)$/.test(key)
          ? "mm"
          : /profit|gst|Margin/.test(key)
            ? "%"
            : /^[rR]/.test(key)
              ? "INR"
              : "",
        0,
        1e9,
        0.1,
      ),
    ]),
  ),
  labels: toolLabels.panelAdvanced,
  text: toolText.panelAdvanced,
};
export const privatePanelSettings = {
  schemaVersion: 1,
  categories: [
    "Distribution",
    "Motor control",
    "Power factor correction",
    "Other",
  ],
  rateDefaults: {
    qty: 1,
    H: 800,
    W: 600,
    D: 250,
    t: 1.6,
    doors: 1,
    wastage: 1.3,
    fabRate: 180,
    diversity: 0.7,
    sheetRate: 0,
    finishRate: 0,
    profitPct: 15,
    gstPct: 18,
    costs: {
      busbar: 4500,
      wiring: 2200,
      switchgear: 0,
      accessories: 1500,
      labour: 2500,
    },
  },
  featureRates: [
    { id: "ip54", unitCost: 0 },
    { id: "outdoor", unitCost: 0 },
  ],
  notes: "Internal defaults. Never sent to the public website.",
};
/* Panel Designer (public page) formula numbers and default rates.
   The page's calculation is fixed in code; these numbers are what the admin
   can change, and the page reads them from the published CMS block. */
export const panelDesignerConfig = {
  schemaVersion: 1,
  parameters: {
    steelDensity: 7.85,
    busbarDensityAl: 0.8,
    busbarDensityCu: 1.6,
    busbarWeightFactorAl: 2.7,
    busbarWeightFactorCu: 8.9,
    busbarPhases: 3,
    wireLengthPerWayM: 2.5,
    floorBaseCost: 2400,
    incomerFallbackA: 1000,
  },
  incomerRatingsA: [63, 100, 125, 160, 200, 250, 400, 630, 800],
  rates: {
    fabRate: 180,
    paintRate: 90,
    cncRate: 600,
    busbarRate: 320,
    wiringRate: 9,
    controlRate: 400,
    accessoriesRate: 1200,
    labourRate: 1800,
    testingRate: 300,
    switchgearRate: 0,
    switchgearMarginPct: 2.5,
    profitPct: 20,
    gstPct: 18,
  },
  formulaNotes: {
    sheetArea: "Sheet area (m²) = (2·H·D + 2·W·D + H·W) / 1e6 × wastage",
    steelWeight: "Steel (kg) = area (m²) × thickness (mm) × steelDensity for body, door, plate and gland plate",
    busbarWeight: "Busbar (kg) = incomer ÷ busbar density ÷ 1000 × W ÷ 1000 × phases × busbar weight factor",
    fabrication: "Fabrication = steel (kg) × fabRate; paint = area × paintRate",
    wiring: "Wiring = ways × wire length per way (m) × wiringRate",
    sellingPrice: "Selling price = cost × (1 + profit %); with GST = selling price × (1 + GST %)",
    incomer: "Incomer = smallest standard rating in incomerRatingsA at or above the diversified design load, otherwise incomerFallbackA",
  },
  notes: "Panel Designer page formulas. Changes take effect after this block is published.",
};

export const toolDefaults = {
  solar: solarConfig,
  wind: windConfig,
  battery: batteryConfig,
  panel: panelConfig,
  panelAdvanced: advancedConfig,
};
export type ToolKind = keyof typeof toolDefaults;
export type SolarConfig = typeof solarConfig;
export type WindConfig = typeof windConfig;
export type BatteryConfig = typeof batteryConfig;
export type PanelConfig = typeof panelConfig;
export type AdvancedConfig = typeof advancedConfig;
export type PanelDesignerConfig = typeof panelDesignerConfig;
export type ToolConfigs = typeof toolDefaults;
export const toolKinds = Object.keys(toolDefaults) as ToolKind[];
export const toolContentDefaults = {
  "calculator.solar.config": solarConfig,
  "calculator.wind.config": windConfig,
  "calculator.battery.config": batteryConfig,
  "calculator.panel.config": panelConfig,
  "calculator.panelAdvanced.config": advancedConfig,
  "panel.settings": privatePanelSettings,
  "calculator.panelDesigner.config": panelDesignerConfig,
};
export function renderText(
  text: string | undefined,
  values: unknown[] = [],
): string {
  return (text ?? "").replace(/\{(\d+)\}/g, (_, index: string) =>
    String(values[Number(index)] ?? ""),
  );
}
export const behavior = (options: ToolOption[], value: string) =>
  options.find((option) => option.value === value)?.behavior ?? value;
export const configKey = (kind: ToolKind) =>
  `calculator.${kind}.config` as keyof typeof toolContentDefaults;

// Strict default-derived shapes plus semantic checks. Lists remain editable/reorderable.
function shape(value: unknown, key = ""): z.ZodType {
  if (typeof value === "number") return z.number().finite().min(0).max(1e12);
  if (typeof value === "boolean") return z.boolean();
  if (typeof value === "string") return z.string().max(12000);
  if (Array.isArray(value))
    return z
      .array(
        shape(
          value[0] ??
            (key === "feeders"
              ? { type: "MCB", poles: "TPN", rating: 32, qty: 1 }
              : ""),
        ),
      )
      .max(200);
  if (value && typeof value === "object")
    return z
      .object(
        Object.fromEntries(
          Object.entries(value).map(([key, val]) => [key, shape(val, key)]),
        ),
      )
      .strict();
  return z.never();
}
function semantic(config: unknown, base: unknown): boolean {
  if (typeof config === "string" && typeof base === "string") {
    const tokens: string[] = [...(base.match(/\{\d+\}/g) ?? [])];
    return (
      tokens.every((token) => config.includes(token)) &&
      (config.match(/\{\d+\}/g) ?? []).every((token) => tokens.includes(token))
    );
  }
  if (Array.isArray(config) && Array.isArray(base)) {
    if (base.length && !config.length) return false;
    const ids = config.flatMap((item) =>
      item &&
      typeof item === "object" &&
      ("value" in item || "code" in item || "id" in item)
        ? [item.value ?? item.code ?? item.id]
        : [],
    );
    return (
      new Set(ids).size === ids.length &&
      config.every((item) => semantic(item, base[0]))
    );
  }
  if (config && typeof config === "object" && base && typeof base === "object")
    return Object.entries(config).every(([key, value]) =>
      semantic(value, (base as Record<string, unknown>)[key]),
    );
  return true;
}
export const toolSchemas = Object.fromEntries(
  Object.entries(toolContentDefaults).map(([key, base]) => [
    key,
    shape(base)
      .refine(
        (value) => semantic(value, base),
        "Keep required rows, unique IDs and template placeholders.",
      )
      .superRefine((value, ctx) => {
        const c = value as typeof solarConfig;
        const issue = (message: string) =>
          ctx.addIssue({ code: "custom", message });
        if (c.schemaVersion !== 1)
          issue("Unsupported configuration schema version.");
        if (c.parameters)
          for (const [name, number] of Object.entries(c.parameters))
            if (!(number >= 0.000001))
              issue(`${name} must be at least 0.000001.`);
        if (c.parameters && "maxBusbarRuns" in c.parameters) {
          const runs = (c.parameters as Record<string, number>).maxBusbarRuns!;
          if (!Number.isInteger(runs) || runs > 16)
            issue("Busbars support 1–16 parallel runs.");
        }
        if (
          c.parameters &&
          "windExponent" in c.parameters &&
          (c.parameters as Record<string, number>).windExponent! > 10
        )
          issue("Wind exponent must be at most 10.");
        if (c.fields)
          for (const [name, f] of Object.entries(c.fields))
            if (f.min > f.max || f.max > 1e9 || !(f.step > 0))
              issue(`${name}: check min/max/step bounds.`);
        if ("chemistries" in c)
          for (const row of (c as unknown as BatteryConfig).chemistries)
            if (
              !(
                row.dod > 0 &&
                row.dod <= 1 &&
                row.eff > 0 &&
                row.eff <= 1 &&
                row.cMax > 0 &&
                row.cMax <= 5
              ) ||
              !["lfp", "la"].includes(row.behavior)
            )
              issue(
                "Check chemistry efficiency, depth of discharge and charge rate.",
              );
        if ("subsidySlabs" in c) {
          const slabs = [...c.subsidySlabs].sort((a, b) => a.fromKw - b.fromKw);
          if (
            slabs.some(
              (s, index) =>
                s.toKw <= s.fromKw ||
                (index > 0 && s.fromKw < slabs[index - 1]!.toKw),
            )
          )
            issue("Subsidy slabs must have positive non-overlapping ranges.");
          if (
            !c.states.some((s) => s.code === c.defaults.stateCode) ||
            !c.areaUnits.some((s) => s.value === c.defaults.unit) ||
            c.areaUnits.some((s) => s.m2 <= 0)
          )
            issue(
              "Default state/area unit and conversion factors must be valid.",
            );
        }
        if ("turbineSizes" in c) {
          const w = c as unknown as WindConfig;
          if (
            Object.values(w.turbineSizes).some(
              (rows) => !rows.length || rows.some((n) => n <= 0),
            )
          )
            issue("Turbine sizes must be positive.");
          if (w.parameters.goodWindThreshold <= w.parameters.lowWindThreshold)
            issue("Good-wind threshold must exceed the low-wind threshold.");
        }
        if (
          c.parameters &&
          "capacityFactorCap" in c.parameters &&
          (c.parameters as Record<string, number>).capacityFactorCap! > 1
        )
          issue("Capacity factor cannot exceed 1.");
        if (c.options)
          for (const [field, rows] of Object.entries(c.options)) {
            const allowed = (base as typeof solarConfig).options[
              field as keyof typeof solarConfig.options
            ];
            if (
              allowed &&
              rows.some(
                (row) => !allowed.some((a) => a.behavior === row.behavior),
              )
            )
              issue(`Unsupported calculation behaviour for ${field}.`);
            const def = (c.defaults as Record<string, unknown>)[field];
            if (
              typeof def === "string" &&
              !rows.some((row) => row.value === def)
            )
              issue(`Default ${field} must refer to an enabled option.`);
          }
      }),
  ]),
) as Record<keyof typeof toolContentDefaults, z.ZodType>;
export function resolveToolConfig<K extends ToolKind>(
  kind: K,
  value: unknown,
): ToolConfigs[K] {
  const parsed = toolSchemas[configKey(kind)].safeParse(value);
  return (parsed.success ? parsed.data : toolDefaults[kind]) as ToolConfigs[K];
}
