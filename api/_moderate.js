// Moderation helper — calls MiMo API to mask sensitive info in comments
const MIMO_API_BASE = 'https://token-plan-cn.xiaomimimo.com'

const MODERATION_PROMPT = `你是内容审核助手。对用户评论执行以下替换操作：
1. 将知名人物的真名（政治人物、企业家、明星等）替换为 xxx
2. 将脏话、粗口、侮辱性词汇（如傻逼、操你妈、草泥马、他妈的、牛逼、卧槽、煞笔等）替换为 xxx
3. 将敏感个人信息（手机号、身份证号、地址等）替换为 xxx
4. 如果评论内容干净无敏感信息，直接返回原文
5. 只返回处理后的评论文本，不要加任何解释`

// Local fallback filter for common vulgar words (in case MiMo API blocks the input)
const VULGAR_RE = /傻[逼比笔逼逼]|煞[逼比笔逼逼]|沙[逼比笔逼逼]|操[你尼拟]?[妈马吗麻玛骂]|草[泥尼拟]?马|牛[逼比笔逼逼]|卧[槽草]|他妈的?|狗[日屎]|王八蛋|混蛋|白痴|智障|脑残|贱[人货]|婊子|妓女|废物|垃圾人?|去死|滚蛋|你妈|nmsl|cnm|sb|tmd|woc/gi

export async function moderateComment(content, mimoApiKey) {
  if (!mimoApiKey) return { content, moderated: false }

  try {
    const response = await fetch(`${MIMO_API_BASE}/anthropic/v1/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': mimoApiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'mimo-v2.5-pro',
        max_tokens: 300,
        temperature: 0.3,
        thinking: { type: 'disabled' },
        system: MODERATION_PROMPT,
        messages: [{ role: 'user', content }],
      }),
    })

    if (!response.ok) {
      console.error('[moderate] API error:', response.status)
      return { content: localFilter(content), moderated: true }
    }

    const data = await response.json()
    const result = data.content?.[0]?.text?.trim() || content

    // If the API itself rejected the content (high risk, etc.), use local filter
    if (data.error || /request was rejected|high risk|blocked|refused/i.test(result)) {
      return { content: localFilter(content), moderated: true }
    }

    // Strip common prefixes the model might add
    const cleaned = result
      .replace(/^(处理后[：:]\s*|审核后[：:]\s*|结果[：:]\s*)/i, '')
      .trim()
    // Also run local filter as a safety net
    return { content: localFilter(cleaned || content), moderated: true }
  } catch (e) {
    console.error('[moderate] error:', e.message)
    return { content: localFilter(content), moderated: true }
  }
}

function localFilter(text) {
  return text.replace(VULGAR_RE, 'xxx')
}
