import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Users, UserCheck, Calendar, DollarSign, TrendingUp, Clock,
  Pill, FlaskConical, Activity, AlertCircle, RefreshCw,
  ArrowUpRight, ShieldCheck, Stethoscope
} from 'lucide-react'
import { adminApi } from '../services/adminApi'
import { appointmentService, patientService, doctorService } from '../services'
import { onAppointmentUpdate, onPatientUpdate, onDashboardUpdate } from '../services/socketService'
import './AdminDashboard.css'

const formatDoctorName = (name) => {
  if (!name) return 'Unknown'
  return `Dr. ${name.replace(/^Dr\.\s*/i, '')}`
}

const AdminDashboard = () => {
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [recentAppointments, setRecentAppointments] = useState([])
  const [financialStats, setFinancialStats] = useState(null)
  const [allPatients, setAllPatients] = useState([])
  const [allDoctors, setAllDoctors] = useState([])
  const [allAppointments, setAllAppointments] = useState([])
  const [allUsers, setAllUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchDashboard = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true)
      else setLoading(true)

      const [
        dashboardResult,
        financialResult,
        patientsResult,
        doctorsResult,
        appointmentsResult,
        usersResult
      ] = await Promise.allSettled([
        adminApi.getDashboard(),
        adminApi.getFinancial(),
        patientService.getAllPatients(),
        doctorService.getAllDoctors(),
        appointmentService.getAllAppointments(),
        adminApi.getUsers()
      ])

      if (dashboardResult.status === 'fulfilled' && dashboardResult.value?.data?.success) {
        setStats(dashboardResult.value.data.data.stats)
        setRecentAppointments(dashboardResult.value.data.data.recentAppointments || [])
      }

      if (financialResult.status === 'fulfilled' && financialResult.value?.data?.success) {
        setFinancialStats(financialResult.value.data.data.stats)
      }

      if (patientsResult.status === 'fulfilled' && patientsResult.value?.success) {
        setAllPatients(patientsResult.value.data || [])
      }

      if (doctorsResult.status === 'fulfilled' && doctorsResult.value?.success) {
        setAllDoctors(doctorsResult.value.data || [])
      }

      if (appointmentsResult.status === 'fulfilled' && appointmentsResult.value?.success) {
        setAllAppointments(appointmentsResult.value.data || [])
      }

      if (usersResult.status === 'fulfilled') {
        const res = usersResult.value
        const usersData = res?.data?.data || res?.data || []
        if (res?.data?.success || res?.success) {
          setAllUsers(Array.isArray(usersData) ? usersData : [])
        }
      }
    } catch (error) {
      console.error('Error fetching dashboard:', error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboard()

    const cleanupAppointment = onAppointmentUpdate(() => fetchDashboard(true))
    const cleanupPatient = onPatientUpdate(() => fetchDashboard(true))
    const cleanupDashboard = onDashboardUpdate(() => fetchDashboard(true))

    return () => {
      if (cleanupAppointment) cleanupAppointment()
      if (cleanupPatient) cleanupPatient()
      if (cleanupDashboard) cleanupDashboard()
    }
  }, [fetchDashboard])

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="dashboard-skeleton">
          <div className="skeleton-hero" />
          <div className="stats-grid">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="skeleton-card" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  const totalPatients = allPatients.length || stats?.totalPatients || 0
  const admittedCount = allPatients.filter(p => p.status === 'Admitted').length
  const stableCount = allPatients.filter(p => p.status === 'Stable').length
  const criticalCount = allPatients.filter(p => p.status === 'Critical').length

  const totalAppointments = allAppointments.length || 0
  const todayStr = new Date().toDateString()
  const todayAppointments = allAppointments.filter(a => new Date(a.date).toDateString() === todayStr).length
  const pendingAppointments = allAppointments.filter(a => a.status === 'Pending').length || stats?.pendingAppointments || 0
  const completedAppointments = allAppointments.filter(a => a.status === 'Completed').length

  const quickLinks = [
    { label: 'Patients', path: '/admin/patients', icon: Users, color: '#2563eb' },
    { label: 'Appointments', path: '/admin/appointments', icon: Calendar, color: '#7c3aed' },
    { label: 'User Roles', path: '/admin/users', icon: ShieldCheck, color: '#059669' },
    { label: 'Pharmacy', path: '/admin/pharmacy', icon: Pill, color: '#0891b2' },
    { label: 'Lab', path: '/admin/lab', icon: FlaskConical, color: '#d97706' },
    { label: 'Financial', path: '/admin/financial', icon: DollarSign, color: '#db2777' }
  ]

  return (
    <div className="admin-dashboard">
      {/* Hero Header */}
      <div className="dashboard-hero">
        <div className="hero-content">
          <div className="hero-badge">
            <span className="live-dot" />
            Live Hospital Operations
          </div>
          <h1>Admin Command Center</h1>
          <p>Real-time overview of patients, appointments, staff, and hospital finances</p>
        </div>
        <div className="hero-actions">
          <span className="hero-date">
            {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
          <button
            className={`btn-refresh ${refreshing ? 'spinning' : ''}`}
            onClick={() => fetchDashboard(true)}
            disabled={refreshing}
          >
            <RefreshCw size={16} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* Quick Navigation Pills */}
      <div className="quick-actions-bar">
        {quickLinks.map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.path}
              className="quick-action-pill"
              onClick={() => navigate(item.path)}
            >
              <span className="pill-icon" style={{ background: `${item.color}15`, color: item.color }}>
                <Icon size={16} />
              </span>
              <span>{item.label}</span>
              <ArrowUpRight size={14} className="pill-arrow" />
            </button>
          )
        })}
      </div>

      {/* Primary KPI Grid */}
      <div className="stats-grid">
        <div className="stat-card" onClick={() => navigate('/admin/patients')}>
          <div className="stat-icon patients">
            <Users size={24} />
          </div>
          <div className="stat-info">
            <p>Total Patients</p>
            <h3>{totalPatients}</h3>
            <span className="stat-sub">{admittedCount} admitted · {criticalCount} critical</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon doctors">
            <Stethoscope size={24} />
          </div>
          <div className="stat-info">
            <p>Total Doctors</p>
            <h3>{allDoctors.length || stats?.totalDoctors || 0}</h3>
            <span className="stat-sub">Active specialists</span>
          </div>
        </div>

        <div className="stat-card" onClick={() => navigate('/admin/appointments')}>
          <div className="stat-icon appointments">
            <Calendar size={24} />
          </div>
          <div className="stat-info">
            <p>Total Appointments</p>
            <h3>{totalAppointments}</h3>
            <span className="stat-sub">{todayAppointments} scheduled today</span>
          </div>
        </div>

        <div className="stat-card" onClick={() => navigate('/admin/users')}>
          <div className="stat-icon users">
            <UserCheck size={24} />
          </div>
          <div className="stat-info">
            <p>Total System Users</p>
            <h3>{allUsers.length || stats?.totalUsers || 0}</h3>
            <span className="stat-sub">Across 7 hospital roles</span>
          </div>
        </div>

        <div className="stat-card" onClick={() => navigate('/admin/appointments')}>
          <div className="stat-icon pending">
            <Clock size={24} />
          </div>
          <div className="stat-info">
            <p>Pending Appointments</p>
            <h3>{pendingAppointments}</h3>
            <span className="stat-sub">{completedAppointments} completed</span>
          </div>
        </div>

        <div className="stat-card" onClick={() => navigate('/admin/financial')}>
          <div className="stat-icon bills">
            <DollarSign size={24} />
          </div>
          <div className="stat-info">
            <p>Pending Bills</p>
            <h3>{stats?.pendingBills || 0}</h3>
            <span className="stat-sub">Awaiting settlement</span>
          </div>
        </div>
      </div>

      {/* Financial Overview */}
      {financialStats && (
        <div className="financial-banner">
          <div className="section-title-row">
            <h2>Financial Overview</h2>
            <button className="link-btn" onClick={() => navigate('/admin/financial')}>
              View Full Ledger <ArrowUpRight size={15} />
            </button>
          </div>
          <div className="stats-grid secondary-stats">
            <div className="stat-card finance-card">
              <div className="stat-icon revenue">
                <DollarSign size={22} />
              </div>
              <div className="stat-info">
                <p>Total Revenue</p>
                <h3>${financialStats.totalRevenue?.toLocaleString() || 0}</h3>
              </div>
            </div>

            <div className="stat-card finance-card">
              <div className="stat-icon collected">
                <TrendingUp size={22} />
              </div>
              <div className="stat-info">
                <p>Total Collected</p>
                <h3>${financialStats.totalPaid?.toLocaleString() || 0}</h3>
              </div>
            </div>

            <div className="stat-card finance-card">
              <div className="stat-icon pending-amount">
                <AlertCircle size={22} />
              </div>
              <div className="stat-info">
                <p>Pending Amount</p>
                <h3>${financialStats.totalPending?.toLocaleString() || 0}</h3>
              </div>
            </div>

            <div className="stat-card finance-card">
              <div className="stat-icon paid-bills">
                <Activity size={22} />
              </div>
              <div className="stat-info">
                <p>Paid Bills</p>
                <h3>{financialStats.paidBills || 0}</h3>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Appointments */}
      <div className="recent-section">
        <div className="section-title-row">
          <h2>Recent Appointments</h2>
          <button className="link-btn" onClick={() => navigate('/admin/appointments')}>
            All Appointments <ArrowUpRight size={15} />
          </button>
        </div>
        {recentAppointments.length === 0 ? (
          <div className="empty-state">
            <Calendar size={44} />
            <p>No recent appointments found</p>
          </div>
        ) : (
          <div className="appointments-table">
            <table>
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentAppointments.map((apt) => (
                  <tr key={apt._id}>
                    <td className="td-bold">{apt.patient?.name || 'Unknown'}</td>
                    <td>{formatDoctorName(apt.doctor?.name)}</td>
                    <td>{new Date(apt.date).toLocaleDateString()}</td>
                    <td>{apt.time}</td>
                    <td>
                      <span className={`status-badge ${apt.status?.toLowerCase()}`}>
                        {apt.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Data Summary */}
      <div className="data-summary">
        <h2>Department & Resource Breakdown</h2>
        <div className="summary-grid">
          <div className="summary-card">
            <div className="summary-header">
              <h3>Patients</h3>
              <span className="summary-count">{totalPatients}</span>
            </div>
            <div className="summary-details">
              <div className="detail-row">
                <span>Admitted</span>
                <strong>{admittedCount}</strong>
              </div>
              <div className="detail-row">
                <span>Stable</span>
                <strong>{stableCount}</strong>
              </div>
              <div className="detail-row">
                <span>Critical</span>
                <strong className="text-danger">{criticalCount}</strong>
              </div>
            </div>
          </div>

          <div className="summary-card">
            <div className="summary-header">
              <h3>Doctors</h3>
              <span className="summary-count">{allDoctors.length}</span>
            </div>
            <div className="summary-details">
              {allDoctors.slice(0, 4).map(doc => (
                <div key={doc._id} className="detail-row">
                  <span>{formatDoctorName(doc.name)}</span>
                  <span className="tag-chip">{doc.specialization}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="summary-card">
            <div className="summary-header">
              <h3>Appointments</h3>
              <span className="summary-count">{totalAppointments}</span>
            </div>
            <div className="summary-details">
              <div className="detail-row">
                <span>Today</span>
                <strong>{todayAppointments}</strong>
              </div>
              <div className="detail-row">
                <span>Pending</span>
                <strong>{pendingAppointments}</strong>
              </div>
              <div className="detail-row">
                <span>Completed</span>
                <strong>{completedAppointments}</strong>
              </div>
            </div>
          </div>

          <div className="summary-card">
            <div className="summary-header">
              <h3>Users by Role</h3>
              <span className="summary-count">{allUsers.length}</span>
            </div>
            <div className="summary-details">
              <div className="detail-row"><span>Admins</span><strong>{allUsers.filter(u => u.role === 'Admin').length}</strong></div>
              <div className="detail-row"><span>Doctors</span><strong>{allUsers.filter(u => u.role === 'Doctor').length}</strong></div>
              <div className="detail-row"><span>Nurses</span><strong>{allUsers.filter(u => u.role === 'Nurse').length}</strong></div>
              <div className="detail-row"><span>Receptionists</span><strong>{allUsers.filter(u => u.role === 'Receptionist').length}</strong></div>
              <div className="detail-row"><span>Pharmacists / Lab</span><strong>{allUsers.filter(u => u.role === 'Pharmacist' || u.role === 'Lab Technician').length}</strong></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
