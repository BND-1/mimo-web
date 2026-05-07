import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Stars, Float } from '@react-three/drei'
import * as THREE from 'three'
import { productTiers } from '../data/products'

const isMobile = /iPhone|iPad|Android/i.test(navigator.userAgent)
const seg = isMobile ? 12 : 24

// ── Energy Beam (sun → tier 1) ──
function EnergyBeam({ from, to, color = '#FF6900' }) {
  const ref = useRef()
  const points = useMemo(() => [new THREE.Vector3(...from), new THREE.Vector3(...to)], [from, to])
  const geometry = useMemo(() => new THREE.BufferGeometry().setFromPoints(points), [points])

  useFrame((state) => {
    if (ref.current) {
      ref.current.material.opacity = 0.08 + Math.sin(state.clock.elapsedTime * 2) * 0.04
    }
  })

  return (
    <line ref={ref} geometry={geometry}>
      <lineBasicMaterial color={color} transparent opacity={0.1} />
    </line>
  )
}

// ── Product Orb ──
function ProductOrb({ product, position, size, glow, onClick, tier }) {
  const meshRef = useRef()
  const glowRef = useRef()
  const rotSpeed = useMemo(() => 0.002 + Math.random() * 0.004, [])

  useFrame((state) => {
    if (meshRef.current) meshRef.current.rotation.y += rotSpeed
    if (glowRef.current) {
      glowRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 1.5) * 0.1)
    }
  })

  const color = useMemo(() => new THREE.Color(product.color), [product.color])
  const emissiveBoost = glow * 1.5
  const hitRadius = Math.max(size * 2, 0.8)

  return (
    <group position={position}>
      <Float speed={1.5} rotationIntensity={0.15} floatIntensity={0.4}>
        <group onClick={(e) => { e.stopPropagation(); onClick(product) }}>
          {/* Hit area: invisible but raycastable (opacity=0, NOT visible=false) */}
          <mesh>
            <sphereGeometry args={[hitRadius, 8, 8]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
          {/* Core sphere */}
          <mesh ref={meshRef}>
            <sphereGeometry args={[size, seg, seg]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={emissiveBoost}
              metalness={0.7}
              roughness={0.15}
            />
          </mesh>
          {/* Glow shell */}
          <mesh ref={glowRef}>
            <sphereGeometry args={[size * 1.3, seg, seg]} />
            <meshBasicMaterial color={color} transparent opacity={glow * 0.25} side={THREE.BackSide} />
          </mesh>
          {/* Saturn ring for tier 1 */}
          {tier === 1 && (
            <mesh rotation={[Math.PI * 0.45, 0, 0]}>
              <torusGeometry args={[size * 1.6, size * 0.06, 8, 48]} />
              <meshBasicMaterial color={color} transparent opacity={0.25} />
            </mesh>
          )}
          {/* Label — sprite-based, works everywhere */}
          <ProductLabel name={product.name} category={product.category} size={size} />
        </group>
      </Float>
    </group>
  )
}

// ── Product Label (sprite-based, no font loading) ──
function ProductLabel({ name, category, size }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 128
    const ctx = canvas.getContext('2d')

    // Background
    ctx.clearRect(0, 0, 512, 128)

    // Product name
    ctx.font = 'bold 36px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = 'white'
    ctx.shadowColor = 'rgba(0,0,0,0.8)'
    ctx.shadowBlur = 8
    ctx.fillText(name, 256, 50)

    // Category
    ctx.font = '22px sans-serif'
    ctx.fillStyle = '#999999'
    ctx.shadowBlur = 4
    ctx.fillText(category, 256, 90)

    const tex = new THREE.CanvasTexture(canvas)
    tex.needsUpdate = true
    return tex
  }, [name, category])

  return (
    <sprite position={[0, -size - 0.7, 0]} scale={[3, 0.75, 1]}>
      <spriteMaterial map={texture} transparent opacity={0.9} depthTest={false} />
    </sprite>
  )
}

// ── Central Sun (MiMo AI) ──
function CentralSun({ product, onClick }) {
  const ref = useRef()
  const ring1Ref = useRef()
  const ring2Ref = useRef()
  const ring3Ref = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (ref.current) ref.current.rotation.y += 0.003
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x = t * 0.3
      ring1Ref.current.rotation.z = t * 0.1
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.x = t * -0.2
      ring2Ref.current.rotation.y = t * 0.15
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.z = t * 0.25
      ring3Ref.current.rotation.x = t * -0.1
    }
  })

  const sunSeg = isMobile ? 24 : 48

  // Sun label as sprite
  const sunTexture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 128
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, 512, 128)
    ctx.font = 'bold 48px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#FF6900'
    ctx.shadowColor = 'rgba(255,105,0,0.7)'
    ctx.shadowBlur = 15
    ctx.fillText('MiMo AI', 256, 50)
    ctx.font = '24px sans-serif'
    ctx.fillStyle = '#FF8C33'
    ctx.shadowBlur = 8
    ctx.fillText('小米大模型 · 银河系中心', 256, 95)
    const tex = new THREE.CanvasTexture(canvas)
    tex.needsUpdate = true
    return tex
  }, [])

  return (
    <group
      onClick={onClick ? (e) => { e.stopPropagation(); onClick(product) } : undefined}
      onPointerOver={onClick ? () => { document.body.style.cursor = 'pointer' } : undefined}
      onPointerOut={onClick ? () => { document.body.style.cursor = 'auto' } : undefined}
    >
      {/* Core sun — no MeshDistortMaterial, use standard with high emissive */}
      <mesh ref={ref}>
        <sphereGeometry args={[1.2, sunSeg, sunSeg]} />
        <meshStandardMaterial
          color="#FF6900"
          emissive="#FF6900"
          emissiveIntensity={2.5}
          metalness={0.2}
          roughness={0.1}
        />
      </mesh>

      {/* Inner glow */}
      <mesh>
        <sphereGeometry args={[1.6, sunSeg, sunSeg]} />
        <meshBasicMaterial color="#FF8C33" transparent opacity={0.12} side={THREE.BackSide} />
      </mesh>

      {/* Outer glow */}
      <mesh>
        <sphereGeometry args={[2.2, seg, seg]} />
        <meshBasicMaterial color="#FF6900" transparent opacity={0.06} side={THREE.BackSide} />
      </mesh>

      {/* Far glow */}
      <mesh>
        <sphereGeometry args={[3.0, seg, seg]} />
        <meshBasicMaterial color="#FF4500" transparent opacity={0.025} side={THREE.BackSide} />
      </mesh>

      {/* Corona ring 1 */}
      <mesh ref={ring1Ref} rotation={[Math.PI * 0.3, 0, 0]}>
        <torusGeometry args={[1.8, 0.03, 8, 64]} />
        <meshBasicMaterial color="#FF8C33" transparent opacity={0.3} />
      </mesh>

      {/* Corona ring 2 */}
      <mesh ref={ring2Ref} rotation={[0, Math.PI * 0.5, Math.PI * 0.3]}>
        <torusGeometry args={[2.1, 0.02, 8, 64]} />
        <meshBasicMaterial color="#FF6900" transparent opacity={0.2} />
      </mesh>

      {/* Corona ring 3 */}
      <mesh ref={ring3Ref} rotation={[Math.PI * 0.6, Math.PI * 0.2, 0]}>
        <torusGeometry args={[2.4, 0.015, 8, 64]} />
        <meshBasicMaterial color="#FFAB5E" transparent opacity={0.15} />
      </mesh>

      {/* Label */}
      <sprite position={[0, -2.8, 0]} scale={[4, 1, 1]}>
        <spriteMaterial map={sunTexture} transparent opacity={0.95} depthTest={false} />
      </sprite>
    </group>
  )
}

// ── Orbit Ring ──
function OrbitRing({ radius, tier }) {
  const ref = useRef()
  const opacity = 0.12 + tier * 0.02
  const tubeRadius = 0.015 + tier * 0.003

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * (0.02 + tier * 0.005)
    }
  })

  return (
    <group ref={ref}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, tubeRadius, 8, isMobile ? 48 : 96]} />
        <meshBasicMaterial color="#FF6900" transparent opacity={opacity} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius + 0.15, tubeRadius * 0.5, 8, isMobile ? 32 : 64]} />
        <meshBasicMaterial color="#FF8C33" transparent opacity={opacity * 0.4} />
      </mesh>
    </group>
  )
}

// ── StarDust ──
function StarDust() {
  const count = isMobile ? 80 : 300
  const ref = useRef()

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 50
      pos[i * 3 + 1] = (Math.random() - 0.5) * 30
      pos[i * 3 + 2] = (Math.random() - 0.5) * 50
    }
    return pos
  }, [count])

  useFrame((state) => {
    if (ref.current) ref.current.rotation.y = state.clock.elapsedTime * 0.008
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        color="#FF8C33"
        transparent
        opacity={0.5}
        sizeAttenuation
        size={0.05}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  )
}

// ── Place all products in orbits ──
function Galaxy({ onProductClick }) {
  const positions = useMemo(() => {
    const result = []
    for (const tier of productTiers) {
      if (tier.tier === 0) continue
      const { orbitRadius, products: tierProducts, sizeScale, glowIntensity } = tier
      const count = tierProducts.length
      tierProducts.forEach((product, i) => {
        const angle = (i / count) * Math.PI * 2 + (tier.tier * 0.3)
        const y = (Math.random() - 0.5) * 1.5
        result.push({
          product,
          tier: tier.tier,
          position: [Math.cos(angle) * orbitRadius, y, Math.sin(angle) * orbitRadius],
          size: sizeScale * 0.5,
          glow: glowIntensity,
        })
      })
    }
    return result
  }, [])

  const tier1 = positions.filter(p => p.tier === 1)

  return (
    <>
      {tier1.map(({ product, position }) => (
        <EnergyBeam key={`beam-${product.id}`} from={[0, 0, 0]} to={position} color={product.color} />
      ))}
      {positions.map(({ product, position, size, glow, tier }) => (
        <ProductOrb
          key={product.id}
          product={product}
          position={position}
          size={size}
          glow={glow}
          tier={tier}
          onClick={onProductClick}
        />
      ))}
    </>
  )
}

// ── Main Scene ──
export default function Scene3D({ onProductClick }) {
  return (
    <Canvas
      camera={{ position: [0, 8, isMobile ? 20 : 18], fov: isMobile ? 45 : 55 }}
      style={{
        width: '100%',
        height: '100%',
        touchAction: 'none',
        background: 'radial-gradient(ellipse at center, #1a0a2e 0%, #0f0f1a 50%, #050510 100%)',
      }}
      dpr={isMobile ? 1 : [1, 2]}
      gl={{ toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2 }}
      onCreated={({ gl }) => {
        // Ensure canvas has proper size
        gl.setSize(window.innerWidth, window.innerHeight)
      }}
    >
      {/* Lighting */}
      <ambientLight intensity={0.25} />
      <pointLight position={[0, 0, 0]} intensity={4} color="#FF6900" distance={35} />
      <pointLight position={[0, 6, 0]} intensity={0.6} color="#FF8C33" />
      <pointLight position={[10, -5, -10]} intensity={0.5} color="#7c3aed" />
      <pointLight position={[-8, -3, -12]} intensity={0.3} color="#63B3ED" />
      <directionalLight position={[5, 10, 5]} intensity={0.2} color="#ffffff" />

      {/* Background */}
      <Stars radius={60} depth={60} count={isMobile ? 500 : 2000} factor={4} saturation={0.3} fade speed={0.4} />
      <StarDust />

      {/* Orbit rings */}
      {productTiers.filter(t => t.tier > 0).map(tier => (
        <OrbitRing key={tier.tier} radius={tier.orbitRadius} tier={tier.tier} />
      ))}

      {/* Central Sun */}
      <CentralSun product={productTiers[0].products[0]} onClick={onProductClick} />

      {/* Products */}
      <Galaxy onProductClick={onProductClick} />

      {/* Controls */}
      <OrbitControls
        enablePan={false}
        enableZoom={true}
        minDistance={isMobile ? 8 : 6}
        maxDistance={35}
        autoRotate
        autoRotateSpeed={isMobile ? 0.25 : 0.5}
        maxPolarAngle={Math.PI * 0.8}
        minPolarAngle={Math.PI * 0.1}
        touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE }}
        enableDamping
        dampingFactor={0.05}
        zoomSpeed={isMobile ? 1.5 : 1}
      />
    </Canvas>
  )
}
