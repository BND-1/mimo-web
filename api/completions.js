// /api/mimo/v1/chat/completions → MiMo TTS (OpenAI format)
const MIMO_API_BASE = 'https://token-plan-cn.xiaomimimo.com'
const MIMO_API_KEY = process.env.MIMO_API_KEY

export const config = { api: { bodyParser: { sizeLimit: '10mb' } } }

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    return res.status(204).end()
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  if (!MIMO_API_KEY) return res.status(500).json({ error: 'MIMO_API_KEY not configured' })

  res.setHeader('Access-Control-Allow-Origin', '*')

  try {
    const response = await fetch(`${MIMO_API_BASE}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${MIMO_API_KEY}`,
      },
      body: JSON.stringify(req.body),
    })

    const data = await response.arrayBuffer()
    res.status(response.status).end(Buffer.from(data))
  } catch (e) {
    console.error('[api/completions] error:', e.message)
    res.status(502).json({ error: e.message })
  }
}
