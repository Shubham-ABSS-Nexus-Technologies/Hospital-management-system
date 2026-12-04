import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { DollarSign, TrendingUp, AlertCircle, CheckCircle, Search, RefreshCw } from 'lucide-react'
import { adminApi } from '../services/adminApi'
import '../styles/adminShared.css'

const AdminFinancial = () => {
  const [data, setData] = useState(null)
  const [bills, setBills] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      const [finRes, billsRes] = await Promise.allSettled([
        adminApi.getFinancial(),
        adminApi.getBills()
      ])
      if (finRes.status === 'fulfilled' && finRes.value?.data?.success) {
        setData(finRes.value.data.data)
      }
      if (billsRes.status === 'fulfilled') {
        const list = billsRes.value?.data?.data || billsRes.value?.data || []
        setBills(Array.isArray(list) ? list : [])
      }
    } catch (error) {
      console.error('Error loading financial data:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const filteredBills = useMemo(() => {
    const q = search.trim().toLowerCase()
    return bills.filter((b) => {
      const pStatus = b.paymentStatus || 'Unpaid'
      const matchesStatus = statusFilter === 'All' || pStatus === statusFilter
      const matchesSearch =
        !q ||
        b.billNumber?.toLowerCase().includes(q) ||
        b.patient?.name?.toLowerCase().includes(q)
      return matchesStatus && matchesSearch
    })
  }, [bills, search, statusFilter])

  if (loading) return <div className="admin-empty">Loading financial ledger...</div>

  const stats = data?.stats || {}

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Financial Management</h1>
          <p>Hospital revenue, collections, pending balances, and billing ledger</p>
        </div>
        <div className="admin-header-actions">
          <button className="admin-btn-secondary" onClick={fetchData}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>
      </div>

      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon blue"><DollarSign size={22} /></div>
          <div><span>Total Revenue</span><h3>₹{(stats.totalRevenue || 0).toLocaleString()}</h3></div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon green"><TrendingUp size={22} /></div>
          <div><span>Total Collected</span><h3>₹{(stats.totalPaid || 0).toLocaleString()}</h3></div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon amber"><AlertCircle size={22} /></div>
          <div><span>Pending Amount</span><h3>₹{(stats.totalPending || 0).toLocaleString()}</h3></div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon cyan"><CheckCircle size={22} /></div>
          <div><span>Paid Bills</span><h3>{stats.paidBills || 0}</h3></div>
        </div>
      </div>

      <div className="admin-filters-bar">
        <div className="admin-search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by bill number or patient name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="admin-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">All Payment Statuses</option>
          <option value="Paid">Paid</option>
          <option value="Partial">Partial</option>
          <option value="Unpaid">Unpaid</option>
        </select>
      </div>

      <div className="admin-card">
        <div className="admin-table-wrap">
          {filteredBills.length === 0 ? (
            <div className="admin-empty">No billing records found</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Bill #</th>
                  <th>Patient</th>
                  <th>Total Amount</th>
                  <th>Paid</th>
                  <th>Balance</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredBills.map((b) => (
                  <tr key={b._id}>
                    <td><strong>{b.billNumber || b._id.slice(-6).toUpperCase()}</strong></td>
                    <td>{b.patient?.name || 'Unknown'}</td>
                    <td>₹{(b.totalAmount || 0).toLocaleString()}</td>
                    <td>₹{(b.paidAmount || 0).toLocaleString()}</td>
                    <td>₹{(b.balance ?? (b.totalAmount - (b.paidAmount || 0))).toLocaleString()}</td>
                    <td>
                      <span className={`admin-badge ${(b.paymentStatus || 'unpaid').toLowerCase()}`}>
                        {b.paymentStatus || 'Unpaid'}
                      </span>
                    </td>
                    <td>{new Date(b.createdAt).toLocaleDateString()}</td>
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

export default AdminFinancial
