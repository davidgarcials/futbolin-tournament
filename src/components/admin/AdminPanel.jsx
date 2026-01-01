import { useState } from 'react'
import { useMatches } from '../../hooks/useMatches'
import { resetMatch, updateMatchResult, resetAllMatches } from '../../services/matchService'
import Loading from '../ui/Loading'

export default function AdminPanel() {
  const { matches, loading, refetch } = useMatches()
  const [editingMatch, setEditingMatch] = useState(null)
  const [golesLocal, setGolesLocal] = useState(0)
  const [golesVisitante, setGolesVisitante] = useState(0)
  const [resetting, setResetting] = useState(null)
  const [saving, setSaving] = useState(false)
  const [resettingAll, setResettingAll] = useState(false)

  const handleReset = async (matchId) => {
    if (!confirm('¿Estás seguro de resetear este partido?')) return
    
    setResetting(matchId)
    const result = await resetMatch(matchId)
    
    if (result.success) {
      await refetch()
    } else {
      alert('Error al resetear el partido')
    }
    
    setResetting(null)
  }

  const handleEdit = (match) => {
    setEditingMatch(match)
    setGolesLocal(match.goles_local ?? 0)
    setGolesVisitante(match.goles_visitante ?? 0)
  }

  const handleSave = async () => {
    if (golesLocal === golesVisitante) {
      alert('No puede haber empates')
      return
    }

    setSaving(true)
    
    const result = await updateMatchResult(
      editingMatch.id,
      golesLocal,
      golesVisitante,
      editingMatch.equipo_local_id,
      editingMatch.equipo_visitante_id,
      'admin'
    )

    if (result.success) {
      setEditingMatch(null)
      await refetch()
    } else {
      alert('Error al guardar el resultado')
    }
    
    setSaving(false)
  }

  const handleResetAll = async () => {
    if (!confirm('⚠️ ¿Estás seguro de reiniciar TODO el torneo?\n\nEsto eliminará todos los resultados y devolverá el torneo a su estado inicial.\n\nLos cuartos de final mantendrán sus equipos, pero las semifinales y final quedarán vacías.\n\nEsta acción NO se puede deshacer.')) {
      return
    }
    
    setResettingAll(true)
    const result = await resetAllMatches()
    
    if (result.success) {
      alert('✅ Torneo reiniciado correctamente')
      await refetch()
    } else {
      alert('❌ Error al reiniciar el torneo. Por favor, intenta de nuevo.')
    }
    
    setResettingAll(false)
  }

  if (loading) {
    return <Loading />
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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Panel de Administración</h2>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleResetAll}
            disabled={resettingAll}
            className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {resettingAll ? (
              <>
                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Reiniciando...</span>
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span>Reiniciar Torneo</span>
              </>
            )}
          </button>
          <button onClick={refetch} className="btn-secondary">
            Recargar
          </button>
        </div>
      </div>

      {/* Matches Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-dark-bg">
              <tr className="text-left text-sm text-gray-400">
                <th className="p-4">Ronda</th>
                <th className="p-4">Equipo Local</th>
                <th className="p-4">Goles</th>
                <th className="p-4">Equipo Visitante</th>
                <th className="p-4">Goles</th>
                <th className="p-4">Ganador</th>
                <th className="p-4">Actualizado por</th>
                <th className="p-4">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-border">
              {matches.map(match => (
                <tr key={match.id} className="hover:bg-dark-bg transition-colors">
                  <td className="p-4">
                    <span className="text-sm font-semibold text-accent-blue">
                      {getRoundName(match.ronda)}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={match.ganador_id === match.equipo_local_id ? 'text-accent-gold font-semibold' : ''}>
                      {match.equipo_local?.nombre_equipo || 'TBD'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="text-xl font-bold">
                      {match.goles_local ?? '-'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={match.ganador_id === match.equipo_visitante_id ? 'text-accent-gold font-semibold' : ''}>
                      {match.equipo_visitante?.nombre_equipo || 'TBD'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="text-xl font-bold">
                      {match.goles_visitante ?? '-'}
                    </span>
                  </td>
                  <td className="p-4">
                    {match.ganador?.nombre_equipo ? (
                      <span className="text-accent-gold">
                        🏆 {match.ganador.nombre_equipo}
                      </span>
                    ) : (
                      <span className="text-gray-500">-</span>
                    )}
                  </td>
                  <td className="p-4">
                    <span className="text-xs text-gray-400">
                      {match.actualizado_por_email || '-'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(match)}
                        className="text-accent-blue hover:text-accent-gold transition-colors text-sm font-semibold"
                      >
                        Editar
                      </button>
                      {(match.goles_local !== null || match.goles_visitante !== null) && (
                        <button
                          onClick={() => handleReset(match.id)}
                          disabled={resetting === match.id}
                          className="text-red-400 hover:text-red-300 transition-colors text-sm font-semibold disabled:opacity-50"
                        >
                          {resetting === match.id ? 'Reseteando...' : 'Reset'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editingMatch && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="card max-w-lg w-full">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-accent-gold">Editar Partido</h3>
              <button
                onClick={() => setEditingMatch(null)}
                className="text-gray-400 hover:text-white"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">
                    {editingMatch.equipo_local?.nombre_equipo || 'TBD'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={golesLocal}
                    onChange={(e) => setGolesLocal(parseInt(e.target.value) || 0)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">
                    {editingMatch.equipo_visitante?.nombre_equipo || 'TBD'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={golesVisitante}
                    onChange={(e) => setGolesVisitante(parseInt(e.target.value) || 0)}
                    className="input-field"
                  />
                </div>
              </div>

              {golesLocal !== golesVisitante && (
                <div className="text-center p-3 bg-dark-bg rounded-lg">
                  <p className="text-sm text-gray-400">Ganador</p>
                  <p className="text-lg font-bold text-accent-gold">
                    {golesLocal > golesVisitante 
                      ? editingMatch.equipo_local?.nombre_equipo 
                      : editingMatch.equipo_visitante?.nombre_equipo}
                  </p>
                </div>
              )}

              <div className="flex space-x-3">
                <button
                  onClick={() => setEditingMatch(null)}
                  className="flex-1 btn-secondary"
                  disabled={saving}
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSave}
                  className="flex-1 btn-primary"
                  disabled={saving || golesLocal === golesVisitante}
                >
                  {saving ? 'Guardando...' : 'Guardar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
