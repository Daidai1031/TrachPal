import { create } from 'zustand'
import type { BufferGeometry } from 'three'
import type {
  AdvancedSettings,
  CameraCommand,
  Configuration,
  ConnectionType,
  FocusAngle,
  AirwaySettings,
  FocusPart,
  GtubeSelection,
  InsertInterface,
  Layers,
  ReviewStatus,
  SeamSettings,
  SiteId,
  StageId,
  TorsoSource,
  TrachTubeSelection,
  TrainingModule,
  ViewPreset,
} from '../types/configuration'
import { SAMPLE_PROJECTS, demoDefaults, migrateConfiguration } from '../data/mockConfigurations'
import { SITES } from '../data/siteGeometry'
import { connectionOption } from '../data/connectionOptions'

const DRAFT_KEY = 'trachpal.configurator.draft.v1'

interface Draft {
  savedAt: string
  stage: StageId
  config: Configuration
}

function readDraft(): Draft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw) return null
    const d = JSON.parse(raw) as Draft
    const v = (d?.config as { schemaVersion?: number } | undefined)?.schemaVersion
    return v === 1 || v === 2 ? { ...d, config: migrateConfiguration(d.config) } : null
  } catch {
    return null
  }
}

export type PrintJobStatus = 'preparing' | 'queued' | 'printing' | 'cancelled'

/** A simulated print job. Nothing is transmitted to a printer. */
export interface PrintJob {
  id: string
  printerId: string
  printerName: string
  material: string
  copies: number
  parts: string[]
  status: PrintJobStatus
  queuePosition: number
  createdAt: string
}

const clamp = (v: number, lim: number) => Math.max(-lim, Math.min(lim, Math.round(v * 10) / 10))

interface State {
  config: Configuration

  stage: StageId
  selectedSite: SiteId | null
  focusPart: FocusPart | null
  layers: Layers
  xray: boolean
  explode: boolean
  placeMode: boolean
  camera: CameraCommand
  flash: { text: string; nonce: number } | null
  /** Site whose simulated review was cleared because its position changed. */
  reviewReset: SiteId | null

  uploadedGeometry: BufferGeometry | null
  draftSavedAt: string | null
  dirty: boolean
  printJobs: PrintJob[]

  setStage: (s: StageId) => void
  setSelectedSite: (s: SiteId | null) => void
  setFocusPart: (p: FocusPart | null) => void
  toggleLayer: (k: keyof Layers) => void
  setXray: (v: boolean) => void
  setExplode: (v: boolean) => void
  setPlaceMode: (v: boolean) => void
  requestView: (v: ViewPreset) => void
  zoom: (factor: number) => void
  focusSite: (site: SiteId, angle?: FocusAngle) => void

  setProjectName: (name: string) => void
  loadSample: (id: string) => void
  setTorsoSource: (s: TorsoSource) => void
  setUploadedTorso: (geometry: BufferGeometry, fileName: string) => void
  setTorsoScale: (patch: Partial<Pick<Configuration['torso'], 'overallScale' | 'chestDepthScale'>>) => void
  setTraining: (t: TrainingModule) => void
  setSiteOffset: (site: SiteId, x: number, z: number) => void
  resetSite: (site: SiteId) => void
  setReviewStatus: (site: SiteId, status: ReviewStatus, reviewerRole?: string) => void
  setTrachTube: (patch: Partial<TrachTubeSelection>) => void
  setGtube: (patch: Partial<GtubeSelection>) => void
  setInsertInterface: (i: InsertInterface) => void
  setConnection: (c: ConnectionType) => void
  setSeam: (patch: Partial<SeamSettings>) => void
  setAirway: (patch: Partial<AirwaySettings>) => void
  setFabrication: (patch: Partial<Configuration['fabrication']>) => void
  setAdvanced: (patch: Partial<AdvancedSettings>) => void

  saveDraft: () => void
  restoreDraft: () => boolean
  hasDraft: () => Draft | null
  resetToDefaults: () => void
  sendToPrinter: (job: Pick<PrintJob, 'printerId' | 'printerName' | 'material' | 'copies' | 'parts'>, queueAhead: number) => void
  cancelPrintJob: (id: string) => void
}

let nonce = 0

export const useStore = create<State>((set, get) => {
  /** Applies a configuration change, marks the draft dirty and shows a short change note in the viewer. */
  const update = (fn: (c: Configuration) => Configuration, flash?: string) =>
    set((s) => ({
      config: fn(s.config),
      dirty: true,
      flash: flash ? { text: flash, nonce: ++nonce } : s.flash,
    }))

  return {
    config: demoDefaults(),
    stage: 1,
    selectedSite: null,
    focusPart: null,
    layers: { torso: true, panels: true, inserts: true, devices: true, airway: true, molds: true, markers: true },
    xray: false,
    explode: false,
    placeMode: false,
    camera: { type: 'view', view: 'iso', nonce: 0 },
    flash: null,
    reviewReset: null,
    uploadedGeometry: null,
    draftSavedAt: readDraft()?.savedAt ?? null,
    dirty: false,
    printJobs: [],

    setStage: (stage) =>
      set((s) => {
        const leavingPlacement = s.stage === 3 && stage !== 3
        return {
          stage,
          placeMode: false,
          focusPart: null,
          selectedSite: stage === 3 ? (s.selectedSite ?? 'trach') : null,
          reviewReset: null,
          camera: leavingPlacement || stage === 5 ? { type: 'view', view: 'iso', nonce: ++nonce } : s.camera,
        }
      }),
    setSelectedSite: (selectedSite) => set({ selectedSite, focusPart: selectedSite, reviewReset: null }),
    setFocusPart: (focusPart) => set({ focusPart }),
    toggleLayer: (k) => set((s) => ({ layers: { ...s.layers, [k]: !s.layers[k] } })),
    setXray: (xray) => set({ xray }),
    setExplode: (explode) => set({ explode }),
    setPlaceMode: (placeMode) => set({ placeMode }),
    requestView: (view) => set({ camera: { type: 'view', view, nonce: ++nonce } }),
    zoom: (factor) => set({ camera: { type: 'zoom', factor, nonce: ++nonce } }),
    focusSite: (site, angle = 'front') => set({ camera: { type: 'focus', site, angle, nonce: ++nonce } }),

    setProjectName: (projectName) => update((c) => ({ ...c, projectName })),

    loadSample: (id) => {
      const sample = SAMPLE_PROJECTS.find((p) => p.id === id)
      const config = sample ? sample.build() : demoDefaults()
      set({
        config,
        dirty: true,
        selectedSite: null,
        reviewReset: null,
        flash: { text: sample ? `Loaded ${sample.title}` : 'Blank configuration', nonce: ++nonce },
      })
    },

    setTorsoSource: (source) =>
      update((c) => ({ ...c, torso: { ...c.torso, source } }), source === 'demo' ? 'Torso: demo reference' : undefined),

    setUploadedTorso: (geometry, fileName) => {
      get().uploadedGeometry?.dispose()
      set((s) => ({
        uploadedGeometry: geometry,
        config: { ...s.config, torso: { ...s.config.torso, source: 'upload', uploadFileName: fileName } },
        dirty: true,
        flash: { text: `Loaded ${fileName} locally`, nonce: ++nonce },
      }))
    },

    setTorsoScale: (patch) => update((c) => ({ ...c, torso: { ...c.torso, ...patch } })),

    setTraining: (trainingModule) => {
      update(
        (c) => ({ ...c, trainingModule }),
        trainingModule === 'trach' ? 'Training: tracheostomy only' : 'Training: tracheostomy + G-tube',
      )
      set((s) => ({
        focusPart: trainingModule === 'trach_gtube' ? 'gtube' : s.focusPart === 'gtube' ? null : s.focusPart,
        selectedSite: trainingModule === 'trach' && s.selectedSite === 'gtube' ? 'trach' : s.selectedSite,
      }))
    },

    setSiteOffset: (site, x, z) => {
      const lim = SITES[site].limit
      const prev = get().config.placement[site]
      const nx = clamp(x, lim.x)
      const nz = clamp(z, lim.z)
      if (nx === prev.offsetX && nz === prev.offsetZ) return
      const invalidates = prev.status !== 'not_reviewed'
      update((c) => ({
        ...c,
        placement: {
          ...c.placement,
          [site]: invalidates
            ? { offsetX: nx, offsetZ: nz, status: 'not_reviewed', reviewRequestedAt: null, confirmedAt: null, reviewerRole: null }
            : { ...prev, offsetX: nx, offsetZ: nz },
        },
      }))
      if (invalidates) set({ reviewReset: site })
    },

    resetSite: (site) => {
      get().setSiteOffset(site, 0, 0)
      set({ flash: { text: `${SITES[site].label} reset to preset`, nonce: ++nonce } })
    },

    setReviewStatus: (site, status, reviewerRole) => {
      const now = new Date().toISOString()
      const labels: Record<ReviewStatus, string> = {
        not_reviewed: 'Review cleared',
        pending: 'Sent for clinical review (simulated)',
        confirmed_demo: 'Confirmed by clinician (demo)',
      }
      update(
        (c) => {
          const p = c.placement[site]
          return {
            ...c,
            placement: {
              ...c.placement,
              [site]: {
                ...p,
                status,
                reviewRequestedAt: status === 'not_reviewed' ? null : (p.reviewRequestedAt ?? now),
                confirmedAt: status === 'confirmed_demo' ? now : null,
                reviewerRole: status === 'confirmed_demo' ? (reviewerRole ?? 'Demo reviewer') : null,
              },
            },
          }
        },
        `${SITES[site].label}: ${labels[status]}`,
      )
      set({ reviewReset: null })
    },

    setTrachTube: (patch) =>
      update(
        (c) => ({ ...c, trachTube: { ...c.trachTube, ...patch } }),
        patch.size ? `Trach tube size ${patch.size}` : 'Trach tube updated',
      ),
    setGtube: (patch) =>
      update(
        (c) => ({ ...c, gtube: { ...c.gtube, ...patch } }),
        patch.sizeFr ? `G-tube ${patch.sizeFr} Fr` : patch.stomaLengthCm ? `Stoma length ${patch.stomaLengthCm.toFixed(1)} cm` : 'G-tube updated',
      ),
    setInsertInterface: (insertInterface) =>
      update(
        (c) => ({
          ...c,
          insertInterface,
          // Cropped test sections only exist for the legacy panel interface.
          fabrication: insertInterface === 'direct' ? { ...c.fabrication, scope: 'full' } : c.fabrication,
        }),
        insertInterface === 'direct' ? 'Inserts seat directly in the torso (V5)' : 'Legacy removable panels (demo samples)',
      ),
    setSeam: (patch) => update((c) => ({ ...c, seam: { ...c.seam, ...patch } })),
    setAirway: (patch) =>
      update(
        (c) => ({ ...c, airway: { ...c.airway, ...patch } }),
        patch.enabled === undefined ? undefined : patch.enabled ? 'Transparent airway added' : 'Transparent airway removed',
      ),
    setConnection: (connection) => update((c) => ({ ...c, connection }), `Connection: ${connectionOption(connection).label}`),
    setFabrication: (patch) => {
      const msg =
        patch.method !== undefined
          ? `Fabrication: ${patch.method === 'fdm' ? 'FDM' : 'Resin'}`
          : patch.scope !== undefined
            ? patch.scope === 'full'
              ? 'Full torso'
              : 'Cropped test section'
            : patch.includeMolds !== undefined
              ? patch.includeMolds
                ? 'Silicone molds included'
                : 'Silicone molds removed'
              : patch.pieces !== undefined
                ? patch.pieces === 1
                  ? 'One-piece torso: uncut, no seams'
                  : patch.pieces === 4
                  ? 'Four-piece torso: upper and lower, each front + back'
                  : patch.pieces === 3
                    ? 'Three-piece torso: upper front + upper back + lower'
                    : 'Two-piece torso: upper + lower'
                : undefined
      update((c) => ({ ...c, fabrication: { ...c.fabrication, ...patch } }), msg)
    },
    setAdvanced: (patch) => update((c) => ({ ...c, advanced: { ...c.advanced, ...patch } })),

    saveDraft: () => {
      const savedAt = new Date().toISOString()
      const draft: Draft = { savedAt, stage: get().stage, config: get().config }
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
      set({ draftSavedAt: savedAt, dirty: false, flash: { text: 'Draft saved in this browser', nonce: ++nonce } })
    },

    restoreDraft: () => {
      const d = readDraft()
      if (!d) return false
      const config = d.config
      const keepUpload = config.torso.source === 'upload' && get().uploadedGeometry !== null
      set({
        config,
        stage: d.stage ?? 1,
        dirty: false,
        draftSavedAt: d.savedAt,
        selectedSite: null,
        reviewReset: null,
        uploadedGeometry: keepUpload ? get().uploadedGeometry : null,
        flash: { text: 'Draft restored', nonce: ++nonce },
      })
      return true
    },

    hasDraft: () => readDraft(),

    sendToPrinter: (req, queueAhead) => {
      const id = `TP-${String(Date.now()).slice(-5)}`
      const job: PrintJob = {
        ...req,
        id,
        status: 'preparing',
        queuePosition: queueAhead + 1,
        createdAt: new Date().toISOString(),
      }
      set((s) => ({ printJobs: [job, ...s.printJobs], flash: { text: `Print job ${id} created (simulated)`, nonce: ++nonce } }))

      // Simulated progress: preparing → queued → printing (only when nothing is ahead in the queue).
      const advance = (status: PrintJobStatus) =>
        set((s) => ({
          printJobs: s.printJobs.map((j) => (j.id === id && j.status !== 'cancelled' ? { ...j, status } : j)),
        }))
      setTimeout(() => advance('queued'), 1600)
      if (queueAhead === 0) setTimeout(() => advance('printing'), 3600)
    },

    cancelPrintJob: (id) =>
      set((s) => ({
        printJobs: s.printJobs.map((j) => (j.id === id ? { ...j, status: 'cancelled' } : j)),
        flash: { text: `Print job ${id} cancelled`, nonce: ++nonce },
      })),

    resetToDefaults: () =>
      set({
        config: demoDefaults(),
        stage: 1,
        dirty: true,
        selectedSite: null,
        focusPart: null,
        placeMode: false,
        xray: false,
        explode: false,
        reviewReset: null,
        flash: { text: 'Reset to demo defaults', nonce: ++nonce },
        camera: { type: 'view', view: 'iso', nonce: ++nonce },
      }),
  }
})

export const useConfig = () => useStore((s) => s.config)
