import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { view } from '../../store'
import { useIsMobile, useReducedMotion } from '../../hooks/useReducedMotion'

const LIME = '#E5E551'
const damp = THREE.MathUtils.damp

function Rig({ mobile }: { mobile: boolean }) {
  useFrame((s, dt) => {
    const p = view.p
    const c = s.camera
    c.position.x = damp(c.position.x, view.mx * 0.6 + Math.sin(p * Math.PI * 2) * 1.2, 3, dt)
    c.position.y = damp(c.position.y, view.my * 0.4 - p * 0.8, 3, dt)
    c.position.z = damp(c.position.z, (mobile ? 9.5 : 7.5) - Math.sin(p * Math.PI) * 2.5, 3, dt)
    c.lookAt(0, 0, 0)
  })
  return null
}

function Core({ mobile, reduced }: { mobile: boolean; reduced: boolean }) {
  const g = useRef<THREE.Group>(null!)
  const rings = useRef<THREE.Mesh[]>([])
  const orbit = useRef<THREE.Group>(null!)
  useFrame((s, dt) => {
    const t = reduced ? 0 : s.clock.elapsedTime, p = view.p
    const tx = mobile ? 0 : 2.2 * Math.cos(p * Math.PI * 3)
    g.current.position.x = damp(g.current.position.x, tx, 3, dt)
    g.current.position.y = damp(g.current.position.y, mobile ? 1.4 - p * 1.5 : 0, 3, dt)
    g.current.rotation.y = damp(g.current.rotation.y, t * 0.15 + p * Math.PI * 4 + view.mx * 0.5, 3, dt)
    g.current.rotation.x = damp(g.current.rotation.x, view.my * 0.35 + p * 1.2, 3, dt)
    const sc = (mobile ? 0.7 : 1) * (1 + Math.sin(p * Math.PI) * 0.35)
    g.current.scale.setScalar(damp(g.current.scale.x, sc, 3, dt))
    rings.current.forEach((r, i) => { if (r) { r.rotation.x = t * (0.3 + i * 0.12) * (i % 2 ? -1 : 1); r.rotation.y = t * 0.2 * (i + 1) } })
    if (orbit.current) orbit.current.rotation.y = t * 0.5
  })
  return (
    <group ref={g}>
      <mesh><icosahedronGeometry args={[0.9, 1]} /><meshStandardMaterial color="#111" metalness={1} roughness={0.25} flatShading /></mesh>
      <mesh scale={1.02}><icosahedronGeometry args={[0.9, 1]} /><meshBasicMaterial color={LIME} wireframe transparent opacity={0.35} /></mesh>
      <mesh><sphereGeometry args={[0.38, 32, 32]} /><meshStandardMaterial color={LIME} emissive={LIME} emissiveIntensity={2.2} toneMapped={false} /></mesh>
      {[1.6, 2.1, 2.6].map((r, i) => (
        <mesh key={r} ref={el => { if (el) rings.current[i] = el }}>
          <torusGeometry args={[r, i === 1 ? 0.03 : 0.05, 16, mobile ? 64 : 128]} />
          <meshStandardMaterial color={i === 1 ? LIME : '#cfcfcf'} metalness={1} roughness={0.2} emissive={i === 1 ? LIME : '#000'} emissiveIntensity={i === 1 ? 0.8 : 0} />
        </mesh>
      ))}
      <group ref={orbit}>
        {[0, 1, 2, 3].map(i => (
          <mesh key={i} position={[Math.cos((i / 4) * Math.PI * 2) * 3, Math.sin(i * 1.3) * 0.6, Math.sin((i / 4) * Math.PI * 2) * 3]}>
            <sphereGeometry args={[0.14, 16, 16]} /><meshStandardMaterial color="#fff" metalness={0.9} roughness={0.15} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Particles({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null!)
  const pos = useMemo(() => {
    const a = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) { a[i * 3] = (Math.random() - 0.5) * 24; a[i * 3 + 1] = (Math.random() - 0.5) * 24; a[i * 3 + 2] = (Math.random() - 0.5) * 24 }
    return a
  }, [count])
  useFrame((_, dt) => {
    ref.current.rotation.y += dt * 0.02
    ref.current.position.x = damp(ref.current.position.x, -view.mx * 0.8, 2, dt)
    ref.current.position.y = damp(ref.current.position.y, -view.my * 0.8 + view.p * 3, 2, dt)
  })
  return (
    <points ref={ref}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[pos, 3]} /></bufferGeometry>
      <pointsMaterial color="#ffffff" size={0.025} sizeAttenuation transparent opacity={0.6} depthWrite={false} />
    </points>
  )
}

function Floating({ count }: { count: number }) {
  const m = useRef<THREE.InstancedMesh>(null!)
  const g = useRef<THREE.Group>(null!)
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, r = 4 + Math.random() * 5
      o.position.set(Math.cos(a) * r, (Math.random() - 0.5) * 8, Math.sin(a) * r - 2)
      o.rotation.set(Math.random() * 3, Math.random() * 3, 0); o.scale.setScalar(0.05 + Math.random() * 0.18)
      o.updateMatrix(); m.current.setMatrixAt(i, o.matrix)
    }
    m.current.instanceMatrix.needsUpdate = true
  }, [count])
  useFrame((_, dt) => {
    g.current.rotation.y += dt * 0.04
    g.current.position.y = damp(g.current.position.y, view.p * 14, 2, dt) // drifts out of view on scroll
    g.current.position.x = damp(g.current.position.x, view.mx * 0.3, 2, dt)
  })
  return (
    <group ref={g}><instancedMesh ref={m} args={[undefined, undefined, count]}>
      <octahedronGeometry args={[1]} /><meshStandardMaterial color="#bbb" metalness={1} roughness={0.3} />
    </instancedMesh></group>
  )
}

export default function Experience({ onReady }: { onReady: () => void }) {
  const mobile = useIsMobile(), reduced = useReducedMotion()
  return (
    <div className="canvas-wrap" aria-hidden="true">
      <Canvas dpr={[1, mobile ? 1.5 : 2]} camera={{ position: [0, 0, 7.5], fov: 45 }} gl={{ antialias: !mobile, powerPreference: 'high-performance' }} onCreated={onReady}>
        <color attach="background" args={['#050505']} />
        <fog attach="fog" args={['#050505', 8, 22]} />
        <ambientLight intensity={0.25} />
        <directionalLight position={[5, 5, 5]} intensity={1.6} />
        {!mobile && <pointLight position={[-4, -2, 3]} color={LIME} intensity={30} />}
        <Environment resolution={mobile ? 64 : 128}>
          <Lightformer form="rect" intensity={4} position={[0, 5, -4]} scale={[10, 3, 1]} />
          <Lightformer form="rect" intensity={2} color={LIME} position={[-5, 0, 2]} scale={[2, 6, 1]} />
          <Lightformer form="ring" intensity={2} position={[5, 1, 3]} scale={3} />
        </Environment>
        <Rig mobile={mobile} />
        <Core mobile={mobile} reduced={reduced} />
        <Particles count={mobile ? 400 : 1600} />
        <Floating count={mobile ? 18 : 48} />
      </Canvas>
    </div>
  )
}
