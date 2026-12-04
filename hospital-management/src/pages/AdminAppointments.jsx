import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { Calendar, Search, Clock, CheckCircle, XCircle, Trash2, RefreshCw, Eye, X } from 'lucide-react'
import { adminApi } from '../services/adminApi'
import '../styles/adminShared.css'

const formatDoctorName = (name) => {
  if (!name) return 'Unassigned'
  return `Dr. ${name.replace(/^Dr\.\s*/i, '')}`
}

const AdminAppointments = () => {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedApt, setSelectedApt] = useState(null)
  const [feedback, setFeedback] = useState(null)

  const showNotice = (type, message) => {
    setFeedback({ type, message })
    setTimeout(() => setFeedback(null), 4000)
  }

  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true)
      const response = await adminApi.getAppointments()
      if (response.data?.success) {
        setAppointments(Array.isArray(response.data.data) ? response.data.data : [])
      }
    } catch (error) {
      showNotice('error', 'Failed to load appointments')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAppointments()
  }, [fetchAppointments])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return appointments.filter((a) => {
      const matchesStatus = statusFilter === 'All' || a.status === statusFilter
      const matchesSearch =
        !q ||
        a.patient?.name?.toLowerCase().includes(q) ||
        a.doctor?.name?.toLowerCase().includes(q) ||
        a.reason?.toLowerCase().includes(q)
      return matchesStatus && matchesSearch
    })
  }, [appointments, search, statusFilter])

  const stats = useMemo(() => ({
    total: appointments.length,
    pending: appointments.filter(a => a.status === 'Pending').length,
    confirmed: appointments.filter(a => a.status === 'Confirmed').length,
    completed: appointments.filter(a => a.status === 'Completed').length
  }), [appointments])

  const handleStatusChange = async (id, status) => {
    try {
      await adminApi.updateAppointment(id, { status })
      showNotice('success', `Appointment marked as ${status}`)
      fetchAppointments()
    } catch (error) {
      showNotice('error', 'Failed to update appointment status')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this appointment?')) return
    try {
      await adminApi.deleteAppointment(id)
      showNotice('success', 'Appointment deleted')
      fetchAppointments()
    } catch (error) {
      showNotice('error', 'Failed to delete appointment')
    }
  }

  if (loading) return <div className="admin-empty">Loading appointments...</div>

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Appointment Management</h1>
          <p>Track, confirm, complete, or reschedule hospital appointments in real time</p>
        </div>
        <div className="admin-header-actions">
          <button className="admin-btn-secondary" onClick={fetchAppointments}>
            <RefreshCw size={16} /> Refresh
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
          <div className="admin-kpi-icon blue"><Calendar size={22} /></div>
          <div><span>Total Appointments</span><h3>{stats.total}</h3></div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon amber"><Clock size={22} /></div>
          <div><span>Pending</span><h3>{stats.pending}</h3></div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon cyan"><CheckCircle size={22} /></div>
          <div><span>Confirmed</span><h3>{stats.confirmed}</h3></div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon green"><CheckCircle size={22} /></div>
          <div><span>Completed</span><h3>{stats.completed}</h3></div>
        </div>
      </div>

      <div className="admin-filters-bar">
        <div className="admin-search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by patient, doctor, or reason..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="admin-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div className="admin-card">
        <div className="admin-table-wrap">
          {filtered.length === 0 ? (
            <div className="admin-empty">No appointments found</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Date & Time</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((apt) => (
                  <tr key={apt._id}>
                    <td><strong>{apt.patient?.name || 'Unknown'}</strong></td>
                    <td>{formatDoctorName(apt.doctor?.name)}</td>
                    <td>
                      <div>{new Date(apt.date).toLocaleDateString()}</div>
                      <small style={{ color: '#64748b' }}>{apt.time}</small>
                    </td>
                    <td>{apt.reason || 'Consultation'}</td>
                    <td>
                      <select
                        className={`admin-badge ${(apt.status || 'pending').toLowerCase()}`}
                        style={{ border: 'none', cursor: 'pointer' }}
                        value={apt.status}
                        onChange={(e) => handleStatusChange(apt._id, e.target.value)}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <button className="admin-icon-btn primary" title="View Details" onClick={() => setSelectedApt(apt)}><Eye size={16} /></button>
                        <button className="admin-icon-btn danger" title="Delete" onClick={() => handleDelete(apt._id)}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {selectedApt && (
        <div className="admin-modal-backdrop" onClick={() => setSelectedApt(null)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>Appointment Details</h2>
              <button className="admin-icon-btn" onClick={() => setSelectedApt(null)}><X size={18} /></button>
            </div>
            <div className="admin-modal-body">
              <div className="admin-field-row">
                <div><small style={{ color: '#64748b' }}>Patient</small><p style={{ margin: '0.2rem 0', fontWeight: 600 }}>{selectedApt.patient?.name || 'Unknown'}</p></div>
                <div><small style={{ color: '#64748b' }}>Doctor</small><p style={{ margin: '0.2rem 0', fontWeight: 600 }}>{formatDoctorName(selectedApt.doctor?.name)}</p></div>
                <div><small style={{ color: '#64748b' }}>Date</small><p style={{ margin: '0.2rem 0' }}>{new Date(selectedApt.date).toLocaleDateString()}</p></div>
                <div><small style={{ color: '#64748b' }}>Time</small><p style={{ margin: '0.2rem 0' }}>{selectedApt.time}</p></div>
                <div><small style={{ color: '#64748b' }}>Status</small><p style={{ margin: '0.2rem 0' }}>{selectedApt.status}</p></div>
                <div><small style={{ color: '#64748b' }}>Type</small><p style={{ margin: '0.2rem 0' }}>{selectedApt.type || 'In-Person'}</p></div>
              </div>
              <div>
                <small style={{ color: '#64748b' }}>Reason / Notes</small>
                <p style={{ margin: '0.2rem 0' }}>{selectedApt.reason || selectedApt.notes || 'General Consultation'}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminAppointments
