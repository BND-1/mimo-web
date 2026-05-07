const STORAGE_KEY = 'mimo-roast-likes'

function hashText(text) {
  let h = 0
  for (let i = 0; i < text.length; i++) {
    h = ((h << 5) - h + text.charCodeAt(i)) | 0
  }
  return String(h)
}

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

export function toggleLike(text) {
  const key = hashText(text)
  const data = load()
  if (data[key]) {
    delete data[key]
    save(data)
    return false
  }
  data[key] = true
  save(data)
  return true
}

export function isLiked(text) {
  return !!load()[hashText(text)]
}
