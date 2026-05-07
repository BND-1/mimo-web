import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readFileSync, existsSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

// ── Load .env ──
const envPath = resolve(__dirname, '.env')
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, 'utf-8').split('\n')) {
    const t = line.trim()
    if (!t || t.startsWith('#')) continue
    const eq = t.indexOf('=')
    if (eq < 0) continue
    const k = t.slice(0, eq).trim()
    const v = t.slice(eq + 1).trim()
    if (!process.env[k]) process.env[k] = v
  }
}

const MIMO_API_BASE = 'https://token-plan-cn.xiaomimimo.com'
const MIMO_API_KEY = process.env.MIMO_API_KEY

if (!MIMO_API_KEY) {
  console.error('[vite] ERROR: MIMO_API_KEY not set in .env')
  process.exit(1)
}

// ── Token Bucket Rate Limiter ──
class TokenBucket {
  constructor(rate, burst) {
    this.rate = rate
    this.burst = burst
    this.tokens = burst
    this.lastRefill = Date.now()
  }
  refill() {
    const now = Date.now()
    this.tokens = Math.min(this.burst, this.tokens + ((now - this.lastRefill) / 1000) * this.rate)
    this.lastRefill = now
  }
  consume() {
    this.refill()
    if (this.tokens >= 1) { this.tokens -= 1; return true }
    return false
  }
  retryAfterMs() {
    this.refill()
    return Math.ceil(((1 - this.tokens) / this.rate) * 1000)
  }
}

const limiter = new TokenBucket(10, 20)

// ── Proxy plugin ──
function mimoProxyPlugin() {
  return {
    name: 'mimo-proxy',
    configureServer(server) {
      server.middlewares.use('/api/mimo', (req, res, next) => {
        // Rate limit
        if (!limiter.consume()) {
          const retryAfter = limiter.retryAfterMs()
          console.warn(`[mimo] 429 rate limited — retry after ${retryAfter}ms`)
          res.setHeader('Retry-After', String(Math.ceil(retryAfter / 1000)))
          res.writeHead(429, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: 'Rate limit exceeded', retryAfter }))
          return
        }

        // CORS
        res.setHeader('Access-Control-Allow-Origin', '*')
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-api-key, Authorization, anthropic-version')
        if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return }

        // Only handle POST
        if (req.method !== 'POST') return next()

        const start = Date.now()
        const chunks = []
        req.on('data', c => chunks.push(c))
        req.on('end', async () => {
          const body = Buffer.concat(chunks)

          // Determine target URL and inject headers
          let targetUrl, headers
          if (req.url === '/v1/chat/completions') {
            // TTS
            targetUrl = `${MIMO_API_BASE}/v1/chat/completions`
            headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${MIMO_API_KEY}` }
          } else {
            // Text generation (Anthropic format)
            targetUrl = `${MIMO_API_BASE}/anthropic${req.url}`
            headers = { 'Content-Type': 'application/json', 'x-api-key': MIMO_API_KEY, 'anthropic-version': '2023-06-01' }
          }

          try {
            let bodyObj
            try { bodyObj = JSON.parse(body.toString()) } catch { bodyObj = {} }
            const isStream = bodyObj.stream === true

            const response = await fetch(targetUrl, { method: 'POST', headers, body })

            const ms = Date.now() - start
            console.log(`[mimo] ${req.url} → ${response.status} (${ms}ms)`)

            res.writeHead(response.status, { 'Content-Type': response.headers.get('content-type') || 'application/json' })

            if (isStream && response.ok) {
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
              const buf = await response.arrayBuffer()
              res.end(Buffer.from(buf))
            }
          } catch (e) {
            console.error(`[mimo] proxy error:`, e.message)
            res.writeHead(502, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: 'Proxy error', message: e.message }))
          }
        })
      })
    }
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), mimoProxyPlugin()],
  server: {
    host: '0.0.0.0',
    port: 4000,
    allowedHosts: ['yangsir1.dpdns.org'],
  },
})
