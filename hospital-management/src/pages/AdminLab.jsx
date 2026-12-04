import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { FlaskConical, Search, Clock, CheckCircle, Activity, RefreshCw } from 'lucide-react'
import { adminApi } from '../services/adminApi'
import '../styles/adminShared.css'

const AdminLab = () => {
  const [tests, setTests] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const fetchLabData = useCallback(async () => {
    try {
      setLoading(true)
      const [statsRes, testsRes] = await Promise.allSettled([
        adminApi.getLabStats(),
        adminApi.getLabTests()
      ])
      if (statsRes.status === 'fulfilled' && statsRes.value?.data?.success) {
        setStats(statsRes.value.data.data)
      }
      if (testsRes.status === 'fulfilled' && testsRes.value?.data?.success) {
        const list = testsRes.value.data.data
        setTests(Array.isArray(list) ? list : [])
      }
    } catch (error) {
      console.error('Error loading lab data:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchLabData()
  }, [fetchLabData])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return tests.filter((t) => {
      const matchesStatus = statusFilter === 'All' || t.status === statusFilter
      const matchesSearch =
        !q ||
        t.testName?.toLowerCase().includes(q) ||
        t.patient?.name?.toLowerCase().includes(q) ||
        t.doctor?.name?.toLowerCase().includes(q) ||
        t.testId?.toLowerCase().includes(q)
      return matchesStatus && matchesSearch
    })
  }, [tests, search, statusFilter])

  const counts = useMemo(() => ({
    total: stats?.totalTests ?? tests.length,
    pending: stats?.pendingTests ?? tests.filter(t => t.status === 'Pending').length,
    inProgress: stats?.inProgressTests ?? tests.filter(t => ['Sample Collected', 'In Progress'].includes(t.status)).length,
    completed: stats?.completedTests ?? tests.filter(t => t.status === 'Completed').length
  }), [stats, tests])

  if (loading) return <div className="admin-empty">Loading lab management...</div>

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Lab Management</h1>
          <p>Oversee diagnostic test requests, sample processing, and lab technician throughput</p>
        </div>
        <div className="admin-header-actions">
          <button className="admin-btn-secondary" onClick={fetchLabData}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>
      </div>

      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon blue"><FlaskConical size={22} /></div>
          <div><span>Total Lab Tests</span><h3>{counts.total}</h3></div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon amber"><Clock size={22} /></div>
          <div><span>Pending Requests</span><h3>{counts.pending}</h3></div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon cyan"><Activity size={22} /></div>
          <div><span>In Progress</span><h3>{counts.inProgress}</h3></div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon green"><CheckCircle size={22} /></div>
          <div><span>Completed</span><h3>{counts.completed}</h3></div>
        </div>
      </div>

      <div className="admin-filters-bar">
        <div className="admin-search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by test name, patient, doctor, or test ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="admin-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Sample Collected">Sample Collected</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      <div className="admin-card">
        <div className="admin-table-wrap">
          {filtered.length === 0 ? (
            <div className="admin-empty">No lab tests found</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Test</th>
                  <th>Patient</th>
                  <th>Requested By</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => {
                  const statusClass = t.status === 'Completed' ? 'green' : t.status === 'Pending' ? 'amber' : 'blue'
                  return (
                    <tr key={t._id}>
                      <td>
                        <strong>{t.testName}</strong>
                        <div style={{ fontSize: '0.76rem', color: '#94a3b8' }}>{t.testId || t._id.slice(-6).toUpperCase()}</div>
                      </td>
                      <td>{t.patient?.name || 'Unknown'}</td>
                      <td>{t.doctor?.name ? `Dr. ${t.doctor.name.replace(/^Dr\.\s*/i, '')}` : '—'}</td>
                      <td>
                        <span className={`admin-badge ${t.priority === 'Urgent' || t.priority === 'STAT' ? 'red' : 'gray'}`}>
                          {t.priority || 'Normal'}
                        </span>
                      </td>
                      <td><span className={`admin-badge ${statusClass}`}>{t.status}</span></td>
                      <td>{new Date(t.createdAt).toLocaleDateString()}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}

export default AdminLab
