import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Pill, Mail, Lock, Loader } from 'lucide-react'
import './Login.css'

const PharmacistLogin = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const result = await login(email, password)
      if (result.success) {
        const user = JSON.parse(localStorage.getItem('user') || '{}')
        
        if (user.role === 'Pharmacist') {
          navigate('/pharmacy-dashboard')
        } else {
          setError('Access denied. Pharmacist role required.')
        }
      } else {
        setError(result.message || 'Login failed. Please try again.')
      }
    } catch (err) {
      console.error('Login error:', err)
      setError(err.message || 'An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-card">
          <div className="portal-switcher">
            <Link to="/login" className="portal-tab">Staff & Admin</Link>
            <Link to="/patient-login" className="portal-tab">Patient Portal</Link>
            <Link to="/pharmacy-login" className="portal-tab active">Pharmacy</Link>
          </div>

          <div className="login-header">
            <div className="hms-brand-badge pharmacy">
              <Pill size={30} strokeWidth={2.2} />
            </div>
            <h1>Pharmacy Module</h1>
            <p>Sign in to manage prescriptions, inventory, and billing</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email">
                <Mail size={18} />
                Email Address
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="pharmacist@hospital.com"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">
                <Lock size={18} />
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>

            <button type="submit" className="btn-login" disabled={loading}>
              {loading ? (
                <>
                  <Loader size={18} className="spinner" />
                  Logging in...
                </>
              ) : (
                <>
                  <Pill size={18} />
                  Login to Pharmacy
                </>
              )}
            </button>
          </form>

          <div className="login-footer" style={{ textAlign: 'center', marginTop: '20px' }}>
            <Link
              to="/login"
              style={{
                color: '#2563eb',
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: '0.95rem'
              }}
            >
              ← Back to Main Login
            </Link>
            <p style={{ marginBlockStart: '14px', marginBlockEnd: 0, fontSize: '0.78rem', color: '#94a3b8', letterSpacing: '0.02em' }}>
              Engineered by <strong style={{ color: '#64748b' }}>ABSS Nexus Technologies</strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PharmacistLogin
