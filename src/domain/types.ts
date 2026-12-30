export type Language = 'zh' | 'en'

export type BoothSizeKey = '3x3' | '6x6' | '6x9' | '9x12'

export type ExpoVenueId = 'intersolar_munich' | 'ces_las_vegas' | 'hannover_messe'

export type FloorFinishId = 'oak' | 'slate' | 'carpet'

export type CameraPresetId = 'hero_aisle' | 'front_reception' | 'top_plan' | 'vip_lounge'

export type RenderStyleMode = 'expo_materials' | 'pascal_whitebox'

export type MainsDropRecommendation =
  | '16A Single-Phase'
  | '32A 3-Phase CEE'
  | '63A 3-Phase CEE'

export interface BoothConfigState {
  size: BoothSizeKey
  venue: ExpoVenueId
  brandName: string
  tagline: string
  primaryColor: string
  floorFinish: FloorFinishId
  hasTruss: boolean
  trussHeightM: number
  ledWidthM: number
  ledHeightM: number
  receptionCount: number
  pedestalCount: number
  meetingTableCount: number
}

export type BomCategory =
  | 'rigging'
  | 'flooring'
  | 'av_led'
  | 'millwork'
  | 'electrical'
  | 'logistics_labor'

export interface BomLineItem {
  sku: string
  category: BomCategory
  nameEn: string
  nameZh: string
  quantity: number
  unit: string
  unitPrice: number
  subtotal: number
  geometricFormula: string
}

export interface BomSummary {
  currency: 'EUR' | 'USD'
  symbol: '€' | '$'
  items: BomLineItem[]
  totalTrussLinearM: number
  floorAreaSqm: number
  ledCabinetCount: number
  ledResolutionPx: string
  peakPowerKw: number
  recommendedMainsDrop: MainsDropRecommendation
  shippingVolumeCbm: number
  estimatedCrewHours: number
  totalCost: number
  traditionalAgencyBenchmarkCost: number
  estimatedSavingsPct: number
}

export interface EvaluatedBoothMesh {
  key: string
  primitive: 'box' | 'roundedBox' | 'cylinder'
  slotId: string
  color: string
  finish?: string
  isBrandAccent: boolean
  isLedScreen: boolean
  size: [number, number, number]
  position: [number, number, number]
}

export type BoothItemKind = 'truss' | 'led_wall' | 'reception' | 'pedestal' | 'vip_table'

export interface ParsedBoothProceduralItem {
  id: string
  name: string
  kind: BoothItemKind
  position: [number, number, number]
  rotationY: number
  meshes: EvaluatedBoothMesh[]
}

export interface ParsedEnclosureWall {
  id: string
  start: [number, number]
  end: [number, number]
  heightM: number
  thicknessM: number
}

export interface ParsedPascalBoothScene {
  sizeKey: BoothSizeKey
  levelName: string
  nodeCount: number
  widthM: number
  depthM: number
  openSides: number
  platformThicknessM: number
  floorPolygon: Array<[number, number]>
  floorColor: string
  floorRoughness: number
  enclosureWalls: ParsedEnclosureWall[]
  hasTruss: boolean
  trussSpanW: number
  trussSpanD: number
  trussHeightM: number
  fasciaWidthM: number
  fasciaCenter: [number, number, number]
  spotlightPositions: Array<[number, number, number]>
  items: ParsedBoothProceduralItem[]
}

export interface BoothTemplateSpec {
  key: BoothSizeKey
  labelEn: string
  labelZh: string
  subtitleEn: string
  subtitleZh: string
  widthM: number
  depthM: number
  openSides: number
  ledWallCount: number
  hasCenterTrussSpine: boolean
  trussSpanOffsetM: number
  backdropLinearM: number
  defaultHasTruss: boolean
  defaultTrussHeightM: number
  defaultLedWidthM: number
  defaultLedHeightM: number
  maxLedWidthM: number
  defaultReceptionCount: number
  defaultPedestalCount: number
  defaultMeetingTableCount: number
  renderReferencePath: string
}

export interface ExpoVenueSpec {
  id: ExpoVenueId
  nameEn: string
  nameZh: string
  shortEn: string
  shortZh: string
  cityEn: string
  cityZh: string
  currency: 'EUR' | 'USD'
  symbol: '€' | '$'
  hardwareRateFactor: number
  laborHourlyRate: number
  drayagePerCbm: number
  riggingPointFee: number
  complianceEn: string
  complianceZh: string
  renderReferencePath: string
}

export interface FloorFinishSpec {
  id: FloorFinishId
  nameEn: string
  nameZh: string
  shortEn: string
  shortZh: string
  color: string
  roughness: number
  baseRatePerSqm: number
}
