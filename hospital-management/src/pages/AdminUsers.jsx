import React, { useState, useEffect, useMemo, useCallback } from 'react'
import {
  Users, Search, Edit2, Trash2, UserPlus, ShieldCheck, KeyRound,
  Eye, CheckCircle, XCircle, Lock, RefreshCw, Copy, X, Mail, Phone, Calendar
} from 'lucide-react'
import { adminApi } from '../services/adminApi'
import './AdminUsers.css'

const ROLES = [
  'Admin',
  'Doctor',
  'Nurse',
  'Receptionist',
  'Pharmacist',
  'Lab Technician',
  'Patient'
]

const ROLE_COLORS = {
  Admin: { bg: '#ede9fe', text: '#6d28d9' },
  Doctor: { bg: '#dbeafe', text: '#1d4ed8' },
  Nurse: { bg: '#fce7f3', text: '#be185d' },
  Receptionist: { bg: '#fef3c7', text: '#b45309' },
  Pharmacist: { bg: '#dcfce7', text: '#15803d' },
  'Lab Technician': { bg: '#cffafe', text: '#0e7490' },
  Patient: { bg: '#f1f5f9', text: '#475569' }
}

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  role: 'Doctor',
  password: '',
  status: 'Active'
}

const AdminUsers = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')

  // Modals & feedback
  const [showFormModal, setShowFormModal] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [formData, setFormData] = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)

  const [selectedUser, setSelectedUser] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const [tempCreds, setTempCreds] = useState(null)

  const showNotice = (type, message) => {
    setFeedback({ type, message })
    setTimeout(() => setFeedback(null), 4500)
  }

  const fetchUsers = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true)
      else setLoading(true)

      const response = await adminApi.getUsers()
      if (response.data?.success) {
        setUsers(Array.isArray(response.data.data) ? response.data.data : [])
      }
    } catch (error) {
      showNotice('error', error.friendlyMessage || 'Failed to load users')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase()
    return users.filter((u) => {
      const matchesRole = roleFilter === 'All' || u.role === roleFilter
      const userStatus = u.status || (u.isActive ? 'Active' : 'Inactive')
      const matchesStatus = statusFilter === 'All' || userStatus === statusFilter
      const matchesSearch =
        !q ||
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.userId?.toLowerCase().includes(q) ||
        u.phone?.toLowerCase().includes(q)
      return matchesRole && matchesStatus && matchesSearch
    })
  }, [users, search, roleFilter, statusFilter])

  const stats = useMemo(() => {
    const total = users.length
    const active = users.filter((u) => (u.status || 'Active') === 'Active').length
    const lockedOrInactive = users.filter((u) => ['Inactive', 'Locked'].includes(u.status)).length
    const staff = users.filter((u) => u.role !== 'Patient').length
    return { total, active, lockedOrInactive, staff }
  }, [users])

  const openCreateModal = () => {
    setEditingUser(null)
    setFormData(EMPTY_FORM)
    setShowFormModal(true)
  }

  const openEditModal = (user) => {
    setEditingUser(user)
    setFormData({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      role: user.role || 'Receptionist',
      password: '',
      status: user.status || 'Active'
    })
    setShowFormModal(true)
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      if (editingUser) {
        const payload = {
          name: formData.name,
          email: formData.email,
          phone: formData.phone || undefined,
          role: formData.role,
          status: formData.status
        }
        await adminApi.updateUser(editingUser._id, payload)
        showNotice('success', `Updated ${formData.name} successfully`)
      } else {
        const payload = {
          name: formData.name,
          email: formData.email,
          phone: formData.phone || undefined,
          role: formData.role,
          password: formData.password || undefined
        }
        const res = await adminApi.createUser(payload)
        const generated = res.data?.tempPassword || res.data?.data?.tempPassword
        if (generated) {
          setTempCreds({ email: formData.email, password: generated, title: 'New User Created' })
        }
        showNotice('success', `Created ${formData.name} (${formData.role})`)
      }
      setShowFormModal(false)
      fetchUsers(true)
    } catch (error) {
      const msg = error.response?.data?.errors?.join(', ') || error.response?.data?.message || 'Operation failed'
      showNotice('error', msg)
    } finally {
      setSubmitting(false)
    }
  }

  const handleRoleChange = async (id, newRole) => {
    try {
      await adminApi.updateUserRole(id, { role: newRole })
      showNotice('success', `Role updated to ${newRole}`)
      fetchUsers(true)
    } catch (error) {
      showNotice('error', error.response?.data?.message || 'Failed to update role')
    }
  }

  const handleStatusToggle = async (user) => {
    const current = user.status || 'Active'
    const nextStatus = current === 'Active' ? 'Inactive' : 'Active'
    try {
      await adminApi.updateUserStatus(user._id, { status: nextStatus })
      showNotice('success', `${user.name} marked as ${nextStatus}`)
      fetchUsers(true)
    } catch (error) {
      showNotice('error', error.response?.data?.message || 'Failed to update status')
    }
  }

  const handleResetPassword = async (user) => {
    if (!window.confirm(`Reset password for ${user.name}?`)) return
    try {
      const res = await adminApi.resetUserPassword(user._id)
      const tempPassword = res.data?.tempPassword || res.data?.data?.tempPassword
      if (tempPassword) {
        setTempCreds({ email: user.email, password: tempPassword, title: 'Password Reset Successful' })
      }
      showNotice('success', `Password reset for ${user.name}`)
    } catch (error) {
      showNotice('error', error.response?.data?.message || 'Failed to reset password')
    }
  }

  const handleDelete = async (user) => {
    if (!window.confirm(`Are you sure you want to delete ${user.name}? This cannot be undone.`)) return
    try {
      await adminApi.deleteUser(user._id)
      showNotice('success', `Deleted ${user.name}`)
      if (selectedUser?._id === user._id) setSelectedUser(null)
      fetchUsers(true)
    } catch (error) {
      showNotice('error', error.response?.data?.message || 'Failed to delete user')
    }
  }

  const copyText = (text) => {
    navigator.clipboard?.writeText(text)
    showNotice('success', 'Copied to clipboard')
  }

  if (loading) {
    return (
      <div className="admin-users">
        <div className="users-loading">Loading user directory...</div>
      </div>
    )
  }

  return (
    <div className="admin-users">
      {/* Page Header */}
      <div className="users-header">
        <div>
          <h1>User & Access Management</h1>
          <p>Create, edit, assign roles, control account status, and reset passwords across all 7 hospital portals</p>
        </div>
        <div className="header-actions">
          <button
            className={`btn-secondary ${refreshing ? 'spinning' : ''}`}
            onClick={() => fetchUsers(true)}
            disabled={refreshing}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
          <button className="btn-primary" onClick={openCreateModal}>
            <UserPlus size={18} />
            Add New User
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div className={`feedback-banner ${feedback.type}`}>
          <span>{feedback.message}</span>
          <button onClick={() => setFeedback(null)}><X size={16} /></button>
        </div>
      )}

      {/* Temp Credentials Banner */}
      {tempCreds && (
        <div className="creds-banner">
          <div>
            <strong>{tempCreds.title}:</strong> Email: <code>{tempCreds.email}</code> · Temporary Password: <code>{tempCreds.password}</code>
          </div>
          <div className="creds-actions">
            <button onClick={() => copyText(`Email: ${tempCreds.email} | Password: ${tempCreds.password}`)}>
              <Copy size={14} /> Copy
            </button>
            <button onClick={() => setTempCreds(null)}><X size={16} /></button>
          </div>
        </div>
      )}

      {/* KPI Strip */}
      <div className="users-kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon blue"><Users size={22} /></div>
          <div>
            <span>Total Accounts</span>
            <h3>{stats.total}</h3>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon green"><CheckCircle size={22} /></div>
          <div>
            <span>Active Users</span>
            <h3>{stats.active}</h3>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon purple"><ShieldCheck size={22} /></div>
          <div>
            <span>Hospital Staff</span>
            <h3>{stats.staff}</h3>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon amber"><Lock size={22} /></div>
          <div>
            <span>Inactive / Locked</span>
            <h3>{stats.lockedOrInactive}</h3>
          </div>
        </div>
      </div>

      {/* Role Tabs */}
      <div className="role-tabs">
        {['All', ...ROLES].map((role) => {
          const count = role === 'All' ? users.length : users.filter((u) => u.role === role).length
          return (
            <button
              key={role}
              className={`role-tab ${roleFilter === role ? 'active' : ''}`}
              onClick={() => setRoleFilter(role)}
            >
              <span>{role}</span>
              <span className="tab-count">{count}</span>
            </button>
          )
        })}
      </div>

      {/* Search & Status Filter */}
      <div className="filters-bar">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by name, email, user ID, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="clear-search" onClick={() => setSearch('')}>
              <X size={15} />
            </button>
          )}
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Locked">Locked</option>
        </select>
      </div>

      {/* Detailed Users Table */}
      <div className="users-table-container">
        {filteredUsers.length === 0 ? (
          <div className="empty-users">
            <Users size={42} />
            <p>No users match your current filters</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Contact</th>
                <th>Role</th>
                <th>Status</th>
                <th>Last Login</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => {
                const status = user.status || (user.isActive ? 'Active' : 'Inactive')
                const roleStyle = ROLE_COLORS[user.role] || ROLE_COLORS.Patient
                return (
                  <tr key={user._id}>
                    <td>
                      <div className="user-cell">
                        <div
                          className="user-avatar"
                          style={{ background: roleStyle.bg, color: roleStyle.text }}
                        >
                          {user.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <div>
                          <div className="user-name-text">{user.name}</div>
                          <div className="user-id-text">{user.userId || user._id.slice(-6).toUpperCase()}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="contact-cell">
                        <span>{user.email}</span>
                        {user.phone && <small>{user.phone}</small>}
                      </div>
                    </td>
                    <td>
                      <select
                        className="role-select"
                        style={{ background: roleStyle.bg, color: roleStyle.text }}
                        value={user.role}
                        onChange={(e) => handleRoleChange(user._id, e.target.value)}
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <span className={`status-pill ${status.toLowerCase()}`}>
                        {status}
                      </span>
                    </td>
                    <td className="date-cell">
                      {user.lastLogin
                        ? new Date(user.lastLogin).toLocaleDateString()
                        : 'Never'}
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn-icon view"
                          title="View Details"
                          onClick={() => setSelectedUser(user)}
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          className="btn-icon edit"
                          title="Edit User"
                          onClick={() => openEditModal(user)}
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          className={`btn-icon ${status === 'Active' ? 'deactivate' : 'activate'}`}
                          title={status === 'Active' ? 'Deactivate User' : 'Activate User'}
                          onClick={() => handleStatusToggle(user)}
                        >
                          {status === 'Active' ? <XCircle size={16} /> : <CheckCircle size={16} />}
                        </button>
                        <button
                          className="btn-icon reset"
                          title="Reset Password"
                          onClick={() => handleResetPassword(user)}
                        >
                          <KeyRound size={16} />
                        </button>
                        <button
                          className="btn-icon delete"
                          title="Delete User"
                          onClick={() => handleDelete(user)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Add / Edit User Modal */}
      {showFormModal && (
        <div className="modal-backdrop" onClick={() => setShowFormModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingUser ? 'Edit User' : 'Create New User'}</h2>
              <button className="modal-close" onClick={() => setShowFormModal(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleFormSubmit} className="modal-form">
              <div className="field-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Dr. Priya Verma"
                />
              </div>
              <div className="field-group">
                <label>Email Address *</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="user@hospital.com"
                />
              </div>
              <div className="field-row">
                <div className="field-group">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="9876543210"
                  />
                </div>
                <div className="field-group">
                  <label>Role *</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
              </div>

              {editingUser ? (
                <div className="field-group">
                  <label>Account Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Locked">Locked</option>
                  </select>
                </div>
              ) : (
                <div className="field-group">
                  <label>Password (Optional — leave blank to auto-generate)</label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Min 8 chars, upper, lower, number, special"
                  />
                </div>
              )}

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setShowFormModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : editingUser ? 'Save Changes' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Details Modal */}
      {selectedUser && (
        <div className="modal-backdrop" onClick={() => setSelectedUser(null)}>
          <div className="modal-card details-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>User Profile Details</h2>
              <button className="modal-close" onClick={() => setSelectedUser(null)}>
                <X size={20} />
              </button>
            </div>
            <div className="details-body">
              <div className="details-top">
                <div
                  className="details-avatar"
                  style={{
                    background: (ROLE_COLORS[selectedUser.role] || ROLE_COLORS.Patient).bg,
                    color: (ROLE_COLORS[selectedUser.role] || ROLE_COLORS.Patient).text
                  }}
                >
                  {selectedUser.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div>
                  <h3>{selectedUser.name}</h3>
                  <span className="user-id-badge">{selectedUser.userId || selectedUser._id}</span>
                </div>
              </div>
              <div className="details-grid">
                <div className="detail-item">
                  <Mail size={16} />
                  <div>
                    <small>Email</small>
                    <p>{selectedUser.email}</p>
                  </div>
                </div>
                <div className="detail-item">
                  <Phone size={16} />
                  <div>
                    <small>Phone</small>
                    <p>{selectedUser.phone || 'Not provided'}</p>
                  </div>
                </div>
                <div className="detail-item">
                  <ShieldCheck size={16} />
                  <div>
                    <small>Role & Status</small>
                    <p>{selectedUser.role} · {selectedUser.status || 'Active'}</p>
                  </div>
                </div>
                <div className="detail-item">
                  <Calendar size={16} />
                  <div>
                    <small>Created / Last Login</small>
                    <p>
                      {selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleDateString() : '—'}
                      {' · '}
                      {selectedUser.lastLogin ? new Date(selectedUser.lastLogin).toLocaleDateString() : 'Never'}
                    </p>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-secondary" onClick={() => { setSelectedUser(null); openEditModal(selectedUser) }}>
                  <Edit2 size={15} /> Edit User
                </button>
                <button className="btn-primary" onClick={() => { setSelectedUser(null); handleResetPassword(selectedUser) }}>
                  <KeyRound size={15} /> Reset Password
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminUsers
