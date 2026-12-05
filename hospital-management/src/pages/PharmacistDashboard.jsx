import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Pill, FileText, DollarSign, ShoppingCart, AlertTriangle, Clock, Package, RefreshCw
} from 'lucide-react'
import { medicineAPI, prescriptionAPI, billAPI } from '../services/pharmacyApi'
import { onDashboardUpdate } from '../services/socketService'
import { formatDoctorName } from '../utils/formatters'
import '../styles/adminShared.css'

const PharmacistDashboard = () => {
  const navigate = useNavigate()
  const [stats, setStats] = useState({
    totalMedicines: 0,
    lowStock: 0,
    pendingPrescriptions: 0,
    todayRevenue: 0
  })
  const [lowStockMedicines, setLowStockMedicines] = useState([])
  const [todayPrescriptions, setTodayPrescriptions] = useState([])
  const [loading, setLoading] = useState(true)

  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true)
      const [medicineStats, prescriptionStats, billStats, lowStockRes, todayRx] = await Promise.all([
        medicineAPI.getStats().catch(() => ({ success: false, data: {} })),
        prescriptionAPI.getStats().catch(() => ({ success: false, data: {} })),
        billAPI.getStats().catch(() => ({ success: false, data: {} })),
        medicineAPI.getLowStockAlerts().catch(() => ({ success: false, data: [] })),
        prescriptionAPI.getToday().catch(() => ({ success: false, data: [] }))
      ])

      if (medicineStats.success) {
        setStats(prev => ({
          ...prev,
          totalMedicines: medicineStats.data.totalMedicines || 0,
          lowStock: medicineStats.data.lowStock || 0
        }))
      }
      if (prescriptionStats.success) {
        setStats(prev => ({
          ...prev,
          pendingPrescriptions: prescriptionStats.data.pendingPrescriptions || 0
        }))
      }
      if (billStats.success) {
        setStats(prev => ({
          ...prev,
          todayRevenue: billStats.data.todayRevenue || 0
        }))
      }
      if (lowStockRes.success) setLowStockMedicines(lowStockRes.data || [])
      if (todayRx.success) setTodayPrescriptions(todayRx.data || [])
    } catch (error) {
      console.error('Error loading dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboardData()
    const cleanup = onDashboardUpdate(() => loadDashboardData())
    return () => {
      if (cleanup) cleanup()
    }
  }, [loadDashboardData])

  if (loading) return <div className="admin-empty">Loading pharmacy dashboard...</div>

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Pharmacy Dashboard</h1>
          <p>Manage prescriptions, medicine stock alerts, billing, and purchase orders</p>
        </div>
        <div className="admin-header-actions">
          <button className="admin-btn-secondary" onClick={loadDashboardData}>
            <RefreshCw size={16} /> Refresh
          </button>
          <button className="admin-btn-primary" onClick={() => navigate('/pharmacy/billing')}>
            <DollarSign size={16} /> New Bill
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="admin-filters-bar">
        <button className="admin-btn-secondary" onClick={() => navigate('/pharmacy/prescriptions')}>
          <FileText size={16} /> Dispense Medicine
        </button>
        <button className="admin-btn-secondary" onClick={() => navigate('/pharmacy/inventory')}>
          <Package size={16} /> Medicine Inventory
        </button>
        <button className="admin-btn-secondary" onClick={() => navigate('/pharmacy/billing')}>
          <DollarSign size={16} /> Pharmacy Billing
        </button>
        <button className="admin-btn-secondary" onClick={() => navigate('/pharmacy/purchases')}>
          <ShoppingCart size={16} /> Purchase Orders
        </button>
      </div>

      {/* KPI Grid */}
      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon green"><Pill size={22} /></div>
          <div><span>Total Medicines</span><h3>{stats.totalMedicines}</h3></div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon amber"><FileText size={22} /></div>
          <div><span>Pending Prescriptions</span><h3>{stats.pendingPrescriptions}</h3></div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon cyan"><DollarSign size={22} /></div>
          <div><span>Today&apos;s Revenue</span><h3>₹{stats.todayRevenue.toFixed(2)}</h3></div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon rose"><AlertTriangle size={22} /></div>
          <div><span>Low Stock Alerts</span><h3>{stats.lowStock}</h3></div>
        </div>
      </div>

      {/* Tables */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.15rem' }}>
        <div className="admin-card">
          <div className="admin-modal-header">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.05rem' }}>
              <AlertTriangle size={18} color="#d97706" /> Low Stock Medicines
            </h2>
            <button className="admin-btn-secondary" onClick={() => navigate('/pharmacy/inventory')} style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
              View All
            </button>
          </div>
          <div className="admin-table-wrap">
            {lowStockMedicines.length > 0 ? (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Medicine</th>
                    <th>Category</th>
                    <th>Stock</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockMedicines.slice(0, 5).map((medicine) => (
                    <tr key={medicine._id}>
                      <td><strong>{medicine.name}</strong></td>
                      <td>{medicine.category}</td>
                      <td><span className="admin-badge amber">{medicine.stockQuantity ?? medicine.stock ?? 0} units</span></td>
                      <td>
                        <button className="admin-btn-primary" style={{ padding: '0.35rem 0.7rem', fontSize: '0.78rem' }} onClick={() => navigate('/pharmacy/purchases')}>
                          Order
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="admin-empty">All medicines are well stocked</div>
            )}
          </div>
        </div>

        <div className="admin-card">
          <div className="admin-modal-header">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.05rem' }}>
              <Clock size={18} color="#2563eb" /> Today&apos;s Prescriptions
            </h2>
            <button className="admin-btn-secondary" onClick={() => navigate('/pharmacy/prescriptions')} style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
              View All
            </button>
          </div>
          <div className="admin-table-wrap">
            {todayPrescriptions.length > 0 ? (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {todayPrescriptions.slice(0, 5).map((rx) => (
                    <tr key={rx._id}>
                      <td><strong>{rx.patient?.name || 'N/A'}</strong></td>
                      <td>{formatDoctorName(rx.doctor?.name, 'N/A')}</td>
                      <td>
                        <span className={`admin-badge ${rx.status === 'Dispensed' ? 'green' : 'amber'}`}>
                          {rx.status}
                        </span>
                      </td>
                      <td>
                        <button className="admin-btn-primary" style={{ padding: '0.35rem 0.7rem', fontSize: '0.78rem' }} onClick={() => navigate('/pharmacy/prescriptions')}>
                          {rx.status === 'Dispensed' ? 'View' : 'Dispense'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="admin-empty">No prescriptions today</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default PharmacistDashboard
