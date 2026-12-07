import type { Configuration } from '../types/configuration'

/**
 * Pre-generated demo files. They were exported once from the GHX definitions in grasshopper/ and are NOT
 * regenerated from the current configuration. Files live in public/models (copied by scripts/sync-models.mjs).
 */
export interface DemoFile {
  /** Served name in public/models. */
  src: string
  /** Name offered to the user on download. */
  name: string
  label: string
}

export interface DemoPackage {
  id: string
  title: string
  detail: string
  files: DemoFile[]
  /** True when this package was generated with settings equal to the current configuration. */
  matches?: (c: Configuration) => boolean
}

const torsoIs = (c: Configuration, scale: number, depth: number) =>
  c.torso.source === 'demo' &&
  Math.abs(c.torso.overallScale - scale) < 0.005 &&
  Math.abs(c.torso.chestDepthScale - depth) < 0.005

const lower: DemoFile = { src: 'torsov4_2pieces_lower_0.88d.stl', name: 'torso_v4_lower_scale1.0_depth0.88.stl', label: 'Lower torso' }

export const DEMO_PACKAGES: DemoPackage[] = [
  {
    id: 'torso-2',
    title: 'Torso · 2 pieces · default (scale 1.00, depth 0.88)',
    detail: 'TrachPal_Torso_V4.ghx export.',
    matches: (c) => c.fabrication.scope === 'full' && c.fabrication.pieces === 2 && torsoIs(c, 1, 0.88),
    files: [
      { src: 'torsov4_2pieces_upper_0.88d.stl', name: 'torso_v4_upper_scale1.0_depth0.88.stl', label: 'Upper torso' },
      lower,
    ],
  },
  {
    id: 'torso-3',
    title: 'Torso · 3 pieces · default (scale 1.00, depth 0.88)',
    detail: 'TrachPal_Torso_V4_3Pieces.ghx export. The lower torso is the same file as in the 2-piece set.',
    matches: (c) => c.fabrication.scope === 'full' && c.fabrication.pieces === 3 && torsoIs(c, 1, 0.88),
    files: [
      { src: 'torsov4_3pieces_front_0.88d.stl', name: 'torso_v4_upper_front_scale1.0_depth0.88.stl', label: 'Upper front shell' },
      { src: 'torsov4_3pieces_back_0.88d.stl', name: 'torso_v4_upper_back_scale1.0_depth0.88.stl', label: 'Upper back shell' },
      lower,
    ],
  },
  {
    id: 'torso-scaled',
    title: 'Torso · uncut · scale 0.90, depth 0.88',
    detail: 'Whole scaled torso only. Not split, no latches.',
    matches: (c) => c.fabrication.scope === 'full' && c.fabrication.pieces === 1 && torsoIs(c, 0.9, 0.88),
    files: [{ src: 'torso_scale_0.9_chest0.88.stl', name: 'torso_scale0.9_depth0.88_uncut.stl', label: 'Scaled torso' }],
  },
  {
    id: 'mold-trach-5',
    title: 'Trach molds · V5.3 · size 5.0',
    detail: 'External-collar mold set. Molds keep fixed mm and do not scale with the torso.',
    matches: (c) => c.fabrication.includeMolds && c.trachTube.size === '5.0',
    files: [
      { src: 'v53_trach_a_5.stl', name: 'trach_mold_a_v5.3_5.stl', label: 'Mold A' },
      { src: 'v53_trach_b_5.stl', name: 'trach_mold_b_v5.3_5.stl', label: 'Mold B' },
      { src: 'v5_trach_pin_5.stl', name: 'trach_core_pin_5.stl', label: 'Core pin' },
      { src: 'v53_trach_funnel.stl', name: 'trach_funnel_v5.3.stl', label: 'Funnel' },
      { src: 'v53_trach_bridge.stl', name: 'trach_funnel_bridge_v5.3.stl', label: 'Funnel bridge' },
    ],
  },
  {
    id: 'mold-trach-6',
    title: 'Trach molds · V5.3 · size 6.0',
    detail: 'External-collar mold set.',
    matches: (c) => c.fabrication.includeMolds && c.trachTube.size === '6.0',
    files: [
      { src: 'v53_trach_a_6.stl', name: 'trach_mold_a_v5.3_6.stl', label: 'Mold A' },
      { src: 'v53_trach_b_6.stl', name: 'trach_mold_b_v5.3_6.stl', label: 'Mold B' },
      { src: 'v5_trach_pin_6.stl', name: 'trach_core_pin_6.stl', label: 'Core pin' },
      { src: 'v53_trach_funnel.stl', name: 'trach_funnel_v5.3.stl', label: 'Funnel' },
      { src: 'v53_trach_bridge.stl', name: 'trach_funnel_bridge_v5.3.stl', label: 'Funnel bridge' },
    ],
  },
  ...([12, 14] as const).map(
    (fr): DemoPackage => ({
      id: `mold-g-${fr}`,
      title: `G-tube molds · V5.3 · ${fr} Fr`,
      detail: 'External-collar mold set.',
      matches: (c) => c.fabrication.includeMolds && c.trainingModule === 'trach_gtube' && c.gtube.sizeFr === fr,
      files: [
        { src: `v53_g${fr}_a.stl`, name: `g${fr}_mold_a_v5.3.stl`, label: 'Mold A' },
        { src: `v53_g${fr}_b.stl`, name: `g${fr}_mold_b_v5.3.stl`, label: 'Mold B' },
        { src: `v5_g${fr}_core.stl`, name: `g${fr}_core_pin.stl`, label: 'Removable core' },
        { src: 'v53_g_funnel.stl', name: 'g_funnel_v5.3.stl', label: 'Funnel' },
        { src: 'v53_g_bridge.stl', name: 'g_funnel_bridge_v5.3.stl', label: 'Funnel bridge' },
      ],
    }),
  ),
]
