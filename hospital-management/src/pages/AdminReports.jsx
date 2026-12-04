import React, { useState, useEffect, useCallback } from 'react'
import { BarChart3, Download, RefreshCw, Users, Calendar, Stethoscope } from 'lucide-react'
import { adminApi } from '../services/adminApi'
import '../styles/adminShared.css'

const AdminReports = () => {
  const [reportType, setReportType] = useState('patients')
  const [reportData, setReportData] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchReport = useCallback(async () => {
    try {
      setLoading(true)
      const response = await adminApi.getReports(reportType)
      if (response.data?.success) {
        setReportData(response.data.data)
      }
    } catch (error) {
      console.error('Error loading report:', error)
    } finally {
      setLoading(false)
    }
  }, [reportType])

  useEffect(() => {
    fetchReport()
  }, [fetchReport])

  const rows = Array.isArray(reportData)
    ? reportData
    : reportData?.records || reportData?.patients || reportData?.appointments || reportData?.doctors || []

  const exportCsv = () => {
    if (!rows.length) return
    const keys = Object.keys(rows[0]).filter((k) => typeof rows[0][k] !== 'object' || rows[0][k] === null)
    const csv = [
      keys.join(','),
      ...rows.map((r) => keys.map((k) => `"${String(r[k] ?? '').replace(/"/g, '""')}"`).join(','))
    ].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `hospital-${reportType}-report.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Reports & Analytics</h1>
          <p>Structured hospital reports for patients, appointments, and medical staff</p>
        </div>
        <div className="admin-header-actions">
          <button className="admin-btn-secondary" onClick={fetchReport}>
            <RefreshCw size={16} /> Refresh
          </button>
          <button className="admin-btn-primary" onClick={exportCsv} disabled={!rows.length}>
            <Download size={16} /> Export CSV
          </button>
        </div>
      </div>

      <div className="admin-filters-bar">
        {[
          { id: 'patients', label: 'Patient Report', icon: Users },
          { id: 'appointments', label: 'Appointment Report', icon: Calendar },
          { id: 'doctors', label: 'Doctor Report', icon: Stethoscope }
        ].map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              className={`admin-btn-secondary ${reportType === tab.id ? 'active' : ''}`}
              onClick={() => setReportType(tab.id)}
            >
              <Icon size={16} /> {tab.label}
            </button>
          )
        })}
      </div>

      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon blue"><BarChart3 size={22} /></div>
          <div><span>Report Type</span><h3 style={{ textTransform: 'capitalize' }}>{reportType}</h3></div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon green"><Users size={22} /></div>
          <div><span>Total Records</span><h3>{rows.length}</h3></div>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-table-wrap">
          {loading ? (
            <div className="admin-empty">Generating {reportType} report...</div>
          ) : rows.length === 0 ? (
            <div className="admin-empty">No records available for this report</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  {reportType === 'patients' && (<><th>Name</th><th>Age / Gender</th><th>Blood Group</th><th>Status</th><th>Phone</th></>)}
                  {reportType === 'appointments' && (<><th>Patient</th><th>Doctor</th><th>Date</th><th>Time</th><th>Status</th></>)}
                  {reportType === 'doctors' && (<><th>Doctor</th><th>Specialization</th><th>Department</th><th>Experience</th><th>Fee</th></>)}
                </tr>
              </thead>
              <tbody>
                {rows.map((item, idx) => (
                  <tr key={item._id || idx}>
                    {reportType === 'patients' && (
                      <>
                        <td><strong>{item.name}</strong></td>
                        <td>{item.age || '—'} · {item.gender || '—'}</td>
                        <td><span className="admin-badge blue">{item.bloodGroup || 'O+'}</span></td>
                        <td><span className={`admin-badge ${(item.status || 'stable').toLowerCase()}`}>{item.status || 'Stable'}</span></td>
                        <td>{item.phone || '—'}</td>
                      </>
                    )}
                    {reportType === 'appointments' && (
                      <>
                        <td><strong>{item.patient?.name || 'Unknown'}</strong></td>
                        <td>{item.doctor?.name ? `Dr. ${item.doctor.name.replace(/^Dr\.\s*/i, '')}` : '—'}</td>
                        <td>{item.date ? new Date(item.date).toLocaleDateString() : '—'}</td>
                        <td>{item.time || '—'}</td>
                        <td><span className={`admin-badge ${(item.status || 'pending').toLowerCase()}`}>{item.status}</span></td>
                      </>
                    )}
                    {reportType === 'doctors' && (
                      <>
                        <td><strong>{item.name ? `Dr. ${item.name.replace(/^Dr\.\s*/i, '')}` : '—'}</strong></td>
                        <td>{item.specialization || 'General'}</td>
                        <td>{item.department?.name || item.department || '—'}</td>
                        <td>{item.experience ?? 0} yrs</td>
                        <td>₹{item.consultationFee ?? 500}</td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}

export default AdminReports
