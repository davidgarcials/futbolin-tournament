import { createContext, useContext, useState, useEffect } from 'react'
import { findTeamByEmail } from '../services/teamService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Cargar usuario desde localStorage al montar
    const storedUser = localStorage.getItem('tournament_user')
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser))
      } catch (error) {
        console.error('Error parsing stored user:', error)
        localStorage.removeItem('tournament_user')
      }
    }
    setLoading(false)
  }, [])

  const login = async (email) => {
    const { data: team, error } = await findTeamByEmail(email)
    
    if (error || !team) {
      // Email no encontrado, devolver error
      return { 
        success: false, 
        userType: null,
        error: 'Email no encontrado. Verifica el email o entra como espectador.' 
      }
    }
    
    // Login como jugador
    const playerUser = {
      type: 'player',
      email: email,
      team: team
    }
    setUser(playerUser)
    localStorage.setItem('tournament_user', JSON.stringify(playerUser))
    return { success: true, userType: 'player' }
  }

  const loginAsSpectator = () => {
    const spectatorUser = {
      type: 'spectator',
      email: 'espectador@torneo.com',
      team: null
    }
    setUser(spectatorUser)
    localStorage.setItem('tournament_user', JSON.stringify(spectatorUser))
    return { success: true, userType: 'spectator' }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('tournament_user')
  }

  const isPlayer = user?.type === 'player'
  const isSpectator = user?.type === 'spectator'

  return (
    <AuthContext.Provider value={{ 
      user, 
      login,
      loginAsSpectator, 
      logout, 
      loading,
      isPlayer,
      isSpectator
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider')
  }
  return context
}
