import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Env } from '../parts'

/**
 * ISO security core: a bevelled glass-metal shield with an illuminated check, gyroscopic rings with orbiting nodes,
 * a travelling scan ring, a particle shell and expanding protection pulses. Purely illustrative; no certificate data.
 */
interface Props { reduced: boolean; mobile: boolean; active: boolean }

const CYAN = '#7dd3fc', BLUE = '#3b82f6'

function shieldShape(k = 1) {
  const s = new THREE.Shape()
  s.moveTo(0, 1.25 * k); s.lineTo(1.05 * k, 0.9 * k); s.lineTo(1.05 * k, 0.05 * k)
  s.bezierCurveTo(1.05 * k, -0.75 * k, 0.55 * k, -1.2 * k, 0, -1.45 * k)
  s.bezierCurveTo(-0.55 * k, -1.2 * k, -1.05 * k, -0.75 * k, -1.05 * k, 0.05 * k)
  s.lineTo(-1.05 * k, 0.9 * k); s.closePath()
  return s
}

function Shield() {
  const { body, plate, edges, check } = useMemo(() => {
    const opts = { depth: 0.28, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.08, bevelSegments: 8, curveSegments: 40 }
    const body = new THREE.ExtrudeGeometry(shieldShape(1), opts); body.center()
    const plate = new THREE.ExtrudeGeometry(shieldShape(0.8), { ...opts, depth: 0.1, bevelThickness: 0.04, bevelSize: 0.04 }); plate.center()
    const edges = new THREE.EdgesGeometry(new THREE.ExtrudeGeometry(shieldShape(1.0), { ...opts, bevelSegments: 1 }), 40); edges.center()
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.46, -0.02, 0), new THREE.Vector3(-0.14, -0.36, 0), new THREE.Vector3(0.5, 0.4, 0)], false, 'catmullrom', 0.2)
    const check = new THREE.TubeGeometry(curve, 40, 0.085, 14, false)
    return { body, plate, edges, check }
  }, [])
  const glow = useRef<THREE.MeshStandardMaterial>(null)
  useFrame(({ clock }) => { if (glow.current) glow.current.emissiveIntensity = 1.2 + Math.sin(clock.elapsedTime * 2.2) * 0.45 })
  return (
    <group>
      <mesh geometry={body}><meshStandardMaterial color="#1e4fd0" metalness={0.7} roughness={0.2} emissive="#0b2a8a" emissiveIntensity={0.55} envMapIntensity={1.4} /></mesh>
      <mesh geometry={plate} position={[0, 0, 0.2]}><meshStandardMaterial color="#0a1c5c" metalness={0.85} roughness={0.28} emissive="#0a2a7a" emissiveIntensity={0.5} envMapIntensity={1.2} /></mesh>
      <lineSegments geometry={edges} position={[0, 0, 0]}><lineBasicMaterial color={CYAN} transparent opacity={0.9} /></lineSegments>
      <group position={[0, -0.02, 0.3]}>
        <mesh geometry={check}><meshStandardMaterial ref={glow} color="#e0f2fe" emissive="#9be3ff" emissiveIntensity={1.4} metalness={0.2} roughness={0.25} /></mesh>
        {[[-0.46, -0.02], [0.5, 0.4]].map(([x, y], i) => <mesh key={i} position={[x, y, 0]}><sphereGeometry args={[0.085, 16, 16]} /><meshStandardMaterial color="#e0f2fe" emissive="#9be3ff" emissiveIntensity={1.4} /></mesh>)}
      </group>
    </group>
  )
}

function Gyro({ r, tilt, speed, nodes, color }: { r: number; tilt: [number, number, number]; speed: number; nodes: number; color: string }) {
  const spin = useRef<THREE.Group>(null)
  useFrame((_, dt) => { if (spin.current) spin.current.rotation.z += dt * speed })
  return (
    <group rotation={tilt}>
      <group ref={spin}>
        <mesh><torusGeometry args={[r, 0.012, 8, 160]} /><meshBasicMaterial color={color} transparent opacity={0.7} /></mesh>
        {Array.from({ length: nodes }, (_, i) => {
          const a = (i / nodes) * Math.PI * 2
          return <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r, 0]}><sphereGeometry args={[0.055, 12, 12]} /><meshBasicMaterial color="#e0f2fe" /></mesh>
        })}
      </group>
    </group>
  )
}

function Particles({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null)
  const geo = useMemo(() => {
    const p = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const r = 2.3 + Math.random() * 1.3, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1)
      p[i * 3] = r * Math.sin(ph) * Math.cos(th); p[i * 3 + 1] = r * Math.cos(ph) * 0.8; p[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th)
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); return g
  }, [count])
  useFrame((_, dt) => { if (ref.current) { ref.current.rotation.y += dt * 0.08; ref.current.rotation.x += dt * 0.012 } })
  return <points ref={ref} geometry={geo}><pointsMaterial color={CYAN} size={0.04} sizeAttenuation transparent opacity={0.85} depthWrite={false} blending={THREE.AdditiveBlending} /></points>
}

/** A ring that sweeps up and down the shield like a scanner, fading at the ends. */
function ScanRing() {
  const m = useRef<THREE.Mesh>(null), mat = useRef<THREE.MeshBasicMaterial>(null), fill = useRef<THREE.MeshBasicMaterial>(null)
  useFrame(({ clock }) => {
    const t = (clock.elapsedTime % 3.6) / 3.6, y = THREE.MathUtils.lerp(1.55, -1.6, t), f = Math.sin(t * Math.PI)
    if (m.current) m.current.position.y = y
    if (mat.current) mat.current.opacity = 0.85 * f
    if (fill.current) fill.current.opacity = 0.08 * f
  })
  return (
    <mesh ref={m} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[1.38, 0.016, 8, 120]} /><meshBasicMaterial ref={mat} color="#bae6fd" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      <mesh><circleGeometry args={[1.38, 64]} /><meshBasicMaterial ref={fill} color={CYAN} transparent depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} /></mesh>
    </mesh>
  )
}

function Pulses() {
  const refs = useRef<(THREE.Mesh | null)[]>([])
  useFrame(({ clock }) => {
    refs.current.forEach((m, i) => {
      if (!m) return
      const t = ((clock.elapsedTime + i * 1.4) % 4.2) / 4.2
      m.scale.setScalar(0.5 + t * 1.5); (m.material as THREE.MeshBasicMaterial).opacity = 0.5 * (1 - t)
    })
  })
  return (
    <group position={[0, -2.0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh><circleGeometry args={[2.4, 64]} /><meshBasicMaterial color={BLUE} transparent opacity={0.08} depthWrite={false} /></mesh>
      {[0, 1, 2].map((i) => <mesh key={i} ref={(el) => { refs.current[i] = el }}><ringGeometry args={[1.9, 1.94, 96]} /><meshBasicMaterial color={CYAN} transparent depthWrite={false} /></mesh>)}
    </group>
  )
}

function Rig({ reduced, mobile }: { reduced: boolean; mobile: boolean }) {
  const g = useRef<THREE.Group>(null), light = useRef<THREE.PointLight>(null)
  useFrame(({ clock, pointer }) => {
    const t = clock.elapsedTime
    if (g.current) {
      const px = mobile || reduced ? 0 : pointer.x, py = mobile || reduced ? 0 : pointer.y
      g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, px * 0.5 + Math.sin(t * 0.5) * 0.28, 3, 1 / 60)
      g.current.rotation.x = THREE.MathUtils.damp(g.current.rotation.x, -py * 0.25 + Math.sin(t * 0.4) * 0.06, 3, 1 / 60)
      g.current.position.y = Math.sin(t * 1.1) * 0.08
    }
    if (light.current) light.current.position.set(Math.cos(t * 0.9) * 3.2, 1.2 + Math.sin(t * 0.6), 2.4 + Math.sin(t * 0.9) * 1.2)
  })
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[2, 3, 4]} intensity={1.1} color="#dbeafe" />
      <pointLight ref={light} intensity={26} distance={9} color="#38bdf8" />
      <pointLight position={[-3, -1, -2]} intensity={14} distance={9} color="#2563eb" />
      <group ref={g}>
        <Shield />
        <ScanRing />
        <Gyro r={2.05} tilt={[Math.PI / 2.35, 0.2, 0]} speed={0.7} nodes={3} color={CYAN} />
        <Gyro r={2.45} tilt={[-Math.PI / 3.2, 0.6, 0.3]} speed={-0.5} nodes={2} color="#60a5fa" />
        <Gyro r={2.85} tilt={[Math.PI / 1.9, -0.5, 0.8]} speed={0.35} nodes={4} color="#38bdf8" />
        <Particles count={mobile ? 90 : 190} />
        <Pulses />
      </group>
    </>
  )
}

export default function SecurityCoreScene({ reduced, mobile, active }: Props) {
  return (
    <Canvas dpr={[1, mobile ? 1.5 : 1.75]} camera={{ position: [0, 0.35, 9.0], fov: 34 }} gl={{ antialias: !mobile, alpha: true, powerPreference: 'high-performance' }} frameloop={active ? 'always' : 'never'} aria-hidden>
      <Env />
      <Rig reduced={reduced} mobile={mobile} />
    </Canvas>
  )
}
