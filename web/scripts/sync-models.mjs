// Copies the reference meshes this prototype displays into public/models.
// Source files in ../models and ../tests are only read, never modified.
import { copyFileSync, existsSync, mkdirSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const out = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'models')

const files = {
  'torso_basic.stl': 'models/torso_basic.stl',
  // Legacy removable-panel demo samples.
  'trach_panel_v1_2.stl': 'tests/v1_model/V1.2_trach_panel.STL',
  'gtube_panel_v1_2.stl': 'tests/v1_model/V1.2_G_panel.STL',
  // V5.3 external-collar molds (trach 5.0 / 6.0 halves; 4.0 / 5.0 / 6.0 core pins; G12 / G14).
  'v53_trach_a_5.stl': 'models/mold_v5/mold_left_v5.3_5.stl',
  'v53_trach_b_5.stl': 'models/mold_v5/mold_right_v5.3_5.stl',
  'v53_trach_a_6.stl': 'models/mold_v5/mold_left_v5.3_6.stl',
  'v53_trach_b_6.stl': 'models/mold_v5/mold_right_v5.3_6.stl',
  'v5_trach_pin_4.stl': 'models/mold_v5/mold_pin_v5_4.stl',
  'v5_trach_pin_5.stl': 'models/mold_v5/mold_pin_v5_5.stl',
  'v5_trach_pin_6.stl': 'models/mold_v5/mold_pin_v5_6.stl',
  'v53_trach_funnel.stl': 'models/mold_v5/funnel_v5.3.stl',
  'v53_trach_bridge.stl': 'models/mold_v5/funnel_stand_v5.3.stl',
  'v53_g12_a.stl': 'models/mold_v5/G12_mold_left_v5.3.stl',
  'v53_g12_b.stl': 'models/mold_v5/G12_mold_right_v5.3.stl',
  'v5_g12_core.stl': 'models/mold_v5/G12_mold_pin_V5.stl',
  'v53_g14_a.stl': 'models/mold_v5/G14_mold_left_v5.3.stl',
  'v53_g14_b.stl': 'models/mold_v5/G14_mold_right_v5.3.stl',
  'v5_g14_core.stl': 'models/mold_v5/G14_mold_pin_V5.stl',
  'v53_g_funnel.stl': 'models/mold_v5/G_funnel_v5.3.stl',
  'v53_g_bridge.stl': 'models/mold_v5/G_funnel_stand_v5.3.stl',
  // GHX-exported torso pieces (scale 1.0, chest depth 0.88) offered as demo downloads.
  'torsov4_2pieces_upper_0.88d.stl': 'models/torso_v4/torsov4_2pieces_upper_0.88d.stl',
  'torsov4_2pieces_lower_0.88d.stl': 'models/torso_v4/torsov4_2pieces_lower_0.88d.stl',
  'torsov4_3pieces_front_0.88d.stl': 'models/torso_v4/torsov4_3pieces_front_0.88d.stl',
  'torsov4_3pieces_back_0.88d.stl': 'models/torso_v4/torsov4_3pieces_back_0.88d.stl',
  'torso_scale_0.9_chest0.88.stl': 'models/torso_scale_0.9_chest0.88.stl',
}

mkdirSync(out, { recursive: true })
let missing = 0
for (const [name, rel] of Object.entries(files)) {
  const src = join(root, rel)
  if (!existsSync(src)) {
    console.warn(`[sync-models] missing ${rel}`)
    missing++
    continue
  }
  const dest = join(out, name)
  if (existsSync(dest) && statSync(dest).size === statSync(src).size) continue
  copyFileSync(src, dest)
  console.log(`[sync-models] ${rel} -> public/models/${name}`)
}
if (missing) console.warn(`[sync-models] ${missing} file(s) missing; the viewer will fall back where it can.`)
