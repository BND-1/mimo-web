import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { getMiMoClient, VOICES, DIALECTS, getRandomVoiceConfig, buildVoiceConfig, spiceUpReview, getRandomAngle, getModes } from '../api/mimo'
import { getRandomReview } from '../data/reviews'
import { addHistory } from '../utils/history'
import CommentSection from './CommentSection'
import { toggleLike, isLiked } from '../utils/roastLikes'
import { vote, getVoteCount, hasVoted } from '../utils/roastVotes'

const MODE_LABELS = {
  roast: '🎤 脱口秀',
  intro: '📢 发布会',
  story: '📖 小故事',
  roast_battle: '⚔️ Battle',
  random: '🎲 随机',
}

const PRAISE_MODE_LABELS = {
  praise: '🎤 脱口夸',
  intro: '📢 发布会夸',
  story: '📖 小故事',
  praise_battle: '⚔️ 夸赞对决',
  random: '🎲 随机夸',
}

// ── Audio: HTML5 Audio element, pre-warmed on first user click ──
let audioEl = null
let audioReady = false

function unlockAudio() {
  if (audioReady) return
  // Create <audio> in user gesture context — mobile browsers require this
  audioEl = new Audio()
  audioEl.volume = 1.0
  // Play a tiny silent WAV to claim audio focus
  audioEl.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA='
  const p = audioEl.play()
  if (p && p.catch) p.catch(() => {})
  audioReady = true
}

function base64ToBlob(base64Data) {
  const binary = atob(base64Data)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return new Blob([bytes], { type: 'audio/wav' })
}

let currentBlobUrl = null

function playWavBase64(base64Data) {
  if (!audioEl) unlockAudio()
  // Stop any in-flight playback and revoke previous blob URL
  audioEl.pause()
  audioEl.removeAttribute('src')
  if (currentBlobUrl) { URL.revokeObjectURL(currentBlobUrl); currentBlobUrl = null }

  const blob = base64ToBlob(base64Data)
  const url = URL.createObjectURL(blob)
  currentBlobUrl = url
  audioEl.src = url
  audioEl.currentTime = 0
  return new Promise((resolve, reject) => {
    audioEl.onended = () => { URL.revokeObjectURL(url); currentBlobUrl = null; resolve() }
    audioEl.onerror = () => { URL.revokeObjectURL(url); currentBlobUrl = null; reject(new Error('音频解码失败')) }
    audioEl.play().then(() => {
      console.log('[Audio] 播放成功')
    }).catch(e => {
      URL.revokeObjectURL(url)
      currentBlobUrl = null
      reject(new Error('播放被浏览器阻止，请再点一次按钮'))
    })
  })
}

function stopAll() {
  if (audioEl) {
    audioEl.pause()
    audioEl.currentTime = 0
  }
}

// ── Toast notification ──
function Toast({ message, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 5000)
    return () => clearTimeout(t)
  }, [onClose])

  const bg = type === 'error' ? 'bg-red-500/90' : type === 'warn' ? 'bg-yellow-500/90' : 'bg-blue-500/90'

  return (
    <motion.div
      className={`fixed top-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50 ${bg} backdrop-blur-xl
                  rounded-xl px-4 py-3 text-white text-sm shadow-2xl border border-white/10`}
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <div className="flex items-start gap-2">
        <span className="shrink-0">{type === 'error' ? '❌' : type === 'warn' ? '⚠️' : 'ℹ️'}</span>
        <p className="flex-1 leading-relaxed">{message}</p>
        <button onClick={onClose} className="shrink-0 w-6 h-6 flex items-center justify-center opacity-70 hover:opacity-100">✕</button>
      </div>
    </motion.div>
  )
}

// ── Main Component ──
export default function ProductPanel({ product, onClose, onRoast, onPlayingChange }) {
  const [currentText, setCurrentText] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [mode, setMode] = useState('roast')
  const [tone, setTone] = useState('roast') // 'roast' | 'praise'
  const [history, setHistory] = useState([])
  const [error, setError] = useState(null)
  const [toasts, setToasts] = useState([])
  const [currentVoice, setCurrentVoice] = useState(null)
  const [selectedVoice, setSelectedVoice] = useState(null)
  const [selectedDialect, setSelectedDialect] = useState(null)
  const [hasGenerated, setHasGenerated] = useState(false)
  const [lastAudioBase64, setLastAudioBase64] = useState(null)
  const [sourceType, setSourceType] = useState('ai') // 'ai' | 'real'
  const [currentSource, setCurrentSource] = useState(null) // { platform, desc }
  const [liked, setLiked] = useState(false)
  const [voteCount, setVoteCount] = useState(0)
  const [voted, setVoted] = useState(false)
  const mountedRef = useRef(true)

  const mimo = getMiMoClient()

  const addToast = useCallback((message, type = 'error') => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, message, type }])
  }, [])

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      stopAll()
      mimo.cancel() // abort in-flight API requests
    }
  }, [product.id])

  useEffect(() => {
    onPlayingChange?.(isSpeaking || isGenerating)
  }, [isSpeaking, isGenerating, onPlayingChange])

  // Clear dialect when clone voice (雷军) is selected
  const isCloneVoice = selectedVoice === '雷军' || (!selectedVoice && mode === 'intro')
  useEffect(() => {
    if (isCloneVoice) setSelectedDialect(null)
  }, [isCloneVoice])

  // Sync like/vote state when text or product changes
  useEffect(() => {
    if (currentText) {
      setLiked(isLiked(currentText))
      setVoteCount(getVoteCount(product.id, mode))
      setVoted(hasVoted(product.id, mode))
    }
  }, [currentText, product.id, mode])

  const generateAndSpeak = useCallback(async () => {
    if (isGenerating || isSpeaking) return

    // Unlock audio
    try {
      unlockAudio()
    } catch (e) {
      addToast(e.message, 'error')
    }

    setIsGenerating(true)
    setCurrentText('')
    setError(null)
    setIsSpeaking(false)
    setLastAudioBase64(null)
    setCurrentSource(null)

    try {
      let fullText = ''
      let ttsText = '' // 发给 TTS 的文本（真实评论会加语气词）
      let sourceInfo = null

      // 先选好音色+方言，这样 AI 可以生成带方言口癖的文案
      const effectiveVoice = selectedVoice || (mode === 'intro' ? '雷军' : null)
      const voiceCfg = buildVoiceConfig(effectiveVoice, selectedDialect)
      setCurrentVoice(voiceCfg)

      if (sourceType === 'real') {
        // Real user review mode
        const review = getRandomReview(product.id)
        if (!review) {
          addToast('暂无该产品的真实评论', 'warn')
          setIsGenerating(false)
          return
        }
        fullText = review.review
        // 给真实评论加方言口癖和语气词，让 TTS 读起来更口语化（不改原内容）
        ttsText = spiceUpReview(review.review, voiceCfg.dialect)
        sourceInfo = { platform: review.sourcePlatform, desc: review.sourceDesc }
        setCurrentSource(sourceInfo)

        // Simulate streaming for real reviews
        for (const char of fullText) {
          if (!mountedRef.current) return
          setCurrentText(prev => prev + char)
          await new Promise(r => setTimeout(r, 30 + Math.random() * 40))
        }
      } else {
        // AI generation mode
        const angle = getRandomAngle(product, tone)
        const dialectVocab = voiceCfg.isClone ? '' : (DIALECTS.find(d => d.name === voiceCfg.dialect)?.vocab || '')
        const stream = await mimo.generateRoastStream(
          product.name,
          product.category,
          product.description,
          mode,
          angle,
          dialectVocab,
          tone
        )

        for await (const chunk of stream) {
          if (!mountedRef.current) return
          fullText += chunk
          setCurrentText(fullText)
        }
        ttsText = fullText // AI 生成的不需要额外处理
      }

      if (!fullText) {
        addToast('文本生成失败：返回内容为空', 'error')
        return
      }

      if (!mountedRef.current) return

      const historyItem = { text: fullText, mode, tone, time: Date.now(), voiceCfg, sourceType, source: sourceInfo || currentSource, productName: product.name, productIcon: product.icon }
      setHistory(prev => [historyItem, ...prev].slice(0, 10))
      addHistory(historyItem)
      setHasGenerated(true)
      onRoast(fullText)
      setIsGenerating(false)
      setIsSpeaking(true)

      // MiMo TTS
      try {
        console.log('[TTS] 音色:', voiceCfg.voice, '方言:', voiceCfg.dialect)
        const base64 = await mimo.generateSpeech(ttsText, voiceCfg)
        console.log('[TTS] 收到音频数据, 长度:', base64?.length)
        if (!base64) {
          addToast('MiMo TTS 返回空数据', 'warn')
        } else if (mountedRef.current) {
          setLastAudioBase64(base64)
          console.log('[TTS] 开始播放音频...')
          await playWavBase64(base64)
          console.log('[TTS] 音频播放完成')
        }
      } catch (e) {
        console.error('[TTS] 错误:', e)
        addToast('语音播放失败：' + e.message, 'error')
      }

      if (mountedRef.current) setIsSpeaking(false)
    } catch (e) {
      if (e.name === 'AbortError' || e.message?.includes('abort')) return // cancelled, silent
      if (mountedRef.current) {
        console.error('Generate error:', e)
        const msg = '吐槽生成失败：' + (e.message || '未知错误')
        setError(msg)
        addToast(msg, 'error')
        setCurrentText('')
      }
    } finally {
      if (mountedRef.current) {
        setIsGenerating(false)
        setIsSpeaking(false)
      }
    }
  }, [product, mode, isGenerating, isSpeaking, addToast, selectedVoice, selectedDialect, sourceType, tone])

  const handleStop = () => {
    stopAll()
    mimo.cancel()
    setIsGenerating(false)
    setIsSpeaking(false)
  }

  const isActive = isGenerating || isSpeaking

  return (
    <>
      {/* Toast notifications */}
      <AnimatePresence>
        {toasts.map(t => (
          <Toast key={t.id} message={t.message} type={t.type} onClose={() => removeToast(t.id)} />
        ))}
      </AnimatePresence>

      {/* Backdrop */}
      <motion.div
        className="fixed inset-0 bg-black/50 z-20 md:hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />

      {/* Panel */}
      <motion.div
        className="fixed bottom-0 left-0 right-0 md:absolute md:right-0 md:top-0 md:bottom-0 md:left-auto
                   w-full md:w-[420px] bg-[#1a1a2e]/98 backdrop-blur-2xl
                   border-t md:border-t-0 md:border-l border-white/10 z-30 flex flex-col
                   rounded-t-[24px] md:rounded-none max-h-[85vh] md:max-h-none"
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 220 }}
      >
        {/* Mobile drag handle */}
        <div className="md:hidden flex justify-center pt-2 pb-1">
          <div className="w-10 h-1 bg-white/20 rounded-full" />
        </div>

        {/* Header */}
        <div className="px-5 py-3 md:py-4 border-b border-white/10 shrink-0">
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <h2 className="text-lg md:text-xl font-bold text-white truncate">
                {product.icon} {product.name}
              </h2>
              <p className="text-xs md:text-sm text-gray-400 mt-0.5 truncate">
                {product.category} · {product.description}
              </p>
            </div>
            <button
              onClick={() => { stopAll(); onClose() }}
              className="ml-3 w-11 h-11 rounded-full bg-white/10 active:bg-white/20
                         flex items-center justify-center shrink-0 cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Tone toggle — 吐槽 / 夸夸 */}
        <div className="px-4 pt-2.5 pb-1 flex gap-2 shrink-0">
          <button
            onClick={() => { setTone('roast'); setMode('roast'); setCurrentText(''); setHistory([]); setHasGenerated(false) }}
            className={`px-3.5 py-2 rounded-full text-xs font-medium transition-all cursor-pointer
              ${tone === 'roast'
                ? 'bg-xiaomi-orange text-white shadow-lg shadow-xiaomi-orange/20'
                : 'bg-white/5 text-gray-400 active:bg-white/10'
              }`}
          >
            🔥 吐槽
          </button>
          <button
            onClick={() => { setTone('praise'); setMode('praise'); setCurrentText(''); setHistory([]); setHasGenerated(false) }}
            className={`px-3.5 py-2 rounded-full text-xs font-medium transition-all cursor-pointer
              ${tone === 'praise'
                ? 'bg-amber-400 text-gray-900 shadow-lg shadow-amber-400/20'
                : 'bg-white/5 text-gray-400 active:bg-white/10'
              }`}
          >
            ✨ 夸夸
          </button>
        </div>

        {/* Source type tabs */}
        <div className="px-4 pb-1 flex gap-2 shrink-0">
          <button
            onClick={() => setSourceType('ai')}
            className={`px-3 py-1.5 rounded-full text-[11px] font-medium transition-all cursor-pointer
              ${sourceType === 'ai'
                ? tone === 'praise'
                  ? 'bg-amber-400/20 text-amber-400 border border-amber-400/30'
                  : 'bg-xiaomi-orange/20 text-xiaomi-orange border border-xiaomi-orange/30'
                : 'bg-white/5 text-gray-500 active:bg-white/10 border border-transparent'
              }`}
          >
            🤖 AI {tone === 'praise' ? '夸夸' : '吐槽'}
          </button>
          <button
            onClick={() => setSourceType('real')}
            className={`px-3 py-1.5 rounded-full text-[11px] font-medium transition-all cursor-pointer
              ${sourceType === 'real'
                ? tone === 'praise'
                  ? 'bg-amber-400/20 text-amber-400 border border-amber-400/30'
                  : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-white/5 text-gray-500 active:bg-white/10 border border-transparent'
              }`}
          >
            👤 {tone === 'praise' ? '真实好评' : '真实评论'}
          </button>
        </div>

        {/* AI sub-modes — second row */}
        {sourceType === 'ai' && (
          <div className="px-4 pb-2 flex gap-1.5 overflow-x-auto border-b border-white/5 shrink-0"
               style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', WebkitOverflowScrolling: 'touch' }}>
            {getModes(tone).map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`shrink-0 px-2.5 py-1.5 rounded-full text-[10px] font-medium transition-all cursor-pointer
                  ${mode === m
                    ? tone === 'praise'
                      ? 'bg-amber-400/20 text-amber-400 border border-amber-400/30'
                      : 'bg-xiaomi-orange/20 text-xiaomi-orange border border-xiaomi-orange/30'
                    : 'bg-white/5 text-gray-500 active:bg-white/10 border border-transparent'
                  }`}
              >
                {(tone === 'praise' ? PRAISE_MODE_LABELS : MODE_LABELS)[m]}
              </button>
            ))}
          </div>
        )}

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          <div className="p-4 md:p-5 flex flex-col">
            {/* Avatar */}
            <div className="text-center mb-3">
              <motion.div
                className="text-5xl md:text-6xl mb-1"
                animate={isActive ? { scale: [1, 1.12, 1], rotate: [0, 6, -6, 0] } : {}}
                transition={{ duration: 0.7, repeat: isActive ? Infinity : 0 }}
              >
                🤖
              </motion.div>
              <p className="text-[10px] md:text-xs text-gray-500">
                MiMo V2.5 · {isGenerating ? '正在思考...' : isSpeaking ? '正在播放...' : tone === 'praise' ? '准备夸夸' : '准备吐槽'}
              </p>
            </div>

            {/* Output box */}
            <div className="bg-white/[0.04] rounded-2xl p-4 mb-3 min-h-[100px] relative border border-white/5">
              <div className="absolute -top-2.5 left-4 text-[10px] font-mono bg-[#1a1a2e] px-2 rounded">
                <span className={sourceType === 'real' ? 'text-emerald-400' : 'text-xiaomi-orange'}>
                  {sourceType === 'real' ? '真实用户说' : 'MiMo 说'}
                </span>
                {currentVoice && (
                  <span className={sourceType === 'real' ? 'text-emerald-400' : 'text-xiaomi-orange'}> · {currentVoice.dialectLabel || ''} · {currentVoice.voice}</span>
                )}
              </div>

              {currentText ? (
                <p className="text-sm md:text-base leading-relaxed text-white/90 mt-1">
                  {currentText}
                  {isGenerating && <span className="inline-block w-0.5 h-4 bg-xiaomi-orange ml-0.5 animate-pulse" />}
                </p>
              ) : (
                <p className="text-sm md:text-base leading-relaxed text-gray-500 mt-1">
                  {sourceType === 'real'
                    ? (tone === 'praise' ? '点击按钮，听听真实用户怎么夸' : '点击按钮，听听真实用户怎么说')
                    : (tone === 'praise' ? '点击按钮，让 MiMo 夸夸这个产品' : '点击按钮，让 MiMo 吐槽这个产品')}
                </p>
              )}

              {error && (
                <p className="text-xs text-red-400 mt-2">{error}</p>
              )}

              {isSpeaking && (
                <motion.div
                  className="absolute bottom-3 right-3 flex gap-0.5 items-end"
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  {[1, 2, 3, 4, 5].map(i => (
                    <motion.div
                      key={i}
                      className="w-1 bg-xiaomi-orange rounded-full"
                      animate={{ height: [4, 14 + i * 2, 4] }}
                      transition={{ duration: 0.4, repeat: Infinity, delay: i * 0.08 }}
                    />
                  ))}
                </motion.div>
              )}
            </div>

            {/* Source attribution for real reviews */}
            {sourceType === 'real' && currentSource && !isGenerating && (
              <div className="mb-3 px-3 py-2 rounded-xl bg-emerald-500/[0.08] border border-emerald-500/10">
                <p className="text-[10px] text-emerald-400/80 leading-relaxed">
                  📎 来源：{currentSource.platform} · {currentSource.desc}
                </p>
              </div>
            )}

            {/* Voice & Dialect selector — shown after first generation */}
            {hasGenerated && !isGenerating && !isSpeaking && (
              <div className="mb-3 space-y-2">
                {/* Voice selector */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] text-gray-500 shrink-0 w-8">音色</span>
                  <button
                    onClick={() => setSelectedVoice(null)}
                    className={`px-2.5 py-1 rounded-full text-[11px] transition-all cursor-pointer ${
                      !selectedVoice && mode !== 'intro'
                        ? 'bg-xiaomi-orange text-white'
                        : 'bg-white/5 text-gray-400 active:bg-white/10'
                    }`}
                  >随机</button>
                  {VOICES.map(v => {
                    const isSelected = selectedVoice === v.name || (!selectedVoice && mode === 'intro' && v.name === '雷军')
                    return (
                      <button
                        key={v.name}
                        onClick={() => setSelectedVoice(v.name)}
                        className={`px-2.5 py-1 rounded-full text-[11px] transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-xiaomi-orange text-white'
                            : 'bg-white/5 text-gray-400 active:bg-white/10'
                        }`}
                      >{v.label}</button>
                    )
                  })}
                </div>
                {/* Dialect selector — hidden for clone voices (e.g. 雷军) */}
                {!(selectedVoice === '雷军' || (!selectedVoice && mode === 'intro')) && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] text-gray-500 shrink-0 w-8">方言</span>
                  <button
                    onClick={() => setSelectedDialect(null)}
                    className={`px-2.5 py-1 rounded-full text-[11px] transition-all cursor-pointer ${
                      !selectedDialect
                        ? 'bg-xiaomi-orange text-white'
                        : 'bg-white/5 text-gray-400 active:bg-white/10'
                    }`}
                  >随机</button>
                  {DIALECTS.map(d => (
                    <button
                      key={d.name}
                      onClick={() => setSelectedDialect(d.name)}
                      className={`px-2.5 py-1 rounded-full text-[11px] transition-all cursor-pointer ${
                        selectedDialect === d.name
                          ? 'bg-xiaomi-orange text-white'
                          : 'bg-white/5 text-gray-400 active:bg-white/10'
                      }`}
                    >{d.label}</button>
                  ))}
                </div>
                )}
              </div>
            )}

            {/* Action button */}
            <motion.button
              onClick={isActive ? handleStop : generateAndSpeak}
              className="w-full py-3.5 bg-xiaomi-orange text-white font-bold rounded-xl
                         active:bg-xiaomi-orange/80 transition-colors cursor-pointer text-sm md:text-base
                         active:scale-[0.98] min-h-[48px]"
              whileTap={{ scale: 0.97 }}
            >
              {isGenerating ? '⏳ 正在生成...' : isSpeaking ? '⏹ 停止' : hasGenerated ? `🔄 换一条` : sourceType === 'real' ? (tone === 'praise' ? `▶️ 听听真实好评` : `▶️ 听听真实评论`) : `▶️ ${(tone === 'praise' ? PRAISE_MODE_LABELS : MODE_LABELS)[mode]}`}
            </motion.button>

            {/* Replay button */}
            {hasGenerated && !isGenerating && !isSpeaking && lastAudioBase64 && (
              <button
                onClick={async () => {
                  unlockAudio()
                  setIsSpeaking(true)
                  try {
                    await playWavBase64(lastAudioBase64)
                  } catch (e) {
                    addToast('播放失败：' + e.message, 'error')
                  }
                  if (mountedRef.current) setIsSpeaking(false)
                }}
                className="w-full mt-2 py-2.5 bg-white/5 text-gray-400 rounded-xl
                           active:bg-white/10 transition-colors cursor-pointer text-xs
                           active:scale-[0.98] min-h-[40px]"
              >
                🔊 重听
              </button>
            )}

            {/* History */}
            {history.length > 0 && (
              <div className="mt-3">
                <p className="text-[10px] text-gray-500 mb-1.5">{tone === 'praise' ? '往期夸夸' : '往期吐槽'}</p>
                <div className="space-y-1.5">
                  {history.slice(0, 5).map((item) => (
                    <motion.div
                      key={item.time}
                      className="text-xs text-gray-400 bg-white/[0.03] rounded-xl px-3 py-2.5
                                 active:bg-white/5 cursor-pointer line-clamp-2 border border-white/5"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      onClick={async () => {
                        if (isGenerating || isSpeaking) return
                        setCurrentText(item.text)
                        setCurrentVoice(item.voiceCfg)
                        setIsSpeaking(true)
                        try {
                          const base64 = await mimo.generateSpeech(item.text, item.voiceCfg)
                          if (!base64) {
                            addToast('MiMo TTS 返回空数据', 'warn')
                          } else {
                            await playWavBase64(base64)
                          }
                        } catch (e) {
                          console.error('TTS error:', e)
                          addToast('语音播放失败：' + e.message, 'error')
                        }
                        if (mountedRef.current) setIsSpeaking(false)
                      }}
                    >
                      <span className={`text-[10px] mr-1 ${item.tone === 'praise' ? 'text-amber-400' : 'text-xiaomi-orange'}`}>
                        {(item.tone === 'praise' ? PRAISE_MODE_LABELS : MODE_LABELS)[item.mode]?.split(' ')[0]}
                      </span>
                      {item.voiceCfg && (
                        <span className="text-gray-600 text-[9px] mr-1">
                          {item.voiceCfg.dialectLabel}·{item.voiceCfg.voice}
                        </span>
                      )}
                      {item.text}
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Comment Section */}
            <CommentSection product={product} />

            {/* Action buttons */}
            {currentText && (
              <div className="mt-3 flex items-center justify-center gap-6 text-xs text-gray-500">
                <button
                  onClick={() => {
                    const nowLiked = toggleLike(currentText)
                    setLiked(nowLiked)
                  }}
                  className={`cursor-pointer py-2.5 px-2 min-h-[44px] transition-colors ${
                    liked ? 'text-red-400' : 'active:text-xiaomi-orange'
                  }`}
                >
                  {liked ? '❤️ 喜欢' : '🤍 喜欢'}
                </button>
                <button
                  onClick={async () => {
                    const shareText = tone === 'praise'
                      ? `✨ MiMo 夸夸银河系\n${product.icon} ${product.name}\n\n"${currentText}"\n\n来听听 MiMo 怎么夸 → ${window.location.href}`
                      : `🔥 MiMo 吐槽银河系\n${product.icon} ${product.name}\n\n"${currentText}"\n\n来听听 MiMo 怎么吐槽 → ${window.location.href}`
                    if (navigator.share) {
                      try {
                        await navigator.share({ title: 'MiMo 吐槽银河系', text: shareText })
                      } catch { /* user cancelled */ }
                    } else {
                      try {
                        await navigator.clipboard.writeText(shareText)
                        addToast('已复制到剪贴板，去粘贴分享吧', 'info')
                      } catch {
                        addToast('复制失败，请手动复制', 'warn')
                      }
                    }
                  }}
                  className="active:text-xiaomi-orange cursor-pointer py-2.5 px-2 min-h-[44px]"
                >
                  📤 分享
                </button>
                <button
                  onClick={() => {
                    if (voted) return
                    const result = vote(product.id, mode)
                    setVoted(true)
                    setVoteCount(result.count)
                  }}
                  className={`cursor-pointer py-2.5 px-2 min-h-[44px] transition-colors ${
                    voted ? 'text-xiaomi-orange' : 'active:text-xiaomi-orange'
                  }`}
                >
                  🗳️ {voted ? `已投 ${voteCount}` : '投票'}
                </button>
              </div>
            )}

            {/* Safe area */}
            <div className="h-6 md:hidden" />
          </div>
        </div>
      </motion.div>
    </>
  )
}
