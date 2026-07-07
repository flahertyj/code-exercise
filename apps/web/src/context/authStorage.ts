const STORAGE_KEY = 'movie-ui-auth-token'

type StorageCapableWindow = Pick<Window, 'localStorage'>

function resolveWindow(): StorageCapableWindow | undefined {
  return typeof window === 'undefined' ? undefined : window
}

export function readStoredToken(
  win: StorageCapableWindow | undefined = resolveWindow(),
) {
  if (!win) {
    return null
  }

  try {
    const stored = win.localStorage.getItem(STORAGE_KEY)
    return stored ?? null
  } catch (error) {
    console.warn('Unable to access localStorage', error)
    return null
  }
}

export function persistToken(
  token: string | null,
  win: StorageCapableWindow | undefined = resolveWindow(),
) {
  if (!win) {
    return
  }

  try {
    if (token) {
      win.localStorage.setItem(STORAGE_KEY, token)
    } else {
      win.localStorage.removeItem(STORAGE_KEY)
    }
  } catch (error) {
    console.warn('Unable to persist auth token', error)
  }
}
