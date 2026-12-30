import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import {
  AUTHOR_CONTACTS,
  applyBoothSizePreset,
  buildCsvBomExport,
  buildQuoteDispatchLinks,
  calculateBoothBom,
  createDefaultBoothConfig,
  encodeConfigToShareUrl,
  parseConfigFromSearchParams,
} from './bomCalculator'
import { parsePascalBoothScene } from './pascalBoothParser'
import { buildQrSvgPathData, generateQrMatrix } from './qrSvgGenerator'
import type { BoothSizeKey } from './types'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.resolve(__dirname, '../../public/data')

function loadBoothJson(size: BoothSizeKey): unknown {
  const filePath = path.join(DATA_DIR, `booth-${size}.json`)
  return JSON.parse(fs.readFileSync(filePath, 'utf8'))
}

describe('Pascal MCP Booth Scene Graph Parser', () => {
  it('parses all 4 authentic Pascal MCP booth-*.json templates with expected dimensions and procedural items', () => {
    const expectations: Array<{
      size: BoothSizeKey
      widthM: number
      depthM: number
      openSides: number
      nodeCount: number
      hasDefaultTruss: boolean
      ledWalls: number
      pedestals: number
      tables: number
    }> = [
      {
        size: '3x3',
        widthM: 3,
        depthM: 3,
        openSides: 1,
        nodeCount: 13,
        hasDefaultTruss: false,
        ledWalls: 1,
        pedestals: 1,
        tables: 1,
      },
      {
        size: '6x6',
        widthM: 6,
        depthM: 6,
        openSides: 2,
        nodeCount: 16,
        hasDefaultTruss: true,
        ledWalls: 1,
        pedestals: 2,
        tables: 2,
      },
      {
        size: '6x9',
        widthM: 9,
        depthM: 6,
        openSides: 3,
        nodeCount: 18,
        hasDefaultTruss: true,
        ledWalls: 1,
        pedestals: 3,
        tables: 3,
      },
      {
        size: '9x12',
        widthM: 12,
        depthM: 9,
        openSides: 4,
        nodeCount: 22,
        hasDefaultTruss: true,
        ledWalls: 2,
        pedestals: 4,
        tables: 4,
      },
    ]

    for (const exp of expectations) {
      const raw = loadBoothJson(exp.size)
      const parsed = parsePascalBoothScene(raw)

      expect(parsed.sizeKey).toBe(exp.size)
      expect(parsed.widthM).toBe(exp.widthM)
      expect(parsed.depthM).toBe(exp.depthM)
      expect(parsed.openSides).toBe(exp.openSides)
      expect(parsed.nodeCount).toBe(exp.nodeCount)
      expect(parsed.hasTruss).toBe(exp.hasDefaultTruss)
      expect(parsed.items.filter((i) => i.kind === 'led_wall')).toHaveLength(exp.ledWalls)
      expect(parsed.items.filter((i) => i.kind === 'pedestal')).toHaveLength(exp.pedestals)
      expect(parsed.items.filter((i) => i.kind === 'vip_table')).toHaveLength(exp.tables)
    }
  })

  it('applies live user overrides for brand color, truss rig height, LED wall size, and furniture counts', () => {
    const raw6x9 = loadBoothJson('6x9')
    const parsed = parsePascalBoothScene(raw6x9, {
      primaryColor: '#10b981',
      floorFinish: 'carpet',
      hasTruss: true,
      trussHeightM: 4.6,
      ledWidthM: 5.5,
      ledHeightM: 3.0,
      pedestalCount: 5,
      meetingTableCount: 4,
      receptionCount: 2,
    })

    expect(parsed.trussHeightM).toBe(4.6)
    expect(parsed.floorColor).toBe('#27272a')
    expect(parsed.items.filter((i) => i.kind === 'pedestal')).toHaveLength(5)
    expect(parsed.items.filter((i) => i.kind === 'vip_table')).toHaveLength(4)
    expect(parsed.items.filter((i) => i.kind === 'reception')).toHaveLength(2)

    const ledItem = parsed.items.find((i) => i.kind === 'led_wall')
    const chassis = ledItem?.meshes.find((m) => m.key.includes('rear_chassis'))
    expect(chassis?.size[0]).toBe(5.5)
    expect(chassis?.size[1]).toBe(3.0)

    const accentMeshes = parsed.items.flatMap((i) => i.meshes).filter((m) => m.isBrandAccent)
    expect(accentMeshes.length).toBeGreaterThan(0)
    for (const mesh of accentMeshes) {
      expect(mesh.color).toBe('#10b981')
    }
  })
})

describe('Geometric BOM & Turnkey Cost Engine', () => {
  it('increases truss meters, P2.5 cabinet counts, electrical kW / CEE mains drop, and total cost strictly monotonically across 3x3 -> 6x9 -> 9x12', () => {
    const base = createDefaultBoothConfig('3x3')
    const cfg3x3 = { ...applyBoothSizePreset(base, '3x3'), venue: 'intersolar_munich' as const }
    const cfg6x9 = { ...applyBoothSizePreset(base, '6x9'), venue: 'intersolar_munich' as const }
    const cfg9x12 = { ...applyBoothSizePreset(base, '9x12'), venue: 'intersolar_munich' as const }

    const bom3x3 = calculateBoothBom(cfg3x3)
    const bom6x9 = calculateBoothBom(cfg6x9)
    const bom9x12 = calculateBoothBom(cfg9x12)

    expect(bom3x3.floorAreaSqm).toBe(9)
    expect(bom6x9.floorAreaSqm).toBe(54)
    expect(bom9x12.floorAreaSqm).toBe(108)

    expect(bom3x3.totalTrussLinearM).toBeLessThan(bom6x9.totalTrussLinearM)
    expect(bom6x9.totalTrussLinearM).toBeLessThan(bom9x12.totalTrussLinearM)
    expect(bom6x9.totalTrussLinearM).toBeCloseTo(2 * (8.4 + 5.4) + 4 * 4.1, 2)
    expect(bom9x12.totalTrussLinearM).toBeCloseTo(2 * (11.2 + 8.2) + 11.2 + 4 * 4.5, 2)

    expect(bom3x3.ledCabinetCount).toBe(12)
    expect(bom6x9.ledCabinetCount).toBe(45)
    expect(bom9x12.ledCabinetCount).toBe(132)

    expect(bom3x3.peakPowerKw).toBeLessThan(bom6x9.peakPowerKw)
    expect(bom6x9.peakPowerKw).toBeLessThan(bom9x12.peakPowerKw)

    expect(bom3x3.recommendedMainsDrop).toBe('16A Single-Phase')
    expect(bom6x9.recommendedMainsDrop).toBe('32A 3-Phase CEE')
    expect(bom9x12.recommendedMainsDrop).toBe('63A 3-Phase CEE')

    expect(bom3x3.totalCost).toBeLessThan(bom6x9.totalCost)
    expect(bom6x9.totalCost).toBeLessThan(bom9x12.totalCost)
    expect(bom6x9.traditionalAgencyBenchmarkCost).toBeGreaterThan(bom6x9.totalCost)
    expect(bom6x9.estimatedSavingsPct).toBeGreaterThan(20)
  })

  it('updates 500x500mm LED cabinets, resolution, kW, and cost strictly monotonically when ledWidthM and ledHeightM grow', () => {
    const smallLed = { ...createDefaultBoothConfig('6x9'), ledWidthM: 3.0, ledHeightM: 2.0 }
    const mediumLed = { ...smallLed, ledWidthM: 4.5, ledHeightM: 2.5 }
    const largeLed = { ...smallLed, ledWidthM: 6.0, ledHeightM: 3.5 }

    const b1 = calculateBoothBom(smallLed)
    const b2 = calculateBoothBom(mediumLed)
    const b3 = calculateBoothBom(largeLed)

    expect(b1.ledCabinetCount).toBe(24)
    expect(b2.ledCabinetCount).toBe(45)
    expect(b3.ledCabinetCount).toBe(84)
    expect(b2.ledResolutionPx).toBe('1800 x 1000 px')

    expect(b1.peakPowerKw).toBeLessThan(b2.peakPowerKw)
    expect(b2.peakPowerKw).toBeLessThan(b3.peakPowerKw)
    expect(b1.totalCost).toBeLessThan(b2.totalCost)
    expect(b2.totalCost).toBeLessThan(b3.totalCost)
  })

  it('switches currency between EUR (€) for Munich/Hanover and USD ($) for CES Las Vegas and round-trips URL state', () => {
    const cfg = {
      ...createDefaultBoothConfig('6x9'),
      venue: 'ces_las_vegas' as const,
      brandName: 'HYPERION SOLAR',
      primaryColor: '#f59e0b',
      pedestalCount: 4,
    }
    const bom = calculateBoothBom(cfg)
    expect(bom.currency).toBe('USD')
    expect(bom.symbol).toBe('$')

    const shareUrl = encodeConfigToShareUrl(cfg, 'en')
    const query = shareUrl.slice(shareUrl.indexOf('?'))
    const parsed = parseConfigFromSearchParams(query)

    expect(parsed.lang).toBe('en')
    expect(parsed.config.size).toBe('6x9')
    expect(parsed.config.venue).toBe('ces_las_vegas')
    expect(parsed.config.brandName).toBe('HYPERION SOLAR')
    expect(parsed.config.primaryColor).toBe('#f59e0b')
    expect(parsed.config.pedestalCount).toBe(4)

    const csv = buildCsvBomExport(cfg, bom, 'en')
    expect(csv).toContain('AV-P25-500')
    expect(csv).toContain('HYPERION SOLAR')

    const dispatch = buildQuoteDispatchLinks(cfg, bom, shareUrl, 'en')
    expect(dispatch.whatsappHref).toContain('https://wa.me/14484426128?text=')
    expect(dispatch.mailtoHref).toContain(`mailto:${AUTHOR_CONTACTS.email}`)
  })
})

describe('ISO/IEC 18004 Offline QR Matrix & SVG Generator', () => {
  function assertFinderPatternAt(matrix: boolean[][], topR: number, leftC: number): void {
    for (let dr = 0; dr < 7; dr++) {
      for (let dc = 0; dc < 7; dc++) {
        const onOuterBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6
        const inInnerCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4
        const expectedDark = onOuterBorder || inInnerCore
        expect(matrix[topR + dr][leftC + dc]).toBe(expectedDark)
      }
    }
  }

  it('generates a valid square QR matrix with intact 7x7 finder patterns and quiet separators for real HTTPS booth share URLs', () => {
    const cfg = createDefaultBoothConfig('6x9')
    const shareUrl = encodeConfigToShareUrl(cfg, 'en')
    const matrix = generateQrMatrix(shareUrl)

    expect(matrix.length).toBeGreaterThanOrEqual(37)
    expect((matrix.length - 17) % 4).toBe(0)
    for (const row of matrix) {
      expect(row).toHaveLength(matrix.length)
    }

    const n = matrix.length
    assertFinderPatternAt(matrix, 0, 0)
    assertFinderPatternAt(matrix, 0, n - 7)
    assertFinderPatternAt(matrix, n - 7, 0)

    for (let i = 0; i < 8; i++) {
      expect(matrix[7][i]).toBe(false)
      expect(matrix[i][7]).toBe(false)
      expect(matrix[7][n - 1 - i]).toBe(false)
      expect(matrix[n - 1 - i][7]).toBe(false)
    }

    expect(matrix[n - 8][8]).toBe(true)

    const svg = buildQrSvgPathData(matrix, 2)
    expect(svg.viewBoxSize).toBe(n + 4)
    expect(svg.pathData.startsWith('M')).toBe(true)
  })

  it('encodes 24-char Chinese brand names and 36-char Chinese taglines into a valid QR matrix without throwing', () => {
    const cjkCfg = {
      ...createDefaultBoothConfig('9x12'),
      brandName: '远景智慧液冷储能科技股份有限公司全球展台旗舰中心',
      tagline: '面向欧洲与北美市场的全栈光储充数字孪生与微电网人工智能控制系统',
    }
    const shareUrl = encodeConfigToShareUrl(cjkCfg, 'zh')
    expect(shareUrl.length).toBeGreaterThan(300)

    const matrix = generateQrMatrix(shareUrl)
    const n = matrix.length
    expect(n).toBeGreaterThan(57)
    assertFinderPatternAt(matrix, 0, 0)
    assertFinderPatternAt(matrix, 0, n - 7)
    assertFinderPatternAt(matrix, n - 7, 0)
    expect(matrix[n - 8][8]).toBe(true)

    const roundTrip = parseConfigFromSearchParams(shareUrl.slice(shareUrl.indexOf('?')))
    expect(roundTrip.config.brandName).toBe(cjkCfg.brandName.slice(0, 24))
    expect(roundTrip.config.tagline).toBe(cjkCfg.tagline.slice(0, 36))
  })
})
