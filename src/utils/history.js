const STORAGE_KEY = 'mimo-roast-history'
const MAX_ITEMS = 50

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
  } catch {
    return []
  }
}

function save(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

export function addHistory(item) {
  const items = load()
  items.unshift({ ...item, id: Date.now() })
  if (items.length > MAX_ITEMS) items.length = MAX_ITEMS
  save(items)
}

export function getHistory() {
  return load()
}

export function clearHistory() {
  localStorage.removeItem(STORAGE_KEY)
}
