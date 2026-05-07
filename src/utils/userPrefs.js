const STORAGE_KEY = 'mimo-roast-user-prefs'

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}
  } catch { return {} }
}

function save(prefs) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs)) } catch {}
}

export function getNickname() { return load().nickname || '' }
export function setNickname(name) { const p = load(); p.nickname = name; save(p) }
export function isAnonymous() { return load().anonymous ?? true }
export function setAnonymous(val) { const p = load(); p.anonymous = val; save(p) }
