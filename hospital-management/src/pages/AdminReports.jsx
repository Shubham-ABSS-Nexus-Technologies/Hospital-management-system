import React, { useState, useEffect, useCallback, useMemo } from 'react'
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

  const { totalCount, breakdownLabel, breakdownRows } = useMemo(() => {
    if (!reportData) {
      return { totalCount: 0, breakdownLabel: 'Category', breakdownRows: [] }
    }
    if (reportType === 'patients') {
      return {
        totalCount: reportData.totalPatients ?? 0,
        breakdownLabel: 'Gender',
        breakdownRows: reportData.patientsByGender || []
      }
    }
    if (reportType === 'appointments') {
      return {
        totalCount: reportData.totalAppointments ?? 0,
        breakdownLabel: 'Status',
        breakdownRows: reportData.appointmentsByStatus || []
      }
    }
    return {
      totalCount: reportData.totalDoctors ?? 0,
      breakdownLabel: 'Department',
      breakdownRows: reportData.doctorsByDepartment || []
    }
  }, [reportData, reportType])

  const exportCsv = () => {
    if (!breakdownRows.length) return
    const csv = [
      `${breakdownLabel},Count,Percentage`,
      ...breakdownRows.map((r) => {
        const pct = totalCount > 0 ? ((r.count / totalCount) * 100).toFixed(1) : '0.0'
        return `"${r._id || 'Unspecified'}",${r.count},${pct}%`
      })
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
          <p>Structured hospital summary reports for patients, appointments, and medical staff</p>
        </div>
        <div className="admin-header-actions">
          <button className="admin-btn-secondary" onClick={fetchReport}>
            <RefreshCw size={16} /> Refresh
          </button>
          <button className="admin-btn-primary" onClick={exportCsv} disabled={!breakdownRows.length}>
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
          <div><span>Total {reportType}</span><h3>{totalCount}</h3></div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon purple"><BarChart3 size={22} /></div>
          <div><span>Breakdown Groups</span><h3>{breakdownRows.length}</h3></div>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-table-wrap">
          {loading ? (
            <div className="admin-empty">Generating {reportType} report...</div>
          ) : breakdownRows.length === 0 ? (
            <div className="admin-empty">No records available for this report</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{breakdownLabel}</th>
                  <th>Count</th>
                  <th>Share</th>
                </tr>
              </thead>
              <tbody>
                {breakdownRows.map((row, idx) => {
                  const pct = totalCount > 0 ? Math.round((row.count / totalCount) * 100) : 0
                  return (
                    <tr key={row._id || idx}>
                      <td><strong>{row._id || 'Unspecified'}</strong></td>
                      <td>{row.count}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', maxWidth: 260 }}>
                          <div style={{ flex: 1, height: 8, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
                            <div style={{ width: `${pct}%`, height: '100%', background: '#2563eb', borderRadius: 999 }} />
                          </div>
                          <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#475569' }}>{pct}%</span>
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
    </div>
  )
}

export default AdminReports
