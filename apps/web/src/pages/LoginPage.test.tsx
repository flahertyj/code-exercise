import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { LoginPage } from './LoginPage.tsx'

const mockNavigate = vi.fn()
const mockLogin = vi.fn()
const mockRequestToken = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>(
    'react-router-dom',
  )
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

vi.mock('../context/AuthContext.tsx', () => ({
  useAuth: () => ({
    token: currentAuthState.token,
    login: mockLogin,
  }),
}))

vi.mock('../services/api.ts', () => ({
  requestToken: (...args: unknown[]) => mockRequestToken(...args),
}))

const currentAuthState = {
  token: null as string | null,
}

describe('LoginPage', () => {
  beforeEach(() => {
    currentAuthState.token = null
    mockNavigate.mockReset()
    mockLogin.mockReset()
    mockRequestToken.mockReset()
  })

  it('submits credentials and stores the token on success', async () => {
    mockRequestToken.mockResolvedValue('new-token')
    render(<LoginPage />)

    await userEvent.type(screen.getByLabelText(/username/i), ' demo ')
    await userEvent.type(screen.getByLabelText(/password/i), ' secret ')

    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() => {
      expect(mockRequestToken).toHaveBeenCalledWith('demo', 'secret', expect.any(AbortSignal))
      expect(mockLogin).toHaveBeenCalledWith('new-token')
      expect(mockNavigate).toHaveBeenCalledWith('/browse', { replace: true })
    })
  })

  it('shows an error when the token request fails', async () => {
    mockRequestToken.mockRejectedValue(new Error('Network down'))
    render(<LoginPage />)

    await userEvent.type(screen.getByLabelText(/username/i), 'demo')
    await userEvent.type(screen.getByLabelText(/password/i), 'secret')
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

    expect(await screen.findByText(/network down/i)).toBeInTheDocument()
  })

  it('redirects immediately when already authenticated', () => {
    currentAuthState.token = 'existing'
    render(<LoginPage />)

    expect(mockNavigate).toHaveBeenCalledWith('/browse', { replace: true })
  })

  it('silently ignores aborted token requests', async () => {
    mockRequestToken.mockImplementation((_username, _password, signal) => {
      Object.defineProperty(signal!, 'aborted', {
        configurable: true,
        value: true,
      })
      return Promise.reject(new Error('Aborted'))
    })

    render(<LoginPage />)
    await userEvent.type(screen.getByLabelText(/username/i), 'demo')
    await userEvent.type(screen.getByLabelText(/password/i), 'secret')
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() => {
      expect(screen.queryByText(/aborted/i)).not.toBeInTheDocument()
    })
  })

  it('handles unexpected rejection shapes', async () => {
    mockRequestToken.mockRejectedValue('totally broken')
    render(<LoginPage />)

    await userEvent.type(screen.getByLabelText(/username/i), 'demo')
    await userEvent.type(screen.getByLabelText(/password/i), 'secret')
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

    expect(
      await screen.findByText(/unable to reach the movies api/i),
    ).toBeInTheDocument()
  })
})

