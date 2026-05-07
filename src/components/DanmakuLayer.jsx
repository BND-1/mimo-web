import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// 预设弹幕池 — 从真实评论和 AI fallback 中精选的金句
const DANMAKU_POOL = [
  '首发就降价，背刺老用户',
  '买前生产力，买后爱奇艺',
  '这品控真的让人无语',
  '说是旗舰屏结果跟千元机差不多',
  '续航是真的差，出门必须带充电宝',
  '性价比之王，友商看了想报警',
  '买来当泡面盖都觉得划算',
  '年轻人的第一台——买不起',
  '科技以换壳为本',
  '用了一个月真的没绷住',
  '这名字太长了',
  '粒粒分明的孤独',
  '家庭矛盾制造器',
  '这不是安防，这是家庭监察系统',
  '心理作用也是作用',
  '站上去之前请做好心理准备',
  '你的技术不是工具能拯救的',
  '它能认出你偷吃零食',
  '沉默是今晚的康桥',
  '月球表面原来在脸上',
  '一分钟看完，省了五千块',
  '买前说好的，买后全变了',
  '后悔没等等党',
  '这价格真香',
]

let nextId = 10000

function randomTop() {
  return 15 + Math.random() * 60
}

export default function DanmakuLayer({ items, isActive }) {
  const [autoItems, setAutoItems] = useState([])
  const intervalRef = useRef(null)

  const spawnAutoDanmaku = useCallback(() => {
    const text = DANMAKU_POOL[Math.floor(Math.random() * DANMAKU_POOL.length)]
    const id = nextId++
    const top = randomTop()
    setAutoItems(prev => [...prev, { id, text, top }])
    setTimeout(() => {
      setAutoItems(prev => prev.filter(item => item.id !== id))
    }, 15000)
  }, [])

  useEffect(() => {
    if (isActive) {
      // 播放时每 3-5 秒自动飘一条
      const startDelay = setTimeout(() => {
        spawnAutoDanmaku()
        intervalRef.current = setInterval(() => {
          spawnAutoDanmaku()
        }, 3000 + Math.random() * 2000)
      }, 1500)
      return () => {
        clearTimeout(startDelay)
        if (intervalRef.current) clearInterval(intervalRef.current)
      }
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isActive, spawnAutoDanmaku])

  const allItems = [...items.map(i => ({ ...i, top: i.top ?? randomTop() })), ...autoItems]

  return (
    <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
      <AnimatePresence>
        {allItems.map((item) => (
          <motion.div
            key={item.id}
            className="absolute whitespace-nowrap"
            style={{
              top: `${item.top}%`,
              right: '-100%',
            }}
            initial={{ x: 0, opacity: 0 }}
            animate={{ x: '-200vw', opacity: [0, 1, 1, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 15, ease: 'linear' }}
          >
            <div className="inline-flex items-center gap-2 bg-black/60 backdrop-blur-sm
                          border border-xiaomi-orange/30 rounded-full px-4 py-2">
              <span className="text-xiaomi-orange text-sm">🤖</span>
              <span className="text-white/90 text-sm font-medium">{item.text}</span>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
