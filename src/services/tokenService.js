
import api from './api'

class TokenService {
  setToken(token) {
    localStorage.setItem('authToken', token)
  }

  setUser(user) {
    localStorage.setItem('user', JSON.stringify(user))
  }

  setAbilities(abilities) {
    localStorage.setItem('abilities', JSON.stringify(abilities || []))
  }

  getToken() {
    return localStorage.getItem('authToken')
  }

  getUser() {
    try {
      return JSON.parse(localStorage.getItem('user')) || null
    } catch {
      return null
    }
  }

  removeToken() {
    localStorage.removeItem('authToken')
    localStorage.removeItem('user')
    localStorage.removeItem('abilities')
  }

  isAuthenticated() {
    return !!this.getToken()
  }

  hasRole(roles) {
    const userRoles = this.getUser()?.roles || []
    const requiredRoles = Array.isArray(roles) ? roles : [roles]

    return requiredRoles.some(role =>
      userRoles.some(userRole =>
        userRole.toLowerCase() === role.toLowerCase()
      )
    )
  }

  async loadUserInfo() {
    try {
      const response = await api.get('auth/me')

      if (response.data.user) {
        this.setUser(response.data.user)
        return response.data.user
      }

      return null
    } catch (error) {
      console.error('Failed to load user information:', error)
      return null
    }
  }
}

export default new TokenService()
