import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { requestToken } from '../services/api.ts'
import { useAuth } from '../context/AuthContext.tsx'

export function LoginPage() {
  const navigate = useNavigate()
  const { token, login } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (token) {
      navigate('/browse', { replace: true })
    }
  }, [token, navigate])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setIsLoading(true)

    const controller = new AbortController()

    try {
      const authToken = await requestToken(
        username.trim(),
        password.trim(),
        controller.signal,
      )
      login(authToken)
      navigate('/browse', { replace: true })
    } catch (cause) {
      if (controller.signal.aborted) {
        return
      }

      const message =
        cause instanceof Error
          ? cause.message
          : 'Unable to reach the Movies API.'
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="page page--centered">
      <div className="card login-card">
        <header className="card__header">
          <h1 className="card__title">Movie Explorer</h1>
          <p className="card__subtitle">
            Use any username and password to request an API token.
          </p>
        </header>

        <form className="form" onSubmit={handleSubmit}>
          <label className="form__label">
            <span>Username</span>
            <input
              className="input"
              autoComplete="username"
              onChange={(event) => setUsername(event.target.value)}
              required
              type="text"
              value={username}
            />
          </label>
          <label className="form__label">
            <span>Password</span>
            <input
              className="input"
              autoComplete="current-password"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>

          {error ? <p className="form__error">{error}</p> : null}

          <button
            className="button button--primary"
            disabled={isLoading}
            type="submit"
          >
            {isLoading ? 'Requesting token…' : 'Sign in'}
          </button>
        </form>
      </div>
    </main>
  )
}
