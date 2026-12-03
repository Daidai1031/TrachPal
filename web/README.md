# TrachPal Configurator: frontend prototype

An interactive, browser-only prototype of the TrachPal kit configurator. It shows how a hospital team could configure a pediatric tracheostomy / G-tube training kit with a 3D model kept on screen throughout the five-stage workflow.

> **Research prototype.** The geometry is illustrative, not anatomically accurate. The clinical review states are simulated. No CAD or STL files are generated. This is not a medical device.

## Run it

Requires Node.js 20 or newer.

```bash
cd web
npm install
npm run dev        # http://localhost:5173
```

```bash
npm run build      # typecheck + production build into web/dist
npm run preview    # serve the build locally
```

`npm run dev` and `npm run build` first run `scripts/sync-models.mjs`. It copies the reference meshes listed below into `web/public/models/`, which is gitignored. The originals in `models/` and `tests/` are only read, never modified.

| Viewer asset | Source in the repository |
| --- | --- |
| Demo torso | `models/torso_basic.stl` |
| Trach panel | `tests/v1_model/V1.2_trach_panel.STL` |
| G-tube panel | `tests/v1_model/V1.2_G_panel.STL` |
| Mold tray | `models/mold_v4/*.stl` (trach left/right, funnel, G-tube left/right/core) |

The site coordinates come from the **Neck Center** and **G-Tube Center** points in `grasshopper/TrachPal_Full.ghx`. The tube presets (Shiley 4.0 / 4.5 / 5.0, OD 6.0 / 6.7 / 7.3 mm, length 41 / 42 / 44 mm; G-tube 12–24 Fr, default 14) come from the same file.

## Workflow

| Stage | What you can do |
| --- | --- |
| 01 Create project | Name the configuration. Start from a sample kit or a blank configuration, or load a local STL. Restore a saved draft. |
| 02 Set up model | Choose the demo torso or an uploaded STL, the age range (shown as a display scale), and the training modules. |
| 03 Confirm placement | Select a site by clicking its marker or card. Move it with sliders, arrow keys or the nudge pad, or by clicking the torso. Reset it. Run the simulated review: Not reviewed → Pending → Confirmed (demo). Moving a site clears its review. |
| 04 Customize kit | A: training modules · B: trach tube · C: G-tube (disabled for trach-only kits) · D: panel connection · E: fabrication · Advanced settings. Opening a category highlights its part. Opening D moves the panels out and shows the mechanism. |
| 05 Review & print | Summary, readiness checks, the planned export package, a real JSON download, and a simulated **Send to printer** step: choose a demo printer (FDM or resin, matching the kit), a material, which parts to print, and how many copies. Each part is checked against the printer's build volume, then a mock job goes through Preparing → Queued → Printing. |

Viewer controls: drag to orbit, scroll to zoom, right-drag to pan. The toolbar has Front, Side and Back views, zoom, camera reset, Explode, X-ray, and a Visibility menu (torso, panels, inserts, tubes, mold tray, markers).

## What is real and what is simulated

| Real | Simulated or illustrative |
| --- | --- |
| Configuration state is kept across stages | Clinical review states. No clinician is contacted and nothing is signed. |
| Save Draft and Restore use `localStorage` | "Ready for fabrication" status. It is blocked until every active site is "Confirmed (demo)". |
| JSON export of the full configuration and derived data | Connection mechanisms are schematic glyphs, not the CAD features |
| Local STL loading and preview (stays in the browser) | Tubes and inserts are simple shapes; their dimensions are unverified presets |
| Display of the repository's torso, panel and mold meshes | Moving a site translates the existing panel mesh along the torso surface; nothing is regenerated |
| | Age range is a uniform display scale |
| | Cropped section and split torso are clipping-plane previews |
| | STL outputs are listed as planned files, marked "Coming soon". No fake STL downloads. |
| | Printers, their status and queues, and print jobs are mock data. No printer is contacted and nothing is transmitted. Sending is locked until every active site is "Confirmed (demo)". |

Other notes:

- An uploaded STL is not saved with a draft. After a restore, select the file again.
- Brand and model names in the device lists are placeholders for the demo.
- The four connection options mirror `docs/PANEL_CONNECTION_TESTS.md`. "Push-to-snap" is labelled concept only, because it has no CAD model in this repository. All four options carry a "Prototype / not validated" note.

## Out of scope by design

There is no backend, no Grasshopper / Rhino.Compute / ShapeDiver integration, no authentication, no server uploads, and no patient data. No `.ghx`, `.3dm` or STL source file is modified.

## Code layout

```text
web/src/
├── App.tsx                     # header + viewer + sidebar layout
├── components/
│   ├── Header.tsx              # name, save state, Save draft, Review & export
│   ├── ConfiguratorSidebar.tsx # stage navigation, stage body, back / continue
│   ├── ConfigSection.tsx       # expandable category card
│   ├── ModelViewer.tsx         # canvas + overlay chips, notices
│   ├── ModelControls.tsx       # views, zoom, explode, x-ray, visibility
│   ├── ConfigurationSummary.tsx
│   ├── TorsoUpload.tsx         # local STL parsing
│   ├── ui/                     # buttons, option cards, segmented control, diagrams
│   └── viewer/                 # Scene, TorsoModel, SiteAssembly (panel, insert,
│                               # tube, marker), ConnectionGlyphs, MoldTray
├── pages/                      # ProjectSetup, ModelSetup, ClinicalPlacement,
│                               # KitCustomization, ReviewExport
├── data/                       # sample projects, tube and connection options, site geometry
├── lib/                        # readiness rules, JSON export, STL helpers
├── store/configurationStore.ts # Zustand store (config + viewer state + drafts)
└── types/configuration.ts
```

Stack: React 19, TypeScript, Vite, Tailwind CSS 4, three.js, React Three Fiber, Drei, Zustand, Lucide.
