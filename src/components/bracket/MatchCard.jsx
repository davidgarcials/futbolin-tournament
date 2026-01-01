import { useState } from 'react'
import { canEditMatch } from '../../services/matchService'
import ScoreModal from '../modals/ScoreModal'

export default function MatchCard({ match, userTeam, userEmail, isPlayer }) {
  const [showModal, setShowModal] = useState(false)

  const canEdit = isPlayer && canEditMatch(match, userTeam?.id)
  const hasResult = match.goles_local !== null && match.goles_visitante !== null
  const isCompleted = hasResult

  const handleClick = () => {
    if (canEdit) {
      setShowModal(true)
    }
  }

  const getRoundName = (ronda) => {
    const names = {
      1: 'Cuartos',
      2: 'Semifinal',
      3: 'Final',
      4: 'Octavos'
    }
    return names[ronda] || `Ronda ${ronda}`
  }

  return (
    <>
      <div
        onClick={handleClick}
        className={`
          card p-4 
          ${canEdit ? 'cursor-pointer hover:border-accent-blue hover:shadow-xl transition-all' : ''}
          ${isCompleted ? 'border-accent-gold' : 'border-dark-border'}
          ${!match.equipo_local_id || !match.equipo_visitante_id ? 'opacity-60' : ''}
        `}
      >
        {/* Round Badge */}
        <div className="text-xs text-gray-400 mb-3 flex items-center justify-between">
          <span>{getRoundName(match.ronda)}</span>
          {canEdit && (
            <span className="bg-accent-blue bg-opacity-20 text-accent-blue px-2 py-1 rounded">
              Click para anotar
            </span>
          )}
        </div>

        {/* Teams */}
        <div className="space-y-2">
          {/* Equipo Local */}
          <div className={`
            flex items-center justify-between p-3 rounded-lg
            ${isCompleted && match.ganador_id === match.equipo_local_id 
              ? 'bg-accent-gold bg-opacity-20 border border-accent-gold' 
              : 'bg-dark-bg'}
          `}>
            <div className="flex-1">
              <p className={`font-semibold ${
                isCompleted && match.ganador_id === match.equipo_local_id 
                  ? 'text-accent-gold' 
                  : 'text-white'
              }`}>
                {match.equipo_local?.nombre_equipo || 'TBD'}
              </p>
            </div>
            <div className={`
              text-2xl font-bold ml-3 w-10 text-center
              ${isCompleted && match.ganador_id === match.equipo_local_id 
                ? 'text-accent-gold' 
                : 'text-gray-400'}
            `}>
              {hasResult ? match.goles_local : '-'}
            </div>
          </div>

          {/* Equipo Visitante */}
          <div className={`
            flex items-center justify-between p-3 rounded-lg
            ${isCompleted && match.ganador_id === match.equipo_visitante_id 
              ? 'bg-accent-gold bg-opacity-20 border border-accent-gold' 
              : 'bg-dark-bg'}
          `}>
            <div className="flex-1">
              <p className={`font-semibold ${
                isCompleted && match.ganador_id === match.equipo_visitante_id 
                  ? 'text-accent-gold' 
                  : 'text-white'
              }`}>
                {match.equipo_visitante?.nombre_equipo || 'TBD'}
              </p>
            </div>
            <div className={`
              text-2xl font-bold ml-3 w-10 text-center
              ${isCompleted && match.ganador_id === match.equipo_visitante_id 
                ? 'text-accent-gold' 
                : 'text-gray-400'}
            `}>
              {hasResult ? match.goles_visitante : '-'}
            </div>
          </div>
        </div>

        {/* Winner Badge */}
        {isCompleted && (
          <div className="mt-3 text-center">
            <span className="inline-block bg-gradient-to-r from-accent-gold to-accent-blue text-white text-xs font-semibold px-3 py-1 rounded-full">
              🏆 {match.ganador?.nombre_equipo}
            </span>
          </div>
        )}

        {/* Updated by */}
        {isCompleted && match.actualizado_por_email && (
          <div className="mt-2 text-xs text-gray-500 text-center">
            Anotado por: {match.actualizado_por_email}
          </div>
        )}
      </div>

      {/* Score Modal */}
      {showModal && (
        <ScoreModal
          match={match}
          userEmail={userEmail}
          onClose={() => setShowModal(false)}
          onSuccess={() => {
            // El hook useMatches se actualizará automáticamente con Realtime
          }}
        />
      )}
    </>
  )
}
