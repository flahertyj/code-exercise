import { renderHook, act } from '@testing-library/react'
import { type ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider, useAuth } from './AuthContext.tsx'
import { persistToken, readStoredToken } from './authStorage.ts'

const STORAGE_KEY = 'movie-ui-auth-token'

function withProvider({ children }: { children: ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>
}

beforeEach(() => {
  window.localStorage.clear()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('authStorage helpers (pure, window injected)', () => {
  it('reads tokens from localStorage when available', () => {
    const getItem = vi.fn().mockReturnValue('cached')
    const mockWindow = { localStorage: { getItem } } as unknown as Window

    expect(readStoredToken(mockWindow)).toBe('cached')
    expect(getItem).toHaveBeenCalledWith(STORAGE_KEY)
  })

  it('returns null when executed without a browser window', () => {
    expect(readStoredToken(undefined)).toBeNull()
  })

  it('persists tokens to localStorage', () => {
    const setItem = vi.fn()
    const removeItem = vi.fn()
    const mockWindow = {
      localStorage: { setItem, removeItem },
    } as unknown as Window

    persistToken('new-token', mockWindow)
    expect(setItem).toHaveBeenCalledWith(STORAGE_KEY, 'new-token')

    persistToken(null, mockWindow)
    expect(removeItem).toHaveBeenCalledWith(STORAGE_KEY)
  })

  it('safely ignores persistence when window is unavailable', () => {
    expect(() => persistToken('token', undefined)).not.toThrow()
  })

  it('warns when reading from localStorage throws', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const getItemSpy = vi
      .spyOn(window.localStorage, 'getItem')
      .mockImplementation(() => {
        throw new Error('boom')
      })

    try {
      expect(readStoredToken()).toBeNull()
      expect(warnSpy).toHaveBeenCalledWith(
        'Unable to access localStorage',
        expect.any(Error),
      )
    } finally {
      getItemSpy.mockRestore()
    }
  })

  it('warns when writing to localStorage throws', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const setItemSpy = vi
      .spyOn(window.localStorage, 'setItem')
      .mockImplementation(() => {
        throw new Error('persist failure')
      })

    try {
      persistToken('token')
      expect(warnSpy).toHaveBeenCalledWith(
        'Unable to persist auth token',
        expect.any(Error),
      )
    } finally {
      setItemSpy.mockRestore()
    }
  })
})

describe('AuthProvider + useAuth', () => {
  it('provides the initial token from localStorage', () => {
    window.localStorage.setItem(STORAGE_KEY, 'stored-token')

    const { result } = renderHook(() => useAuth(), { wrapper: withProvider })

    expect(result.current.token).toBe('stored-token')
  })

  it('stores new tokens via login()', () => {
    const { result } = renderHook(() => useAuth(), { wrapper: withProvider })

    act(() => {
      result.current.login('fresh-token')
    })

    expect(result.current.token).toBe('fresh-token')
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe('fresh-token')
  })

  it('clears tokens via logout()', () => {
    window.localStorage.setItem(STORAGE_KEY, 'existing')

    const { result } = renderHook(() => useAuth(), { wrapper: withProvider })

    act(() => {
      result.current.logout()
    })

    expect(result.current.token).toBeNull()
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull()
  })

  it('throws when used outside of the provider', () => {
    expect(() => renderHook(() => useAuth())).toThrowError(
      /useAuth must be used within an AuthProvider/,
    )
  })
})
