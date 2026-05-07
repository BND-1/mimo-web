import express from 'express'
import { readFileSync, existsSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

// Load .env file (no dotenv dependency)
const envPath = resolve(__dirname, '..', '.env')
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, 'utf-8').split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq < 0) continue
    const key = trimmed.slice(0, eq).trim()
    const val = trimmed.slice(eq + 1).trim()
    if (!process.env[key]) process.env[key] = val
  }
}

const app = express()
const PORT = process.env.PORT || 4001
const MIMO_API_BASE = 'https://token-plan-cn.xiaomimimo.com'
const MIMO_API_KEY = process.env.MIMO_API_KEY

if (!MIMO_API_KEY) {
  console.error('[proxy] ERROR: MIMO_API_KEY environment variable is required')
  console.error('[proxy] Set it with: export MIMO_API_KEY=your_key')
  process.exit(1)
}

// ── Token Bucket Rate Limiter ──
class TokenBucket {
  constructor(rate, burst) {
    this.rate = rate       // tokens per second
    this.burst = burst     // max tokens
    this.tokens = burst    // current tokens
    this.lastRefill = Date.now()
  }

  refill() {
    const now = Date.now()
    const elapsed = (now - this.lastRefill) / 1000
    this.tokens = Math.min(this.burst, this.tokens + elapsed * this.rate)
    this.lastRefill = now
  }

  consume(n = 1) {
    this.refill()
    if (this.tokens >= n) {
      this.tokens -= n
      return true
    }
    return false
  }

  retryAfterMs() {
    this.refill()
    const deficit = 1 - this.tokens
    return Math.ceil((deficit / this.rate) * 1000)
  }
}

const limiter = new TokenBucket(10, 20) // 10 req/s, burst 20

// ── Rate limit middleware ──
app.use('/api/mimo', (req, res, next) => {
  if (!limiter.consume()) {
    const retryAfter = limiter.retryAfterMs()
    console.warn(`[proxy] 429 rate limited — retry after ${retryAfter}ms`)
    res.set('Retry-After', String(Math.ceil(retryAfter / 1000)))
    return res.status(429).json({ error: 'Rate limit exceeded', retryAfter })
  }
  next()
})

// ── Request logging ──
app.use('/api/mimo', (req, res, next) => {
  const start = Date.now()
  const originalEnd = res.end
  res.end = function (...args) {
    const ms = Date.now() - start
    console.log(`[proxy] ${req.method} ${req.originalUrl} → ${res.statusCode} (${ms}ms)`)
    originalEnd.apply(this, args)
  }
  next()
})

// ── CORS for development ──
app.use('/api/mimo', (req, res, next) => {
  res.set('Access-Control-Allow-Origin', '*')
  res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.set('Access-Control-Allow-Headers', 'Content-Type, x-api-key, Authorization, anthropic-version')
  if (req.method === 'OPTIONS') return res.sendStatus(204)
  next()
})

// ── Proxy: /api/mimo/v1/chat/completions → /v1/chat/completions (TTS) ──
app.post('/api/mimo/v1/chat/completions', express.raw({ type: '*/*', limit: '10mb' }), async (req, res) => {
  try {
    const targetUrl = `${MIMO_API_BASE}/v1/chat/completions`
    const headers = {
      'Content-Type': req.headers['content-type'] || 'application/json',
      'Authorization': `Bearer ${MIMO_API_KEY}`,
    }

    const response = await fetch(targetUrl, {
      method: 'POST',
      headers,
      body: req.body,
    })

    res.status(response.status)
    response.headers.forEach((value, key) => {
      if (!['transfer-encoding', 'connection'].includes(key)) {
        res.set(key, value)
      }
    })

    const body = await response.arrayBuffer()
    res.send(Buffer.from(body))
  } catch (e) {
    console.error('[proxy] TTS proxy error:', e.message)
    res.status(502).json({ error: 'Proxy error', message: e.message })
  }
})

// ── Proxy: /api/mimo/v1/messages → /anthropic/v1/messages (text generation) ──
app.post('/api/mimo/v1/messages', express.raw({ type: '*/*', limit: '5mb' }), async (req, res) => {
  try {
    // Check if it's a streaming request
    let bodyObj
    try { bodyObj = JSON.parse(req.body.toString()) } catch { bodyObj = {} }
    const isStream = bodyObj.stream === true

    const targetUrl = `${MIMO_API_BASE}/anthropic/v1/messages`
    const headers = {
      'Content-Type': req.headers['content-type'] || 'application/json',
      'x-api-key': MIMO_API_KEY,
      'anthropic-version': req.headers['anthropic-version'] || '2023-06-01',
    }

    const response = await fetch(targetUrl, {
      method: 'POST',
      headers,
      body: req.body,
    })

    res.status(response.status)
    response.headers.forEach((value, key) => {
      if (!['transfer-encoding', 'connection'].includes(key)) {
        res.set(key, value)
      }
    })

    if (isStream && response.ok) {
      // Stream SSE directly to client
      const reader = response.body.getReader()
      const decoder = new TextDecoder()

      try {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          res.write(typeof value === 'string' ? value : decoder.decode(value, { stream: true }))
        }
      } finally {
        reader.releaseLock()
        res.end()
      }
    } else {
      const body = await response.arrayBuffer()
      res.send(Buffer.from(body))
    }
  } catch (e) {
    console.error('[proxy] Messages proxy error:', e.message)
    res.status(502).json({ error: 'Proxy error', message: e.message })
  }
})

// ── Comments (in-memory for local dev) ──
const commentsStore = []

app.get('/api/comments', (req, res) => {
  const { productId } = req.query
  let results = commentsStore
  if (productId) results = results.filter(c => c.productId === productId)
  res.json({ comments: results.slice(0, 50) })
})

app.post('/api/comments', express.json(), async (req, res) => {
  try {
    const { nickname, anonymous, content, productId, productName } = req.body || {}
    if (!content || !content.trim()) return res.status(400).json({ error: '评论内容不能为空' })
    if (content.length > 500) return res.status(400).json({ error: '评论内容不能超过500字' })
    if (!productId || !productName) return res.status(400).json({ error: '缺少产品信息' })

    const trimmed = content.trim().replace(/\n{3,}/g, '\n\n')

    // Moderate via MiMo API
    let moderatedContent = trimmed
    let moderated = false
    try {
      const { moderateComment } = await import('../api/_moderate.js')
      const result = await moderateComment(trimmed, MIMO_API_KEY)
      moderatedContent = result.content
      moderated = result.moderated
    } catch (e) {
      console.warn('[comments] moderation import failed, storing original:', e.message)
    }

    const comment = {
      id: crypto.randomUUID(),
      nickname: anonymous ? '匿名用户' : (nickname || '匿名用户').slice(0, 20),
      anonymous: !!anonymous,
      content: moderatedContent,
      productId,
      productName,
      createdAt: Date.now(),
      moderated,
    }
    commentsStore.unshift(comment)
    res.status(201).json({ comment })
  } catch (e) {
    console.error('[comments] POST error:', e.message)
    res.status(500).json({ error: '评论发送失败' })
  }
})

// ── Static files (production) ──
const distPath = resolve(__dirname, '..', 'dist')
if (existsSync(distPath)) {
  app.use(express.static(distPath))
  app.get('{*splat}', (req, res) => {
    res.sendFile(resolve(distPath, 'index.html'))
  })
  console.log(`[proxy] Serving static files from ${distPath}`)
}

// ── Start ──
app.listen(PORT, '0.0.0.0', () => {
  console.log(`[proxy] MiMo API proxy running on http://localhost:${PORT}`)
  console.log(`[proxy] Rate limit: 10 req/s, burst 20`)
  console.log(`[proxy] Target: ${MIMO_API_BASE}`)
  if (existsSync(distPath)) {
    console.log(`[proxy] Production mode: serving frontend + API`)
  } else {
    console.log(`[proxy] Dev mode: API proxy only (use Vite for frontend)`)
  }
})
