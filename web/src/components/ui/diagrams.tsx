import type { ConnectionType, InsertInterface, TorsoPieces, TrainingModule } from '../../types/configuration'

const stroke = { stroke: 'currentColor', strokeWidth: 1.25, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

/** Small torso silhouette showing which training sites are active. */
export function TrainingDiagram({ module, active }: { module: TrainingModule; active: boolean }) {
  const c = active ? '#B31B1B' : '#8A8A8A'
  return (
    <svg viewBox="0 0 44 52" className="h-12 w-10 text-subtle" aria-hidden>
      <path d="M17 3h10v7c7 1 12 4 13 10l1 28H3l1-28c1-6 6-9 13-10z" {...stroke} />
      <circle cx="22" cy="9.5" r="3" fill={c} opacity={0.9} />
      {module === 'trach_gtube' && <circle cx="27" cy="37" r="4" fill={c} opacity={0.9} />}
    </svg>
  )
}

/** Front view, plus a side view for three- and four-piece splits, showing the torso seams. */
export function PiecesDiagram({ pieces, active }: { pieces: TorsoPieces; active: boolean }) {
  const c = active ? '#B31B1B' : '#8A8A8A'
  return (
    <svg viewBox="0 0 64 52" className="h-12 w-[60px] text-subtle" aria-hidden>
      {/* front view */}
      <path d="M12 3h8v7c6 1 9 4 10 9l1 29H1l1-29c1-5 4-8 10-9z" {...stroke} />
      {pieces >= 2 && <path d="M1.6 30h29" stroke={c} strokeWidth="1.6" />}
      {pieces >= 3 && (
        <>
          {/* side view: the upper (and for four-piece, the lower) torso splits front / back */}
          <path d="M44 3h6v7c5 1 8 4 9 9l1 29H38l1-29c1-5 2-8 5-9z" {...stroke} />
          <path d="M38.6 30h21" stroke={c} strokeWidth="1.6" />
          <path d={pieces === 4 ? "M49 6v42" : "M49 6v24"} stroke={c} strokeWidth="1.6" />
        </>
      )}
    </svg>
  )
}

/** Direct insert seated in the torso wall vs. a removable panel carrying the insert. */
export function InterfaceDiagram({ type, active }: { type: InsertInterface; active: boolean }) {
  const a = active ? '#B31B1B' : '#555555'
  return (
    <svg viewBox="0 0 48 40" className="h-10 w-12" aria-hidden>
      <path d="M4 12h40M4 28h40" stroke="#C9C3BA" strokeWidth="1.25" />
      {type === 'direct' ? (
        <>
          <rect x="17" y="9" width="14" height="22" rx="2" fill="#3F78C2" opacity="0.85" />
          <rect x="13" y="9" width="22" height="3" rx="1" fill="#3F78C2" />
          <path d="M17 12v16M31 12v16" stroke={a} strokeWidth="1.5" />
        </>
      ) : (
        <>
          <rect x="10" y="6" width="28" height="8" rx="1.5" fill="#fff" stroke={a} strokeWidth="1.25" />
          <rect x="19" y="10" width="10" height="16" rx="2" fill="#3F78C2" opacity="0.85" />
          <path d="M10 14v14M38 14v14" stroke="#6B6B6B" strokeWidth="1.25" strokeDasharray="2 2" />
        </>
      )}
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
