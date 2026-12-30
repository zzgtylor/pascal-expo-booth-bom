import { BOOTH_TEMPLATES, FLOOR_FINISHES, computeTrussDimensions } from './bomCalculator'
import type {
  BoothConfigState,
  BoothItemKind,
  BoothSizeKey,
  EvaluatedBoothMesh,
  ParsedBoothProceduralItem,
  ParsedEnclosureWall,
  ParsedPascalBoothScene,
} from './types'

type ExprValue = number | string | { op: string; args: ExprValue[] }

function evalExpr(expr: ExprValue, env: Record<string, number>): number {
  if (typeof expr === 'number') return expr
  if (typeof expr === 'string') return env[expr] ?? 0
  const vals = (expr.args ?? []).map((a) => evalExpr(a, env))
  switch (expr.op) {
    case 'add':
      return vals.reduce((acc, v) => acc + v, 0)
    case 'sub':
      return vals.length === 1 ? -vals[0] : (vals[0] ?? 0) - (vals[1] ?? 0)
    case 'mul':
      return vals.reduce((acc, v) => acc * v, 1)
    case 'div':
      return vals[1] ? (vals[0] ?? 0) / vals[1] : 0
    case 'min':
      return Math.min(...vals)
    case 'max':
      return Math.max(...vals)
    default:
      return 0
  }
}

const BRAND_ACCENT_SLOTS = new Set(['brand_fascia', 'brand_strip', 'halo'])
const LED_SCREEN_SLOTS = new Set(['screen'])

function evaluateRecipeMeshes(
  recipe: Record<string, unknown>,
  overrideParams: Record<string, number>,
  primaryColor?: string
): EvaluatedBoothMesh[] {
  const paramsList = Array.isArray(recipe.parameters) ? recipe.parameters : []
  const baseEnv: Record<string, number> = {}
  for (const p of paramsList) {
    if (p && typeof p === 'object' && 'id' in p && 'default' in p) {
      const id = String((p as { id: unknown }).id)
      const def = Number((p as { default: unknown }).default)
      baseEnv[id] = overrideParams[id] ?? def
    }
  }

  const slotMap = new Map<string, { color: string; finish?: string }>()
  const slotsList = Array.isArray(recipe.slots) ? recipe.slots : []
  for (const s of slotsList) {
    if (s && typeof s === 'object' && 'id' in s) {
      const rec = s as { id: string; color?: string; finish?: string }
      slotMap.set(rec.id, { color: rec.color ?? '#e2e8f0', finish: rec.finish })
    }
  }

  const meshes: EvaluatedBoothMesh[] = []
  const parts = Array.isArray(recipe.parts) ? recipe.parts : []
  for (const part of parts) {
    if (!part || typeof part !== 'object') continue
    const partObj = part as {
      id: string
      count?: ExprValue
      shapes?: Array<Record<string, unknown>>
    }
    const count = Math.max(0, Math.min(32, Math.round(evalExpr(partObj.count ?? 1, baseEnv))))
    const shapes = Array.isArray(partObj.shapes) ? partObj.shapes : []
    for (let idx = 0; idx < count; idx++) {
      const env = { ...baseEnv, index: idx }
      for (const shape of shapes) {
        const primRaw = String(shape.primitive ?? 'box')
        const primitive: EvaluatedBoothMesh['primitive'] =
          primRaw === 'roundedBox' || primRaw === 'cylinder' ? primRaw : 'box'
        const slotId = String(shape.slot ?? '')
        const slotInfo = slotMap.get(slotId) ?? { color: '#e2e8f0' }
        const isBrandAccent = BRAND_ACCENT_SLOTS.has(slotId)
        const isLedScreen = LED_SCREEN_SLOTS.has(slotId)
        const resolvedColor =
          isBrandAccent && primaryColor ? primaryColor : slotInfo.color

        const sizeArr = Array.isArray(shape.size) ? (shape.size as ExprValue[]) : [1, 1, 1]
        const posArr = Array.isArray(shape.position) ? (shape.position as ExprValue[]) : [0, 0, 0]

        meshes.push({
          key: `${partObj.id}_${idx}_${String(shape.id ?? 'shape')}`,
          primitive,
          slotId,
          color: resolvedColor,
          finish: slotInfo.finish,
          isBrandAccent,
          isLedScreen,
          size: [
            evalExpr(sizeArr[0] ?? 1, env),
            evalExpr(sizeArr[1] ?? 1, env),
            evalExpr(sizeArr[2] ?? 1, env),
          ],
          position: [
            evalExpr(posArr[0] ?? 0, env),
            evalExpr(posArr[1] ?? 0, env),
            evalExpr(posArr[2] ?? 0, env),
          ],
        })
      }
    }
  }

  return meshes
}

function classifyProceduralItem(name: string, recipe: Record<string, unknown>): BoothItemKind {
  const upper = name.toUpperCase()
  const classification = recipe.classification as { tags?: string[] } | undefined
  const tags = Array.isArray(classification?.tags) ? classification.tags : []
  if (tags.includes('truss') || upper.startsWith('TRUSS')) return 'truss'
  if (tags.includes('led-wall') || upper.startsWith('LED-WALL')) return 'led_wall'
  if (tags.includes('reception') || upper.startsWith('RECEPTION')) return 'reception'
  if (tags.includes('pedestal') || upper.startsWith('PEDESTAL')) return 'pedestal'
  return 'vip_table'
}

function detectBoothSizeKey(widthM: number, depthM: number): BoothSizeKey {
  const area = Math.round(widthM * depthM)
  if (area <= 12) return '3x3'
  if (area <= 40) return '6x6'
  if (area <= 72) return '6x9'
  return '9x12'
}

function buildSynthesizedTrussMeshes(
  spanW: number,
  spanD: number,
  rigH: number,
  hasCenterSpine: boolean,
  primaryColor: string
): EvaluatedBoothMesh[] {
  const meshes: EvaluatedBoothMesh[] = [
    {
      key: 'truss_beam_front',
      primitive: 'roundedBox',
      slotId: 'aluminum',
      color: '#cbd5e1',
      finish: 'metal',
      isBrandAccent: false,
      isLedScreen: false,
      size: [spanW, 0.3, 0.3],
      position: [0, rigH, -0.5 * spanD],
    },
    {
      key: 'truss_beam_back',
      primitive: 'roundedBox',
      slotId: 'aluminum',
      color: '#cbd5e1',
      finish: 'metal',
      isBrandAccent: false,
      isLedScreen: false,
      size: [spanW, 0.3, 0.3],
      position: [0, rigH, 0.5 * spanD],
    },
    {
      key: 'truss_beam_left',
      primitive: 'roundedBox',
      slotId: 'aluminum',
      color: '#cbd5e1',
      finish: 'metal',
      isBrandAccent: false,
      isLedScreen: false,
      size: [0.3, 0.3, spanD],
      position: [-0.5 * spanW, rigH, 0],
    },
    {
      key: 'truss_beam_right',
      primitive: 'roundedBox',
      slotId: 'aluminum',
      color: '#cbd5e1',
      finish: 'metal',
      isBrandAccent: false,
      isLedScreen: false,
      size: [0.3, 0.3, spanD],
      position: [0.5 * spanW, rigH, 0],
    },
    {
      key: 'truss_leg_fl',
      primitive: 'roundedBox',
      slotId: 'aluminum',
      color: '#cbd5e1',
      finish: 'metal',
      isBrandAccent: false,
      isLedScreen: false,
      size: [0.3, rigH, 0.3],
      position: [-0.5 * spanW, rigH / 2, -0.5 * spanD],
    },
    {
      key: 'truss_leg_fr',
      primitive: 'roundedBox',
      slotId: 'aluminum',
      color: '#cbd5e1',
      finish: 'metal',
      isBrandAccent: false,
      isLedScreen: false,
      size: [0.3, rigH, 0.3],
      position: [0.5 * spanW, rigH / 2, -0.5 * spanD],
    },
    {
      key: 'truss_leg_bl',
      primitive: 'roundedBox',
      slotId: 'aluminum',
      color: '#cbd5e1',
      finish: 'metal',
      isBrandAccent: false,
      isLedScreen: false,
      size: [0.3, rigH, 0.3],
      position: [-0.5 * spanW, rigH / 2, 0.5 * spanD],
    },
    {
      key: 'truss_leg_br',
      primitive: 'roundedBox',
      slotId: 'aluminum',
      color: '#cbd5e1',
      finish: 'metal',
      isBrandAccent: false,
      isLedScreen: false,
      size: [0.3, rigH, 0.3],
      position: [0.5 * spanW, rigH / 2, 0.5 * spanD],
    },
    {
      key: 'truss_front_banner',
      primitive: 'roundedBox',
      slotId: 'brand_fascia',
      color: primaryColor,
      finish: 'glass',
      isBrandAccent: true,
      isLedScreen: false,
      size: [0.65 * spanW, 0.52, 0.12],
      position: [0, rigH + 0.38, -0.5 * spanD],
    },
  ]

  if (hasCenterSpine) {
    meshes.push({
      key: 'truss_center_spine',
      primitive: 'roundedBox',
      slotId: 'aluminum',
      color: '#cbd5e1',
      finish: 'metal',
      isBrandAccent: false,
      isLedScreen: false,
      size: [spanW, 0.3, 0.3],
      position: [0, rigH, 0],
    })
  }

  return meshes
}

function buildSpotlightPositions(
  spanW: number,
  spanD: number,
  rigH: number
): Array<[number, number, number]> {
  const perimeter = 2 * (spanW + spanD)
  const totalSpots = Math.ceil(perimeter / 1.4)
  const frontBackCount = Math.max(2, Math.round((totalSpots * spanW) / perimeter))
  const sideCount = Math.max(1, Math.floor((totalSpots - frontBackCount * 2) / 2))
  const coords: Array<[number, number, number]> = []
  const y = rigH - 0.19

  for (let i = 0; i < frontBackCount; i++) {
    const t = frontBackCount === 1 ? 0.5 : (i + 0.5) / frontBackCount
    const x = -0.42 * spanW + t * 0.84 * spanW
    coords.push([Number(x.toFixed(2)), y, Number((-0.5 * spanD).toFixed(2))])
    coords.push([Number(x.toFixed(2)), y, Number((0.5 * spanD).toFixed(2))])
  }

  for (let i = 0; i < sideCount; i++) {
    const t = (i + 1) / (sideCount + 1)
    const z = -0.4 * spanD + t * 0.8 * spanD
    coords.push([Number((-0.5 * spanW).toFixed(2)), y, Number(z.toFixed(2))])
    coords.push([Number((0.5 * spanW).toFixed(2)), y, Number(z.toFixed(2))])
  }

  return coords.slice(0, totalSpots)
}

function buildEnclosureWalls(
  sizeKey: BoothSizeKey,
  widthM: number,
  depthM: number
): ParsedEnclosureWall[] {
  const hw = widthM / 2
  const hd = depthM / 2
  if (sizeKey === '3x3') {
    return [
      { id: 'wall_back', start: [-hw, hd], end: [hw, hd], heightM: 2.5, thicknessM: 0.08 },
      { id: 'wall_left', start: [-hw, -hd], end: [-hw, hd], heightM: 2.5, thicknessM: 0.08 },
      { id: 'wall_right', start: [hw, -hd], end: [hw, hd], heightM: 2.5, thicknessM: 0.08 },
    ]
  }
  if (sizeKey === '6x6') {
    return [
      { id: 'wall_back', start: [-hw, hd], end: [hw, hd], heightM: 2.6, thicknessM: 0.1 },
      { id: 'wall_left_wing', start: [-hw, -0.4], end: [-hw, hd], heightM: 2.6, thicknessM: 0.1 },
    ]
  }
  if (sizeKey === '6x9') {
    return [
      {
        id: 'wall_rear_backdrop',
        start: [-hw + 0.75, hd - 0.08],
        end: [hw - 0.75, hd - 0.08],
        heightM: 2.7,
        thicknessM: 0.12,
      },
    ]
  }
  return []
}

function expandItemPlacements(
  baseItems: ParsedBoothProceduralItem[],
  targetCount: number,
  candidatePositions: Array<{ pos: [number, number, number]; rotY?: number }>,
  kind: BoothItemKind
): ParsedBoothProceduralItem[] {
  if (baseItems.length === 0) return []
  if (targetCount <= baseItems.length) {
    return baseItems.slice(0, targetCount)
  }
  const result = [...baseItems]
  const template = baseItems[0]
  let candidateIdx = 0
  while (result.length < targetCount && candidateIdx < candidatePositions.length) {
    const cand = candidatePositions[candidateIdx++]
    const tooClose = result.some(
      (existing) =>
        Math.hypot(existing.position[0] - cand.pos[0], existing.position[2] - cand.pos[2]) < 1.05
    )
    if (tooClose) continue
    result.push({
      ...template,
      id: `${template.id}_extra_${result.length + 1}`,
      name: `${kind.toUpperCase()}-${result.length + 1}`,
      position: cand.pos,
      rotationY: cand.rotY ?? 0,
    })
  }
  return result
}

export function parsePascalBoothScene(
  raw: unknown,
  overrides?: Partial<BoothConfigState>
): ParsedPascalBoothScene {
  const root = (raw && typeof raw === 'object' ? raw : {}) as {
    nodes?: Record<string, Record<string, unknown>>
  }
  const nodes = Object.values(root.nodes ?? {})

  let levelName = 'L1'
  let floorPolygon: Array<[number, number]> = [
    [-4.5, -3],
    [4.5, -3],
    [4.5, 3],
    [-4.5, 3],
  ]
  let floorColor = '#1e293b'
  let floorRoughness = 0.48
  let platformThicknessM = 0.1

  for (const node of nodes) {
    if (node.type === 'level' && typeof node.name === 'string') {
      levelName = node.name
    } else if (node.type === 'zone') {
      if (Array.isArray(node.polygon) && node.polygon.length >= 3) {
        floorPolygon = (node.polygon as Array<[number, number]>).map(([x, z]) => [
          Number(x),
          Number(z),
        ])
      }
      const floorObj = node.floor as
        | { finish?: { properties?: { color?: string; roughness?: number } } }
        | undefined
      if (floorObj?.finish?.properties?.color) {
        floorColor = floorObj.finish.properties.color
      }
      if (typeof floorObj?.finish?.properties?.roughness === 'number') {
        floorRoughness = floorObj.finish.properties.roughness
      }
    } else if (node.type === 'slab') {
      const elev = typeof node.elevation === 'number' ? node.elevation : 0.05
      const thick = typeof node.thickness === 'number' ? node.thickness : 0.05
      platformThicknessM = Math.max(0.1, Number((elev + thick).toFixed(2)))
    }
  }

  const xs = floorPolygon.map((p) => p[0])
  const zs = floorPolygon.map((p) => p[1])
  const widthM = Math.round(Math.max(...xs) - Math.min(...xs))
  const depthM = Math.round(Math.max(...zs) - Math.min(...zs))
  const sizeKey = detectBoothSizeKey(widthM, depthM)
  const tpl = BOOTH_TEMPLATES[sizeKey]

  if (overrides?.floorFinish) {
    const fSpec = FLOOR_FINISHES[overrides.floorFinish]
    floorColor = fSpec.color
    floorRoughness = fSpec.roughness
  }

  const primaryColor = overrides?.primaryColor ?? '#0ea5e9'
  const effectiveHasTruss = overrides?.hasTruss ?? tpl.defaultHasTruss
  const effectiveTrussHeightM = overrides?.trussHeightM ?? tpl.defaultTrussHeightM
  const trussDims = computeTrussDimensions(sizeKey, effectiveTrussHeightM)

  const rawByKind: Record<BoothItemKind, ParsedBoothProceduralItem[]> = {
    truss: [],
    led_wall: [],
    reception: [],
    pedestal: [],
    vip_table: [],
  }

  for (const node of nodes) {
    if (node.type !== 'procedural-item') continue
    const name = String(node.name ?? 'Procedural Item')
    const recipe =
      node.recipe && typeof node.recipe === 'object'
        ? (node.recipe as Record<string, unknown>)
        : {}
    const kind = classifyProceduralItem(name, recipe)
    const pos = Array.isArray(node.position) ? node.position : [0, 0, 0]
    const rot = Array.isArray(node.rotation) ? node.rotation : [0, 0, 0]
    const nodeParams =
      node.parameters && typeof node.parameters === 'object'
        ? { ...(node.parameters as Record<string, number>) }
        : {}

    if (kind === 'truss') {
      nodeParams.rig_h = effectiveTrussHeightM
      nodeParams.span_w = trussDims.spanW
      nodeParams.span_d = trussDims.spanD
    } else if (kind === 'led_wall') {
      if (typeof overrides?.ledWidthM === 'number') {
        nodeParams.wall_w = overrides.ledWidthM
      }
      if (typeof overrides?.ledHeightM === 'number') {
        nodeParams.wall_h = overrides.ledHeightM
      }
    }

    const meshes = evaluateRecipeMeshes(recipe, nodeParams, primaryColor)
    if (kind === 'truss' && tpl.hasCenterTrussSpine) {
      meshes.push({
        key: 'truss_center_spine_extra',
        primitive: 'roundedBox',
        slotId: 'aluminum',
        color: '#cbd5e1',
        finish: 'metal',
        isBrandAccent: false,
        isLedScreen: false,
        size: [trussDims.spanW, 0.3, 0.3],
        position: [0, effectiveTrussHeightM, 0],
      })
    }

    rawByKind[kind].push({
      id: String(node.id),
      name,
      kind,
      position: [Number(pos[0] ?? 0), Number(pos[1] ?? 0), Number(pos[2] ?? 0)],
      rotationY: Number(rot[1] ?? 0),
      meshes,
    })
  }

  const finalItems: ParsedBoothProceduralItem[] = []

  if (effectiveHasTruss) {
    if (rawByKind.truss.length > 0) {
      finalItems.push(...rawByKind.truss)
    } else {
      finalItems.push({
        id: `synthesized_truss_${sizeKey}`,
        name: `Truss Portal ${trussDims.spanW}x${trussDims.spanD}m`,
        kind: 'truss',
        position: [0, 0, 0],
        rotationY: 0,
        meshes: buildSynthesizedTrussMeshes(
          trussDims.spanW,
          trussDims.spanD,
          effectiveTrussHeightM,
          tpl.hasCenterTrussSpine,
          primaryColor
        ),
      })
    }
  }

  finalItems.push(...rawByKind.led_wall)

  const hw = widthM / 2
  const hd = depthM / 2

  const receptionCandidates: Array<{ pos: [number, number, number]; rotY?: number }> = [
    { pos: [-Math.max(0.65, hw - 1.5), 0, -Math.max(1.0, hd - 0.85)], rotY: 0 },
    { pos: [Math.max(0.65, hw - 1.5), 0, sizeKey === '9x12' ? hd - 1.05 : -Math.max(1.0, hd - 0.85)], rotY: sizeKey === '9x12' ? Math.PI : 0 },
  ]
  const targetReceptions = overrides?.receptionCount ?? rawByKind.reception.length
  finalItems.push(
    ...expandItemPlacements(rawByKind.reception, targetReceptions, receptionCandidates, 'reception')
  )

  const pedestalCandidates: Array<{ pos: [number, number, number] }> = [
    { pos: [0.2, 0, -Math.max(0.95, hd - 0.85)] },
    { pos: [Math.min(hw - 0.7, 1.65), 0, -Math.max(0.95, hd - 0.85)] },
    { pos: [Math.min(hw - 0.7, 3.0), 0, -Math.max(0.6, hd - 1.6)] },
    { pos: [-Math.min(hw - 0.7, 0.9), 0, -Math.max(0.95, hd - 0.85)] },
    { pos: [-Math.min(hw - 0.7, 3.1), 0, -0.5] },
    { pos: [Math.min(hw - 0.7, 3.1), 0, 0.3] },
  ]
  const targetPedestals = overrides?.pedestalCount ?? rawByKind.pedestal.length
  finalItems.push(
    ...expandItemPlacements(rawByKind.pedestal, targetPedestals, pedestalCandidates, 'pedestal')
  )

  const tableCandidates: Array<{ pos: [number, number, number] }> = [
    { pos: [-Math.min(hw - 1.2, 2.5), 0, 0.5] },
    { pos: [0, 0, 0.4] },
    { pos: [Math.min(hw - 1.2, 2.5), 0, 0.55] },
    { pos: [-Math.min(hw - 1.2, 2.6), 0, Math.min(hd - 1.15, 1.9)] },
    { pos: [Math.min(hw - 1.2, 2.6), 0, Math.min(hd - 1.15, 1.9)] },
    { pos: [0, 0, -0.85] },
  ]
  const targetTables = overrides?.meetingTableCount ?? rawByKind.vip_table.length
  finalItems.push(
    ...expandItemPlacements(rawByKind.vip_table, targetTables, tableCandidates, 'vip_table')
  )

  return {
    sizeKey,
    levelName,
    nodeCount: nodes.length,
    widthM,
    depthM,
    openSides: tpl.openSides,
    platformThicknessM,
    floorPolygon,
    floorColor,
    floorRoughness,
    enclosureWalls: buildEnclosureWalls(sizeKey, widthM, depthM),
    hasTruss: effectiveHasTruss,
    trussSpanW: trussDims.spanW,
    trussSpanD: trussDims.spanD,
    trussHeightM: effectiveTrussHeightM,
    fasciaWidthM: Number((0.65 * trussDims.spanW).toFixed(2)),
    fasciaCenter: [0, Number((effectiveTrussHeightM + 0.38).toFixed(2)), Number((-0.5 * trussDims.spanD).toFixed(2))],
    spotlightPositions: effectiveHasTruss
      ? buildSpotlightPositions(trussDims.spanW, trussDims.spanD, effectiveTrussHeightM)
      : [],
    items: finalItems,
  }
}
