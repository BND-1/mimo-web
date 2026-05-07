export function generateShareCard(product, roastText) {
  // Create a canvas element for generating share cards
  const canvas = document.createElement('canvas')
  canvas.width = 800
  canvas.height = 600
  const ctx = canvas.getContext('2d')

  // Background
  const gradient = ctx.createLinearGradient(0, 0, 800, 600)
  gradient.addColorStop(0, '#0f0f1a')
  gradient.addColorStop(1, '#1a1a2e')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 800, 600)

  // Header
  ctx.fillStyle = '#FF6900'
  ctx.font = 'bold 36px sans-serif'
  ctx.fillText('MiMo 吐槽宇宙', 40, 60)

  ctx.fillStyle = '#888'
  ctx.font = '18px sans-serif'
  ctx.fillText('用小米给的 100 万亿 Token 吐槽小米', 40, 90)

  // Product info
  ctx.fillStyle = '#fff'
  ctx.font = 'bold 28px sans-serif'
  ctx.fillText(`${product.icon} ${product.name}`, 40, 160)

  ctx.fillStyle = '#666'
  ctx.font = '16px sans-serif'
  ctx.fillText(product.category, 40, 190)

  // Roast text (wrapped)
  ctx.fillStyle = '#f5f5f7'
  ctx.font = '22px sans-serif'
  const words = roastText.split('')
  let line = ''
  let y = 260
  const maxWidth = 720
  const lineHeight = 32

  for (const char of words) {
    const testLine = line + char
    const metrics = ctx.measureText(testLine)
    if (metrics.width > maxWidth) {
      ctx.fillText(line, 40, y)
      line = char
      y += lineHeight
    } else {
      line = testLine
    }
  }
  ctx.fillText(line, 40, y)

  // Footer
  ctx.fillStyle = '#444'
  ctx.font = '14px sans-serif'
  ctx.fillText('Powered by MiMo V2.5 · 100T Token 计划 · MAX 档', 40, 560)

  return canvas.toDataURL('image/png')
}

export function shareToWeibo(text, url) {
  const shareUrl = `https://service.weibo.com/share/share.php?title=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`
  window.open(shareUrl, '_blank')
}

export function shareToWechat(text) {
  // Wechat share requires JS-SDK, this is a placeholder
  if (navigator.share) {
    navigator.share({ title: 'MiMo 吐槽宇宙', text, url: window.location.href })
  } else {
    // Fallback: copy to clipboard
    navigator.clipboard.writeText(text + ' ' + window.location.href)
    alert('链接已复制到剪贴板，请在微信中粘贴分享')
  }
}
