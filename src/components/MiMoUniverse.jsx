import { useState, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Scene3D from './Scene3D'
import ProductPanel from './ProductPanel'
import DanmakuLayer from './DanmakuLayer'
import { productTiers } from '../data/products'
import { recordClick, getTopProducts } from '../utils/productStats'
import { getHistory } from '../utils/history'

function timeAgo(ts) {
  const sec = Math.floor((Date.now() - ts) / 1000)
  if (sec < 60) return '刚刚'
  if (sec < 3600) return `${Math.floor(sec / 60)} 分钟前`
  if (sec < 86400) return `${Math.floor(sec / 3600)} 小时前`
  return `${Math.floor(sec / 86400)} 天前`
}

export default function MiMoUniverse() {
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [danmakuItems, setDanmakuItems] = useState([])
  const [showLegend, setShowLegend] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [topProducts, setTopProducts] = useState(() => getTopProducts())
  const [historyItems, setHistoryItems] = useState(() => getHistory())

  const productMap = useMemo(() => {
    const map = {}
    for (const tier of productTiers) {
      for (const p of tier.products) map[p.id] = p
    }
    return map
  }, [])

  const handleProductClick = useCallback((product) => {
    setSelectedProduct(product)
    recordClick(product.id)
    setTopProducts(getTopProducts())
  }, [])

  const handleRoast = useCallback((text) => {
    const id = Date.now()
    const top = 15 + Math.random() * 60
    setDanmakuItems(prev => [...prev, { id, text, top }])
    setTimeout(() => {
      setDanmakuItems(prev => prev.filter(item => item.id !== id))
    }, 15000)
  }, [])

  return (
    <motion.div
      className="w-full h-full relative"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <Scene3D onProductClick={handleProductClick} />

      <DanmakuLayer items={danmakuItems} isActive={isPlaying} />

      <AnimatePresence>
        {selectedProduct && (
          <ProductPanel
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
            onRoast={handleRoast}
            onPlayingChange={setIsPlaying}
          />
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="absolute top-4 left-4 md:top-6 md:left-6 z-20">
        <h1 className="font-display text-lg md:text-2xl font-bold">
          <span className="text-xiaomi-orange">MiMo</span>
          <span className="text-white/80"> 吐槽银河系</span>
        </h1>
        <p className="text-xs md:text-sm text-gray-500 mt-1">
          点击星球，听 MiMo 吐槽 · {productTiers.reduce((s, t) => s + t.products.length, 0)} 个产品
        </p>
      </div>

      {/* Top-right buttons */}
      <div className="absolute top-4 right-4 md:top-6 md:right-6 z-20 flex gap-2">
        <button
          onClick={() => { setShowHistory(!showHistory); setShowLegend(false); setHistoryItems(getHistory()) }}
          className="px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-sm border border-white/10
                     text-xs text-gray-300 hover:bg-black/60 transition-colors cursor-pointer"
        >
          {showHistory ? '✕ 关闭' : '📜 历史'}
        </button>
        <button
          onClick={() => { setShowLegend(!showLegend); setShowHistory(false) }}
          className="px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-sm border border-white/10
                     text-xs text-gray-300 hover:bg-black/60 transition-colors cursor-pointer"
        >
          {showLegend ? '✕ 关闭' : '🌌 星图'}
        </button>
      </div>

      {/* Legend panel */}
      <AnimatePresence>
        {showLegend && (
          <motion.div
            className="absolute top-14 right-4 md:top-16 md:right-6 z-20 bg-black/70 backdrop-blur-xl
                       rounded-2xl border border-white/10 p-4 w-64 max-h-[70vh] overflow-y-auto"
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
          >
            <h3 className="text-sm font-bold text-white mb-3">小米银河系星图</h3>
            {productTiers.map(tier => (
              <div key={tier.tier} className="mb-3">
                <div className="flex items-center gap-2 mb-1.5">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{
                      background: tier.tier === 0 ? '#FF6900' : tier.products[0]?.color,
                      boxShadow: `0 0 ${8 + tier.tier * 2}px ${tier.tier === 0 ? '#FF6900' : tier.products[0]?.color}40`,
                    }}
                  />
                  <span className="text-xs font-medium text-gray-300">{tier.label}</span>
                  <span className="text-[10px] text-gray-500 ml-auto">{tier.products.length} 个</span>
                </div>
                <div className="flex flex-wrap gap-1 ml-5">
                  {tier.products.map(p => (
                    <button
                      key={p.id}
                      onClick={() => { setSelectedProduct(p); setShowLegend(false) }}
                      className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 hover:bg-white/10
                                 text-gray-400 hover:text-white transition-colors cursor-pointer"
                    >
                      {p.icon} {p.name}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {/* 被吐槽最多 Top 10 */}
            {topProducts.length > 0 && (
              <div className="mt-3 pt-3 border-t border-white/10">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-bold text-xiaomi-orange">🔥 被吐槽最多</span>
                </div>
                <div className="space-y-1.5">
                  {topProducts.map((item, i) => {
                    const p = productMap[item.id]
                    if (!p) return null
                    return (
                      <button
                        key={item.id}
                        onClick={() => { setSelectedProduct(p); setShowLegend(false) }}
                        className="flex items-center gap-2 w-full px-2 py-1 rounded-lg
                                   bg-white/5 hover:bg-white/10 transition-colors cursor-pointer text-left"
                      >
                        <span className="text-[10px] text-gray-500 w-4 text-right">{i + 1}</span>
                        <span className="text-sm">{p.icon}</span>
                        <span className="text-[11px] text-gray-300 flex-1 truncate">{p.name}</span>
                        <span className="text-[10px] text-gray-500">{item.count} 次</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* History panel */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            className="absolute top-14 right-4 md:top-16 md:right-6 z-20 bg-black/70 backdrop-blur-xl
                       rounded-2xl border border-white/10 p-4 w-72 max-h-[70vh] overflow-y-auto"
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
          >
            <h3 className="text-sm font-bold text-white mb-3">吐槽历史</h3>
            {historyItems.length === 0 ? (
              <p className="text-xs text-gray-500 text-center py-4">还没有吐槽记录</p>
            ) : (
              <div className="space-y-2">
                {historyItems.map(item => {
                  const p = productMap[item.productName ? Object.keys(productMap).find(id => productMap[id].name === item.productName) : '']
                  const product = p || { icon: '🤖', name: item.productName || '未知产品' }
                  return (
                    <div
                      key={item.id}
                      className="bg-white/[0.04] rounded-xl p-3 border border-white/5 cursor-pointer
                                 hover:bg-white/[0.06] transition-colors"
                      onClick={() => {
                        const matched = Object.values(productMap).find(p => p.name === item.productName)
                        if (matched) { setSelectedProduct(matched); setShowHistory(false) }
                      }}
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-sm">{product.icon}</span>
                        <span className="text-[11px] text-gray-300 font-medium">{product.name}</span>
                        <span className="text-[9px] text-gray-600 ml-auto">{timeAgo(item.time)}</span>
                      </div>
                      <p className="text-[11px] text-gray-400 line-clamp-2 leading-relaxed">{item.text}</p>
                      {item.voiceCfg && (
                        <p className="text-[9px] text-gray-600 mt-1">
                          {item.sourceType === 'real' ? '👤' : '🤖'} {item.voiceCfg.dialectLabel}·{item.voiceCfg.voice}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <div className="absolute bottom-4 right-4 md:bottom-6 md:right-6 z-20 text-[10px] md:text-xs text-gray-600 text-right">
        <p>16亿 Token 计划 · MAX 档</p>
        <p className="mt-1">Powered by MiMo V2.5</p>
        <p className="mt-1 text-gray-700">🤖 AI 生成，图一乐就行，别当真</p>
      </div>

      {/* Mobile hint */}
      <div className="absolute bottom-4 left-4 md:hidden z-20">
        <motion.div
          className="text-xs text-gray-500 bg-black/40 backdrop-blur-sm rounded-full px-3 py-1.5"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
        >
          👆 点击星球 · 双指缩放
        </motion.div>
      </div>
    </motion.div>
  )
}
