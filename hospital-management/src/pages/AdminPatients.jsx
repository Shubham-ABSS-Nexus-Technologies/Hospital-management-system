import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { Users, Search, Eye, Edit2, Trash2, RefreshCw, Activity, HeartPulse, X } from 'lucide-react'
import { adminApi } from '../services/adminApi'
import '../styles/adminShared.css'

const AdminPatients = () => {
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [editingPatient, setEditingPatient] = useState(null)
  const [editForm, setEditForm] = useState({ status: 'Stable', ward: '', phone: '', bloodGroup: 'O+' })
  const [feedback, setFeedback] = useState(null)

  const showNotice = (type, message) => {
    setFeedback({ type, message })
    setTimeout(() => setFeedback(null), 4000)
  }

  const fetchPatients = useCallback(async () => {
    try {
      setLoading(true)
      const response = await adminApi.getPatients()
      if (response.data?.success) {
        setPatients(Array.isArray(response.data.data) ? response.data.data : [])
      }
    } catch (error) {
      showNotice('error', 'Failed to load patients')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPatients()
  }, [fetchPatients])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return patients.filter((p) => {
      const matchesStatus = statusFilter === 'All' || (p.status || 'Stable') === statusFilter
      const matchesSearch =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.email?.toLowerCase().includes(q) ||
        p.phone?.toLowerCase().includes(q) ||
        p.patientId?.toLowerCase().includes(q)
      return matchesStatus && matchesSearch
    })
  }, [patients, search, statusFilter])

  const stats = useMemo(() => ({
    total: patients.length,
    admitted: patients.filter(p => p.status === 'Admitted').length,
    stable: patients.filter(p => (p.status || 'Stable') === 'Stable').length,
    critical: patients.filter(p => p.status === 'Critical').length
  }), [patients])

  const openEdit = (p) => {
    setEditingPatient(p)
    setEditForm({
      status: p.status || 'Stable',
      ward: p.ward || '',
      phone: p.phone || '',
      bloodGroup: p.bloodGroup || 'O+'
    })
  }

  const handleSaveEdit = async (e) => {
    e.preventDefault()
    try {
      await adminApi.updatePatient(editingPatient._id, editForm)
      showNotice('success', `Updated ${editingPatient.name}`)
      setEditingPatient(null)
      fetchPatients()
    } catch (error) {
      showNotice('error', error.response?.data?.message || 'Failed to update patient')
    }
  }

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete patient ${p.name}?`)) return
    try {
      await adminApi.deletePatient(p._id)
      showNotice('success', `Deleted ${p.name}`)
      fetchPatients()
    } catch (error) {
      showNotice('error', 'Failed to delete patient')
    }
  }

  if (loading) return <div className="admin-empty">Loading patient records...</div>

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Patient Management</h1>
          <p>Monitor admitted, stable, and critical patients across all hospital wards</p>
        </div>
        <div className="admin-header-actions">
          <button className="admin-btn-secondary" onClick={fetchPatients}>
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
          <div className="admin-kpi-icon blue"><Users size={22} /></div>
          <div><span>Total Patients</span><h3>{stats.total}</h3></div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon cyan"><Activity size={22} /></div>
          <div><span>Admitted</span><h3>{stats.admitted}</h3></div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon green"><HeartPulse size={22} /></div>
          <div><span>Stable</span><h3>{stats.stable}</h3></div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon rose"><HeartPulse size={22} /></div>
          <div><span>Critical</span><h3>{stats.critical}</h3></div>
        </div>
      </div>

      <div className="admin-filters-bar">
        <div className="admin-search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by name, patient ID, phone, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="admin-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">All Statuses</option>
          <option value="Admitted">Admitted</option>
          <option value="Stable">Stable</option>
          <option value="Critical">Critical</option>
          <option value="Discharged">Discharged</option>
        </select>
      </div>

      <div className="admin-card">
        <div className="admin-table-wrap">
          {filtered.length === 0 ? (
            <div className="admin-empty">No patients found</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Age / Gender</th>
                  <th>Blood Group</th>
                  <th>Contact</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => {
                  const status = p.status || 'Stable'
                  return (
                    <tr key={p._id}>
                      <td>
                        <strong>{p.name}</strong>
                        <div style={{ fontSize: '0.76rem', color: '#94a3b8' }}>{p.patientId || p._id.slice(-6).toUpperCase()}</div>
                      </td>
                      <td>{p.age || '—'} yrs · {p.gender || '—'}</td>
                      <td><span className="admin-badge blue">{p.bloodGroup || 'O+'}</span></td>
                      <td>
                        <div>{p.phone || '—'}</div>
                        <small style={{ color: '#64748b' }}>{p.email || '—'}</small>
                      </td>
                      <td>
                        <span className={`admin-badge ${status.toLowerCase()}`}>{status}</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.35rem' }}>
                          <button className="admin-icon-btn primary" title="View" onClick={() => setSelectedPatient(p)}><Eye size={16} /></button>
                          <button className="admin-icon-btn" title="Edit" onClick={() => openEdit(p)}><Edit2 size={16} /></button>
                          <button className="admin-icon-btn danger" title="Delete" onClick={() => handleDelete(p)}><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {selectedPatient && (
        <div className="admin-modal-backdrop" onClick={() => setSelectedPatient(null)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>Patient Details — {selectedPatient.name}</h2>
              <button className="admin-icon-btn" onClick={() => setSelectedPatient(null)}><X size={18} /></button>
            </div>
            <div className="admin-modal-body">
              <div className="admin-field-row">
                <div><small style={{ color: '#64748b' }}>Patient ID</small><p style={{ margin: '0.2rem 0', fontWeight: 600 }}>{selectedPatient.patientId || selectedPatient._id}</p></div>
                <div><small style={{ color: '#64748b' }}>Status</small><p style={{ margin: '0.2rem 0', fontWeight: 600 }}>{selectedPatient.status || 'Stable'}</p></div>
                <div><small style={{ color: '#64748b' }}>Age / Gender</small><p style={{ margin: '0.2rem 0' }}>{selectedPatient.age} yrs · {selectedPatient.gender}</p></div>
                <div><small style={{ color: '#64748b' }}>Blood Group</small><p style={{ margin: '0.2rem 0' }}>{selectedPatient.bloodGroup || 'O+'}</p></div>
                <div><small style={{ color: '#64748b' }}>Phone</small><p style={{ margin: '0.2rem 0' }}>{selectedPatient.phone || '—'}</p></div>
                <div><small style={{ color: '#64748b' }}>Email</small><p style={{ margin: '0.2rem 0' }}>{selectedPatient.email || '—'}</p></div>
              </div>
              <div>
                <small style={{ color: '#64748b' }}>Address</small>
                <p style={{ margin: '0.2rem 0' }}>{selectedPatient.address || 'Not provided'}</p>
              </div>
              {selectedPatient.medicalHistory && (
                <div>
                  <small style={{ color: '#64748b' }}>Medical History / Condition</small>
                  <p style={{ margin: '0.2rem 0' }}>{selectedPatient.medicalHistory}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {editingPatient && (
        <div className="admin-modal-backdrop" onClick={() => setEditingPatient(null)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>Update Patient — {editingPatient.name}</h2>
              <button className="admin-icon-btn" onClick={() => setEditingPatient(null)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveEdit} className="admin-modal-body">
              <div className="admin-field-row">
                <div className="admin-field">
                  <label>Status</label>
                  <select value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}>
                    <option value="Admitted">Admitted</option>
                    <option value="Stable">Stable</option>
                    <option value="Critical">Critical</option>
                    <option value="Discharged">Discharged</option>
                  </select>
                </div>
                <div className="admin-field">
                  <label>Blood Group</label>
                  <select value={editForm.bloodGroup} onChange={(e) => setEditForm({ ...editForm, bloodGroup: e.target.value })}>
                    {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="admin-field-row">
                <div className="admin-field">
                  <label>Phone</label>
                  <input value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} />
                </div>
                <div className="admin-field">
                  <label>Ward / Room</label>
                  <input value={editForm.ward} onChange={(e) => setEditForm({ ...editForm, ward: e.target.value })} placeholder="e.g., ICU-2" />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button type="button" className="admin-btn-secondary" onClick={() => setEditingPatient(null)}>Cancel</button>
                <button type="submit" className="admin-btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminPatients
