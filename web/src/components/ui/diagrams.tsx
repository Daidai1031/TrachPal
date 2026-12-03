import type { ConnectionType, TrainingModule } from '../../types/configuration'

const stroke = { stroke: 'currentColor', strokeWidth: 1.25, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

/** Small torso silhouette showing which training sites are active. */
export function TrainingDiagram({ module, active }: { module: TrainingModule; active: boolean }) {
  const c = active ? '#B31B1B' : '#8A8A8A'
  return (
    <svg viewBox="0 0 44 52" className="h-12 w-10 text-subtle" aria-hidden>
      <path d="M17 3h10v7c7 1 12 4 13 10l1 28H3l1-28c1-6 6-9 13-10z" {...stroke} />
      <rect x="18.5" y="6.5" width="7" height="6" rx="1.2" fill={c} opacity={0.9} />
      {module === 'trach_gtube' && <rect x="23" y="33" width="8" height="8" rx="1.4" fill={c} opacity={0.9} />}
    </svg>
  )
}

/** Panel cross-section sketch for each connection concept. */
export function ConnectionDiagram({ type, active }: { type: ConnectionType; active: boolean }) {
  const a = active ? '#B31B1B' : '#555555'
  return (
    <svg viewBox="0 0 48 40" className="h-10 w-12" aria-hidden>
      <rect x="8" y="8" width="32" height="24" rx="2" fill="#fff" stroke="#C9C3BA" strokeWidth="1.25" />
      {type === 'magnetic_pins' && (
        <>
          {[
            [14, 13],
            [34, 13],
            [14, 27],
            [34, 27],
          ].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r="2.6" fill="#6B6B6B" />
          ))}
          <circle cx="10.5" cy="20" r="1.6" fill={a} />
          <circle cx="37.5" cy="20" r="1.6" fill={a} />
        </>
      )}
      {type === 'battery_snap' && (
        <>
          <path d="M15 8V4h5" stroke={a} strokeWidth="2" fill="none" />
          <path d="M28 8V4h5" stroke={a} strokeWidth="2" fill="none" />
          <path d="M18 32v4h12v-4" stroke={a} strokeWidth="2" fill="none" />
        </>
      )}
      {type === 'push_snap' && (
        <>
          <path d="M20 8V5M28 8V5M20 32v3M28 32v3M8 16H5M8 24H5M40 16h3M40 24h3" stroke={a} strokeWidth="2" />
        </>
      )}
      {type === 'slide_lock' && (
        <>
          {[
            [15, 14],
            [33, 14],
            [15, 26],
            [33, 26],
          ].map(([x, y]) => (
            <g key={`${x}${y}`}>
              <circle cx={x} cy={y - 2} r="2.4" fill="none" stroke={a} strokeWidth="1.25" />
              <path d={`M${x} ${y - 0.5}v2.5`} stroke={a} strokeWidth="1.6" />
            </g>
          ))}
          <path d="M44 15v10m0 0l-2-2.5m2 2.5l2-2.5" stroke={a} strokeWidth="1.25" fill="none" />
        </>
      )}
    </svg>
  )
}
