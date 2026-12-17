const TOKEN_STORAGE_KEY = 'fixlanka_token'

/** Per-tab session storage so each browser tab can stay signed into a different account. */
export function getAuthToken() {
  return sessionStorage.getItem(TOKEN_STORAGE_KEY)
}

export function setAuthToken(token) {
  localStorage.removeItem(TOKEN_STORAGE_KEY)
  sessionStorage.setItem(TOKEN_STORAGE_KEY, token)
}

export function clearAuthToken() {
  sessionStorage.removeItem(TOKEN_STORAGE_KEY)
}
