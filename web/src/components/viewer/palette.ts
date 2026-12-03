import type { FabMethod, ReviewStatus } from '../../types/configuration'

export const COLORS = {
  background: '#F4F2EE',
  accent: '#B31B1B',
  accentDeep: '#8C1515',
  steel: '#6B6B6B',
  receiver: '#3A3632',
  silicone: '#3F78C2',
  siliconeDark: '#1E3550',
  device: '#ECE8E2',
  marker: '#8A8A8A',
}

export const STATUS_COLOR: Record<ReviewStatus, string> = {
  not_reviewed: '#8A8A8A',
  pending: '#E87722',
  confirmed_demo: '#B31B1B',
}

export function torsoColor(method: FabMethod) {
  return method === 'fdm'
    ? { color: '#D9D2C8', roughness: 0.82, metalness: 0 }
    : { color: '#E3DDD5', roughness: 0.3, metalness: 0.02 }
}

export function panelColor(method: FabMethod) {
  return method === 'fdm'
    ? { color: '#FBFAF8', roughness: 0.7, metalness: 0 }
    : { color: '#F0ECE7', roughness: 0.26, metalness: 0.02 }
}

export function moldColor(method: FabMethod) {
  return method === 'fdm'
    ? { color: '#EDE7DD', roughness: 0.8, opacity: 1 }
    : { color: '#EBD3BE', roughness: 0.15, opacity: 0.76 }
}

export const modelUrl = (name: string) => `${import.meta.env.BASE_URL}models/${name}`
