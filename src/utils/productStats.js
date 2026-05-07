const STORAGE_KEY = 'mimo-product-stats'

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}
  } catch {
    return {}
  }
}

function save(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function recordClick(productId) {
  const data = load()
  data[productId] = (data[productId] || 0) + 1
  save(data)
}

export function getTopProducts(limit = 10) {
  const data = load()
  return Object.entries(data)
    .map(([id, count]) => ({ id, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
}

export function getClickCount(productId) {
  return load()[productId] || 0
}
