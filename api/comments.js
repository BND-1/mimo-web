// Comments API — CRUD with Upstash Redis + AI moderation
import { Redis } from '@upstash/redis'
import { moderateComment } from './_moderate.js'

const redis = new Redis({
  url: process.env.KV_REST_API_URL,
  token: process.env.KV_REST_API_TOKEN,
})

const MIMO_API_KEY = process.env.MIMO_API_KEY
const MAX_COMMENTS = 50
const MAX_CONTENT_LEN = 500
const MAX_NICKNAME_LEN = 20
const RATE_LIMIT = 5 // per minute per IP

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
}

export default async function handler(req, res) {
  cors(res)
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate')
  if (req.method === 'OPTIONS') return res.status(204).end()

  if (req.method === 'POST') return handlePost(req, res)
  if (req.method === 'GET') return handleGet(req, res)

  return res.status(405).json({ error: 'Method not allowed' })
}

async function handlePost(req, res) {
  try {
    const { nickname, anonymous, content, productId, productName } = req.body || {}

    // Validate
    if (!content || typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({ error: '评论内容不能为空' })
    }
    if (content.length > MAX_CONTENT_LEN) {
      return res.status(400).json({ error: `评论内容不能超过${MAX_CONTENT_LEN}字` })
    }
    if (!productId || !productName) {
      return res.status(400).json({ error: '缺少产品信息' })
    }

    const trimmedContent = content.trim().replace(/\n{3,}/g, '\n\n')
    const trimmedNick = (nickname || '匿名用户').slice(0, MAX_NICKNAME_LEN).trim()

    // Rate limit by IP
    const ip = (req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim()
    const minute = Math.floor(Date.now() / 60000)
    const rateKey = `rate:${ip}:${minute}`
    const count = await redis.get(rateKey) || 0
    if (count >= RATE_LIMIT) {
      return res.status(429).json({ error: '评论太频繁，请稍后再试' })
    }
    await redis.set(rateKey, count + 1, { ex: 120 })

    // Moderate
    const { content: moderatedContent, moderated } = await moderateComment(trimmedContent, MIMO_API_KEY)

    // Build comment
    const comment = {
      id: crypto.randomUUID(),
      nickname: anonymous ? '匿名用户' : trimmedNick,
      anonymous: !!anonymous,
      content: moderatedContent,
      productId,
      productName,
      createdAt: Date.now(),
      moderated,
    }

    // Store in KV: per-product sorted set + global sorted set
    const commentJson = JSON.stringify(comment)
    const score = comment.createdAt
    await Promise.all([
      redis.zadd(`comments:product:${productId}`, { score, member: commentJson }),
      redis.zadd('comments:all', { score, member: commentJson }),
    ])

    return res.status(201).json({ comment })
  } catch (e) {
    console.error('[api/comments] POST error:', e.message)
    return res.status(500).json({ error: '评论发送失败' })
  }
}

async function handleGet(req, res) {
  try {
    const { productId, limit } = req.query
    const count = Math.min(parseInt(limit) || MAX_COMMENTS, MAX_COMMENTS)

    let key = 'comments:all'
    if (productId) key = `comments:product:${productId}`

    // ZRANGE REV returns newest first
    const raw = await redis.zrange(key, 0, count - 1, { rev: true })
    const comments = (raw || []).map(item => {
      try { return typeof item === 'string' ? JSON.parse(item) : item }
      catch { return null }
    }).filter(Boolean)

    return res.json({ comments })
  } catch (e) {
    console.error('[api/comments] GET error:', e.message)
    return res.status(500).json({ error: '获取评论失败' })
  }
}
