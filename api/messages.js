// /api/mimo/v1/messages → MiMo text generation (Anthropic format)
const MIMO_API_BASE = 'https://token-plan-cn.xiaomimimo.com'
const MIMO_API_KEY = process.env.MIMO_API_KEY

export const config = { api: { bodyParser: { sizeLimit: '5mb' } } }

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, anthropic-version')
    return res.status(204).end()
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  if (!MIMO_API_KEY) return res.status(500).json({ error: 'MIMO_API_KEY not configured' })

  res.setHeader('Access-Control-Allow-Origin', '*')

  try {
    const bodyObj = req.body
    const isStream = bodyObj.stream === true

    const response = await fetch(`${MIMO_API_BASE}/anthropic/v1/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': MIMO_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify(bodyObj),
    })

    res.setHeader('Content-Type', response.headers.get('content-type') || 'application/json')

    if (isStream && response.ok) {
      res.setHeader('Content-Type', 'text/event-stream')
      res.setHeader('Cache-Control', 'no-cache')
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
      const data = await response.arrayBuffer()
      res.status(response.status).end(Buffer.from(data))
    }
  } catch (e) {
    console.error('[api/messages] error:', e.message)
    res.status(502).json({ error: e.message })
  }
}
