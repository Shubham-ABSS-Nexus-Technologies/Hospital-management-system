import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { Search, AlertTriangle, Package, RefreshCw, DollarSign, Pill } from 'lucide-react'
import { inventoryService } from '../services'
import { adminApi } from '../services/adminApi'
import '../styles/adminShared.css'

const AdminPharmacy = () => {
  const [medicines, setMedicines] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showLowStock, setShowLowStock] = useState(false)

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      const [statsRes, medsRes] = await Promise.allSettled([
        inventoryService.getInventoryStats(),
        adminApi.getMedicines()
      ])
      if (statsRes.status === 'fulfilled' && statsRes.value?.success) {
        setStats(statsRes.value.data)
      }
      if (medsRes.status === 'fulfilled') {
        const list = medsRes.value?.data?.data || medsRes.value?.data || []
        setMedicines(Array.isArray(list) ? list : [])
      }
    } catch (error) {
      console.error('Error loading pharmacy:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return medicines.filter((m) => {
      const stock = m.stock ?? m.quantity ?? 0
      const minLevel = m.minStockLevel ?? m.reorderLevel ?? 10
      const isLow = stock <= minLevel
      if (showLowStock && !isLow) return false
      return (
        !q ||
        m.name?.toLowerCase().includes(q) ||
        m.category?.toLowerCase().includes(q) ||
        m.supplier?.toLowerCase().includes(q)
      )
    })
  }, [medicines, search, showLowStock])

  if (loading) return <div className="admin-empty">Loading pharmacy inventory...</div>

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Pharmacy & Inventory Management</h1>
          <p>Monitor medicine stock levels, low-stock alerts, expiry dates, and valuation</p>
        </div>
        <div className="admin-header-actions">
          <button className="admin-btn-secondary" onClick={fetchData}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>
      </div>

      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon blue"><Package size={22} /></div>
          <div><span>Total Medicines</span><h3>{stats?.totalMedicines ?? medicines.length}</h3></div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon amber"><AlertTriangle size={22} /></div>
          <div><span>Low Stock Alerts</span><h3>{stats?.lowStockMedicines ?? 0}</h3></div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon rose"><Pill size={22} /></div>
          <div><span>Expiring Soon</span><h3>{stats?.expiringSoon ?? 0}</h3></div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon green"><DollarSign size={22} /></div>
          <div><span>Inventory Value</span><h3>₹{(stats?.totalValue ?? 0).toFixed(2)}</h3></div>
        </div>
      </div>

      <div className="admin-filters-bar">
        <div className="admin-search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search medicines by name, category, or supplier..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button
          className={`admin-btn-secondary ${showLowStock ? 'active' : ''}`}
          onClick={() => setShowLowStock(!showLowStock)}
        >
          <AlertTriangle size={16} />
          {showLowStock ? 'Showing Low Stock Only' : 'Filter Low Stock'}
        </button>
      </div>

      <div className="admin-card">
        <div className="admin-table-wrap">
          {filtered.length === 0 ? (
            <div className="admin-empty">No medicines found</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Category</th>
                  <th>Stock</th>
                  <th>Min Level</th>
                  <th>Unit Price</th>
                  <th>Expiry Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((med) => {
                  const stock = med.stock ?? med.quantity ?? 0
                  const minLevel = med.minStockLevel ?? med.reorderLevel ?? 10
                  const isLow = stock <= minLevel
                  return (
                    <tr key={med._id}>
                      <td>
                        <strong>{med.name}</strong>
                        {med.manufacturer && <div style={{ fontSize: '0.76rem', color: '#94a3b8' }}>{med.manufacturer}</div>}
                      </td>
                      <td><span className="admin-badge gray">{med.category || 'General'}</span></td>
                      <td><strong>{stock}</strong></td>
                      <td>{minLevel}</td>
                      <td>₹{med.price ?? med.unitPrice ?? 0}</td>
                      <td>{med.expiryDate ? new Date(med.expiryDate).toLocaleDateString() : '—'}</td>
                      <td>
                        <span className={`admin-badge ${isLow ? 'amber' : 'green'}`}>
                          {isLow ? 'Low Stock' : 'In Stock'}
                        </span>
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

export default AdminPharmacy
