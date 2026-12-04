import React, { useState, useEffect, useCallback } from 'react'
import { Bell, Send, RefreshCw, X, Megaphone } from 'lucide-react'
import { adminApi } from '../services/adminApi'
import '../styles/adminShared.css'

const AdminNotifications = () => {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ title: '', message: '', type: 'info', targetRole: 'All' })
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const showNotice = (type, message) => {
    setFeedback({ type, message })
    setTimeout(() => setFeedback(null), 4000)
  }

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true)
      const response = await adminApi.getNotifications()
      if (response.data?.success) {
        setNotifications(Array.isArray(response.data.data) ? response.data.data : [])
      }
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchNotifications()
  }, [fetchNotifications])

  const handleSend = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await adminApi.createNotification(form)
      showNotice('success', 'Notification broadcast sent')
      setForm({ title: '', message: '', type: 'info', targetRole: 'All' })
      setShowModal(false)
      fetchNotifications()
    } catch (error) {
      showNotice('error', error.response?.data?.message || 'Failed to send notification')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="admin-empty">Loading notifications...</div>

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Notifications & Broadcasts</h1>
          <p>System alerts and hospital-wide announcements for staff and patients</p>
        </div>
        <div className="admin-header-actions">
          <button className="admin-btn-secondary" onClick={fetchNotifications}>
            <RefreshCw size={16} /> Refresh
          </button>
          <button className="admin-btn-primary" onClick={() => setShowModal(true)}>
            <Send size={16} /> New Announcement
          </button>
        </div>
      </div>

      {feedback && (
        <div className={`admin-banner ${feedback.type}`}>
          <span>{feedback.message}</span>
          <button onClick={() => setFeedback(null)}><X size={16} /></button>
        </div>
      )}

      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon blue"><Bell size={22} /></div>
          <div><span>Total Notifications</span><h3>{notifications.length}</h3></div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon purple"><Megaphone size={22} /></div>
          <div><span>Unread</span><h3>{notifications.filter(n => !n.isRead).length}</h3></div>
        </div>
      </div>

      <div style={{ display: 'grid', gap: '0.9rem' }}>
        {notifications.length === 0 ? (
          <div className="admin-card"><div className="admin-empty">No notifications yet</div></div>
        ) : (
          notifications.map((notif) => (
            <div key={notif._id} className="admin-card">
              <div className="admin-card-body" style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.05rem', color: '#0f172a' }}>{notif.title}</h3>
                    <span className="admin-badge blue">{notif.type || 'Info'}</span>
                  </div>
                  <p style={{ margin: '0 0 0.45rem 0', color: '#475569' }}>{notif.message}</p>
                  <small style={{ color: '#94a3b8' }}>{new Date(notif.createdAt).toLocaleString()}</small>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="admin-modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>Send Hospital Announcement</h2>
              <button className="admin-icon-btn" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSend} className="admin-modal-body">
              <div className="admin-field">
                <label>Title *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g., System Maintenance Notice"
                />
              </div>
              <div className="admin-field">
                <label>Message *</label>
                <textarea
                  rows={3}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Write announcement details..."
                />
              </div>
              <div className="admin-field-row">
                <div className="admin-field">
                  <label>Type</label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                    <option value="info">Info</option>
                    <option value="warning">Warning</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div className="admin-field">
                  <label>Target Role</label>
                  <select value={form.targetRole} onChange={(e) => setForm({ ...form, targetRole: e.target.value })}>
                    <option value="All">All Users</option>
                    <option value="Doctor">Doctors</option>
                    <option value="Nurse">Nurses</option>
                    <option value="Receptionist">Receptionists</option>
                    <option value="Pharmacist">Pharmacists</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button type="button" className="admin-btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="admin-btn-primary" disabled={submitting}>
                  {submitting ? 'Sending...' : 'Send Announcement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminNotifications
