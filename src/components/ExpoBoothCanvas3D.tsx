import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html, Line, OrbitControls, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import type {
  BomSummary,
  BoothConfigState,
  CameraPresetId,
  EvaluatedBoothMesh,
  ParsedBoothProceduralItem,
  ParsedPascalBoothScene,
  RenderStyleMode,
} from '../domain/types'

interface ExpoBoothCanvas3DProps {
  scene: ParsedPascalBoothScene
  config: BoothConfigState
  bom: BomSummary
  cameraPreset: CameraPresetId
  presetTrigger: number
  styleMode: RenderStyleMode
  showDimensions: boolean
  onRegisterSnapshot?: (fn: () => string | null) => void
}

function createLedWallTexture(
  brandName: string,
  tagline: string,
  primaryColor: string,
  ledWidthM: number,
  ledHeightM: number,
  resolutionPx: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 576
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
    grad.addColorStop(0, '#020617')
    grad.addColorStop(0.55, '#0b1730')
    grad.addColorStop(1, '#040d1e')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    const glow = ctx.createRadialGradient(
      canvas.width * 0.68,
      canvas.height * 0.45,
      30,
      canvas.width * 0.68,
      canvas.height * 0.45,
      440
    )
    glow.addColorStop(0, `${primaryColor}99`)
    glow.addColorStop(0.5, `${primaryColor}33`)
    glow.addColorStop(1, 'transparent')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    ctx.strokeStyle = `${primaryColor}66`
    ctx.lineWidth = 2
    for (let wave = 0; wave < 5; wave++) {
      ctx.beginPath()
      for (let x = 0; x <= canvas.width; x += 24) {
        const y =
          canvas.height * 0.56 +
          Math.sin(x * 0.008 + wave * 0.65) * (42 + wave * 14) +
          Math.cos(x * 0.004 - wave) * 20
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    }

    const cols = Math.max(1, Math.round(ledWidthM / 0.5))
    const rows = Math.max(1, Math.round(ledHeightM / 0.5))
    ctx.strokeStyle = 'rgba(255,255,255,0.08)'
    ctx.lineWidth = 1
    for (let c = 1; c < cols; c++) {
      const x = (canvas.width * c) / cols
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, canvas.height)
      ctx.stroke()
    }
    for (let r = 1; r < rows; r++) {
      const y = (canvas.height * r) / rows
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(canvas.width, y)
      ctx.stroke()
    }

    ctx.fillStyle = primaryColor
    ctx.fillRect(64, 86, 10, 128)

    ctx.fillStyle = '#f8fafc'
    ctx.font = 'bold 68px system-ui, -apple-system, sans-serif'
    ctx.fillText(brandName.toUpperCase().slice(0, 22), 96, 146)

    ctx.fillStyle = '#cbd5e1'
    ctx.font = '500 30px system-ui, -apple-system, sans-serif'
    ctx.fillText(tagline.slice(0, 46), 96, 200)

    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)'
    ctx.strokeStyle = `${primaryColor}aa`
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(96, 456, 520, 56, 12)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = '#e2e8f0'
    ctx.font = '600 22px ui-monospace, SFMono-Regular, monospace'
    ctx.fillText(
      `P2.5 DIRECT-VIEW LED · ${cols}x${rows} CABS · ${resolutionPx}`,
      118,
      491
    )
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

function createFasciaBannerTexture(
  brandName: string,
  tagline: string,
  primaryColor: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 160
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = '#f8fafc'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    ctx.fillStyle = primaryColor
    ctx.fillRect(0, 0, canvas.width, 16)
    ctx.fillRect(0, canvas.height - 14, canvas.width, 14)
    ctx.fillRect(28, 34, 18, 92)

    ctx.fillStyle = '#0f172a'
    ctx.font = '800 54px system-ui, -apple-system, sans-serif'
    ctx.fillText(brandName.toUpperCase().slice(0, 22), 68, 86)

    ctx.fillStyle = '#334155'
    ctx.font = '600 24px system-ui, -apple-system, sans-serif'
    ctx.fillText(tagline.slice(0, 54), 68, 124)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

function SnapshotRegistrar({
  onRegisterSnapshot,
}: {
  onRegisterSnapshot?: (fn: () => string | null) => void
}) {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    if (!onRegisterSnapshot) return
    onRegisterSnapshot(() => {
      try {
        gl.render(scene, camera)
        return gl.domElement.toDataURL('image/jpeg', 0.88)
      } catch {
        return null
      }
    })
  }, [gl, scene, camera, onRegisterSnapshot])
  return null
}

function CameraPresetRig({
  preset,
  trigger,
  widthM,
  depthM,
  trussHeightM,
}: {
  preset: CameraPresetId
  trigger: number
  widthM: number
  depthM: number
  trussHeightM: number
}) {
  const { camera } = useThree()
  const controlsRef = useRef<OrbitControlsImpl | null>(null)
  const animFramesLeft = useRef(0)
  const goalPos = useRef(new THREE.Vector3())
  const goalTarget = useRef(new THREE.Vector3())

  useEffect(() => {
    const span = Math.max(widthM, depthM)
    const midY = Math.min(2.1, trussHeightM * 0.42)
    if (preset === 'hero_aisle') {
      goalPos.current.set(-span * 0.82, span * 0.56 + 1.4, -span * 1.08)
      goalTarget.current.set(0, midY, 0.15)
    } else if (preset === 'front_reception') {
      goalPos.current.set(0, midY + 0.45, -depthM * 1.38 - 2.2)
      goalTarget.current.set(0, midY, 0.4)
    } else if (preset === 'top_plan') {
      goalPos.current.set(0, span * 1.55 + 3.2, -0.01)
      goalTarget.current.set(0, 0.2, 0)
    } else {
      goalPos.current.set(widthM * 0.52 + 1.6, 2.35, -depthM * 0.35 - 1.4)
      goalTarget.current.set(0, 0.95, 0.55)
    }
    animFramesLeft.current = 42
  }, [preset, trigger, widthM, depthM, trussHeightM])

  useFrame(() => {
    if (animFramesLeft.current <= 0) return
    animFramesLeft.current -= 1
    camera.position.lerp(goalPos.current, 0.16)
    if (controlsRef.current) {
      controlsRef.current.target.lerp(goalTarget.current, 0.18)
      controlsRef.current.update()
    }
  })

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={3}
      maxDistance={32}
      maxPolarAngle={Math.PI / 2 - 0.03}
      onStart={() => {
        animFramesLeft.current = 0
      }}
    />
  )
}

function TrussLatticeMember({
  mesh,
  whitebox,
}: {
  mesh: EvaluatedBoothMesh
  whitebox: boolean
}) {
  const [sx, sy, sz] = mesh.size
  const [px, py, pz] = mesh.position

  if (whitebox) {
    return (
      <mesh position={[px, py, pz]} castShadow receiveShadow>
        <boxGeometry args={[sx, sy, sz]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.78} metalness={0.05} />
      </mesh>
    )
  }

  const isVertical = sy > sx && sy > sz
  const isAlongX = sx >= sz && !isVertical
  const chordRadius = 0.022
  const offset = 0.125

  const chords: Array<[number, number, number]> = isVertical
    ? [
        [-offset, 0, -offset],
        [offset, 0, -offset],
        [-offset, 0, offset],
        [offset, 0, offset],
      ]
    : isAlongX
      ? [
          [0, -offset, -offset],
          [0, offset, -offset],
          [0, -offset, offset],
          [0, offset, offset],
        ]
      : [
          [-offset, -offset, 0],
          [offset, -offset, 0],
          [-offset, offset, 0],
          [offset, offset, 0],
        ]

  const length = isVertical ? sy : isAlongX ? sx : sz
  const rungCount = Math.max(2, Math.floor(length / 0.45))

  return (
    <group position={[px, py, pz]}>
      {chords.map((cPos, idx) => (
        <mesh
          key={`chord_${idx}`}
          position={cPos}
          rotation={
            isVertical
              ? [0, 0, 0]
              : isAlongX
                ? [0, 0, Math.PI / 2]
                : [Math.PI / 2, 0, 0]
          }
          castShadow
        >
          <cylinderGeometry args={[chordRadius, chordRadius, length, 8]} />
          <meshStandardMaterial color="#dce4ee" metalness={0.82} roughness={0.22} />
        </mesh>
      ))}
      {Array.from({ length: rungCount + 1 }, (_, i) => {
        const t = -length / 2 + (length * i) / rungCount
        const rungPos: [number, number, number] = isVertical
          ? [0, t, 0]
          : isAlongX
            ? [t, 0, 0]
            : [0, 0, t]
        const boxArgs: [number, number, number] = isVertical
          ? [0.27, 0.028, 0.27]
          : isAlongX
            ? [0.028, 0.27, 0.27]
            : [0.27, 0.27, 0.028]
        return (
          <mesh key={`rung_${i}`} position={rungPos}>
            <boxGeometry args={boxArgs} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.76} roughness={0.28} />
          </mesh>
        )
      })}
      {isVertical && (
        <mesh position={[0, -sy / 2 + 0.02, 0]} receiveShadow>
          <boxGeometry args={[0.46, 0.04, 0.46]} />
          <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
        </mesh>
      )}
    </group>
  )
}

function ProceduralItemNode({
  item,
  whitebox,
  primaryColor,
  ledTexture,
  fasciaTexture,
  platformY,
}: {
  item: ParsedBoothProceduralItem
  whitebox: boolean
  primaryColor: string
  ledTexture: THREE.CanvasTexture
  fasciaTexture: THREE.CanvasTexture
  platformY: number
}) {
  return (
    <group
      position={[item.position[0], item.position[1] + platformY, item.position[2]]}
      rotation={[0, item.rotationY, 0]}
    >
      {item.meshes.map((mesh) => {
        if (item.kind === 'truss' && mesh.slotId === 'aluminum') {
          return <TrussLatticeMember key={mesh.key} mesh={mesh} whitebox={whitebox} />
        }

        if (item.kind === 'truss' && mesh.isBrandAccent && !whitebox) {
          return (
            <group key={mesh.key} position={mesh.position}>
              <RoundedBox args={mesh.size} radius={0.03} smoothness={3} castShadow>
                <meshStandardMaterial
                  color={primaryColor}
                  emissive={primaryColor}
                  emissiveIntensity={0.45}
                  roughness={0.25}
                />
              </RoundedBox>
              <mesh position={[0, 0, -mesh.size[2] / 2 - 0.004]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[mesh.size[0] - 0.06, mesh.size[1] - 0.04]} />
                <meshBasicMaterial map={fasciaTexture} />
              </mesh>
              <mesh position={[0, 0, mesh.size[2] / 2 + 0.004]}>
                <planeGeometry args={[mesh.size[0] - 0.06, mesh.size[1] - 0.04]} />
                <meshBasicMaterial map={fasciaTexture} />
              </mesh>
            </group>
          )
        }

        if (mesh.isLedScreen && !whitebox) {
          return (
            <group key={mesh.key} position={mesh.position}>
              <mesh>
                <boxGeometry args={mesh.size} />
                <meshStandardMaterial color="#020617" roughness={0.2} metalness={0.5} />
              </mesh>
              <mesh position={[0, 0, -mesh.size[2] / 2 - 0.005]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[mesh.size[0], mesh.size[1]]} />
                <meshBasicMaterial map={ledTexture} />
              </mesh>
            </group>
          )
        }

        const matColor = whitebox ? '#e2e8f0' : mesh.color
        const isMetal = !whitebox && mesh.finish === 'metal'
        const isGlowing = !whitebox && mesh.isBrandAccent

        if (mesh.primitive === 'cylinder') {
          const radius = mesh.size[0] / 2
          return (
            <mesh key={mesh.key} position={mesh.position} castShadow receiveShadow>
              <cylinderGeometry args={[radius, radius, mesh.size[1], 28]} />
              <meshStandardMaterial
                color={matColor}
                metalness={isMetal ? 0.72 : 0.08}
                roughness={whitebox ? 0.8 : isMetal ? 0.25 : 0.48}
              />
            </mesh>
          )
        }

        if (mesh.primitive === 'roundedBox') {
          return (
            <RoundedBox
              key={mesh.key}
              args={mesh.size}
              position={mesh.position}
              radius={Math.min(0.035, Math.min(...mesh.size) * 0.2)}
              smoothness={3}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial
                color={matColor}
                metalness={isMetal ? 0.68 : 0.06}
                roughness={whitebox ? 0.8 : isMetal ? 0.28 : 0.42}
                emissive={isGlowing ? primaryColor : '#000000'}
                emissiveIntensity={isGlowing ? 0.85 : 0}
              />
            </RoundedBox>
          )
        }

        return (
          <mesh key={mesh.key} position={mesh.position} castShadow receiveShadow>
            <boxGeometry args={mesh.size} />
            <meshStandardMaterial
              color={matColor}
              metalness={isMetal ? 0.68 : 0.05}
              roughness={whitebox ? 0.8 : 0.4}
              emissive={isGlowing ? primaryColor : '#000000'}
              emissiveIntensity={isGlowing ? 0.95 : 0}
            />
          </mesh>
        )
      })}
    </group>
  )
}

function DimensionRulersOverlay({
  scene,
  config,
  bom,
  visible,
}: {
  scene: ParsedPascalBoothScene
  config: BoothConfigState
  bom: BomSummary
  visible: boolean
}) {
  const hw = scene.widthM / 2
  const hd = scene.depthM / 2
  const topY = scene.hasTruss ? scene.trussHeightM + 0.1 : 2.5
  const badgeVisibility = visible ? 'opacity-100' : 'pointer-events-none opacity-0'

  return (
    <group visible={visible}>
      <Line
        points={[
          [-hw, 0.04, -hd - 0.55],
          [hw, 0.04, -hd - 0.55],
        ]}
        color="#38bdf8"
        lineWidth={2}
      />
      <Html position={[0, 0.12, -hd - 0.55]} center distanceFactor={14} zIndexRange={[8, 0]}>
        <div
          className={`rounded bg-slate-900/95 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-300 ring-1 ring-sky-400/50 whitespace-nowrap transition-opacity ${badgeVisibility}`}
        >
          {scene.widthM.toFixed(1)} m
        </div>
      </Html>

      <Line
        points={[
          [hw + 0.55, 0.04, -hd],
          [hw + 0.55, 0.04, hd],
        ]}
        color="#38bdf8"
        lineWidth={2}
      />
      <Html position={[hw + 0.55, 0.12, 0]} center distanceFactor={14} zIndexRange={[8, 0]}>
        <div
          className={`rounded bg-slate-900/95 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-300 ring-1 ring-sky-400/50 whitespace-nowrap transition-opacity ${badgeVisibility}`}
        >
          {scene.depthM.toFixed(1)} m ({bom.floorAreaSqm} m²)
        </div>
      </Html>

      <Line
        points={[
          [hw + 0.35, 0, -hd - 0.35],
          [hw + 0.35, topY, -hd - 0.35],
        ]}
        color="#fbbf24"
        lineWidth={2}
      />
      <Html position={[hw + 0.35, topY / 2, -hd - 0.35]} center distanceFactor={14} zIndexRange={[8, 0]}>
        <div
          className={`rounded bg-slate-900/95 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-300 ring-1 ring-amber-400/50 whitespace-nowrap transition-opacity ${badgeVisibility}`}
        >
          H {topY.toFixed(1)} m
        </div>
      </Html>

      <Html
        position={[0, config.ledHeightM + 0.72, hd - 0.55]}
        center
        distanceFactor={14}
        zIndexRange={[8, 0]}
      >
        <div
          className={`rounded bg-slate-900/95 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-300 ring-1 ring-emerald-400/50 whitespace-nowrap transition-opacity ${badgeVisibility}`}
        >
          LED {config.ledWidthM}x{config.ledHeightM}m · {bom.ledCabinetCount} P2.5
        </div>
      </Html>
    </group>
  )
}

export function ExpoBoothCanvas3D({
  scene,
  config,
  bom,
  cameraPreset,
  presetTrigger,
  styleMode,
  showDimensions,
  onRegisterSnapshot,
}: ExpoBoothCanvas3DProps) {
  const whitebox = styleMode === 'pascal_whitebox'
  const platformH = scene.platformThicknessM

  const ledTexture = useMemo(
    () =>
      createLedWallTexture(
        config.brandName,
        config.tagline,
        config.primaryColor,
        config.ledWidthM,
        config.ledHeightM,
        bom.ledResolutionPx
      ),
    [
      config.brandName,
      config.tagline,
      config.primaryColor,
      config.ledWidthM,
      config.ledHeightM,
      bom.ledResolutionPx,
    ]
  )

  const fasciaTexture = useMemo(
    () =>
      createFasciaBannerTexture(
        config.brandName,
        config.tagline,
        config.primaryColor
      ),
    [config.brandName, config.tagline, config.primaryColor]
  )

  useEffect(() => {
    return () => {
      ledTexture.dispose()
      fasciaTexture.dispose()
    }
  }, [ledTexture, fasciaTexture])

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{ antialias: true, preserveDrawingBuffer: true }}
      camera={{ position: [-7.8, 5.8, -9.8], fov: 42, near: 0.1, far: 120 }}
      className="h-full w-full"
    >
      <color attach="background" args={[whitebox ? '#0f172a' : '#060b16']} />
      <fog attach="fog" args={[whitebox ? '#0f172a' : '#060b16', 22, 52]} />

      <ambientLight intensity={whitebox ? 0.85 : 0.62} />
      <directionalLight
        position={[-9, 14, -10]}
        intensity={whitebox ? 1.35 : 1.55}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={40}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
      />
      <directionalLight position={[10, 9, 8]} intensity={0.55} color="#dbeafe" />
      {!whitebox && (
        <pointLight
          position={[0, scene.trussHeightM - 0.3, 0]}
          intensity={1.6}
          distance={16}
          color="#fff7ed"
        />
      )}

      <SnapshotRegistrar onRegisterSnapshot={onRegisterSnapshot} />
      <CameraPresetRig
        preset={cameraPreset}
        trigger={presetTrigger}
        widthM={scene.widthM}
        depthM={scene.depthM}
        trussHeightM={scene.trussHeightM}
      />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 0]} receiveShadow>
        <planeGeometry args={[64, 64]} />
        <meshStandardMaterial color="#0b1120" roughness={0.85} metalness={0.08} />
      </mesh>
      <gridHelper args={[36, 36, '#1e293b', '#111827']} position={[0, 0.002, 0]} />

      <group>
        <mesh position={[0, platformH / 2, 0]} receiveShadow castShadow>
          <boxGeometry args={[scene.widthM, platformH, scene.depthM]} />
          <meshStandardMaterial
            color={whitebox ? '#cbd5e1' : scene.floorColor}
            roughness={whitebox ? 0.78 : scene.floorRoughness}
            metalness={0.06}
          />
        </mesh>

        <mesh position={[0, 0.022, 0]}>
          <boxGeometry args={[scene.widthM + 0.09, 0.036, scene.depthM + 0.09]} />
          <meshStandardMaterial
            color={whitebox ? '#94a3b8' : '#fef3c7'}
            emissive={whitebox ? '#000000' : config.primaryColor}
            emissiveIntensity={whitebox ? 0 : 0.75}
            roughness={0.3}
          />
        </mesh>

        {scene.enclosureWalls.map((wall) => {
          const dx = wall.end[0] - wall.start[0]
          const dz = wall.end[1] - wall.start[1]
          const len = Math.hypot(dx, dz)
          const cx = (wall.start[0] + wall.end[0]) / 2
          const cz = (wall.start[1] + wall.end[1]) / 2
          const angle = Math.atan2(dx, dz)
          return (
            <mesh
              key={wall.id}
              position={[cx, platformH + wall.heightM / 2, cz]}
              rotation={[0, angle, 0]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[wall.thicknessM, wall.heightM, len]} />
              <meshStandardMaterial
                color={whitebox ? '#dbe3ee' : '#f1f5f9'}
                roughness={0.62}
                metalness={0.04}
              />
            </mesh>
          )
        })}

        {scene.spotlightPositions.map((pos, idx) => (
          <group key={`spot_${idx}`} position={[pos[0], pos[1] + platformH, pos[2]]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.045, 0.06, 0.14, 10]} />
              <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.4} />
            </mesh>
            {!whitebox && (
              <mesh position={[0, -0.072, 0]}>
                <cylinderGeometry args={[0.048, 0.048, 0.01, 10]} />
                <meshBasicMaterial color="#fef08a" />
              </mesh>
            )}
          </group>
        ))}

        {scene.items.map((item) => (
          <ProceduralItemNode
            key={item.id}
            item={item}
            whitebox={whitebox}
            primaryColor={config.primaryColor}
            ledTexture={ledTexture}
            fasciaTexture={fasciaTexture}
            platformY={platformH}
          />
        ))}
      </group>

      <DimensionRulersOverlay
        scene={scene}
        config={config}
        bom={bom}
        visible={showDimensions}
      />
    </Canvas>
  )
}
