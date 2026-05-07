import { useState, useEffect, useCallback } from 'react'
import { getNickname, setNickname, isAnonymous, setAnonymous } from '../utils/userPrefs'

const MAX_CONTENT = 500
const MAX_NICKNAME = 20

function timeAgo(ts) {
  const sec = Math.floor((Date.now() - ts) / 1000)
  if (sec < 60) return '刚刚'
  if (sec < 3600) return `${Math.floor(sec / 60)}分钟前`
  if (sec < 86400) return `${Math.floor(sec / 3600)}小时前`
  return `${Math.floor(sec / 86400)}天前`
}

export default function CommentSection({ product }) {
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [filter, setFilter] = useState('product')
  const [nickname, setNick] = useState('')
  const [anon, setAnon] = useState(true)
  const [inputText, setInputText] = useState('')
  const [error, setError] = useState('')

  // Load user prefs
  useEffect(() => {
    setNick(getNickname())
    setAnon(isAnonymous())
  }, [])

  // Fetch comments
  const fetchComments = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const url = filter === 'product'
        ? `/api/comments?productId=${encodeURIComponent(product.id)}`
        : '/api/comments'
      const res = await fetch(url)
      if (!res.ok) throw new Error()
      const data = await res.json()
      setComments(data.comments || [])
    } catch {
      setError('加载评论失败')
    } finally {
      setLoading(false)
    }
  }, [product.id, filter])

  useEffect(() => { fetchComments() }, [fetchComments])

  // Submit
  const handleSubmit = async () => {
    if (!inputText.trim() || submitting) return
    setSubmitting(true)
    setError('')
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nickname: nickname || '匿名用户',
          anonymous: anon,
          content: inputText.trim(),
          productId: product.id,
          productName: product.name,
        }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || '发送失败')
      }
      const data = await res.json()
      if (data.comment) {
        setComments(prev => [data.comment, ...prev])
        setInputText('')
      }
    } catch (e) {
      setError(e.message || '发送评论失败')
    } finally {
      setSubmitting(false)
    }
  }

  // Save nickname on blur
  const handleNickBlur = () => {
    if (nickname !== getNickname()) setNickname(nickname)
  }

  const toggleAnon = () => {
    const next = !anon
    setAnon(next)
    setAnonymous(next)
  }

  return (
    <div className="mt-4 mb-2">
      {/* Header + filter */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] text-gray-500 uppercase tracking-widest">💬 用户评论</span>
        <div className="flex gap-1">
          <button
            onClick={() => setFilter('product')}
            className={`px-2.5 py-1 rounded-full text-[10px] font-medium transition-all ${
              filter === 'product'
                ? 'bg-xiaomi-orange/20 text-xiaomi-orange'
                : 'bg-white/5 text-gray-500 hover:text-gray-400'
            }`}
          >
            当前产品
          </button>
          <button
            onClick={() => setFilter('all')}
            className={`px-2.5 py-1 rounded-full text-[10px] font-medium transition-all ${
              filter === 'all'
                ? 'bg-xiaomi-orange/20 text-xiaomi-orange'
                : 'bg-white/5 text-gray-500 hover:text-gray-400'
            }`}
          >
            全部
          </button>
        </div>
      </div>

      {/* Input area */}
      <div className="bg-white/[0.03] rounded-xl border border-white/5 p-3 mb-3">
        {/* Nickname row */}
        <div className="flex items-center gap-2 mb-2">
          <input
            type="text"
            value={nickname}
            onChange={e => setNick(e.target.value.slice(0, MAX_NICKNAME))}
            onBlur={handleNickBlur}
            placeholder="昵称"
            disabled={anon}
            className="flex-1 bg-white/[0.04] rounded-lg px-2.5 py-1.5 text-xs text-white/90 placeholder-gray-600 border border-white/5 focus:border-xiaomi-orange/40 focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          />
          <button
            onClick={toggleAnon}
            className={`px-2.5 py-1.5 rounded-lg text-[10px] font-medium transition-all ${
              anon
                ? 'bg-gray-600/30 text-gray-400'
                : 'bg-xiaomi-orange/15 text-xiaomi-orange'
            }`}
          >
            {anon ? '🙈 匿名' : '👤 显示昵称'}
          </button>
        </div>
        {/* Comment input */}
        <div className="flex gap-2">
          <textarea
            value={inputText}
            onChange={e => setInputText(e.target.value.slice(0, MAX_CONTENT))}
            placeholder="你有什么想对该产品说的？"
            rows={2}
            className="flex-1 bg-white/[0.04] rounded-lg px-2.5 py-2 text-xs text-white/90 placeholder-gray-600 border border-white/5 focus:border-xiaomi-orange/40 focus:outline-none resize-none transition-colors"
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit() }
            }}
          />
          <button
            onClick={handleSubmit}
            disabled={submitting || !inputText.trim()}
            className="self-end px-3 py-2 bg-xiaomi-orange text-white text-[11px] font-medium rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110 active:scale-95 transition-all"
          >
            {submitting ? '审核中...' : '发送'}
          </button>
        </div>
        <div className="flex justify-between mt-1.5">
          <span className="text-[9px] text-gray-600">
            {inputText.length}/{MAX_CONTENT}
          </span>
          {error && <span className="text-[9px] text-red-400">{error}</span>}
        </div>
      </div>

      {/* Comment list */}
      {loading ? (
        <div className="text-center py-6 text-[11px] text-gray-500">加载中...</div>
      ) : comments.length === 0 ? (
        <div className="text-center py-6 text-[11px] text-gray-600">💬 暂无评论，来说点什么吧</div>
      ) : (
        <div className="space-y-2">
          {comments.map(c => (
            <div key={c.id} className="bg-white/[0.03] rounded-xl px-3 py-2.5 border border-white/5">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="text-[11px] text-gray-300 font-medium">{c.nickname}</span>
                {filter === 'all' && (
                  <span className="text-[9px] bg-white/5 px-1.5 py-0.5 rounded-full text-gray-500">
                    {c.productName}
                  </span>
                )}
                <span className="text-[9px] text-gray-600 ml-auto">{timeAgo(c.createdAt)}</span>
              </div>
              <p className="text-xs text-gray-300 leading-relaxed whitespace-pre-wrap">{c.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
