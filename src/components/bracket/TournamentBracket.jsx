import { useAuth } from '../../context/AuthContext'
import { useMatches } from '../../hooks/useMatches'
import MatchCard from './MatchCard'
import Loading from '../ui/Loading'
import ErrorMessage from '../ui/ErrorMessage'

export default function TournamentBracket() {
  const { user, logout, isPlayer, isSpectator } = useAuth()
  const { matches, loading, error, refetch } = useMatches()

  if (loading) {
    return <Loading />
  }

  if (error) {
    return (
      <ErrorMessage 
        message={error} 
        onRetry={refetch}
      />
    )
  }

  // Agrupar partidos por ronda
  const matchesByRound = matches.reduce((acc, match) => {
    if (!acc[match.ronda]) {
      acc[match.ronda] = []
    }
    acc[match.ronda].push(match)
    return acc
  }, {})

  const rounds = Object.keys(matchesByRound).sort((a, b) => Number(a) - Number(b))

  const getRoundName = (ronda) => {
    const roundNumber = Number(ronda)
    const names = {
      1: 'Cuartos de Final',
      2: 'Semifinales',
      3: 'Final',
      4: 'Octavos de Final'
    }
    return names[roundNumber] || `Ronda ${roundNumber}`
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-bg via-dark-card to-dark-bg">
      {/* Header */}
      <header className="bg-dark-card border-b border-dark-border sticky top-0 z-10 backdrop-blur-sm bg-opacity-95">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="text-3xl">⚽</span>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-accent-gold to-accent-blue bg-clip-text text-transparent">
                  Torneo de Futbolín
                </h1>
                <p className="text-sm text-gray-400">Nochevieja 2025/2026</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* User Info */}
              <div className="text-right">
                {isPlayer && (
                  <>
                    <p className="text-sm font-semibold text-accent-gold">
                      {user.team.nombre_equipo}
                    </p>
                    <p className="text-xs text-gray-400">{user.email}</p>
                  </>
                )}
                {isSpectator && (
                  <>
                    <p className="text-sm font-semibold text-accent-blue">Espectador</p>
                    <p className="text-xs text-gray-400">{user.email}</p>
                  </>
                )}
              </div>

              {/* Logout Button */}
              <button
                onClick={logout}
                className="btn-secondary text-sm"
              >
                Salir
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Info Banner */}
        <div className="mb-8 p-6 bg-dark-card border border-dark-border rounded-xl">
          <div className="flex items-start space-x-4">
            <div className="text-4xl">🏆</div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-white mb-2">
                {isPlayer ? '¡Bienvenido al Torneo!' : '¡Bienvenido Espectador!'}
              </h2>
              <p className="text-gray-300">
                {isPlayer 
                  ? 'Puedes registrar los resultados de tus partidos haciendo click en ellos. Los resultados se actualizan en tiempo real para todos.' 
                  : 'Los resultados se actualizan en tiempo real. ¡Disfruta del torneo!'}
              </p>
              {isPlayer && (
                <div className="mt-3 flex items-center space-x-2 text-sm text-accent-gold">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <span>Tus partidos aparecen destacados para que puedas anotarlos</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bracket - Organized by Rounds */}
        <div className="space-y-8">
          {rounds.map(ronda => (
            <div key={ronda} className="space-y-4">
              {/* Round Title */}
              <div className="flex items-center space-x-3">
                <div className="h-1 flex-1 bg-gradient-to-r from-transparent via-accent-blue to-transparent"></div>
                <h2 className="text-2xl font-bold text-white">
                  {getRoundName(ronda)}
                </h2>
                <div className="h-1 flex-1 bg-gradient-to-r from-transparent via-accent-gold to-transparent"></div>
              </div>

              {/* Matches Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {matchesByRound[ronda].map(match => (
                  <MatchCard
                    key={match.id}
                    match={match}
                    userTeam={user?.team}
                    userEmail={user?.email}
                    isPlayer={isPlayer}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {matches.length === 0 && (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🎯</div>
            <h2 className="text-2xl font-bold text-gray-400 mb-2">
              No hay partidos configurados
            </h2>
            <p className="text-gray-500">
              Ejecuta el script SQL para inicializar el torneo.
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="text-center py-8 text-gray-500 text-sm">
        <p>🎉 ¡Feliz Año Nuevo 2025/2026! 🎉</p>
        <p className="mt-2">
          Los resultados se actualizan en tiempo real • 
          {isPlayer && <span className="text-accent-gold"> Equipo: {user.team.nombre_equipo}</span>}
        </p>
      </footer>
    </div>
  )
}
