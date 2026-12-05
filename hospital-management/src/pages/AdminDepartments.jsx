import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { Building2, Search, Plus, Edit2, Trash2, RefreshCw, Phone, Mail, Layers, X, Cpu } from 'lucide-react'
import { adminApi } from '../services/adminApi'
import '../styles/adminShared.css'

const EMPTY_FORM = {
  name: '',
  description: '',
  floor: '1st Floor',
  equipment: 'Advanced',
  phone: '',
  email: '',
  status: 'Active'
}

const AdminDepartments = () => {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [equipmentFilter, setEquipmentFilter] = useState('All')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const showNotice = (type, message) => {
    setFeedback({ type, message })
    setTimeout(() => setFeedback(null), 4000)
  }

  const fetchDepartments = useCallback(async () => {
    try {
      setLoading(true)
      const res = await adminApi.getDepartments()
      if (res.data?.success) {
        setDepartments(Array.isArray(res.data.data) ? res.data.data : [])
      }
    } catch (error) {
      showNotice('error', 'Failed to load departments')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDepartments()
  }, [fetchDepartments])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return departments.filter((d) => {
      const matchesEquip = equipmentFilter === 'All' || d.equipment === equipmentFilter
      const matchesSearch =
        !q ||
        d.name?.toLowerCase().includes(q) ||
        d.description?.toLowerCase().includes(q) ||
        d.floor?.toLowerCase().includes(q)
      return matchesEquip && matchesSearch
    })
  }, [departments, search, equipmentFilter])

  const stats = useMemo(() => ({
    total: departments.length,
    active: departments.filter(d => (d.status || 'Active') === 'Active').length,
    advanced: departments.filter(d => d.equipment === 'Advanced').length,
    floors: new Set(departments.map(d => d.floor).filter(Boolean)).size
  }), [departments])

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setShowModal(true)
  }

  const openEdit = (dept) => {
    setEditing(dept)
    setForm({
      name: dept.name || '',
      description: dept.description || '',
      floor: dept.floor || '1st Floor',
      equipment: dept.equipment || 'Advanced',
      phone: dept.phone || '',
      email: dept.email || '',
      status: dept.status || 'Active'
    })
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      if (editing) {
        await adminApi.updateDepartment(editing._id, form)
        showNotice('success', `Updated ${form.name}`)
      } else {
        await adminApi.createDepartment(form)
        showNotice('success', `Created ${form.name} department`)
      }
      setShowModal(false)
      fetchDepartments()
    } catch (error) {
      showNotice('error', error.response?.data?.message || 'Operation failed')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (dept) => {
    if (!window.confirm(`Delete ${dept.name} department?`)) return
    try {
      await adminApi.deleteDepartment(dept._id)
      showNotice('success', `Deleted ${dept.name}`)
      fetchDepartments()
    } catch (error) {
      showNotice('error', 'Failed to delete department')
    }
  }

  if (loading) return <div className="admin-empty">Loading hospital departments...</div>

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Medical Departments</h1>
          <p>Manage clinical specialties, floor locations, equipment tiers, and contact desks</p>
        </div>
        <div className="admin-header-actions">
          <button className="admin-btn-secondary" onClick={fetchDepartments}>
            <RefreshCw size={16} /> Refresh
          </button>
          <button className="admin-btn-primary" onClick={openCreate}>
            <Plus size={17} /> Add Department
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
          <div className="admin-kpi-icon blue"><Building2 size={22} /></div>
          <div><span>Total Departments</span><h3>{stats.total}</h3></div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon green"><Building2 size={22} /></div>
          <div><span>Active Units</span><h3>{stats.active}</h3></div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon purple"><Cpu size={22} /></div>
          <div><span>Advanced Equipment</span><h3>{stats.advanced}</h3></div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon cyan"><Layers size={22} /></div>
          <div><span>Hospital Floors</span><h3>{stats.floors}</h3></div>
        </div>
      </div>

      <div className="admin-filters-bar">
        <div className="admin-search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search departments by name, specialty, or floor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="admin-select" value={equipmentFilter} onChange={(e) => setEquipmentFilter(e.target.value)}>
          <option value="All">All Equipment Tiers</option>
          <option value="Advanced">Advanced</option>
          <option value="Modern">Modern</option>
          <option value="Basic">Basic</option>
        </select>
      </div>

      <div className="admin-card">
        <div className="admin-table-wrap">
          {filtered.length === 0 ? (
            <div className="admin-empty">No departments found</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Department</th>
                  <th>Floor</th>
                  <th>Equipment</th>
                  <th>Contact Desk</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((dept) => (
                  <tr key={dept._id}>
                    <td>
                      <strong>{dept.name}</strong>
                      <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 2 }}>{dept.description}</div>
                    </td>
                    <td><span className="admin-badge gray">{dept.floor}</span></td>
                    <td><span className="admin-badge blue">{dept.equipment || 'Advanced'}</span></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem' }}>
                        <Phone size={13} /> {dept.phone}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: '#64748b' }}>
                        <Mail size={13} /> {dept.email}
                      </div>
                    </td>
                    <td>
                      <span className={`admin-badge ${(dept.status || 'active').toLowerCase()}`}>
                        {dept.status || 'Active'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <button className="admin-icon-btn" title="Edit" onClick={() => openEdit(dept)}><Edit2 size={16} /></button>
                        <button className="admin-icon-btn danger" title="Delete" onClick={() => handleDelete(dept)}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showModal && (
        <div className="admin-modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>{editing ? 'Edit Department' : 'Add Medical Department'}</h2>
              <button className="admin-icon-btn" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="admin-modal-body">
              <div className="admin-field">
                <label>Department Name *</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g., Pediatrics" />
              </div>
              <div className="admin-field">
                <label>Description *</label>
                <textarea rows={2} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Medical services & specialty scope..." />
              </div>
              <div className="admin-field-row">
                <div className="admin-field">
                  <label>Floor Location *</label>
                  <input required value={form.floor} onChange={(e) => setForm({ ...form, floor: e.target.value })} placeholder="e.g., 2nd Floor" />
                </div>
                <div className="admin-field">
                  <label>Equipment Tier</label>
                  <select value={form.equipment} onChange={(e) => setForm({ ...form, equipment: e.target.value })}>
                    <option value="Advanced">Advanced</option>
                    <option value="Modern">Modern</option>
                    <option value="Basic">Basic</option>
                  </select>
                </div>
              </div>
              <div className="admin-field-row">
                <div className="admin-field">
                  <label>Phone *</label>
                  <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 9876543210" />
                </div>
                <div className="admin-field">
                  <label>Email *</label>
                  <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="dept@hospital.com" />
                </div>
              </div>
              <div className="admin-field">
                <label>Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button type="button" className="admin-btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="admin-btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : editing ? 'Save Changes' : 'Create Department'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDepartments
