import type { ConnectionType } from '../types/configuration'

export interface ConnectionOption {
  id: ConnectionType
  label: string
  description: string
  /** Where this concept stands in the repository, stated plainly. */
  status: string
  statusTone: 'neutral' | 'warn'
}

/** Mirrors docs/PANEL_CONNECTION_TESTS.md. None of these mechanisms has been validated. */
export const CONNECTION_OPTIONS: ConnectionOption[] = [
  {
    id: 'magnetic_pins',
    label: 'Magnetic + alignment pins',
    description: 'Four magnet seats, locating pins and a seating ledge. Press in, pull out.',
    status: 'CAD test V1 · early pull force too weak',
    statusTone: 'neutral',
  },
  {
    id: 'battery_snap',
    label: 'Battery-cover snap',
    description: 'Two fixed hooks on one edge and a flexible release arm on the other.',
    status: 'CAD test V2 · cycle testing not recorded',
    statusTone: 'neutral',
  },
  {
    id: 'push_snap',
    label: 'Push-to-snap',
    description: 'Flexible clips on each edge engage when the panel is pressed straight in.',
    status: 'Concept only · not modelled in CAD',
    statusTone: 'warn',
  },
  {
    id: 'slide_lock',
    label: 'Slide-lock (experimental)',
    description: 'Four mushroom-head pins enter keyhole slots, then slide 2.4 mm to lock. Magnets assist.',
    status: 'CAD test V3 · open mesh issues',
    statusTone: 'warn',
  },
]

export function connectionOption(id: ConnectionType) {
  return CONNECTION_OPTIONS.find((o) => o.id === id) ?? CONNECTION_OPTIONS[0]
}
