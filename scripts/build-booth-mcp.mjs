import { spawn, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const OUT_DIR = path.join(ROOT, 'public', 'data')

function createMcpClient() {
  const proc = spawn('npx', ['-y', '@pascal-app/cli', 'mcp', 'connect'], {
    stdio: ['pipe', 'pipe', 'pipe'],
  })
  let nextId = 1
  let buffer = ''
  const pending = new Map()

  proc.stdout.on('data', (chunk) => {
    buffer += chunk.toString('utf8')
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''
    for (const line of lines) {
      if (!line.trim()) continue
      let msg
      try {
        msg = JSON.parse(line)
      } catch {
        continue
      }
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id)
        pending.delete(msg.id)
        if (msg.error) reject(new Error(JSON.stringify(msg.error)))
        else resolve(msg.result)
      }
    }
  })

  function request(method, params = {}) {
    const id = nextId++
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject })
      proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n')
    })
  }

  function notify(method, params = {}) {
    proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', method, params }) + '\n')
  }

  async function callTool(name, args = {}) {
    const res = await request('tools/call', { name, arguments: args })
    const textBlock = res?.content?.find((c) => c.type === 'text')
    let parsed = res?.structuredContent ?? null
    if (!parsed && textBlock?.text) {
      try {
        parsed = JSON.parse(textBlock.text)
      } catch {
        parsed = { rawText: textBlock.text }
      }
    }
    if (res?.isError) {
      throw new Error(`MCP tool ${name} failed: ${textBlock?.text ?? JSON.stringify(res)}`)
    }
    return parsed
  }

  return {
    async init() {
      await request('initialize', {
        protocolVersion: '2024-11-05',
        capabilities: {},
        clientInfo: { name: 'pascal-expo-booth-mcp-builder', version: '1.0.0' },
      })
      notify('notifications/initialized')
    },
    callTool,
    close() {
      proc.kill()
    },
  }
}

const aluminumTrussPortalDesign = {
  version: 1,
  name: '300x300mm Box Aluminum Rigging Truss Portal',
  description: '6082-T6 extruded aluminum box-truss rigging grid with four corner tower legs and warm LED expo spotlights.',
  classification: {
    category: 'outdoor',
    functionTags: ['architectural'],
    tags: ['expo', 'truss', 'rigging'],
  },
  parameters: [
    { id: 'span_w', label: 'Truss Span Width', default: 5.4, min: 2.6, max: 11.4, step: 0.2, unit: 'm', axis: 'x' },
    { id: 'span_d', label: 'Truss Span Depth', default: 5.4, min: 2.6, max: 8.4, step: 0.2, unit: 'm', axis: 'z' },
    { id: 'rig_h', label: 'Clear Rig Height', default: 3.8, min: 2.8, max: 4.8, step: 0.1, unit: 'm', axis: 'y' },
  ],
  slots: [
    { id: 'aluminum', label: '6082-T6 Brushed Truss Aluminum', color: '#cbd5e1', finish: 'metal' },
    { id: 'base_plate', label: 'Steel Ballast Baseplate', color: '#334155', finish: 'metal' },
    { id: 'brand_fascia', label: 'Hanging Brand Lightbox Banner', color: '#0ea5e9', finish: 'glass' },
  ],
  parts: [
    {
      id: 'truss_frame',
      label: 'Perimeter Box Truss & Corner Towers',
      count: 1,
      shapes: [
        { id: 'beam_front', primitive: 'roundedBox', slot: 'aluminum', size: ['span_w', 0.3, 0.3], position: [0, 'rig_h', { op: 'mul', args: [-0.5, 'span_d'] }] },
        { id: 'beam_back', primitive: 'roundedBox', slot: 'aluminum', size: ['span_w', 0.3, 0.3], position: [0, 'rig_h', { op: 'mul', args: [0.5, 'span_d'] }] },
        { id: 'beam_left', primitive: 'roundedBox', slot: 'aluminum', size: [0.3, 0.3, 'span_d'], position: [{ op: 'mul', args: [-0.5, 'span_w'] }, 'rig_h', 0] },
        { id: 'beam_right', primitive: 'roundedBox', slot: 'aluminum', size: [0.3, 0.3, 'span_d'], position: [{ op: 'mul', args: [0.5, 'span_w'] }, 'rig_h', 0] },
        { id: 'leg_fl', primitive: 'roundedBox', slot: 'aluminum', size: [0.3, 'rig_h', 0.3], position: [{ op: 'mul', args: [-0.5, 'span_w'] }, { op: 'div', args: ['rig_h', 2] }, { op: 'mul', args: [-0.5, 'span_d'] }] },
        { id: 'leg_fr', primitive: 'roundedBox', slot: 'aluminum', size: [0.3, 'rig_h', 0.3], position: [{ op: 'mul', args: [0.5, 'span_w'] }, { op: 'div', args: ['rig_h', 2] }, { op: 'mul', args: [-0.5, 'span_d'] }] },
        { id: 'leg_bl', primitive: 'roundedBox', slot: 'aluminum', size: [0.3, 'rig_h', 0.3], position: [{ op: 'mul', args: [-0.5, 'span_w'] }, { op: 'div', args: ['rig_h', 2] }, { op: 'mul', args: [0.5, 'span_d'] }] },
        { id: 'leg_br', primitive: 'roundedBox', slot: 'aluminum', size: [0.3, 'rig_h', 0.3], position: [{ op: 'mul', args: [0.5, 'span_w'] }, { op: 'div', args: ['rig_h', 2] }, { op: 'mul', args: [0.5, 'span_d'] }] },
        { id: 'front_banner', primitive: 'roundedBox', slot: 'brand_fascia', size: [{ op: 'mul', args: [0.65, 'span_w'] }, 0.52, 0.12], position: [0, { op: 'add', args: ['rig_h', 0.38] }, { op: 'mul', args: [-0.5, 'span_d'] }] },
      ],
    },
  ],
  constraints: [],
}

const ledVideoWallDesign = {
  version: 1,
  name: 'P2.5 Modular Direct-View LED Video Wall',
  description: 'Seamless 500x500mm die-cast aluminum P2.5 LED display cabinets with steel rear support frame.',
  classification: {
    category: 'furniture',
    functionTags: ['electronics'],
    tags: ['expo', 'led-wall', 'av'],
  },
  parameters: [
    { id: 'wall_w', label: 'LED Wall Width', default: 4.0, min: 1.5, max: 6.5, step: 0.5, unit: 'm', axis: 'x' },
    { id: 'wall_h', label: 'LED Wall Height', default: 2.5, min: 1.5, max: 3.5, step: 0.5, unit: 'm', axis: 'y' },
  ],
  slots: [
    { id: 'frame', label: 'Rear Support Steel', color: '#1e293b', finish: 'metal' },
    { id: 'screen', label: 'Active P2.5 LED Matrix', color: '#0284c7', finish: 'glass' },
  ],
  parts: [
    {
      id: 'led_assembly',
      label: 'LED Cabinet Array',
      count: 1,
      shapes: [
        { id: 'rear_chassis', primitive: 'roundedBox', slot: 'frame', size: ['wall_w', 'wall_h', 0.24], position: [0, { op: 'add', args: [0.35, { op: 'div', args: ['wall_h', 2] }] }, 0] },
        { id: 'base_plinth', primitive: 'roundedBox', slot: 'frame', size: ['wall_w', 0.35, 0.45], position: [0, 0.175, 0] },
        { id: 'active_screen', primitive: 'box', slot: 'screen', size: [{ op: 'sub', args: ['wall_w', 0.08] }, { op: 'sub', args: ['wall_h', 0.08] }, 0.05], position: [0, { op: 'add', args: [0.35, { op: 'div', args: ['wall_h', 2] }] }, -0.13] },
      ],
    },
  ],
  constraints: [],
}

const receptionCounterDesign = {
  version: 1,
  name: 'Illuminated Expo Brand Reception Counter',
  description: 'Front welcome counter with lockable brochure storage, brand accent LED toe-kick, and stone top.',
  classification: {
    category: 'furniture',
    functionTags: ['work'],
    tags: ['expo', 'reception', 'counter'],
  },
  parameters: [
    { id: 'unit_scale', label: 'Unit Width', default: 1.5, min: 0.6, max: 2.4, step: 0.1, unit: 'm', axis: 'x' },
  ],
  slots: [
    { id: 'body', label: 'Matte Architectural White', color: '#f8fafc' },
    { id: 'brand_strip', label: 'Brand Accent Front Panel', color: '#0ea5e9', finish: 'glass' },
    { id: 'top', label: 'Warm Oak Countertop', color: '#d6c7b2' },
  ],
  parts: [
    {
      id: 'counter_unit',
      label: 'Reception Podium',
      count: 1,
      shapes: [
        { id: 'main_desk', primitive: 'roundedBox', slot: 'body', size: [1.8, 0.98, 0.64], position: [0, 0.49, 0] },
        { id: 'accent_front', primitive: 'box', slot: 'brand_strip', size: [1.56, 0.44, 0.04], position: [0, 0.56, -0.33] },
        { id: 'counter_top', primitive: 'box', slot: 'top', size: [1.86, 0.06, 0.7], position: [0, 1.01, 0] },
      ],
    },
  ],
  constraints: [],
}

const heroPedestalDesign = {
  version: 1,
  name: 'Backlit Hero Product Display Pedestal',
  description: 'Exhibition product showcase plinth with brand halo ring and demo hardware module.',
  classification: {
    category: 'furniture',
    functionTags: ['storage'],
    tags: ['expo', 'pedestal', 'display'],
  },
  parameters: [
    { id: 'unit_scale', label: 'Unit Width', default: 1.5, min: 0.6, max: 2.4, step: 0.1, unit: 'm', axis: 'x' },
  ],
  slots: [
    { id: 'plinth', label: 'Matte White Plinth', color: '#f1f5f9' },
    { id: 'halo', label: 'Brand LED Collar', color: '#0ea5e9', finish: 'glass' },
    { id: 'product', label: 'Flagship Demo Hardware Unit', color: '#1e293b', finish: 'metal' },
  ],
  parts: [
    {
      id: 'pedestal_set',
      label: 'Display Plinth & Product',
      count: 1,
      shapes: [
        { id: 'column_base', primitive: 'roundedBox', slot: 'plinth', size: [0.78, 0.96, 0.78], position: [0, 0.48, 0] },
        { id: 'halo_collar', primitive: 'box', slot: 'halo', size: [0.82, 0.06, 0.82], position: [0, 0.95, 0] },
        { id: 'demo_device', primitive: 'roundedBox', slot: 'product', size: [0.46, 0.34, 0.42], position: [0, 1.15, 0] },
      ],
    },
  ],
  constraints: [],
}

const vipMeetingSetDesign = {
  version: 1,
  name: 'VIP Expo Negotiation Table & 4 Lounge Chairs',
  description: 'Round B2B deal-closing table with four surrounding upholstered conference chairs.',
  classification: {
    category: 'furniture',
    functionTags: ['dining'],
    tags: ['expo', 'meeting', 'table'],
  },
  parameters: [
    { id: 'unit_scale', label: 'Unit Width', default: 1.5, min: 0.6, max: 2.4, step: 0.1, unit: 'm', axis: 'x' },
  ],
  slots: [
    { id: 'table_top', label: 'Matte White Table Top', color: '#f8fafc' },
    { id: 'metal_base', label: 'Brushed Chrome Pedestal', color: '#94a3b8', finish: 'metal' },
    { id: 'chair_shell', label: 'Charcoal Upholstered Seat', color: '#334155' },
  ],
  parts: [
    {
      id: 'meeting_cluster',
      label: 'Round Table & 4 Chairs',
      count: 1,
      shapes: [
        { id: 'disc_base', primitive: 'cylinder', slot: 'metal_base', size: [0.64, 0.04, 0.64], position: [0, 0.02, 0] },
        { id: 'stem', primitive: 'cylinder', slot: 'metal_base', size: [0.1, 0.7, 0.1], position: [0, 0.37, 0] },
        { id: 'top_disc', primitive: 'cylinder', slot: 'table_top', size: [1.12, 0.05, 1.12], position: [0, 0.745, 0] },
        { id: 'chair_n', primitive: 'roundedBox', slot: 'chair_shell', size: [0.48, 0.52, 0.48], position: [0, 0.26, 0.82] },
        { id: 'chair_s', primitive: 'roundedBox', slot: 'chair_shell', size: [0.48, 0.52, 0.48], position: [0, 0.26, -0.82] },
        { id: 'chair_e', primitive: 'roundedBox', slot: 'chair_shell', size: [0.48, 0.52, 0.48], position: [0.82, 0.26, 0] },
        { id: 'chair_w', primitive: 'roundedBox', slot: 'chair_shell', size: [0.48, 0.52, 0.48], position: [-0.82, 0.26, 0] },
      ],
    },
  ],
  constraints: [],
}

const BOOTH_SPECS = [
  {
    key: '3x3',
    title: '3m x 3m Shell-Scheme Inline Booth (9 sqm)',
    widthM: 3,
    depthM: 3,
    openSides: 1,
    wallHeight: 2.5,
    truss: null,
    ledWalls: [{ x: 0, z: 1.22, rot: 0, w: 2.0, h: 1.5 }],
    counters: [{ x: -0.65, z: -1.05, rot: 0 }],
    pedestals: [{ x: 0.85, z: -0.95 }],
    meetings: [{ x: 0.15, z: 0.15 }],
  },
  {
    key: '6x6',
    title: '6m x 6m Corner Peninsula Booth (36 sqm)',
    widthM: 6,
    depthM: 6,
    openSides: 2,
    wallHeight: 0.18,
    truss: { span_w: 5.4, span_d: 5.4, rig_h: 3.8 },
    ledWalls: [{ x: 0, z: 2.45, rot: 0, w: 3.5, h: 2.5 }],
    counters: [{ x: -1.6, z: -2.15, rot: 0 }],
    pedestals: [
      { x: 1.1, z: -2.1 },
      { x: 2.2, z: -1.1 },
    ],
    meetings: [
      { x: -1.45, z: 0.55 },
      { x: 1.35, z: 0.65 },
    ],
  },
  {
    key: '6x9',
    title: '6m x 9m Three-Side Open Peninsula Booth (54 sqm)',
    widthM: 9,
    depthM: 6,
    openSides: 3,
    wallHeight: 0.18,
    truss: { span_w: 8.4, span_d: 5.4, rig_h: 4.1 },
    ledWalls: [{ x: 0, z: 2.45, rot: 0, w: 4.5, h: 2.5 }],
    counters: [{ x: -2.4, z: -2.15, rot: 0 }],
    pedestals: [
      { x: 0.2, z: -2.15 },
      { x: 1.7, z: -2.15 },
      { x: 3.1, z: -1.35 },
    ],
    meetings: [
      { x: -2.7, z: 0.55 },
      { x: 0.0, z: 0.45 },
      { x: 2.65, z: 0.65 },
    ],
  },
  {
    key: '9x12',
    title: '9m x 12m Flagship Island Pavilion (108 sqm)',
    widthM: 12,
    depthM: 9,
    openSides: 4,
    wallHeight: 0.18,
    truss: { span_w: 11.2, span_d: 8.2, rig_h: 4.5 },
    ledWalls: [
      { x: 0, z: 1.65, rot: 0, w: 5.5, h: 3.0 },
      { x: 0, z: 2.25, rot: Math.PI, w: 5.5, h: 3.0 },
    ],
    counters: [
      { x: -3.2, z: -3.45, rot: 0 },
      { x: 3.2, z: 3.45, rot: Math.PI },
    ],
    pedestals: [
      { x: -0.9, z: -3.45 },
      { x: 0.9, z: -3.45 },
      { x: -4.4, z: -1.2 },
      { x: 4.4, z: -1.2 },
    ],
    meetings: [
      { x: -3.5, z: -0.6 },
      { x: 3.5, z: -0.6 },
      { x: -3.5, z: 2.1 },
      { x: 3.5, z: 2.1 },
    ],
  },
]

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true })
  spawnSync('npx', ['-y', '@pascal-app/cli', 'stop'], { stdio: 'ignore' })
  const client = createMcpClient()
  const summary = []
  let totalCalls = 0

  async function run(name, args = {}) {
    totalCalls += 1
    return client.callTool(name, args)
  }

  try {
    await client.init()
    await run('create_project', { name: 'Turnkey Expo Booth 3D & BOM Suite' })

    for (const spec of BOOTH_SPECS) {
      await run('clear_scene', { reason: `Build ${spec.title}` })
      const lvls = await run('list_levels', {})
      const level1Id = lvls.levels[0].id
      const scene0 = await run('get_scene', {})
      const siteNode = Object.values(scene0?.nodes ?? {}).find((n) => n?.type === 'site')
      const patches = [
        { op: 'update', id: level1Id, data: { name: `L1 · ${spec.title}`, height: 5.2 } },
      ]
      if (siteNode?.id) {
        patches.push({
          op: 'update',
          id: siteNode.id,
          data: {
            polygon: {
              type: 'polygon',
              points: [
                [-12, -10],
                [12, -10],
                [12, 10],
                [-12, 10],
              ],
            },
          },
        })
      }
      await run('apply_patch', { patches })

      await run('design_brief', {
        source: 'open',
        axes: {
          action: { kind: 'open', design: `Construct ${spec.title} trade-show exhibition stand` },
          size: { kind: 'open', design: `${spec.widthM}m by ${spec.depthM}m raised modular exhibition stand` },
          form: {
            kind: 'open',
            design: 'Open modular trade-show island platform topped by extruded aluminum rigging truss and P2.5 LED display wall',
            massing: { plan: 'rectangle', volumes: 1, heights: 'one' },
          },
          facade: {
            kind: 'open',
            design: 'Open exhibition stand perimeter with hanging illuminated lightbox banner and LED media backdrop',
            treatment: { cladding: ['metal', 'render'], bands: ['base'], elements: ['curtain-wall'], rhythm: 'regular' },
          },
          pieces: { kind: 'open', design: 'Aluminum rigging truss portal, P2.5 LED video wall, illuminated reception desk, product pedestals, and VIP negotiation tables' },
          openings: { kind: 'open', design: `${spec.openSides}-side open visitor circulation onto raised expo floor` },
          style: { kind: 'open', design: 'International B2B technology exhibition booth for CES, Intersolar Munich, and Hannover Messe' },
          materials: { kind: 'open', design: '6082-T6 brushed aluminum box truss, raised oak/carpet platform, matte architectural white reception millwork, P2.5 LED panels' },
          dressing: { kind: 'open', design: 'Balanced visitor flow from front reception and hero pedestals into semi-private B2B deal tables' },
        },
        vision: `High-impact ${spec.title} combining overhead aluminum truss rigging, seamless P2.5 LED video walls, backlit product pedestals, and B2B negotiation tables.`,
        beyond: {
          textiles: ['Exhibition needle-punch carpet and upholstered lounge chairs'],
          light: ['Track-mounted 30W COB LED expo spotlights along overhead box truss'],
          windows: ['Open exhibition perimeter'],
          walls: ['Modular acoustic backwall framing LED display'],
          floor: ['Raised 100mm modular cable-management exhibition platform'],
          plants: { none: 'Clean tech exhibition floor' },
          objects: ['Aluminum truss portal', 'P2.5 LED video wall', 'Hero product display pedestals'],
          smallFurniture: ['Illuminated reception counter', 'VIP B2B negotiation tables and chairs'],
        },
        rooms: [
          {
            name: spec.title,
            use: 'office',
            distinct: `${spec.widthM}m by ${spec.depthM}m raised trade-show stand platform`,
            finishes: { floor: 'Raised modular exhibition flooring', walls: 'Matte white modular exhibition system', tiled: false, skirting: false },
            pieces: ['LED video wall', 'Reception counter', 'Product pedestals', 'VIP negotiation tables'],
          },
        ],
      })

      for (const design of [
        aluminumTrussPortalDesign,
        ledVideoWallDesign,
        receptionCounterDesign,
        heroPedestalDesign,
        vipMeetingSetDesign,
      ]) {
        const v = await run('validate_design', { design })
        if (!v?.valid) throw new Error(`Invalid design ${design.name}: ${JSON.stringify(v)}`)
      }

      const hw = spec.widthM / 2
      const hd = spec.depthM / 2
      const platform = await run('create_room', {
        levelId: level1Id,
        name: spec.title,
        outdoor: true,
        wallHeight: spec.wallHeight,
        wallThickness: 0.12,
        polygon: [
          [-hw, -hd],
          [hw, -hd],
          [hw, hd],
          [-hw, hd],
        ],
      })

      const zid = platform?.zoneId ?? platform?.id
      if (zid) {
        await run('set_zone_intent', {
          zoneId: zid,
          patch: {
            floor: {
              finish: {
                preset: 'stone',
                properties: { color: '#1e293b', roughness: 0.48, metalness: 0.05 },
              },
            },
          },
        })
      }

      if (spec.truss) {
        const parameterizedTruss = {
          ...aluminumTrussPortalDesign,
          parameters: aluminumTrussPortalDesign.parameters.map((p) => ({
            ...p,
            default: spec.truss[p.id] ?? p.default,
          })),
        }
        await run('place_design', {
          design: parameterizedTruss,
          hostId: level1Id,
          position: [0, 0, 0],
          rotation: 0,
          name: `Truss Portal ${spec.truss.span_w}x${spec.truss.span_d}m`,
        })
      }

      for (let i = 0; i < spec.ledWalls.length; i++) {
        const lw = spec.ledWalls[i]
        const paramLed = {
          ...ledVideoWallDesign,
          parameters: ledVideoWallDesign.parameters.map((p) => ({
            ...p,
            default: p.id === 'wall_w' ? lw.w : lw.h,
          })),
        }
        await run('place_design', {
          design: paramLed,
          hostId: level1Id,
          position: [lw.x, 0, lw.z],
          rotation: lw.rot,
          name: `LED-WALL-${i + 1} (${lw.w}x${lw.h}m P2.5)`,
        })
      }

      for (let i = 0; i < spec.counters.length; i++) {
        const c = spec.counters[i]
        await run('place_design', {
          design: receptionCounterDesign,
          hostId: level1Id,
          position: [c.x, 0, c.z],
          rotation: c.rot,
          name: `RECEPTION-${i + 1}`,
        })
      }

      for (let i = 0; i < spec.pedestals.length; i++) {
        const p = spec.pedestals[i]
        await run('place_design', {
          design: heroPedestalDesign,
          hostId: level1Id,
          position: [p.x, 0, p.z],
          rotation: 0,
          name: `PEDESTAL-${i + 1}`,
        })
      }

      for (let i = 0; i < spec.meetings.length; i++) {
        const m = spec.meetings[i]
        await run('place_design', {
          design: vipMeetingSetDesign,
          hostId: level1Id,
          position: [m.x, 0, m.z],
          rotation: 0,
          name: `VIP-TABLE-${i + 1}`,
        })
      }

      const collisions = await run('check_collisions', {})
      const exported = await run('export_json', {})
      const rawJson =
        typeof exported?.json === 'string'
          ? exported.json
          : JSON.stringify(exported?.scene ?? exported, null, 2)
      const parsed = JSON.parse(rawJson)
      const nodeCount = Object.keys(parsed?.nodes ?? {}).length
      const outFile = `booth-${spec.key}.json`
      fs.writeFileSync(path.join(OUT_DIR, outFile), rawJson, 'utf8')
      summary.push({
        key: spec.key,
        title: spec.title,
        widthM: spec.widthM,
        depthM: spec.depthM,
        areaSqm: spec.widthM * spec.depthM,
        openSides: spec.openSides,
        file: outFile,
        nodeCount,
        collisionsCount: Array.isArray(collisions?.collisions) ? collisions.collisions.length : 0,
      })
      console.log(`[MCP · BOOTH] Exported ${outFile} (${nodeCount} nodes)`)
    }

    const manifest = {
      projectId: 'pascal-expo-booth-bom',
      generator: '@pascal-app/cli v1.1.6 MCP stdio JSON-RPC 2.0',
      generatedAtIso: new Date().toISOString(),
      totalToolCalls: totalCalls,
      booths: summary,
    }
    fs.writeFileSync(path.join(OUT_DIR, 'booth-mcp-manifest.json'), JSON.stringify(manifest, null, 2), 'utf8')
    console.log(`[MCP · BOOTH] Built all 4 booth templates in ${totalCalls} MCP tool calls`)
  } finally {
    client.close()
    spawnSync('npx', ['-y', '@pascal-app/cli', 'stop'], { stdio: 'ignore' })
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
