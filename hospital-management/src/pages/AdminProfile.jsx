import React, { useState } from 'react'
import { ShieldCheck, KeyRound, Save, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import '../styles/adminShared.css'

const AdminProfile = () => {
  const { user } = useAuth()
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || ''
  })
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const showNotice = (type, message) => {
    setFeedback({ type, message })
    setTimeout(() => setFeedback(null), 4000)
  }

  const handleProfileUpdate = async (e) => {
    e.preventDefault()
    setSavingProfile(true)
    try {
      const res = await api.put('/auth/profile', profileForm)
      if (res.data?.success) {
        const updated = { ...user, ...profileForm }
        localStorage.setItem('user', JSON.stringify(updated))
        showNotice('success', 'Profile updated successfully')
      }
    } catch (error) {
      showNotice('error', error.response?.data?.message || 'Failed to update profile')
    } finally {
      setSavingProfile(false)
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      return showNotice('error', 'New passwords do not match')
    }
    setSavingPassword(true)
    try {
      const res = await api.put('/auth/change-password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      })
      if (res.data?.success) {
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
        showNotice('success', 'Password changed successfully')
      }
    } catch (error) {
      showNotice('error', error.response?.data?.message || 'Failed to change password')
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            inlineSize: 56, blockSize: 56, borderRadius: '50%',
            background: '#2563eb', color: 'white', display: 'flex',
            alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', fontWeight: 700
          }}>
            {user?.name?.charAt(0)?.toUpperCase() || 'A'}
          </div>
          <div>
            <h1>{user?.name || 'Admin Profile'}</h1>
            <p>{user?.email} · <span className="admin-badge blue">{user?.role || 'Admin'}</span></p>
          </div>
        </div>
      </div>

      {feedback && (
        <div className={`admin-banner ${feedback.type}`}>
          <span>{feedback.message}</span>
          <button onClick={() => setFeedback(null)}><X size={16} /></button>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.25rem' }}>
        <div className="admin-card">
          <div className="admin-modal-header">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldCheck size={18} /> Account Details
            </h2>
          </div>
          <form onSubmit={handleProfileUpdate} className="admin-modal-body">
            <div className="admin-field">
              <label>Full Name</label>
              <input
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Email Address</label>
              <input
                type="email"
                required
                value={profileForm.email}
                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Phone Number</label>
              <input
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                placeholder="Enter phone number"
              />
            </div>
            <button type="submit" className="admin-btn-primary" disabled={savingProfile} style={{ alignSelf: 'flex-start' }}>
              <Save size={16} /> {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </div>

        <div className="admin-card">
          <div className="admin-modal-header">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <KeyRound size={18} /> Change Password
            </h2>
          </div>
          <form onSubmit={handlePasswordChange} className="admin-modal-body">
            <div className="admin-field">
              <label>Current Password</label>
              <input
                type="password"
                required
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Confirm New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
              />
            </div>
            <button type="submit" className="admin-btn-primary" disabled={savingPassword} style={{ alignSelf: 'flex-start' }}>
              <KeyRound size={16} /> {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default AdminProfile
