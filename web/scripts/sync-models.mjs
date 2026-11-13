// Copies the reference meshes this prototype displays into public/models.
// Source files in ../models and ../tests are only read, never modified.
import { copyFileSync, existsSync, mkdirSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const out = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'models')

const files = {
  'torso_basic.stl': 'models/torso_basic.stl',
  'trach_panel_v1_2.stl': 'tests/v1_model/V1.2_trach_panel.STL',
  'gtube_panel_v1_2.stl': 'tests/v1_model/V1.2_G_panel.STL',
  'mold_trach_left.stl': 'models/mold_v4/left part_05+funnel4.0+tapered.stl',
  'mold_trach_right.stl': 'models/mold_v4/right part_05+funnel4.0+tapered.stl',
  'mold_funnel.stl': 'models/mold_v4/funnel 4.0.stl',
  'mold_gtube_left.stl': 'models/mold_v4/Gtube_left part2.0.stl',
  'mold_gtube_right.stl': 'models/mold_v4/Gtube_right part2.0.stl',
  'mold_gtube_core.stl': 'models/mold_v4/Gtube_core2.0.stl',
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
