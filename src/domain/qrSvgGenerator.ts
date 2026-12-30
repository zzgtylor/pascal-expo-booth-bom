interface QrVersionSpec {
  version: number
  totalDataCodewords: number
  ecCodewordsPerBlock: number
  group1Blocks: number
  group1DataCodewords: number
  group2Blocks: number
  group2DataCodewords: number
  alignmentCoords: number[]
}

const QR_LEVEL_L_VERSIONS: QrVersionSpec[] = [
  {
    version: 1,
    totalDataCodewords: 19,
    ecCodewordsPerBlock: 7,
    group1Blocks: 1,
    group1DataCodewords: 19,
    group2Blocks: 0,
    group2DataCodewords: 0,
    alignmentCoords: [],
  },
  {
    version: 2,
    totalDataCodewords: 34,
    ecCodewordsPerBlock: 10,
    group1Blocks: 1,
    group1DataCodewords: 34,
    group2Blocks: 0,
    group2DataCodewords: 0,
    alignmentCoords: [6, 18],
  },
  {
    version: 3,
    totalDataCodewords: 55,
    ecCodewordsPerBlock: 15,
    group1Blocks: 1,
    group1DataCodewords: 55,
    group2Blocks: 0,
    group2DataCodewords: 0,
    alignmentCoords: [6, 22],
  },
  {
    version: 4,
    totalDataCodewords: 80,
    ecCodewordsPerBlock: 20,
    group1Blocks: 1,
    group1DataCodewords: 80,
    group2Blocks: 0,
    group2DataCodewords: 0,
    alignmentCoords: [6, 26],
  },
  {
    version: 5,
    totalDataCodewords: 108,
    ecCodewordsPerBlock: 26,
    group1Blocks: 1,
    group1DataCodewords: 108,
    group2Blocks: 0,
    group2DataCodewords: 0,
    alignmentCoords: [6, 30],
  },
  {
    version: 6,
    totalDataCodewords: 136,
    ecCodewordsPerBlock: 18,
    group1Blocks: 2,
    group1DataCodewords: 68,
    group2Blocks: 0,
    group2DataCodewords: 0,
    alignmentCoords: [6, 34],
  },
  {
    version: 7,
    totalDataCodewords: 156,
    ecCodewordsPerBlock: 20,
    group1Blocks: 2,
    group1DataCodewords: 78,
    group2Blocks: 0,
    group2DataCodewords: 0,
    alignmentCoords: [6, 22, 38],
  },
  {
    version: 8,
    totalDataCodewords: 194,
    ecCodewordsPerBlock: 24,
    group1Blocks: 2,
    group1DataCodewords: 97,
    group2Blocks: 0,
    group2DataCodewords: 0,
    alignmentCoords: [6, 24, 42],
  },
  {
    version: 9,
    totalDataCodewords: 232,
    ecCodewordsPerBlock: 30,
    group1Blocks: 2,
    group1DataCodewords: 116,
    group2Blocks: 0,
    group2DataCodewords: 0,
    alignmentCoords: [6, 26, 46],
  },
  {
    version: 10,
    totalDataCodewords: 274,
    ecCodewordsPerBlock: 18,
    group1Blocks: 2,
    group1DataCodewords: 68,
    group2Blocks: 2,
    group2DataCodewords: 69,
    alignmentCoords: [6, 28, 50],
  },
  {
    version: 11,
    totalDataCodewords: 324,
    ecCodewordsPerBlock: 20,
    group1Blocks: 4,
    group1DataCodewords: 81,
    group2Blocks: 0,
    group2DataCodewords: 0,
    alignmentCoords: [6, 30, 54],
  },
  {
    version: 12,
    totalDataCodewords: 370,
    ecCodewordsPerBlock: 24,
    group1Blocks: 2,
    group1DataCodewords: 92,
    group2Blocks: 2,
    group2DataCodewords: 93,
    alignmentCoords: [6, 32, 58],
  },
  {
    version: 13,
    totalDataCodewords: 428,
    ecCodewordsPerBlock: 26,
    group1Blocks: 4,
    group1DataCodewords: 107,
    group2Blocks: 0,
    group2DataCodewords: 0,
    alignmentCoords: [6, 34, 62],
  },
  {
    version: 14,
    totalDataCodewords: 461,
    ecCodewordsPerBlock: 30,
    group1Blocks: 3,
    group1DataCodewords: 115,
    group2Blocks: 1,
    group2DataCodewords: 116,
    alignmentCoords: [6, 26, 46, 66],
  },
  {
    version: 15,
    totalDataCodewords: 523,
    ecCodewordsPerBlock: 22,
    group1Blocks: 5,
    group1DataCodewords: 87,
    group2Blocks: 1,
    group2DataCodewords: 88,
    alignmentCoords: [6, 26, 48, 70],
  },
  {
    version: 16,
    totalDataCodewords: 589,
    ecCodewordsPerBlock: 24,
    group1Blocks: 5,
    group1DataCodewords: 98,
    group2Blocks: 1,
    group2DataCodewords: 99,
    alignmentCoords: [6, 26, 50, 74],
  },
  {
    version: 17,
    totalDataCodewords: 647,
    ecCodewordsPerBlock: 28,
    group1Blocks: 1,
    group1DataCodewords: 107,
    group2Blocks: 5,
    group2DataCodewords: 108,
    alignmentCoords: [6, 30, 54, 78],
  },
  {
    version: 18,
    totalDataCodewords: 721,
    ecCodewordsPerBlock: 30,
    group1Blocks: 5,
    group1DataCodewords: 120,
    group2Blocks: 1,
    group2DataCodewords: 121,
    alignmentCoords: [6, 30, 56, 82],
  },
  {
    version: 19,
    totalDataCodewords: 795,
    ecCodewordsPerBlock: 28,
    group1Blocks: 3,
    group1DataCodewords: 113,
    group2Blocks: 4,
    group2DataCodewords: 114,
    alignmentCoords: [6, 30, 58, 86],
  },
  {
    version: 20,
    totalDataCodewords: 861,
    ecCodewordsPerBlock: 28,
    group1Blocks: 3,
    group1DataCodewords: 107,
    group2Blocks: 5,
    group2DataCodewords: 108,
    alignmentCoords: [6, 34, 62, 90],
  },
]

const GF_EXP = new Uint8Array(512)
const GF_LOG = new Uint8Array(256)

function initGaloisTables(): void {
  let value = 1
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = value
    GF_LOG[value] = i
    value <<= 1
    if (value & 0x100) {
      value ^= 0x11d
    }
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255]
  }
}

initGaloisTables()

function gfMultiply(a: number, b: number): number {
  if (a === 0 || b === 0) return 0
  return GF_EXP[GF_LOG[a] + GF_LOG[b]]
}

function buildGeneratorPolynomial(degree: number): Uint8Array {
  let poly = new Uint8Array([1])
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1)
    const root = GF_EXP[i]
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j]
      next[j + 1] ^= gfMultiply(poly[j], root)
    }
    poly = next
  }
  return poly
}

function computeReedSolomonRemainder(data: Uint8Array, ecCount: number): Uint8Array {
  const generator = buildGeneratorPolynomial(ecCount)
  const remainder = new Uint8Array(ecCount)
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ remainder[0]
    for (let k = 0; k < ecCount - 1; k++) {
      remainder[k] = remainder[k + 1]
    }
    remainder[ecCount - 1] = 0
    for (let j = 0; j < ecCount; j++) {
      remainder[j] ^= gfMultiply(generator[j + 1], factor)
    }
  }
  return remainder
}

function selectVersionForPayload(byteLength: number): QrVersionSpec {
  for (const spec of QR_LEVEL_L_VERSIONS) {
    const countBits = spec.version <= 9 ? 8 : 16
    const availableBits = spec.totalDataCodewords * 8 - 4 - countBits
    const maxBytes = Math.floor(availableBits / 8)
    if (byteLength <= maxBytes) {
      return spec
    }
  }
  throw new Error(`QR payload of ${byteLength} bytes exceeds Version 20 Level L capacity (858 bytes)`)
}

function encodeDataCodewords(payload: Uint8Array, spec: QrVersionSpec): Uint8Array {
  const bits: number[] = []
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >>> i) & 1)
    }
  }

  pushBits(0b0100, 4)
  pushBits(payload.length, spec.version <= 9 ? 8 : 16)
  for (let i = 0; i < payload.length; i++) {
    pushBits(payload[i], 8)
  }

  const capacityBits = spec.totalDataCodewords * 8
  const terminatorLen = Math.min(4, capacityBits - bits.length)
  pushBits(0, terminatorLen)

  while (bits.length % 8 !== 0) {
    bits.push(0)
  }

  const codewords = new Uint8Array(spec.totalDataCodewords)
  const filledBytes = bits.length / 8
  for (let i = 0; i < filledBytes; i++) {
    let byte = 0
    for (let b = 0; b < 8; b++) {
      byte = (byte << 1) | bits[i * 8 + b]
    }
    codewords[i] = byte
  }

  const padBytes = [0xec, 0x11]
  for (let i = filledBytes; i < spec.totalDataCodewords; i++) {
    codewords[i] = padBytes[(i - filledBytes) % 2]
  }

  return codewords
}

function buildInterleavedBitStream(dataCodewords: Uint8Array, spec: QrVersionSpec): number[] {
  const dataBlocks: Uint8Array[] = []
  const ecBlocks: Uint8Array[] = []
  let offset = 0

  for (let i = 0; i < spec.group1Blocks; i++) {
    const block = dataCodewords.slice(offset, offset + spec.group1DataCodewords)
    offset += spec.group1DataCodewords
    dataBlocks.push(block)
    ecBlocks.push(computeReedSolomonRemainder(block, spec.ecCodewordsPerBlock))
  }

  for (let i = 0; i < spec.group2Blocks; i++) {
    const block = dataCodewords.slice(offset, offset + spec.group2DataCodewords)
    offset += spec.group2DataCodewords
    dataBlocks.push(block)
    ecBlocks.push(computeReedSolomonRemainder(block, spec.ecCodewordsPerBlock))
  }

  const interleaved: number[] = []
  const maxDataLen = Math.max(spec.group1DataCodewords, spec.group2DataCodewords)
  for (let col = 0; col < maxDataLen; col++) {
    for (const block of dataBlocks) {
      if (col < block.length) {
        interleaved.push(block[col])
      }
    }
  }
  for (let col = 0; col < spec.ecCodewordsPerBlock; col++) {
    for (const block of ecBlocks) {
      interleaved.push(block[col])
    }
  }

  const streamBits: number[] = []
  for (const byte of interleaved) {
    for (let b = 7; b >= 0; b--) {
      streamBits.push((byte >>> b) & 1)
    }
  }
  const remainderBits =
    spec.version >= 2 && spec.version <= 6
      ? 7
      : spec.version >= 14 && spec.version <= 20
        ? 3
        : 0
  for (let r = 0; r < remainderBits; r++) {
    streamBits.push(0)
  }
  return streamBits
}

function computeFormatBits(maskIndex: number): number {
  const data = (0b01 << 3) | (maskIndex & 0b111)
  let rem = data << 10
  for (let bit = 14; bit >= 10; bit--) {
    if ((rem >>> bit) & 1) {
      rem ^= 0x537 << (bit - 10)
    }
  }
  return ((data << 10) | rem) ^ 0x5412
}

function computeVersionBits(version: number): number {
  let rem = version << 12
  for (let bit = 17; bit >= 12; bit--) {
    if ((rem >>> bit) & 1) {
      rem ^= 0x1f25 << (bit - 12)
    }
  }
  return (version << 12) | rem
}

function shouldFlipMask(maskIndex: number, row: number, col: number): boolean {
  switch (maskIndex) {
    case 0:
      return (row + col) % 2 === 0
    case 1:
      return row % 2 === 0
    case 2:
      return col % 3 === 0
    case 3:
      return (row + col) % 3 === 0
    case 4:
      return (Math.floor(row / 2) + Math.floor(col / 3)) % 2 === 0
    case 5:
      return ((row * col) % 2) + ((row * col) % 3) === 0
    case 6:
      return (((row * col) % 2) + ((row * col) % 3)) % 2 === 0
    case 7:
      return (((row + col) % 2) + ((row * col) % 3)) % 2 === 0
    default:
      return false
  }
}

function placeFunctionPatterns(
  modules: boolean[][],
  isFunction: boolean[][],
  spec: QrVersionSpec
): void {
  const size = modules.length
  const setFunc = (r: number, c: number, dark: boolean) => {
    if (r < 0 || r >= size || c < 0 || c >= size) return
    modules[r][c] = dark
    isFunction[r][c] = true
  }

  const drawFinder = (topR: number, leftC: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6
        const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6
        const inCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4
        const dark = inOuter && (onBorder || inCore)
        setFunc(topR + dr, leftC + dc, dark)
      }
    }
  }

  drawFinder(0, 0)
  drawFinder(0, size - 7)
  drawFinder(size - 7, 0)

  for (let i = 8; i < size - 8; i++) {
    if (!isFunction[6][i]) setFunc(6, i, i % 2 === 0)
    if (!isFunction[i][6]) setFunc(i, 6, i % 2 === 0)
  }

  for (const r of spec.alignmentCoords) {
    for (const c of spec.alignmentCoords) {
      const overlapsFinder =
        (r === 6 && c === 6) ||
        (r === 6 && c === size - 7) ||
        (r === size - 7 && c === 6)
      if (overlapsFinder) continue
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dist = Math.max(Math.abs(dr), Math.abs(dc))
          setFunc(r + dr, c + dc, dist !== 1)
        }
      }
    }
  }

  for (let i = 0; i < 9; i++) {
    if (!isFunction[8][i]) setFunc(8, i, false)
    if (!isFunction[i][8]) setFunc(i, 8, false)
  }
  for (let i = 0; i < 8; i++) {
    setFunc(8, size - 1 - i, false)
  }
  for (let i = 0; i < 7; i++) {
    setFunc(size - 1 - i, 8, false)
  }

  setFunc(size - 8, 8, true)

  if (spec.version >= 7) {
    const vBits = computeVersionBits(spec.version)
    for (let i = 0; i < 18; i++) {
      const dark = ((vBits >>> i) & 1) === 1
      const a = Math.floor(i / 3)
      const b = size - 11 + (i % 3)
      setFunc(a, b, dark)
      setFunc(b, a, dark)
    }
  }
}

function writeFormatModules(modules: boolean[][], maskIndex: number): void {
  const size = modules.length
  const formatBits = computeFormatBits(maskIndex)
  const bit = (idx: number) => ((formatBits >>> idx) & 1) === 1

  const topHorizontalCols = [0, 1, 2, 3, 4, 5, 7, 8]
  for (let k = 0; k < 8; k++) {
    modules[8][topHorizontalCols[k]] = bit(14 - k)
  }

  const topVerticalRows = [7, 5, 4, 3, 2, 1, 0]
  for (let k = 0; k < 7; k++) {
    modules[topVerticalRows[k]][8] = bit(6 - k)
  }

  for (let k = 0; k < 7; k++) {
    modules[size - 1 - k][8] = bit(14 - k)
  }

  for (let k = 0; k < 8; k++) {
    modules[8][size - 8 + k] = bit(7 - k)
  }
}

function computePenaltyScore(modules: boolean[][]): number {
  const size = modules.length
  let penalty = 0

  const scoreLineRuns = (getCell: (i: number) => boolean) => {
    let runColor = getCell(0)
    let runLen = 1
    for (let i = 1; i < size; i++) {
      const c = getCell(i)
      if (c === runColor) {
        runLen++
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5)
        runColor = c
        runLen = 1
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5)
  }

  for (let r = 0; r < size; r++) {
    scoreLineRuns((c) => modules[r][c])
  }
  for (let c = 0; c < size; c++) {
    scoreLineRuns((r) => modules[r][c])
  }

  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = modules[r][c]
      if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) {
        penalty += 3
      }
    }
  }

  const hasFinderLike = (getCell: (i: number) => boolean) => {
    for (let i = 0; i <= size - 11; i++) {
      const p1 =
        getCell(i) &&
        !getCell(i + 1) &&
        getCell(i + 2) &&
        getCell(i + 3) &&
        getCell(i + 4) &&
        !getCell(i + 5) &&
        getCell(i + 6) &&
        !getCell(i + 7) &&
        !getCell(i + 8) &&
        !getCell(i + 9) &&
        !getCell(i + 10)
      const p2 =
        !getCell(i) &&
        !getCell(i + 1) &&
        !getCell(i + 2) &&
        !getCell(i + 3) &&
        getCell(i + 4) &&
        !getCell(i + 5) &&
        getCell(i + 6) &&
        getCell(i + 7) &&
        getCell(i + 8) &&
        !getCell(i + 9) &&
        getCell(i + 10)
      if (p1 || p2) penalty += 40
    }
  }

  for (let r = 0; r < size; r++) {
    hasFinderLike((c) => modules[r][c])
  }
  for (let c = 0; c < size; c++) {
    hasFinderLike((r) => modules[r][c])
  }

  let darkCount = 0
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (modules[r][c]) darkCount++
    }
  }
  const total = size * size
  const pct = (darkCount * 100) / total
  const stepsFrom50 = Math.floor(Math.abs(pct - 50) / 5)
  penalty += stepsFrom50 * 10

  return penalty
}

export function generateQrMatrix(text: string): boolean[][] {
  const payload = new TextEncoder().encode(text)
  const spec = selectVersionForPayload(payload.length)
  const size = 17 + spec.version * 4

  const baseModules: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  )
  const isFunction: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  )

  placeFunctionPatterns(baseModules, isFunction, spec)

  const dataCodewords = encodeDataCodewords(payload, spec)
  const streamBits = buildInterleavedBitStream(dataCodewords, spec)

  let bitIdx = 0
  let upward = true
  for (let rightCol = size - 1; rightCol >= 1; rightCol -= 2) {
    if (rightCol === 6) rightCol = 5
    for (let step = 0; step < size; step++) {
      const row = upward ? size - 1 - step : step
      for (let dc = 0; dc < 2; dc++) {
        const col = rightCol - dc
        if (!isFunction[row][col]) {
          baseModules[row][col] = bitIdx < streamBits.length ? streamBits[bitIdx] === 1 : false
          bitIdx++
        }
      }
    }
    upward = !upward
  }

  let bestMatrix = baseModules
  let bestScore = Number.POSITIVE_INFINITY

  for (let mask = 0; mask < 8; mask++) {
    const candidate = baseModules.map((row, r) =>
      row.map((val, c) => (!isFunction[r][c] && shouldFlipMask(mask, r, c) ? !val : val))
    )
    writeFormatModules(candidate, mask)
    const score = computePenaltyScore(candidate)
    if (score < bestScore) {
      bestScore = score
      bestMatrix = candidate
    }
  }

  return bestMatrix
}

export function buildQrSvgPathData(matrix: boolean[][], quietZone = 2): {
  viewBoxSize: number
  pathData: string
} {
  const n = matrix.length
  const viewBoxSize = n + quietZone * 2
  const segments: string[] = []
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (matrix[r][c]) {
        const x = c + quietZone
        const y = r + quietZone
        segments.push(`M${x} ${y}h1v1h-1z`)
      }
    }
  }
  return {
    viewBoxSize,
    pathData: segments.join(''),
  }
}
