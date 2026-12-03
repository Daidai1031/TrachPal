/**
 * Illustrative device catalogue for the prototype.
 *
 * Brand and model names are placeholders that help demonstrate the workflow.
 * Dimensions marked `source: 'gh-preset'` come from the "Tube model and diameter presets"
 * group in grasshopper/TrachPal_Full.ghx and have NOT been checked against manufacturer IFUs.
 */

export interface TrachModel {
  id: string
  label: string
  note: string
}

export interface TrachBrand {
  id: string
  label: string
  models: TrachModel[]
}

export const TRACH_SIZES = ['4.0', '4.5', '5.0', '6.0'] as const

/** Outer diameter and length used for display. From the V5.3 GH preset (Shiley 4.0/4.5/5.0 PEF, 6.0 PELF). */
export const TRACH_DISPLAY_DIMENSIONS: Record<string, { odMm: number; lengthMm: number }> = {
  '4.0': { odMm: 6.0, lengthMm: 41 },
  '4.5': { odMm: 6.7, lengthMm: 42 },
  '5.0': { odMm: 7.3, lengthMm: 44 },
  '6.0': { odMm: 8.5, lengthMm: 54 },
}

/** Preset names as they appear in the V5.3 GHX dropdown. */
export const TRACH_PRESET_LABEL: Record<string, string> = {
  '4.0': '4.0 PEF',
  '4.5': '4.5 PEF',
  '5.0': '5.0 PEF',
  '6.0': '6.0 PELF',
}

export const TRACH_BRANDS: TrachBrand[] = [
  {
    id: 'shiley',
    label: 'Shiley',
    models: [
      { id: 'pediatric', label: 'Pediatric, uncuffed', note: 'Matches the V5.3 GH preset list (Shiley 4.0 / 4.5 / 5.0 PEF, 6.0 PELF).' },
      { id: 'pediatric_long', label: 'Pediatric long, uncuffed', note: 'Placeholder entry; dimensions not modelled separately.' },
    ],
  },
  {
    id: 'bivona',
    label: 'Bivona',
    models: [
      { id: 'pediatric', label: 'Pediatric, uncuffed', note: 'Placeholder entry; uses GH preset dimensions for display.' },
      { id: 'flextend', label: 'FlexTend', note: 'Placeholder entry; uses GH preset dimensions for display.' },
    ],
  },
  {
    id: 'other',
    label: 'Other / to be specified',
    models: [{ id: 'unspecified', label: 'Unspecified model', note: 'Record the device with the clinical team.' }],
  },
]

export interface GtubeModel {
  id: string
  label: string
}

export interface GtubeBrand {
  id: string
  label: string
  models: GtubeModel[]
}

export const GTUBE_BRANDS: GtubeBrand[] = [
  {
    id: 'mic_key',
    label: 'AVANOS MIC-KEY',
    models: [{ id: 'low_profile_balloon', label: 'Low-profile balloon button' }],
  },
  {
    id: 'mini_one',
    label: 'AMT MiniONE',
    models: [
      { id: 'balloon_button', label: 'Balloon button' },
      { id: 'non_balloon', label: 'Non-balloon button' },
    ],
  },
  {
    id: 'other',
    label: 'Other / to be specified',
    models: [{ id: 'unspecified', label: 'Unspecified model' }],
  },
]

/** GH "G Tube Fr" slider: range 12–24, default 14. */
export const GTUBE_FR_RANGE = { min: 12, max: 24, step: 2 }
export const GTUBE_STOMA_LENGTHS_CM = [1.0, 1.2, 1.5, 1.7, 2.0] as const

export function trachBrand(id: string) {
  return TRACH_BRANDS.find((b) => b.id === id) ?? TRACH_BRANDS[0]
}

export function gtubeBrand(id: string) {
  return GTUBE_BRANDS.find((b) => b.id === id) ?? GTUBE_BRANDS[0]
}

export function trachLabel(t: { brandId: string; modelId: string; size: string }) {
  const brand = trachBrand(t.brandId)
  const model = brand.models.find((m) => m.id === t.modelId) ?? brand.models[0]
  return `${brand.label} ${model.label} · ${t.size}`
}

export function gtubeLabel(g: { brandId: string; modelId: string; sizeFr: number; stomaLengthCm: number }) {
  const brand = gtubeBrand(g.brandId)
  const model = brand.models.find((m) => m.id === g.modelId) ?? brand.models[0]
  return `${brand.label} ${model.label} · ${g.sizeFr} Fr × ${g.stomaLengthCm.toFixed(1)} cm`
}
