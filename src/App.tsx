import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Box,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Eye,
  FileText,
  Globe,
  Layers,
  Mail,
  MessageCircle,
  Printer,
  RotateCcw,
  Ruler,
  Sparkles,
  Zap,
} from 'lucide-react'
import {
  AUTHOR_CONTACTS,
  BOOTH_TEMPLATES,
  BRAND_COLOR_SWATCHES,
  EXPO_VENUES,
  FLOOR_FINISHES,
  applyBoothSizePreset,
  buildCsvBomExport,
  buildQuoteDispatchLinks,
  calculateBoothBom,
  createDefaultBoothConfig,
  encodeConfigToShareUrl,
  formatMoney,
  parseConfigFromSearchParams,
} from './domain/bomCalculator'
import { UI_DICTIONARY } from './domain/i18n'
import { parsePascalBoothScene } from './domain/pascalBoothParser'
import type {
  BoothConfigState,
  BoothSizeKey,
  CameraPresetId,
  ExpoVenueId,
  FloorFinishId,
  Language,
  RenderStyleMode,
} from './domain/types'
import { ExpoBoothCanvas3D } from './components/ExpoBoothCanvas3D'
import { ProposalPrintSheet } from './components/ProposalPrintSheet'
import { QrCodeSvg } from './components/QrCodeSvg'

const BOOTH_SIZE_ORDER: BoothSizeKey[] = ['3x3', '6x6', '6x9', '9x12']
const VENUE_ORDER: ExpoVenueId[] = ['intersolar_munich', 'ces_las_vegas', 'hannover_messe']
const FLOOR_ORDER: FloorFinishId[] = ['oak', 'slate', 'carpet']
const CAMERA_PRESET_ORDER: CameraPresetId[] = [
  'hero_aisle',
  'front_reception',
  'top_plan',
  'vip_lounge',
]

function buildFallbackBoothRaw(size: BoothSizeKey): unknown {
  const tpl = BOOTH_TEMPLATES[size]
  const hw = tpl.widthM / 2
  const hd = tpl.depthM / 2
  return {
    nodes: {
      lvl: { id: 'lvl', type: 'level', name: tpl.labelEn },
      zone: {
        id: 'zone',
        type: 'zone',
        polygon: [
          [-hw, -hd],
          [hw, -hd],
          [hw, hd],
          [-hw, hd],
        ],
      },
      slab: { id: 'slab', type: 'slab', elevation: 0.05, thickness: 0.05 },
    },
  }
}

export function App() {
  const initialParsed = useMemo(
    () =>
      parseConfigFromSearchParams(
        typeof window !== 'undefined' ? window.location.search : ''
      ),
    []
  )

  const [lang, setLang] = useState<Language>(initialParsed.lang)
  const [config, setConfig] = useState<BoothConfigState>(initialParsed.config)
  const [rawTemplates, setRawTemplates] = useState<Partial<Record<BoothSizeKey, unknown>>>({})
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('hero_aisle')
  const [presetTrigger, setPresetTrigger] = useState(0)
  const [styleMode, setStyleMode] = useState<RenderStyleMode>('expo_materials')
  const [showDimensions, setShowDimensions] = useState(true)
  const [showSplitCurtain, setShowSplitCurtain] = useState(false)
  const [curtainPct, setCurtainPct] = useState(52)
  const [curtainRenderKey, setCurtainRenderKey] = useState<'intersolar' | 'ces'>(
    initialParsed.config.size === '9x12' || initialParsed.config.venue === 'ces_las_vegas'
      ? 'ces'
      : 'intersolar'
  )
  const [showFormulas, setShowFormulas] = useState(true)
  const [showProposalPreview, setShowProposalPreview] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const [liveSnapshotUrl, setLiveSnapshotUrl] = useState<string | null>(null)
  const snapshotGetterRef = useRef<(() => string | null) | null>(null)

  const copy = UI_DICTIONARY[lang]
  const activeTemplate = BOOTH_TEMPLATES[config.size]
  const activeVenue = EXPO_VENUES[config.venue]

  useEffect(() => {
    let active = true
    Promise.all(
      BOOTH_SIZE_ORDER.map(async (sizeKey) => {
        const res = await fetch(`./data/booth-${sizeKey}.json`)
        if (!res.ok) throw new Error(`Failed loading booth-${sizeKey}.json`)
        const json: unknown = await res.json()
        return [sizeKey, json] as const
      })
    )
      .then((entries) => {
        if (!active) return
        const map: Partial<Record<BoothSizeKey, unknown>> = {}
        for (const [k, v] of entries) {
          map[k] = v
        }
        setRawTemplates(map)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const parsedScene = useMemo(() => {
    const raw = rawTemplates[config.size] ?? buildFallbackBoothRaw(config.size)
    return parsePascalBoothScene(raw, config)
  }, [rawTemplates, config])

  const bom = useMemo(() => calculateBoothBom(config), [config])

  const shareUrl = useMemo(() => {
    const originBase =
      typeof window !== 'undefined' && window.location.href.startsWith('http')
        ? `${window.location.origin}${window.location.pathname}`
        : AUTHOR_CONTACTS.publicDemoBaseUrl
    return encodeConfigToShareUrl(config, lang, originBase)
  }, [config, lang])

  const publicQrUrl = useMemo(
    () => encodeConfigToShareUrl(config, lang, AUTHOR_CONTACTS.publicDemoBaseUrl),
    [config, lang]
  )

  useEffect(() => {
    if (typeof window === 'undefined') return
    const queryIndex = shareUrl.indexOf('?')
    if (queryIndex >= 0) {
      window.history.replaceState(null, '', shareUrl.slice(queryIndex))
    }
  }, [shareUrl])

  const dispatchLinks = useMemo(
    () => buildQuoteDispatchLinks(config, bom, publicQrUrl, lang),
    [config, bom, publicQrUrl, lang]
  )

  const registerSnapshot = useCallback((fn: () => string | null) => {
    snapshotGetterRef.current = fn
  }, [])

  const refreshSnapshot = useCallback(() => {
    if (snapshotGetterRef.current) {
      const snap = snapshotGetterRef.current()
      if (snap) setLiveSnapshotUrl(snap)
    }
  }, [])

  const handleOpenProposalPreview = () => {
    refreshSnapshot()
    setShowProposalPreview(true)
  }

  const handlePrintPdf = () => {
    refreshSnapshot()
    setTimeout(() => {
      window.print()
    }, 60)
  }

  const handleDownloadCsv = () => {
    const csv = buildCsvBomExport(config, bom, lang)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    const slug = config.brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'booth'
    anchor.href = url
    anchor.download = `expo-booth-bom-${slug}-${config.size}.csv`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const handleCopyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 1800)
    } catch {
      setCopiedLink(false)
    }
  }

  const handleSizeSwitch = (nextSize: BoothSizeKey) => {
    setConfig((prev) => applyBoothSizePreset(prev, nextSize))
    setCurtainRenderKey(nextSize === '9x12' ? 'ces' : 'intersolar')
    setPresetTrigger((n) => n + 1)
  }

  const handleVenueSwitch = (nextVenue: ExpoVenueId) => {
    setConfig((prev) => ({ ...prev, venue: nextVenue }))
    if (nextVenue === 'ces_las_vegas') setCurtainRenderKey('ces')
    else setCurtainRenderKey('intersolar')
  }

  const curtainImageSrc =
    curtainRenderKey === 'ces'
      ? './renders/booth-9x12-ces.jpg'
      : './renders/booth-6x9-intersolar.jpg'

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-slate-950 text-slate-100">
      <header className="no-print flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-800/90 bg-slate-950/95 px-4 py-2.5">
        <div className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-lg font-mono text-xs font-black text-slate-950 shadow"
            style={{ backgroundColor: config.primaryColor }}
          >
            3D
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-sky-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-sky-300 ring-1 ring-sky-400/30">
                {copy.appBadge}
              </span>
              <span className="hidden font-mono text-[11px] text-emerald-400 xl:inline">
                {copy.mcpVerifiedBadge}
              </span>
            </div>
            <h1 className="text-sm font-bold tracking-tight text-white sm:text-base">
              {copy.appTitle}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="hidden items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1.5 text-[11px] text-slate-300 lg:flex">
            <span className="font-semibold text-slate-400">{copy.contactLead}:</span>
            <a
              href={AUTHOR_CONTACTS.xUrl}
              target="_blank"
              rel="noreferrer"
              className="font-mono font-semibold text-sky-400 hover:text-sky-300"
            >
              X {AUTHOR_CONTACTS.xHandle}
            </a>
            <span className="text-slate-700">|</span>
            <a
              href={AUTHOR_CONTACTS.mailtoUrl}
              className="font-mono text-slate-200 hover:text-sky-300"
            >
              {AUTHOR_CONTACTS.email}
            </a>
            <span className="text-slate-700">|</span>
            <a
              href={AUTHOR_CONTACTS.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="font-mono font-semibold text-emerald-400 hover:text-emerald-300"
            >
              WhatsApp {AUTHOR_CONTACTS.phoneDisplay}
            </a>
          </div>

          <button
            type="button"
            onClick={handleOpenProposalPreview}
            data-testid="preview-proposal-btn"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/90 px-3 py-1.5 font-semibold text-slate-100 transition hover:border-sky-400/60 hover:bg-slate-800"
          >
            <FileText className="h-3.5 w-3.5 text-sky-400" />
            {copy.previewProposalBtn}
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            data-testid="export-pdf-btn"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-sky-500 px-3 py-1.5 font-bold text-slate-950 shadow transition hover:bg-sky-400"
          >
            <Printer className="h-3.5 w-3.5" />
            {copy.exportPdfBtn}
          </button>

          <button
            type="button"
            onClick={() => setLang((prev) => (prev === 'zh' ? 'en' : 'zh'))}
            data-testid="lang-toggle-btn"
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono text-xs font-bold text-amber-300 transition hover:border-amber-400/60"
          >
            <Globe className="h-3.5 w-3.5" />
            {copy.langToggleLabel}
          </button>
        </div>
      </header>

      <main className="no-print grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[340px_1fr_390px]">
        <aside className="flex min-h-0 flex-col overflow-y-auto border-r border-slate-800/80 bg-slate-900/65 p-3.5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-xs font-bold tracking-wide text-slate-100 uppercase">
                {copy.leftTitle}
              </h2>
              <p className="text-[11px] text-slate-400">{copy.leftSubtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => setConfig(createDefaultBoothConfig(config.size))}
              title={copy.resetDefaultsBtn}
              className="inline-flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] text-slate-300 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              {copy.resetDefaultsBtn}
            </button>
          </div>

          <section className="mb-3.5">
            <label className="mb-1.5 block text-[11px] font-bold text-sky-300">
              {copy.footprintSection}
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {BOOTH_SIZE_ORDER.map((sizeKey) => {
                const t = BOOTH_TEMPLATES[sizeKey]
                const selected = config.size === sizeKey
                return (
                  <button
                    key={sizeKey}
                    type="button"
                    data-testid={`size-btn-${sizeKey}`}
                    onClick={() => handleSizeSwitch(sizeKey)}
                    className={`cursor-pointer rounded-lg border p-2 text-left transition ${
                      selected
                        ? 'border-sky-400 bg-sky-500/15 text-white shadow-sm'
                        : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-extrabold">{sizeKey}</span>
                      <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                        {t.widthM * t.depthM} m²
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-[10.5px] text-slate-400">
                      {lang === 'en' ? t.subtitleEn : t.subtitleZh}
                    </div>
                  </button>
                )
              })}
            </div>
          </section>

          <section className="mb-3.5">
            <label className="mb-1.5 block text-[11px] font-bold text-sky-300">
              {copy.venueSection}
            </label>
            <div className="space-y-1.5">
              {VENUE_ORDER.map((vId) => {
                const v = EXPO_VENUES[vId]
                const selected = config.venue === vId
                return (
                  <button
                    key={vId}
                    type="button"
                    data-testid={`venue-btn-${vId}`}
                    onClick={() => handleVenueSwitch(vId)}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                      selected
                        ? 'border-emerald-400/80 bg-emerald-500/12 text-white'
                        : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span className="truncate pr-2 font-medium">
                      {lang === 'en' ? v.nameEn : v.nameZh}
                    </span>
                    <span className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                      {v.currency} {v.symbol}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          <section className="mb-3.5 rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
            <div className="mb-2 text-[11px] font-bold text-sky-300">{copy.brandingSection}</div>
            <div className="space-y-2">
              <div>
                <label className="mb-0.5 block text-[10.5px] text-slate-400">
                  {copy.brandNameLabel}
                </label>
                <input
                  type="text"
                  data-testid="brand-name-input"
                  value={config.brandName}
                  maxLength={28}
                  onChange={(e) => setConfig((p) => ({ ...p, brandName: e.target.value }))}
                  className="w-full rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-white focus:border-sky-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-0.5 block text-[10.5px] text-slate-400">
                  {copy.taglineLabel}
                </label>
                <input
                  type="text"
                  value={config.tagline}
                  maxLength={56}
                  onChange={(e) => setConfig((p) => ({ ...p, tagline: e.target.value }))}
                  className="w-full rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-sky-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[10.5px] text-slate-400">
                  {copy.brandColorLabel}
                </label>
                <div className="flex items-center gap-1.5">
                  {BRAND_COLOR_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setConfig((p) => ({ ...p, primaryColor: hex }))}
                      style={{ backgroundColor: hex }}
                      aria-label={hex}
                      className={`h-6 w-6 cursor-pointer rounded-full transition ${
                        config.primaryColor.toLowerCase() === hex
                          ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-900'
                          : 'opacity-80 hover:opacity-100'
                      }`}
                    />
                  ))}
                  <input
                    type="color"
                    value={config.primaryColor}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, primaryColor: e.target.value }))
                    }
                    className="ml-auto h-6 w-8 cursor-pointer rounded border border-slate-700 bg-transparent"
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="mb-3.5">
            <label className="mb-1.5 block text-[11px] font-bold text-sky-300">
              {copy.floorFinishSection}
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {FLOOR_ORDER.map((fId) => {
                const f = FLOOR_FINISHES[fId]
                const selected = config.floorFinish === fId
                return (
                  <button
                    key={fId}
                    type="button"
                    onClick={() => setConfig((p) => ({ ...p, floorFinish: fId }))}
                    className={`cursor-pointer rounded-lg border p-2 text-center text-[11px] transition ${
                      selected
                        ? 'border-sky-400 bg-sky-500/15 text-white'
                        : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span
                      className="mx-auto mb-1 block h-3.5 w-8 rounded border border-white/15"
                      style={{ backgroundColor: f.color }}
                    />
                    <span className="block truncate font-medium">
                      {lang === 'en' ? f.shortEn : f.shortZh}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          <section className="mb-3.5 rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
            <div className="mb-2 text-[11px] font-bold text-sky-300">
              {copy.structureAvSection}
            </div>
            <label className="mb-2 flex cursor-pointer items-center justify-between text-xs">
              <span className="text-slate-200">{copy.trussToggleLabel}</span>
              <input
                type="checkbox"
                data-testid="truss-toggle"
                checked={config.hasTruss}
                onChange={(e) => setConfig((p) => ({ ...p, hasTruss: e.target.checked }))}
                className="h-4 w-4 accent-sky-500"
              />
            </label>

            {config.hasTruss && (
              <div className="mb-2.5">
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>{copy.trussHeightLabel}</span>
                  <span className="font-mono font-bold text-sky-300">
                    {config.trussHeightM.toFixed(1)} m
                  </span>
                </div>
                <input
                  type="range"
                  min={2.8}
                  max={4.8}
                  step={0.1}
                  data-testid="truss-height-slider"
                  value={config.trussHeightM}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, trussHeightM: Number(e.target.value) }))
                  }
                  className="w-full accent-sky-400"
                />
              </div>
            )}

            <div className="mb-2">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>{copy.ledWidthLabel}</span>
                <span className="font-mono font-bold text-emerald-300">
                  {config.ledWidthM.toFixed(1)} m
                </span>
              </div>
              <input
                type="range"
                min={1.5}
                max={activeTemplate.maxLedWidthM}
                step={0.5}
                data-testid="led-width-slider"
                value={Math.min(config.ledWidthM, activeTemplate.maxLedWidthM)}
                onChange={(e) =>
                  setConfig((p) => ({ ...p, ledWidthM: Number(e.target.value) }))
                }
                className="w-full accent-emerald-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>{copy.ledHeightLabel}</span>
                <span className="font-mono font-bold text-emerald-300">
                  {config.ledHeightM.toFixed(1)} m
                </span>
              </div>
              <input
                type="range"
                min={1.5}
                max={3.5}
                step={0.5}
                data-testid="led-height-slider"
                value={config.ledHeightM}
                onChange={(e) =>
                  setConfig((p) => ({ ...p, ledHeightM: Number(e.target.value) }))
                }
                className="w-full accent-emerald-400"
              />
            </div>
          </section>

          <section className="mb-3.5 rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
            <div className="mb-2 text-[11px] font-bold text-sky-300">{copy.furnitureSection}</div>
            <div className="space-y-2 text-xs">
              {[
                {
                  key: 'receptionCount' as const,
                  label: copy.receptionLabel,
                  min: 1,
                  max: 2,
                  val: config.receptionCount,
                },
                {
                  key: 'pedestalCount' as const,
                  label: copy.pedestalLabel,
                  min: 1,
                  max: 6,
                  val: config.pedestalCount,
                },
                {
                  key: 'meetingTableCount' as const,
                  label: copy.vipTableLabel,
                  min: 1,
                  max: 6,
                  val: config.meetingTableCount,
                },
              ].map((ctrl) => (
                <div key={ctrl.key} className="flex items-center justify-between">
                  <span className="text-slate-300">{ctrl.label}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setConfig((p) => ({
                          ...p,
                          [ctrl.key]: Math.max(ctrl.min, ctrl.val - 1),
                        }))
                      }
                      className="h-6 w-6 cursor-pointer rounded border border-slate-700 bg-slate-800 font-mono font-bold hover:bg-slate-700"
                    >
                      -
                    </button>
                    <span className="w-5 text-center font-mono font-bold text-white">
                      {ctrl.val}
                    </span>
                    <button
                      type="button"
                      data-testid={`inc-${ctrl.key}`}
                      onClick={() =>
                        setConfig((p) => ({
                          ...p,
                          [ctrl.key]: Math.min(ctrl.max, ctrl.val + 1),
                        }))
                      }
                      className="h-6 w-6 cursor-pointer rounded border border-slate-700 bg-slate-800 font-mono font-bold hover:bg-slate-700"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <button
            type="button"
            onClick={handleCopyShareUrl}
            className="mt-auto inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/90 py-2 text-xs font-semibold text-slate-200 transition hover:border-sky-400/60"
          >
            {copiedLink ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-300">{copy.copiedToast}</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-sky-400" />
                <span>{copy.copyShareUrlBtn}</span>
              </>
            )}
          </button>
        </aside>

        <section className="relative flex min-h-[420px] flex-col bg-slate-950">
          <div className="pointer-events-none absolute top-3 right-3 left-3 z-20 flex flex-wrap items-center justify-between gap-2">
            <div className="pointer-events-auto flex flex-wrap items-center gap-1 rounded-xl border border-slate-800/90 bg-slate-950/85 p-1 backdrop-blur">
              <span className="px-2 text-[10.5px] font-semibold text-slate-400">
                <Camera className="mr-1 inline h-3 w-3 text-sky-400" />
                {copy.cameraPresetsLabel}:
              </span>
              {CAMERA_PRESET_ORDER.map((presetId) => (
                <button
                  key={presetId}
                  type="button"
                  onClick={() => {
                    setCameraPreset(presetId)
                    setPresetTrigger((n) => n + 1)
                  }}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    cameraPreset === presetId
                      ? 'bg-sky-500 text-slate-950'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {copy.cameraLabels[presetId]}
                </button>
              ))}
            </div>

            <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800/90 bg-slate-950/85 p-1 backdrop-blur">
              <button
                type="button"
                data-testid="dimensions-toggle"
                onClick={() => setShowDimensions((v) => !v)}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  showDimensions
                    ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/40'
                    : 'text-slate-400 hover:bg-slate-800'
                }`}
              >
                <Ruler className="h-3 w-3" />
                {copy.dimensionsToggle}
              </button>

              <button
                type="button"
                data-testid="whitebox-toggle"
                onClick={() =>
                  setStyleMode((m) =>
                    m === 'expo_materials' ? 'pascal_whitebox' : 'expo_materials'
                  )
                }
                className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  styleMode === 'pascal_whitebox'
                    ? 'bg-slate-200 text-slate-950'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Box className="h-3 w-3" />
                {styleMode === 'pascal_whitebox' ? copy.materialsToggle : copy.whiteboxToggle}
              </button>

              <button
                type="button"
                data-testid="split-curtain-toggle"
                onClick={() => setShowSplitCurtain((v) => !v)}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  showSplitCurtain
                    ? 'bg-emerald-500 text-slate-950'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Sparkles className="h-3 w-3" />
                {copy.splitCurtainToggle}
              </button>
            </div>
          </div>

          <div className="relative flex-1 overflow-hidden">
            <ExpoBoothCanvas3D
              scene={parsedScene}
              config={config}
              bom={bom}
              cameraPreset={cameraPreset}
              presetTrigger={presetTrigger}
              styleMode={styleMode}
              showDimensions={showDimensions && !showProposalPreview}
              onRegisterSnapshot={registerSnapshot}
            />

            {showSplitCurtain && (
              <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ clipPath: `inset(0 0 0 ${curtainPct}%)` }}
                >
                  <img
                    src={curtainImageSrc}
                    alt={copy.splitAiRenderBadge}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-emerald-400 shadow-[0_0_12px_#10b981]"
                  style={{ left: `${curtainPct}%` }}
                />

                <div className="pointer-events-auto absolute bottom-12 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-slate-700 bg-slate-950/90 px-4 py-2 text-xs backdrop-blur">
                  <span className="font-semibold text-sky-300">{copy.splitLive3dBadge}</span>
                  <input
                    type="range"
                    min={5}
                    max={95}
                    value={curtainPct}
                    onChange={(e) => setCurtainPct(Number(e.target.value))}
                    className="w-36 accent-emerald-400"
                  />
                  <span className="font-semibold text-emerald-300">
                    {copy.splitAiRenderBadge}
                  </span>
                  <div className="ml-2 flex gap-1 border-l border-slate-700 pl-2">
                    <button
                      type="button"
                      onClick={() => setCurtainRenderKey('intersolar')}
                      className={`cursor-pointer rounded px-2 py-0.5 text-[10.5px] font-semibold ${
                        curtainRenderKey === 'intersolar'
                          ? 'bg-emerald-500/25 text-emerald-300'
                          : 'text-slate-400'
                      }`}
                    >
                      {copy.renderRefIntersolar}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurtainRenderKey('ces')}
                      className={`cursor-pointer rounded px-2 py-0.5 text-[10.5px] font-semibold ${
                        curtainRenderKey === 'ces'
                          ? 'bg-emerald-500/25 text-emerald-300'
                          : 'text-slate-400'
                      }`}
                    >
                      {copy.renderRefCes}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-slate-800/80 bg-slate-950/95 px-3.5 py-1.5 text-[11px] text-slate-400">
            <span>{copy.viewportHint}</span>
            <span className="font-mono text-slate-300">
              {parsedScene.widthM}m x {parsedScene.depthM}m · {parsedScene.nodeCount} MCP nodes
            </span>
          </div>
        </section>

        <aside className="flex min-h-0 flex-col overflow-y-auto border-l border-slate-800/80 bg-slate-900/65 p-3.5">
          <h2 className="mb-2 text-xs font-bold tracking-wide text-slate-100 uppercase">
            {copy.rightTitle}
          </h2>

          <div className="mb-3 rounded-xl border border-sky-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950/40 p-3.5">
            <div className="flex items-center justify-between text-[11px] text-slate-300">
              <span>{copy.turnkeyEstimateLabel}</span>
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 font-mono text-[10.5px] font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                {copy.savingsBadgePrefix} {bom.estimatedSavingsPct}%
              </span>
            </div>
            <div
              data-testid="bom-total-cost"
              className="mt-1 font-mono text-2xl font-black tracking-tight text-white"
            >
              {formatMoney(bom.totalCost, bom.symbol)}{' '}
              <span className="text-xs font-semibold text-slate-400">{bom.currency}</span>
            </div>
            <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
              <span>{copy.agencyBenchmarkLabel}:</span>
              <span className="font-mono line-through">
                {formatMoney(bom.traditionalAgencyBenchmarkCost, bom.symbol)}
              </span>
            </div>
            <div className="mt-2 border-t border-slate-800 pt-1.5 text-[10.5px] text-slate-400">
              {lang === 'en' ? activeVenue.complianceEn : activeVenue.complianceZh}
            </div>
          </div>

          <div className="mb-3 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-2.5">
              <div className="flex items-center gap-1 text-[10.5px] text-slate-400">
                <Layers className="h-3 w-3 text-sky-400" />
                {copy.kpiTruss}
              </div>
              <div data-testid="kpi-truss-m" className="mt-0.5 font-mono text-sm font-extrabold text-white">
                {bom.totalTrussLinearM} m
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-2.5">
              <div className="flex items-center gap-1 text-[10.5px] text-slate-400">
                <Eye className="h-3 w-3 text-emerald-400" />
                {copy.kpiLed}
              </div>
              <div data-testid="kpi-led-cabs" className="mt-0.5 font-mono text-sm font-extrabold text-white">
                {bom.ledCabinetCount} cabs
              </div>
              <div className="truncate font-mono text-[10px] text-slate-400">
                {bom.ledResolutionPx}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-2.5">
              <div className="flex items-center gap-1 text-[10.5px] text-slate-400">
                <Zap className="h-3 w-3 text-amber-400" />
                {copy.kpiPower}
              </div>
              <div data-testid="kpi-power-kw" className="mt-0.5 font-mono text-sm font-extrabold text-amber-300">
                {bom.peakPowerKw} kW
              </div>
              <div className="truncate font-mono text-[10px] text-slate-300">
                {bom.recommendedMainsDrop}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-2.5">
              <div className="flex items-center gap-1 text-[10.5px] text-slate-400">
                <Box className="h-3 w-3 text-indigo-400" />
                {copy.kpiFreight}
              </div>
              <div className="mt-0.5 font-mono text-sm font-extrabold text-white">
                {bom.shippingVolumeCbm} m³ · {bom.estimatedCrewHours}h
              </div>
            </div>
          </div>

          <div className="mb-3 rounded-xl border border-slate-800 bg-slate-950/70">
            <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2">
              <span className="text-[11px] font-bold text-slate-200">
                {copy.bomTableTitle} ({bom.items.length})
              </span>
              <button
                type="button"
                onClick={() => setShowFormulas((v) => !v)}
                className="inline-flex cursor-pointer items-center gap-1 text-[10.5px] font-semibold text-sky-400 hover:text-sky-300"
              >
                {showFormulas ? copy.hideFormulasLabel : copy.showFormulasLabel}
                {showFormulas ? (
                  <ChevronUp className="h-3 w-3" />
                ) : (
                  <ChevronDown className="h-3 w-3" />
                )}
              </button>
            </div>
            <div className="max-h-60 divide-y divide-slate-800/80 overflow-y-auto px-3 py-1">
              {bom.items.map((item) => (
                <div key={item.sku} className="py-1.5 text-[11px]">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="mr-1.5 font-mono text-[10px] text-sky-400">
                        {item.sku}
                      </span>
                      <span className="font-medium text-slate-200">
                        {lang === 'en' ? item.nameEn : item.nameZh}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono font-bold text-white">
                      {formatMoney(item.subtotal, bom.symbol)}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center justify-between text-[10px] text-slate-400">
                    <span>
                      {item.quantity} {item.unit} x {formatMoney(item.unitPrice, bom.symbol)}
                    </span>
                    <span className="text-slate-500">
                      {copy.categoryLabels[item.category]}
                    </span>
                  </div>
                  {showFormulas && (
                    <div className="mt-0.5 rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[9.5px] text-slate-400">
                      {item.geometricFormula}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="mb-3 flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/90 p-2.5">
            <QrCodeSvg url={publicQrUrl} sizePx={132} className="shrink-0" />
            <div className="min-w-0">
              <div className="text-xs font-bold text-white">{copy.qrTitle}</div>
              <p className="mt-0.5 text-[10.5px] text-slate-400">{copy.qrHint}</p>
              <div className="mt-1 truncate font-mono text-[9.5px] text-sky-400">
                {publicQrUrl}
              </div>
            </div>
          </div>

          <div className="mt-auto space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 py-2 text-xs font-semibold text-slate-100 transition hover:border-sky-400/60"
              >
                <Download className="h-3.5 w-3.5 text-sky-400" />
                {copy.downloadCsvBtn}
              </button>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-sky-500 py-2 text-xs font-bold text-slate-950 transition hover:bg-sky-400"
              >
                <Printer className="h-3.5 w-3.5" />
                {copy.exportPdfBtn}
              </button>
            </div>

            <a
              href={dispatchLinks.whatsappHref}
              target="_blank"
              rel="noreferrer"
              data-testid="whatsapp-rfq-link"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 shadow transition hover:bg-emerald-400"
            >
              <MessageCircle className="h-4 w-4" />
              {copy.whatsappCta} ({AUTHOR_CONTACTS.phoneDisplay})
            </a>

            <a
              href={dispatchLinks.mailtoHref}
              data-testid="email-rfq-link"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800/90 py-2 text-xs font-semibold text-slate-200 transition hover:border-sky-400/60 hover:text-white"
            >
              <Mail className="h-3.5 w-3.5 text-sky-400" />
              {copy.emailCta} ({AUTHOR_CONTACTS.email})
            </a>
          </div>
        </aside>
      </main>

      {showProposalPreview && (
        <div
          data-testid="proposal-preview-modal"
          className="no-print fixed inset-0 z-50 flex flex-col overflow-y-auto bg-slate-950/90 p-4 backdrop-blur-sm"
        >
          <div className="mx-auto mb-3 flex w-full max-w-[210mm] items-center justify-between rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5">
            <span className="text-xs font-bold text-slate-200">{copy.proposalDocBadge}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrintPdf}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-sky-400"
              >
                <Printer className="h-3.5 w-3.5" />
                {copy.exportPdfBtn}
              </button>
              <button
                type="button"
                onClick={() => setShowProposalPreview(false)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
              >
                {copy.closePreviewBtn}
              </button>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[210mm] overflow-hidden rounded-xl shadow-2xl">
            <ProposalPrintSheet
              config={config}
              bom={bom}
              lang={lang}
              shareUrl={publicQrUrl}
              liveSnapshotDataUrl={liveSnapshotUrl}
            />
          </div>
        </div>
      )}

      <div className="print-only-sheet">
        <ProposalPrintSheet
          config={config}
          bom={bom}
          lang={lang}
          shareUrl={publicQrUrl}
          liveSnapshotDataUrl={liveSnapshotUrl}
        />
      </div>
    </div>
  )
}
