import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'

export default function LoginScreen() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { login, loginAsSpectator } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    
    if (!email.trim()) {
      setError('Por favor, ingresa tu email')
      return
    }

    if (!email.includes('@')) {
      setError('Por favor, ingresa un email válido')
      return
    }

    setLoading(true)
    
    try {
      const result = await login(email.toLowerCase().trim())
      
      if (!result.success) {
        setError(result.error || 'Error al iniciar sesión')
      }
    } catch (err) {
      setError('Error al iniciar sesión. Por favor, intenta de nuevo.')
      console.error('Login error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSpectatorLogin = () => {
    loginAsSpectator()
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-dark-bg via-dark-card to-dark-bg p-4">
      <div className="card max-w-md w-full space-y-8 animate-glow">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 mb-4 rounded-full bg-gradient-to-r from-accent-blue to-accent-purple">
            <span className="text-4xl">⚽</span>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-accent-gold to-accent-blue bg-clip-text text-transparent">
            Torneo de Futbolín
          </h1>
          <p className="mt-2 text-lg text-gray-300">Nochevieja 2024</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
              Email del jugador
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              placeholder="tu@email.com"
              disabled={loading}
            />
            <p className="mt-2 text-xs text-gray-400">
              Ingresa el email con el que estás registrado en el torneo
            </p>
          </div>

          {error && (
            <div className="bg-red-500 bg-opacity-20 border border-red-500 text-red-200 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Verificando...
              </span>
            ) : (
              'Entrar como Jugador'
            )}
          </button>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-dark-border"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-dark-card text-gray-400">o</span>
            </div>
          </div>

          {/* Spectator Button */}
          <button
            type="button"
            onClick={handleSpectatorLogin}
            disabled={loading}
            className="w-full btn-secondary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            <span>Entrar como Espectador</span>
          </button>

          <div className="text-center text-sm text-gray-400 space-y-2">
            <p>
              🎮 Como <span className="text-accent-gold font-semibold">Jugador</span>, podrás anotar los resultados de tus partidos.
            </p>
            <p>
              👁️ Como <span className="text-accent-blue font-semibold">Espectador</span>, solo verás el torneo en tiempo real.
            </p>
          </div>
        </form>

        {/* Footer */}
        <div className="text-center text-xs text-gray-500">
          <p>🎉 ¡Feliz Año Nuevo! 🎉</p>
        </div>
      </div>
    </div>
  )
}
