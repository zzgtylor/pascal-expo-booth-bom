import type {
  BomLineItem,
  BomSummary,
  BoothConfigState,
  BoothSizeKey,
  BoothTemplateSpec,
  ExpoVenueId,
  ExpoVenueSpec,
  FloorFinishId,
  FloorFinishSpec,
  Language,
  MainsDropRecommendation,
} from './types'

export const AUTHOR_CONTACTS = {
  xHandle: '@ZzgTylor',
  xUrl: 'https://x.com/ZzgTylor',
  email: 'fiee973939@gmail.com',
  mailtoUrl: 'mailto:fiee973939@gmail.com',
  phoneDisplay: '+1 (448) 442-6128',
  whatsappUrl: 'https://wa.me/14484426128',
  publicDemoBaseUrl: 'https://zzgtylor.github.io/pascal-expo-booth-bom/',
} as const

export const BOOTH_TEMPLATES: Record<BoothSizeKey, BoothTemplateSpec> = {
  '3x3': {
    key: '3x3',
    labelEn: '3m x 3m (9 sqm)',
    labelZh: '3m x 3m 标准内嵌展位 (9 m²)',
    subtitleEn: '1-Side Open Inline Shell-Scheme',
    subtitleZh: '单面开口标准标摊升级',
    widthM: 3,
    depthM: 3,
    openSides: 1,
    ledWallCount: 1,
    hasCenterTrussSpine: false,
    trussSpanOffsetM: 0.4,
    backdropLinearM: 9,
    defaultHasTruss: false,
    defaultTrussHeightM: 3.2,
    defaultLedWidthM: 2.0,
    defaultLedHeightM: 1.5,
    maxLedWidthM: 2.5,
    defaultReceptionCount: 1,
    defaultPedestalCount: 1,
    defaultMeetingTableCount: 1,
    renderReferencePath: './renders/booth-6x9-intersolar.jpg',
  },
  '6x6': {
    key: '6x6',
    labelEn: '6m x 6m (36 sqm)',
    labelZh: '6m x 6m 双开转角展台 (36 m²)',
    subtitleEn: '2-Side Open Corner Peninsula',
    subtitleZh: '双面开口转角特装展台',
    widthM: 6,
    depthM: 6,
    openSides: 2,
    ledWallCount: 1,
    hasCenterTrussSpine: false,
    trussSpanOffsetM: 0.6,
    backdropLinearM: 6,
    defaultHasTruss: true,
    defaultTrussHeightM: 3.8,
    defaultLedWidthM: 3.5,
    defaultLedHeightM: 2.5,
    maxLedWidthM: 5.0,
    defaultReceptionCount: 1,
    defaultPedestalCount: 2,
    defaultMeetingTableCount: 2,
    renderReferencePath: './renders/booth-6x9-intersolar.jpg',
  },
  '6x9': {
    key: '6x9',
    labelEn: '9m x 6m (54 sqm)',
    labelZh: '9m x 6m 三开半岛展台 (54 m²)',
    subtitleEn: '3-Side Open Peninsula Stand',
    subtitleZh: '三面开口主力出海半岛展台',
    widthM: 9,
    depthM: 6,
    openSides: 3,
    ledWallCount: 1,
    hasCenterTrussSpine: false,
    trussSpanOffsetM: 0.6,
    backdropLinearM: 7.5,
    defaultHasTruss: true,
    defaultTrussHeightM: 4.1,
    defaultLedWidthM: 4.5,
    defaultLedHeightM: 2.5,
    maxLedWidthM: 6.5,
    defaultReceptionCount: 1,
    defaultPedestalCount: 3,
    defaultMeetingTableCount: 3,
    renderReferencePath: './renders/booth-6x9-intersolar.jpg',
  },
  '9x12': {
    key: '9x12',
    labelEn: '12m x 9m (108 sqm)',
    labelZh: '12m x 9m 四开旗舰岛型展台 (108 m²)',
    subtitleEn: '4-Side Open Flagship Island',
    subtitleZh: '四面全开双面 LED 旗舰岛展',
    widthM: 12,
    depthM: 9,
    openSides: 4,
    ledWallCount: 2,
    hasCenterTrussSpine: true,
    trussSpanOffsetM: 0.8,
    backdropLinearM: 8,
    defaultHasTruss: true,
    defaultTrussHeightM: 4.5,
    defaultLedWidthM: 5.5,
    defaultLedHeightM: 3.0,
    maxLedWidthM: 6.5,
    defaultReceptionCount: 2,
    defaultPedestalCount: 4,
    defaultMeetingTableCount: 4,
    renderReferencePath: './renders/booth-9x12-ces.jpg',
  },
}

export const EXPO_VENUES: Record<ExpoVenueId, ExpoVenueSpec> = {
  intersolar_munich: {
    id: 'intersolar_munich',
    nameEn: 'Intersolar Europe · Messe München',
    nameZh: '德国慕尼黑光伏储能展 (Intersolar Munich)',
    shortEn: 'Intersolar Munich',
    shortZh: '慕尼黑 Intersolar',
    cityEn: 'Munich, Germany',
    cityZh: '德国 · 慕尼黑',
    currency: 'EUR',
    symbol: '€',
    hardwareRateFactor: 1.0,
    laborHourlyRate: 78,
    drayagePerCbm: 165,
    riggingPointFee: 340,
    complianceEn: 'DIN 4102 B1 flame-retardant fabrics & TÜV Süd structural ballast sign-off',
    complianceZh: '符合德国 Messe München 展馆 DIN 4102 B1 阻燃及 TÜV 结构配重认证',
    renderReferencePath: './renders/booth-6x9-intersolar.jpg',
  },
  ces_las_vegas: {
    id: 'ces_las_vegas',
    nameEn: 'CES · Las Vegas Convention Center (LVCC)',
    nameZh: '美国拉斯维加斯消费电子展 (CES Las Vegas)',
    shortEn: 'CES Las Vegas',
    shortZh: '拉斯维加斯 CES',
    cityEn: 'Las Vegas, NV, USA',
    cityZh: '美国 · 拉斯维加斯',
    currency: 'USD',
    symbol: '$',
    hardwareRateFactor: 1.18,
    laborHourlyRate: 138,
    drayagePerCbm: 320,
    riggingPointFee: 580,
    complianceEn: 'NFPA 701 fire certificate, UL-listed P2.5 cabinets & LVCC union drayage',
    complianceZh: '含美国 LVCC 展馆 NFPA 701 防火认证、UL 认证箱体及工会进场物流',
    renderReferencePath: './renders/booth-9x12-ces.jpg',
  },
  hannover_messe: {
    id: 'hannover_messe',
    nameEn: 'Hannover Messe · Deutsche Messe',
    nameZh: '德国汉诺威工业博览会 (Hannover Messe)',
    shortEn: 'Hannover Messe',
    shortZh: '汉诺威工业展',
    cityEn: 'Hanover, Germany',
    cityZh: '德国 · 汉诺威',
    currency: 'EUR',
    symbol: '€',
    hardwareRateFactor: 0.96,
    laborHourlyRate: 74,
    drayagePerCbm: 150,
    riggingPointFee: 310,
    complianceEn: 'Deutsche Messe Technical Rules 4.4 & VDE 0100-711 exhibition electrical distribution',
    complianceZh: '符合汉诺威展览中心技术规范 4.4 与德国 VDE 0100-711 临展配电标准',
    renderReferencePath: './renders/booth-6x9-intersolar.jpg',
  },
}

export const FLOOR_FINISHES: Record<FloorFinishId, FloorFinishSpec> = {
  oak: {
    id: 'oak',
    nameEn: 'European Warm Oak Laminate',
    nameZh: '欧洲暖橡木模块化地板',
    shortEn: 'Warm Oak',
    shortZh: '欧洲橡木',
    color: '#c9a679',
    roughness: 0.42,
    baseRatePerSqm: 92,
  },
  slate: {
    id: 'slate',
    nameEn: 'Architectural Dark Slate Tile',
    nameZh: '建筑深灰岩板快装地台',
    shortEn: 'Dark Slate',
    shortZh: '深灰岩板',
    color: '#1e293b',
    roughness: 0.48,
    baseRatePerSqm: 86,
  },
  carpet: {
    id: 'carpet',
    nameEn: 'B1 Charcoal Exhibition Carpet',
    nameZh: 'B1 阻燃展览炭黑地毯',
    shortEn: 'B1 Carpet',
    shortZh: '炭黑地毯',
    color: '#27272a',
    roughness: 0.88,
    baseRatePerSqm: 64,
  },
}

export const BRAND_COLOR_SWATCHES = [
  '#0ea5e9',
  '#10b981',
  '#f59e0b',
  '#6366f1',
  '#ef4444',
  '#14b8a6',
] as const

export function createDefaultBoothConfig(size: BoothSizeKey = '6x9'): BoothConfigState {
  const tpl = BOOTH_TEMPLATES[size]
  return {
    size,
    venue: size === '9x12' ? 'ces_las_vegas' : 'intersolar_munich',
    brandName: 'VOLTGRID TECH',
    tagline: 'Next-Gen Clean Energy & AI Power Systems',
    primaryColor: '#0ea5e9',
    floorFinish: 'oak',
    hasTruss: tpl.defaultHasTruss,
    trussHeightM: tpl.defaultTrussHeightM,
    ledWidthM: tpl.defaultLedWidthM,
    ledHeightM: tpl.defaultLedHeightM,
    receptionCount: tpl.defaultReceptionCount,
    pedestalCount: tpl.defaultPedestalCount,
    meetingTableCount: tpl.defaultMeetingTableCount,
  }
}

export function applyBoothSizePreset(
  prev: BoothConfigState,
  nextSize: BoothSizeKey
): BoothConfigState {
  const tpl = BOOTH_TEMPLATES[nextSize]
  return {
    ...prev,
    size: nextSize,
    hasTruss: tpl.defaultHasTruss,
    trussHeightM: tpl.defaultTrussHeightM,
    ledWidthM: tpl.defaultLedWidthM,
    ledHeightM: tpl.defaultLedHeightM,
    receptionCount: tpl.defaultReceptionCount,
    pedestalCount: tpl.defaultPedestalCount,
    meetingTableCount: tpl.defaultMeetingTableCount,
  }
}

export function computeTrussDimensions(size: BoothSizeKey, trussHeightM: number): {
  spanW: number
  spanD: number
  perimeterSpanM: number
  spineM: number
  legsM: number
  totalLinearM: number
  cornerBlocks: number
} {
  const tpl = BOOTH_TEMPLATES[size]
  const spanW = Number((tpl.widthM - tpl.trussSpanOffsetM).toFixed(2))
  const spanD = Number((tpl.depthM - tpl.trussSpanOffsetM).toFixed(2))
  const perimeterSpanM = Number((2 * (spanW + spanD)).toFixed(2))
  const spineM = tpl.hasCenterTrussSpine ? spanW : 0
  const legsM = Number((4 * trussHeightM).toFixed(2))
  const totalLinearM = Number((perimeterSpanM + spineM + legsM).toFixed(2))
  const cornerBlocks = tpl.hasCenterTrussSpine ? 6 : 4
  return {
    spanW,
    spanD,
    perimeterSpanM,
    spineM,
    legsM,
    totalLinearM,
    cornerBlocks,
  }
}

export function recommendMainsDrop(peakPowerKw: number): MainsDropRecommendation {
  if (peakPowerKw <= 3.2) return '16A Single-Phase'
  if (peakPowerKw <= 16.5) return '32A 3-Phase CEE'
  return '63A 3-Phase CEE'
}

export function calculateBoothBom(config: BoothConfigState): BomSummary {
  const tpl = BOOTH_TEMPLATES[config.size]
  const venue = EXPO_VENUES[config.venue]
  const floorSpec = FLOOR_FINISHES[config.floorFinish]
  const rate = (eurBase: number) => Math.round(eurBase * venue.hardwareRateFactor)

  const items: BomLineItem[] = []
  const pushItem = (
    sku: string,
    category: BomLineItem['category'],
    nameEn: string,
    nameZh: string,
    quantity: number,
    unit: string,
    unitPrice: number,
    geometricFormula: string
  ) => {
    const cleanQty = Number(quantity.toFixed(2))
    const subtotal = Math.round(cleanQty * unitPrice)
    items.push({
      sku,
      category,
      nameEn,
      nameZh,
      quantity: cleanQty,
      unit,
      unitPrice,
      subtotal,
      geometricFormula,
    })
  }

  let totalTrussLinearM = 0
  let spotlightCount = 0

  if (config.hasTruss) {
    const truss = computeTrussDimensions(config.size, config.trussHeightM)
    totalTrussLinearM = truss.totalLinearM
    const spineExpr = truss.spineM > 0 ? ` + ${truss.spineM}m spine` : ''
    pushItem(
      'TR-6082-300',
      'rigging',
      '300x300mm 6082-T6 Extruded Box Truss Grid & Tower Legs',
      '300x300mm 6082-T6 铝合金方管桁架与立柱系统',
      totalTrussLinearM,
      'm',
      rate(88),
      `2*(${truss.spanW}+${truss.spanD})${spineExpr} + 4*${config.trussHeightM} = ${totalTrussLinearM} m`
    )
    pushItem(
      'TR-BLK-6W',
      'rigging',
      '6-Way 300mm Box Truss Corner Junctions & Steel Ballast Bases',
      '300mm 六向桁架转角方套与钢制配重底座',
      truss.cornerBlocks,
      'pcs',
      rate(165),
      truss.spineM > 0 ? '4 corners + 2 center spine T-blocks' : '4 corner tower junctions'
    )
    const fasciaAreaSqm = Number((0.65 * truss.spanW * 0.52 * 2).toFixed(2))
    pushItem(
      'TR-SEG-LBX',
      'rigging',
      'Double-Sided Hanging SEG LED Lightbox Brand Fascia',
      '高空双面卡布发光品牌门头灯箱',
      fasciaAreaSqm,
      'm²',
      rate(210),
      `0.65*${truss.spanW}m * 0.52m * 2 sides = ${fasciaAreaSqm} m²`
    )
    spotlightCount = Math.ceil(truss.perimeterSpanM / 1.4)
    pushItem(
      'LT-COB-30W',
      'electrical',
      '30W High-CRI 4000K COB LED Track Expo Spotlights',
      '30W 高显指 4000K 导轨射灯 (桁架挂载)',
      spotlightCount,
      'pcs',
      rate(48),
      `ceil(${truss.perimeterSpanM}m perimeter / 1.4m spacing) = ${spotlightCount} pcs`
    )
  } else {
    const wallPerim = 2 * (tpl.widthM + tpl.depthM)
    spotlightCount = Math.ceil(wallPerim / 2.0)
    pushItem(
      'LT-ARM-30W',
      'electrical',
      '30W Cantilever Arm LED Exhibition Floodlights',
      '30W 长臂展墙射灯',
      spotlightCount,
      'pcs',
      rate(42),
      `ceil(${wallPerim}m perimeter / 2.0m) = ${spotlightCount} pcs`
    )
  }

  const floorAreaSqm = tpl.widthM * tpl.depthM
  pushItem(
    `FL-MOD-${config.floorFinish.toUpperCase()}`,
    'flooring',
    `100mm Raised Cable-Channel Platform + ${floorSpec.nameEn}`,
    `100mm 模块化走线架空地台 + ${floorSpec.nameZh}`,
    floorAreaSqm,
    'm²',
    rate(floorSpec.baseRatePerSqm),
    `${tpl.widthM}m * ${tpl.depthM}m = ${floorAreaSqm} m²`
  )

  const rampPerimeterM = 2 * (tpl.widthM + tpl.depthM)
  pushItem(
    'FL-RMP-LED',
    'flooring',
    'ADA Beveled Anodized Aluminum Ramp Trim with Edge LED Strip',
    '防绊倒斜坡铝型材收边条 (内嵌隐藏灯带)',
    rampPerimeterM,
    'm',
    rate(36),
    `2 * (${tpl.widthM}m + ${tpl.depthM}m) = ${rampPerimeterM} m`
  )

  const ledCols = Math.max(1, Math.round(config.ledWidthM / 0.5))
  const ledRows = Math.max(1, Math.round(config.ledHeightM / 0.5))
  const wallCount = tpl.ledWallCount
  const ledCabinetCount = ledCols * ledRows * wallCount
  const pxW = ledCols * 200
  const pxH = ledRows * 200
  const ledResolutionPx =
    wallCount > 1 ? `${pxW} x ${pxH} px (x${wallCount})` : `${pxW} x ${pxH} px`

  pushItem(
    'AV-P25-500',
    'av_led',
    'P2.5 500x500mm Die-Cast Aluminum Direct-View LED Cabinets (Turnkey Rental)',
    'P2.5 500x500mm 压铸铝高清直显 LED 箱体 (全套租赁含钢构)',
    ledCabinetCount,
    'cabs',
    rate(145),
    `${ledCols} cols * ${ledRows} rows * ${wallCount} wall(s) = ${ledCabinetCount} cabinets`
  )

  pushItem(
    'AV-NVS-4K',
    'av_led',
    'Novastar 4K Video Processor, Play-Out Media Server & Rear Ballast Frame',
    'Novastar 4K 视频处理器、播控主机及背部配重钢架',
    wallCount,
    'set',
    rate(680),
    `${wallCount} independent LED video wall feed(s)`
  )

  const acousticWallSqm = Number((tpl.backdropLinearM * 2.5).toFixed(2))
  pushItem(
    'MW-SEG-250',
    'millwork',
    '2.5m Modular Aluminum Extrusion & B1 Dye-Sublimation Tension Wall',
    '2.5m 模块化铝型材展墙与 B1 阻燃热转印画面',
    acousticWallSqm,
    'm²',
    rate(94),
    `${tpl.backdropLinearM}m linear backdrop * 2.5m height = ${acousticWallSqm} m²`
  )

  pushItem(
    'MW-RCP-180',
    'millwork',
    '1.8m Illuminated Brand Reception Counter with Lockable Storage',
    '1.8m 品牌发光前台接待桌 (含带锁储物柜)',
    config.receptionCount,
    'pcs',
    rate(690),
    `${config.receptionCount} welcome reception station(s)`
  )

  pushItem(
    'MW-PED-080',
    'millwork',
    'Backlit Hero Product Display Pedestal with Brand LED Halo Collar',
    '展品发光展示柱台 (含品牌色 LED 灯环)',
    config.pedestalCount,
    'pcs',
    rate(410),
    `${config.pedestalCount} hero hardware display plinth(s)`
  )

  pushItem(
    'FN-VIP-4S',
    'millwork',
    'VIP B2B Negotiation Round Table + 4 Upholstered Conference Chairs',
    'VIP 商务洽谈圆桌 + 4 把软包会客椅组合',
    config.meetingTableCount,
    'set',
    rate(460),
    `${config.meetingTableCount} table cluster(s) (${config.meetingTableCount * 4} seats)`
  )

  const ledPowerKw = ledCabinetCount * 0.16
  const lightingPowerKw = spotlightCount * 0.03 + (config.hasTruss ? 0.35 : 0.12)
  const millworkSocketsKw =
    config.receptionCount * 0.25 +
    config.pedestalCount * 0.18 +
    config.meetingTableCount * 0.15
  const peakPowerKw = Number((ledPowerKw + lightingPowerKw + millworkSocketsKw).toFixed(2))
  const recommendedMainsDrop = recommendMainsDrop(peakPowerKw)

  const distroBasePrice =
    recommendedMainsDrop === '16A Single-Phase'
      ? 420
      : recommendedMainsDrop === '32A 3-Phase CEE'
        ? 860
        : 1380

  pushItem(
    'EL-DIST-CEE',
    'electrical',
    `${recommendedMainsDrop} RCD Breaker Sub-Distribution Box & Underfloor Cabling`,
    `${recommendedMainsDrop} 展馆三级漏保配电箱及地台暗敷线缆`,
    1,
    'lot',
    rate(distroBasePrice),
    `${peakPowerKw} kW peak (${ledCabinetCount}*0.16kW LED + ${lightingPowerKw.toFixed(2)}kW light + ${millworkSocketsKw.toFixed(2)}kW sockets)`
  )

  const rawShippingCbm =
    floorAreaSqm * 0.11 +
    totalTrussLinearM * 0.115 +
    Math.ceil(ledCabinetCount / 6) * 0.48 +
    config.receptionCount * 1.35 +
    config.pedestalCount * 0.72 +
    config.meetingTableCount * 0.95
  const shippingVolumeCbm = Number(rawShippingCbm.toFixed(1))

  pushItem(
    'LG-DRAY-CBM',
    'logistics_labor',
    `${venue.shortEn} Drayage, Forklift Marshaling & Empty Flightcase Storage`,
    `${venue.shortZh} 展馆进出馆物流、叉车卸货及空箱仓储`,
    shippingVolumeCbm,
    'm³',
    venue.drayagePerCbm,
    `Platform + truss + ${Math.ceil(ledCabinetCount / 6)} LED roadcases + millwork = ${shippingVolumeCbm} m³`
  )

  const estimatedCrewHours = Math.round(
    floorAreaSqm * 0.65 +
      totalTrussLinearM * 0.45 +
      ledCabinetCount * 0.22 +
      (config.receptionCount + config.pedestalCount + config.meetingTableCount) * 1.5
  )

  pushItem(
    'LB-CREW-HR',
    'logistics_labor',
    `Turnkey Stand Installation, AV Commissioning & Dismantle Crew (${venue.cityEn})`,
    `当地持证搭建团队进场安装、LED 联调及撤展工时 (${venue.cityZh})`,
    estimatedCrewHours,
    'hrs',
    venue.laborHourlyRate,
    `${floorAreaSqm}m²*0.65 + ${totalTrussLinearM}m*0.45 + ${ledCabinetCount}cabs*0.22 + furniture = ${estimatedCrewHours} hrs`
  )

  if (config.hasTruss) {
    const rigPoints = tpl.hasCenterTrussSpine ? 6 : 4
    pushItem(
      'LG-RIG-CERT',
      'logistics_labor',
      'Venue Structural Ballast & Rigging Safety Sign-Off',
      '展馆结构安全签字与高空桁架核验费',
      rigPoints,
      'pts',
      venue.riggingPointFee,
      `${rigPoints} structural tower/rigging inspection points`
    )
  }

  const totalCost = items.reduce((acc, item) => acc + item.subtotal, 0)
  const traditionalAgencyBenchmarkCost = Math.round(totalCost * 1.45 + floorAreaSqm * 45)
  const estimatedSavingsPct = Math.round(
    ((traditionalAgencyBenchmarkCost - totalCost) / traditionalAgencyBenchmarkCost) * 100
  )

  return {
    currency: venue.currency,
    symbol: venue.symbol,
    items,
    totalTrussLinearM,
    floorAreaSqm,
    ledCabinetCount,
    ledResolutionPx,
    peakPowerKw,
    recommendedMainsDrop,
    shippingVolumeCbm,
    estimatedCrewHours,
    totalCost,
    traditionalAgencyBenchmarkCost,
    estimatedSavingsPct,
  }
}

export function formatMoney(amount: number, symbol: '€' | '$'): string {
  return `${symbol}${Math.round(amount).toLocaleString('en-US')}`
}

export function encodeConfigToShareUrl(
  config: BoothConfigState,
  lang: Language,
  baseOriginUrl?: string
): string {
  const base = (baseOriginUrl ?? AUTHOR_CONTACTS.publicDemoBaseUrl).split('?')[0]
  const params = new URLSearchParams()
  params.set('size', config.size)
  params.set('venue', config.venue)
  params.set('brand', config.brandName.slice(0, 24))
  const defaultTag = 'Next-Gen Clean Energy & AI Power Systems'
  if (config.tagline.trim() && config.tagline !== defaultTag) {
    params.set('tag', config.tagline.slice(0, 36))
  }
  params.set('color', config.primaryColor.replace('#', ''))
  params.set('floor', config.floorFinish)
  params.set('truss', config.hasTruss ? String(config.trussHeightM) : '0')
  params.set('led', `${config.ledWidthM}x${config.ledHeightM}`)
  params.set('r', String(config.receptionCount))
  params.set('p', String(config.pedestalCount))
  params.set('m', String(config.meetingTableCount))
  if (lang === 'en') {
    params.set('lang', 'en')
  }
  return `${base}?${params.toString()}`
}

function clampNumber(val: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(val)) return fallback
  return Math.min(max, Math.max(min, val))
}

export function parseConfigFromSearchParams(search: string): {
  config: BoothConfigState
  lang: Language
} {
  const params = new URLSearchParams(search)
  const lang: Language = params.get('lang') === 'en' ? 'en' : 'zh'

  const rawSize = params.get('size')
  const size: BoothSizeKey =
    rawSize === '3x3' || rawSize === '6x6' || rawSize === '6x9' || rawSize === '9x12'
      ? rawSize
      : '6x9'

  const base = createDefaultBoothConfig(size)

  const rawVenue = params.get('venue')
  if (
    rawVenue === 'intersolar_munich' ||
    rawVenue === 'ces_las_vegas' ||
    rawVenue === 'hannover_messe'
  ) {
    base.venue = rawVenue
  }

  const brand = params.get('brand')
  if (brand && brand.trim()) {
    base.brandName = brand.trim().slice(0, 32)
  }

  const tag = params.get('tag')
  if (tag && tag.trim()) {
    base.tagline = tag.trim().slice(0, 64)
  }

  const color = params.get('color')
  if (color && /^[0-9a-fA-F]{6}$/.test(color.replace('#', ''))) {
    base.primaryColor = `#${color.replace('#', '').toLowerCase()}`
  }

  const floor = params.get('floor')
  if (floor === 'oak' || floor === 'slate' || floor === 'carpet') {
    base.floorFinish = floor
  }

  const trussParam = params.get('truss')
  if (trussParam !== null) {
    if (trussParam === '0' || trussParam === 'false') {
      base.hasTruss = false
    } else {
      base.hasTruss = true
      base.trussHeightM = Number(
        clampNumber(Number(trussParam), 2.8, 4.8, base.trussHeightM).toFixed(1)
      )
    }
  }

  const ledParam = params.get('led')
  if (ledParam && ledParam.includes('x')) {
    const [wStr, hStr] = ledParam.split('x')
    const maxW = BOOTH_TEMPLATES[size].maxLedWidthM
    const w = Math.round(clampNumber(Number(wStr), 1.5, maxW, base.ledWidthM) * 2) / 2
    const h = Math.round(clampNumber(Number(hStr), 1.5, 3.5, base.ledHeightM) * 2) / 2
    base.ledWidthM = w
    base.ledHeightM = h
  }

  const rParam = params.get('r')
  if (rParam !== null) {
    base.receptionCount = Math.round(clampNumber(Number(rParam), 1, 2, base.receptionCount))
  }

  const pParam = params.get('p')
  if (pParam !== null) {
    base.pedestalCount = Math.round(clampNumber(Number(pParam), 1, 6, base.pedestalCount))
  }

  const mParam = params.get('m')
  if (mParam !== null) {
    base.meetingTableCount = Math.round(
      clampNumber(Number(mParam), 1, 6, base.meetingTableCount)
    )
  }

  return { config: base, lang }
}

export function buildCsvBomExport(
  config: BoothConfigState,
  bom: BomSummary,
  lang: Language
): string {
  const escapeCsv = (val: string | number) => {
    const s = String(val)
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`
    }
    return s
  }

  const headers =
    lang === 'en'
      ? [
          'SKU',
          'Category',
          'Specification',
          'Quantity',
          'Unit',
          `Unit Price (${bom.currency})`,
          `Subtotal (${bom.currency})`,
          'Geometric Formula',
        ]
      : [
          '物料编码 SKU',
          '分项类别',
          '规格说明',
          '数量',
          '单位',
          `单价 (${bom.currency})`,
          `小计 (${bom.currency})`,
          '几何计算公式',
        ]

  const rows = [headers.map(escapeCsv).join(',')]
  for (const item of bom.items) {
    rows.push(
      [
        item.sku,
        item.category,
        lang === 'en' ? item.nameEn : item.nameZh,
        item.quantity,
        item.unit,
        item.unitPrice,
        item.subtotal,
        item.geometricFormula,
      ]
        .map(escapeCsv)
        .join(',')
    )
  }
  rows.push('')
  rows.push(
    [
      'TOTAL',
      config.size,
      `${config.brandName} (${EXPO_VENUES[config.venue].shortEn})`,
      bom.floorAreaSqm,
      'm²',
      '',
      bom.totalCost,
      `Mains: ${bom.recommendedMainsDrop} (${bom.peakPowerKw} kW) | Freight: ${bom.shippingVolumeCbm} m³`,
    ]
      .map(escapeCsv)
      .join(',')
  )
  return `\uFEFF${rows.join('\n')}`
}

export function buildQuoteDispatchLinks(
  config: BoothConfigState,
  bom: BomSummary,
  shareUrl: string,
  lang: Language
): {
  whatsappHref: string
  mailtoHref: string
  markdownSummary: string
} {
  const venue = EXPO_VENUES[config.venue]
  const tpl = BOOTH_TEMPLATES[config.size]
  const totalFormatted = formatMoney(bom.totalCost, bom.symbol)

  const summaryEn = [
    `[Turnkey Overseas Expo Booth RFQ - ${config.brandName}]`,
    `Venue: ${venue.nameEn}`,
    `Footprint: ${tpl.widthM}m x ${tpl.depthM}m (${bom.floorAreaSqm} sqm, ${tpl.openSides}-side open)`,
    `Box Truss: ${bom.totalTrussLinearM} m | P2.5 LED: ${bom.ledCabinetCount} cabinets (${bom.ledResolutionPx})`,
    `Power & Mains: ${bom.peakPowerKw} kW (${bom.recommendedMainsDrop}) | Freight: ${bom.shippingVolumeCbm} m³`,
    `Furniture: ${config.receptionCount} Reception, ${config.pedestalCount} Pedestals, ${config.meetingTableCount} VIP Tables`,
    `Estimated Turnkey Total: ${totalFormatted} (${bom.currency})`,
    `Live 3D Booth & BOM Link: ${shareUrl}`,
  ].join('\n')

  const summaryZh = [
    `【出海展会 3D 展台全包询价单 · ${config.brandName}】`,
    `目标展会: ${venue.nameZh}`,
    `展位规格: ${tpl.widthM}m x ${tpl.depthM}m (${bom.floorAreaSqm} m², ${tpl.openSides}面开口)`,
    `铝桁架总长: ${bom.totalTrussLinearM} m | P2.5 LED: ${bom.ledCabinetCount} 块箱体 (${bom.ledResolutionPx})`,
    `峰值功率与主电: ${bom.peakPowerKw} kW (${bom.recommendedMainsDrop}) | 物流体积: ${bom.shippingVolumeCbm} m³`,
    `展具配置: ${config.receptionCount} 接待台 / ${config.pedestalCount} 发光展柱 / ${config.meetingTableCount} 洽谈桌组`,
    `全包预估总价: ${totalFormatted} (${bom.currency})`,
    `实时 3D 展台与 BOM 链接: ${shareUrl}`,
  ].join('\n')

  const activeText = lang === 'en' ? summaryEn : summaryZh
  const subject =
    lang === 'en'
      ? `Turnkey Expo Booth Quote: ${config.brandName} · ${tpl.widthM}x${tpl.depthM}m @ ${venue.shortEn} (${totalFormatted})`
      : `出海展台全包询价: ${config.brandName} · ${tpl.widthM}x${tpl.depthM}m @ ${venue.shortZh} (${totalFormatted})`

  return {
    whatsappHref: `${AUTHOR_CONTACTS.whatsappUrl}?text=${encodeURIComponent(activeText)}`,
    mailtoHref: `${AUTHOR_CONTACTS.mailtoUrl}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(activeText)}`,
    markdownSummary: activeText,
  }
}
