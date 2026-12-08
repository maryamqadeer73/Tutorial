import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { useRef } from 'react'

const LIME = '#E5E551'
function Shape({ kind, hover }: { kind: number; hover: boolean }) {
  const g = useRef<THREE.Group>(null!)
  const speed = useRef(0.3)
  useFrame((_, dt) => {
    speed.current = THREE.MathUtils.damp(speed.current, hover ? 1.6 : 0.3, 4, dt)
    g.current.rotation.y += dt * speed.current
    g.current.rotation.x = THREE.MathUtils.damp(g.current.rotation.x, hover ? 0.6 : 0.2, 3, dt)
    g.current.scale.setScalar(THREE.MathUtils.damp(g.current.scale.x, hover ? 1.15 : 1, 4, dt))
  })
  const metal = <meshStandardMaterial color="#d8d8d8" metalness={1} roughness={0.2} />
  const glow = <meshStandardMaterial color={LIME} emissive={LIME} emissiveIntensity={1.6} toneMapped={false} />
  return (
    <group ref={g}>
      {kind === 0 && <><mesh><torusKnotGeometry args={[0.8, 0.22, 160, 20]} />{metal}</mesh><mesh><sphereGeometry args={[0.25, 24, 24]} />{glow}</mesh></>}
      {kind === 1 && <><mesh rotation={[0.4, 0.6, 0]}><boxGeometry args={[1.3, 1.3, 1.3]} />{metal}</mesh><mesh position={[0.9, 0.7, 0.4]}><sphereGeometry args={[0.28, 24, 24]} />{glow}</mesh></>}
      {kind === 2 && <><mesh><sphereGeometry args={[0.4, 32, 32]} />{glow}</mesh>{[1, 1.5].map((r, i) => <mesh key={r} rotation={[i * 1.1, i * 0.7, 0]}><torusGeometry args={[r, 0.04, 12, 96]} />{metal}</mesh>)}</>}
    </group>
  )
}

export default function ProjectScene({ kind, hover }: { kind: number; hover: boolean }) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 4.2], fov: 40 }}>
      <ambientLight intensity={0.3} /><directionalLight position={[3, 3, 3]} intensity={1.5} />
      <Environment resolution={64}><Lightformer form="rect" intensity={3} position={[0, 4, -3]} scale={[8, 2, 1]} /><Lightformer form="rect" intensity={1.5} color={LIME} position={[-4, 0, 2]} scale={[2, 5, 1]} /></Environment>
      <Shape kind={kind} hover={hover} />
    </Canvas>
  )
}
