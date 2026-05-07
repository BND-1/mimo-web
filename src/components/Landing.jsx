import { useRef, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'

function Starfield() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let raf

    function resize() {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const stars = Array.from({ length: 120 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 0.3 + Math.random() * 1.5,
      speed: 0.1 + Math.random() * 0.3,
      opacity: 0.2 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
      color: ['#FF6900', '#FF8C33', '#FFFFFF', '#9F7AEA', '#63B3ED'][Math.floor(Math.random() * 5)],
    }))

    function draw(t) {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      for (const s of stars) {
        const twinkle = 0.5 + 0.5 * Math.sin(t * 0.001 * s.speed + s.phase)
        ctx.globalAlpha = s.opacity * twinkle
        ctx.fillStyle = s.color
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fill()
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)

    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [])

  return <canvas ref={canvasRef} className="absolute inset-0 z-0" />
}

function Particles() {
  const particles = useRef(
    Array.from({ length: 40 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: 1 + Math.random() * 2,
      duration: 2 + Math.random() * 4,
      delay: Math.random() * 3,
      color: ['bg-xiaomi-orange/30', 'bg-xiaomi-orange/20', 'bg-purple-400/20', 'bg-blue-400/15'][Math.floor(Math.random() * 4)],
    }))
  ).current

  return (
    <div className="absolute inset-0 z-[1]">
      {particles.map(p => (
        <motion.div
          key={p.id}
          className={`absolute rounded-full ${p.color}`}
          style={{ left: p.left, top: p.top, width: p.size, height: p.size }}
          animate={{ opacity: [0, 1, 0], scale: [0, 1, 0] }}
          transition={{ duration: p.duration, repeat: Infinity, delay: p.delay }}
        />
      ))}
    </div>
  )
}

export default function Landing({ onStart }) {
  return (
    <motion.div
      className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0515] via-xiaomi-dark to-[#0a0515]" />

      <Starfield />
      <Particles />

      {/* Radial glow behind robot */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] md:w-[600px] md:h-[600px] rounded-full bg-xiaomi-orange/[0.04] blur-3xl z-[2]" />

      <motion.div
        className="relative z-10 text-center px-6 max-w-lg"
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.8 }}
      >
        <motion.div
          className="text-6xl md:text-8xl mb-4 md:mb-6 drop-shadow-[0_0_30px_rgba(255,105,0,0.4)]"
          animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.05, 1] }}
          transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
        >
          🤖
        </motion.div>

        <h1 className="font-display text-4xl md:text-6xl lg:text-8xl font-bold mb-3 md:mb-4 leading-tight">
          <span className="text-xiaomi-orange drop-shadow-[0_0_20px_rgba(255,105,0,0.5)]">MiMo</span>
          <span className="text-white"> 吐槽宇宙</span>
        </h1>

        <p className="text-lg md:text-xl lg:text-2xl text-gray-400 mb-2">
          用小米给的 <span className="text-xiaomi-orange font-mono font-bold">16亿</span> Token
        </p>
        <p className="text-base md:text-lg lg:text-xl text-gray-500 mb-8 md:mb-12">
          让小米AI吐槽小米 — 我吐槽我自己
        </p>

        <motion.button
          onClick={onStart}
          className="relative px-8 md:px-12 py-3 md:py-4 bg-xiaomi-orange text-white text-lg md:text-xl font-bold rounded-full
                     hover:bg-xiaomi-orange/90 transition-all duration-300 cursor-pointer active:scale-95
                     shadow-[0_0_30px_rgba(255,105,0,0.4)]"
          whileHover={{ scale: 1.05, boxShadow: '0 0 50px rgba(255, 105, 0, 0.6)' }}
          whileTap={{ scale: 0.95 }}
          animate={{ boxShadow: ['0 0 20px rgba(255,105,0,0.3)', '0 0 45px rgba(255,105,0,0.5)', '0 0 20px rgba(255,105,0,0.3)'] }}
          transition={{ duration: 2.5, repeat: Infinity }}
        >
          进入小米宇宙
          <span className="ml-2">→</span>
        </motion.button>

        <div className="mt-6 md:mt-8 flex flex-wrap items-center justify-center gap-3 md:gap-6 text-xs md:text-sm text-gray-600">
          <span>Powered by MiMo V2.5</span>
          <span className="hidden md:inline">·</span>
          <span>100T Token 计划</span>
          <span className="hidden md:inline">·</span>
          <span>MAX 档</span>
        </div>
      </motion.div>
    </motion.div>
  )
}
