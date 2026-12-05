import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Phone, Lock, User, Mail, Calendar, Activity } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import './PatientLogin.css'

const PatientLogin = () => {
  const navigate = useNavigate()
  const { login, register } = useAuth()
  const [isLogin, setIsLogin] = useState(true)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    password: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (isLogin) {
        const result = await login(formData.email || formData.phone, formData.password)
        if (result.success) {
          navigate('/patient/dashboard')
        } else {
          setError(result.message || 'Login failed. Please try again.')
        }
      } else {
        const result = await register({
          name: formData.name,
          phone: formData.phone,
          email: formData.email,
          password: formData.password,
          role: 'Patient'
        })
        if (result.success) {
          navigate('/patient/dashboard')
        } else {
          setError(result.message || 'Registration failed. Please try again.')
        }
      }
    } catch (err) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="patient-login-page">
      <div className="patient-login-container">
        <div className="patient-login-card">
          <div className="portal-switcher">
            <Link to="/login" className="portal-tab">Staff & Admin</Link>
            <Link to="/patient-login" className="portal-tab active">Patient Portal</Link>
            <Link to="/pharmacy-login" className="portal-tab">Pharmacy</Link>
          </div>

          <div className="patient-login-header">
            <div className="logo-icon">
              <Calendar size={30} />
            </div>
            <h1>Patient Portal</h1>
            <p>{isLogin ? 'Sign in to view appointments, prescriptions & lab reports' : 'Create your patient account to book appointments'}</p>
          </div>

          {error && (
            <div className="error-message">
              <Activity size={20} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="patient-form">
            {!isLogin && (
              <div className="form-group">
                <User size={20} />
                <input
                  type="text"
                  name="name"
                  placeholder="Full Name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
            )}

            {!isLogin && (
              <div className="form-group">
                <Phone size={20} />
                <input
                  type="tel"
                  name="phone"
                  placeholder="Phone Number"
                  value={formData.phone}
                  onChange={handleInputChange}
                  required
                />
              </div>
            )}

            <div className="form-group">
              <Mail size={20} />
              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <Lock size={20} />
              <input
                type="password"
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleInputChange}
                required
              />
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Please wait...' : (isLogin ? 'Login' : 'Register')}
            </button>
          </form>

          <div className="toggle-mode">
            <p>
              {isLogin ? "Don't have an account?" : "Already have an account?"}
              <button onClick={() => setIsLogin(!isLogin)} className="toggle-btn">
                {isLogin ? ' Register' : ' Login'}
              </button>
            </p>
          </div>

          <div className="back-link">
            <button onClick={() => navigate('/')} className="back-btn">
              ← Back to Home
            </button>
          </div>

          <p style={{ textAlign: 'center', marginBlockStart: '14px', marginBlockEnd: 0, fontSize: '0.78rem', color: '#94a3b8', letterSpacing: '0.02em' }}>
            Engineered by <strong style={{ color: '#64748b' }}>ABSS Nexus Technologies</strong>
          </p>
        </div>
      </div>
    </div>
  )
}

export default PatientLogin
