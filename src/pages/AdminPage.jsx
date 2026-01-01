import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminPanel from '../components/admin/AdminPanel'

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    // Verificar si ya está autenticado en sessionStorage
    const isAuth = sessionStorage.getItem('admin_auth') === 'true'
    setAuthenticated(isAuth)
  }, [])

  const handleLogin = (e) => {
    e.preventDefault()
    setError('')

    const adminPassword = import.meta.env.VITE_ADMIN_PASSWORD || 'admin123'

    if (password === adminPassword) {
      sessionStorage.setItem('admin_auth', 'true')
      setAuthenticated(true)
    } else {
      setError('Contraseña incorrecta')
      setPassword('')
    }
  }

  const handleLogout = () => {
    sessionStorage.removeItem('admin_auth')
    setAuthenticated(false)
    navigate('/')
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-dark-bg via-dark-card to-dark-bg p-4">
        <div className="card max-w-md w-full">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 mb-4 rounded-full bg-gradient-to-r from-red-500 to-orange-500">
              <span className="text-3xl">🔐</span>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">
              Panel de Administración
            </h1>
            <p className="text-gray-400">Ingresa la contraseña para continuar</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Contraseña"
                className="input-field"
                autoFocus
              />
            </div>

            {error && (
              <div className="bg-red-500 bg-opacity-20 border border-red-500 text-red-200 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <button type="submit" className="w-full btn-primary">
              Acceder
            </button>

            <button
              type="button"
              onClick={() => navigate('/')}
              className="w-full btn-secondary"
            >
              Volver al Torneo
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-bg via-dark-card to-dark-bg">
      {/* Header */}
      <header className="bg-dark-card border-b border-dark-border">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="text-3xl">🔐</span>
              <div>
                <h1 className="text-2xl font-bold text-white">Panel de Administración</h1>
                <p className="text-sm text-gray-400">Gestión del Torneo</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => navigate('/')}
                className="btn-secondary"
              >
                Ver Torneo
              </button>
              <button
                onClick={handleLogout}
                className="btn-secondary text-red-400 hover:text-red-300"
              >
                Cerrar Sesión Admin
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <AdminPanel />
      </main>
    </div>
  )
}
