import { useState } from 'react'
import { updateMatchResult } from '../../services/matchService'
import { celebrateWinner, celebrateScore } from '../../utils/confetti'

export default function ScoreModal({ match, userEmail, onClose, onSuccess }) {
  const [golesLocal, setGolesLocal] = useState(0)
  const [golesVisitante, setGolesVisitante] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // Validar que no sea empate
    if (golesLocal === golesVisitante) {
      setError('No puede haber empates. Debe haber un ganador.')
      return
    }

    // Validar números válidos
    if (golesLocal < 0 || golesVisitante < 0) {
      setError('Los goles no pueden ser negativos.')
      return
    }

    setLoading(true)

    try {
      const result = await updateMatchResult(
        match.id,
        golesLocal,
        golesVisitante,
        match.equipo_local_id,
        match.equipo_visitante_id,
        userEmail
      )

      if (result.success) {
        // Celebrar el resultado
        if (result.isFinal) {
          // Gran celebración para la final
          celebrateWinner()
        } else {
          // Celebración pequeña para otros partidos
          celebrateScore()
        }

        onSuccess && onSuccess()
        onClose()
      } else {
        setError('Error al guardar el resultado. Intenta de nuevo.')
      }
    } catch (err) {
      setError('Error al guardar el resultado. Intenta de nuevo.')
      console.error('Error updating match:', err)
    } finally {
      setLoading(false)
    }
  }

  const incrementGoles = (team) => {
    if (team === 'local') {
      setGolesLocal(prev => prev + 1)
    } else {
      setGolesVisitante(prev => prev + 1)
    }
  }

  const decrementGoles = (team) => {
    if (team === 'local') {
      setGolesLocal(prev => Math.max(0, prev - 1))
    } else {
      setGolesVisitante(prev => Math.max(0, prev - 1))
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
      <div className="card max-w-lg w-full">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-accent-gold">Registrar Resultado</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Score Input */}
          <div className="grid grid-cols-3 gap-4 items-center">
            {/* Equipo Local */}
            <div className="text-center">
              <p className="text-sm text-gray-400 mb-2">Local</p>
              <p className="font-bold text-lg text-accent-blue mb-4">
                {match.equipo_local?.nombre_equipo || 'TBD'}
              </p>
              <div className="flex items-center justify-center space-x-2">
                <button
                  type="button"
                  onClick={() => decrementGoles('local')}
                  className="w-10 h-10 rounded-full bg-dark-bg border border-dark-border hover:border-accent-blue transition-colors flex items-center justify-center"
                  disabled={loading}
                >
                  −
                </button>
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-accent-blue to-accent-purple flex items-center justify-center">
                  <span className="text-3xl font-bold">{golesLocal}</span>
                </div>
                <button
                  type="button"
                  onClick={() => incrementGoles('local')}
                  className="w-10 h-10 rounded-full bg-dark-bg border border-dark-border hover:border-accent-blue transition-colors flex items-center justify-center"
                  disabled={loading}
                >
                  +
                </button>
              </div>
            </div>

            {/* VS */}
            <div className="text-center">
              <div className="text-4xl font-bold text-gray-600">VS</div>
            </div>

            {/* Equipo Visitante */}
            <div className="text-center">
              <p className="text-sm text-gray-400 mb-2">Visitante</p>
              <p className="font-bold text-lg text-accent-gold mb-4">
                {match.equipo_visitante?.nombre_equipo || 'TBD'}
              </p>
              <div className="flex items-center justify-center space-x-2">
                <button
                  type="button"
                  onClick={() => decrementGoles('visitante')}
                  className="w-10 h-10 rounded-full bg-dark-bg border border-dark-border hover:border-accent-gold transition-colors flex items-center justify-center"
                  disabled={loading}
                >
                  −
                </button>
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-accent-gold to-accent-purple flex items-center justify-center">
                  <span className="text-3xl font-bold">{golesVisitante}</span>
                </div>
                <button
                  type="button"
                  onClick={() => incrementGoles('visitante')}
                  className="w-10 h-10 rounded-full bg-dark-bg border border-dark-border hover:border-accent-gold transition-colors flex items-center justify-center"
                  disabled={loading}
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Winner Preview */}
          {golesLocal !== golesVisitante && (
            <div className="text-center p-4 bg-dark-bg rounded-lg border border-accent-gold">
              <p className="text-sm text-gray-400 mb-1">Ganador</p>
              <p className="text-xl font-bold text-accent-gold">
                {golesLocal > golesVisitante 
                  ? match.equipo_local?.nombre_equipo 
                  : match.equipo_visitante?.nombre_equipo}
              </p>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-500 bg-opacity-20 border border-red-500 text-red-200 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 btn-secondary"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 btn-primary disabled:opacity-50"
              disabled={loading || golesLocal === golesVisitante}
            >
              {loading ? 'Guardando...' : 'Guardar Resultado'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
