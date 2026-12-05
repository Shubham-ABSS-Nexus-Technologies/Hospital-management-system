import api from './api';

export const adminApi = {
  // Dashboard
  getDashboard: () => api.get('/admin/dashboard'),
  
  // Users
  getUsers: (params) => api.get('/admin/users', { params }),
  createUser: (data) => api.post('/admin/users', data),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  updateUserRole: (id, data) => api.put(`/admin/users/${id}/role`, data),
  updateUserStatus: (id, data) => api.put(`/admin/users/${id}/status`, data),
  resetUserPassword: (id) => api.post(`/admin/users/${id}/reset-password`),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getLogs: (params) => api.get('/admin/logs', { params }),
  
  // Patients
  getPatients: (params) => api.get('/admin/patients', { params }),
  updatePatient: (id, data) => api.put(`/admin/patients/${id}`, data),
  deletePatient: (id) => api.delete(`/admin/patients/${id}`),
  
  // Appointments
  getAppointments: (params) => api.get('/admin/appointments', { params }),
  updateAppointment: (id, data) => api.put(`/admin/appointments/${id}`, data),
  deleteAppointment: (id) => api.delete(`/admin/appointments/${id}`),
  
  // Financial
  getFinancial: () => api.get('/admin/financial'),
  
  // Reports
  getReports: (type) => api.get('/admin/reports', { params: { type } }),
  
  // Notifications
  getNotifications: () => api.get('/admin/notifications'),
  createNotification: (data) => api.post('/admin/notifications', data),

  // Lab Admin
  getLabStats: () => api.get('/lab-admin/stats'),
  getLabTests: (params) => api.get('/lab-admin/tests', { params }),
  getLabWorkload: () => api.get('/lab-admin/technicians/workload'),

  // Pharmacy & Billing
  getMedicines: (params) => api.get('/pharmacy/medicines', { params }),
  getBills: (params) => api.get('/bills', { params }),

  // Departments
  getDepartments: () => api.get('/departments'),
  createDepartment: (data) => api.post('/departments', data),
  updateDepartment: (id, data) => api.put(`/departments/${id}`, data),
  deleteDepartment: (id) => api.delete(`/departments/${id}`)
};

export default adminApi;
