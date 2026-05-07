const STORAGE_KEY = 'mimo-roast-votes'
const VOTED_KEY = 'mimo-roast-voted'

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}
  } catch {
    return {}
  }
}

function loadVoted() {
  try {
    return JSON.parse(localStorage.getItem(VOTED_KEY)) || {}
  } catch {
    return {}
  }
}

function save(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

function saveVoted(data) {
  localStorage.setItem(VOTED_KEY, JSON.stringify(data))
}

export function vote(productId, mode) {
  const voted = loadVoted()
  const voteKey = `${productId}:${mode}`
  if (voted[voteKey]) return { voted: true, count: getVoteCount(productId, mode) }

  const data = load()
  if (!data[productId]) data[productId] = {}
  data[productId][mode] = (data[productId][mode] || 0) + 1
  save(data)

  voted[voteKey] = true
  saveVoted(voted)

  return { voted: false, count: data[productId][mode] }
}

export function getVoteCount(productId, mode) {
  return load()[productId]?.[mode] || 0
}

export function hasVoted(productId, mode) {
  return !!loadVoted()[`${productId}:${mode}`]
}
