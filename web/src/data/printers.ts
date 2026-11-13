import type { FabMethod } from '../types/configuration'

/** Demo printer fleet. None of these are connected; status and queues are placeholders. */
export interface Printer {
  id: string
  name: string
  location: string
  technology: FabMethod
  status: 'idle' | 'busy' | 'offline'
  queue: number
  buildVolumeMm: [number, number, number]
  materials: string[]
}

export const PRINTERS: Printer[] = [
  {
    id: 'x1c-a',
    name: 'Bambu Lab X1 Carbon',
    location: 'Bench A',
    technology: 'fdm',
    status: 'idle',
    queue: 0,
    buildVolumeMm: [256, 256, 256],
    materials: ['PLA · White', 'PLA · Light blue', 'PETG · White'],
  },
  {
    id: 'p1s-b',
    name: 'Bambu Lab P1S',
    location: 'Bench B',
    technology: 'fdm',
    status: 'busy',
    queue: 2,
    buildVolumeMm: [256, 256, 256],
    materials: ['PLA · White', 'PLA · Light blue'],
  },
  {
    id: 'mk4-c',
    name: 'Prusa MK4',
    location: 'Bench C',
    technology: 'fdm',
    status: 'offline',
    queue: 0,
    buildVolumeMm: [250, 210, 220],
    materials: ['PLA · White'],
  },
  {
    id: 'form3-r',
    name: 'Formlabs Form 3+',
    location: 'Resin room',
    technology: 'resin',
    status: 'idle',
    queue: 0,
    buildVolumeMm: [145, 145, 185],
    materials: ['Clear V4', 'Grey V4', 'Tough 2000'],
  },
  {
    id: 'form4-r',
    name: 'Formlabs Form 4',
    location: 'Resin room',
    technology: 'resin',
    status: 'busy',
    queue: 1,
    buildVolumeMm: [200, 125, 210],
    materials: ['Clear V5', 'Grey V5'],
  },
]

/** True when the box fits the build volume in some axis-aligned orientation. */
export function fitsBuildVolume(size: [number, number, number], volume: [number, number, number]) {
  const a = [...size].sort((x, y) => y - x)
  const b = [...volume].sort((x, y) => y - x)
  return a.every((v, i) => v <= b[i])
}
