import React, { Suspense, lazy } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Login from './pages/Login'
import PatientLogin from './pages/PatientLogin'
import PharmacistLogin from './pages/PharmacistLogin'

const DoctorLayout = lazy(() => import('./components/DoctorLayout'))
const PatientLayout = lazy(() => import('./components/PatientLayout'))
const AdminLayout = lazy(() => import('./components/AdminLayout'))
const ReceptionistLayout = lazy(() => import('./components/ReceptionistLayout'))
const PharmacistLayout = lazy(() => import('./components/PharmacistLayout'))
const LabLayout = lazy(() => import('./components/LabLayout'))
const NurseLayout = lazy(() => import('./components/NurseLayout'))

const PatientDashboard = lazy(() => import('./pages/PatientDashboard'))
const PatientAppointments = lazy(() => import('./pages/PatientAppointments'))
const PatientDoctors = lazy(() => import('./pages/PatientDoctors'))
const PatientMedicalRecords = lazy(() => import('./pages/PatientMedicalRecords'))
const PatientPrescriptions = lazy(() => import('./pages/PatientPrescriptions'))
const PatientLabReports = lazy(() => import('./pages/PatientLabReports'))
const PatientBilling = lazy(() => import('./pages/PatientBilling'))
const PatientNotifications = lazy(() => import('./pages/PatientNotifications'))
const PatientProfile = lazy(() => import('./pages/PatientProfile'))
const PatientSupport = lazy(() => import('./pages/PatientSupport'))

const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const AdminUsers = lazy(() => import('./pages/AdminUsers'))
const AdminPatients = lazy(() => import('./pages/AdminPatients'))
const AdminAppointments = lazy(() => import('./pages/AdminAppointments'))
const AdminPharmacy = lazy(() => import('./pages/AdminPharmacy'))
const AdminLab = lazy(() => import('./pages/AdminLab'))
const AdminFinancial = lazy(() => import('./pages/AdminFinancial'))
const AdminReports = lazy(() => import('./pages/AdminReports'))
const AdminNotifications = lazy(() => import('./pages/AdminNotifications'))
const AdminSettings = lazy(() => import('./pages/AdminSettings'))
const AdminProfile = lazy(() => import('./pages/AdminProfile'))
const AdminDepartments = lazy(() => import('./pages/AdminDepartments'))
const AdminUserManagement = lazy(() => import('./pages/AdminUserManagement'))

const DoctorDashboard = lazy(() => import('./pages/DoctorDashboard'))
const DoctorAppointments = lazy(() => import('./pages/DoctorAppointments'))
const DoctorPatients = lazy(() => import('./pages/DoctorPatients'))
const DoctorPrescriptions = lazy(() => import('./pages/DoctorPrescriptions'))
const DoctorMedicalRecords = lazy(() => import('./pages/DoctorMedicalRecords'))
const DoctorLabReports = lazy(() => import('./pages/DoctorLabReports'))
const DoctorNotifications = lazy(() => import('./pages/DoctorNotifications'))
const DoctorProfile = lazy(() => import('./pages/DoctorProfile'))

const ReceptionistDashboard = lazy(() => import('./pages/ReceptionistDashboard'))
const PatientRegistration = lazy(() => import('./pages/PatientRegistration'))
const ReceptionistPatientList = lazy(() => import('./pages/ReceptionistPatientList'))
const ReceptionistAppointments = lazy(() => import('./pages/ReceptionistAppointments'))
const DoctorSchedule = lazy(() => import('./pages/DoctorSchedule'))
const Billing = lazy(() => import('./pages/Billing'))
const Invoice = lazy(() => import('./pages/Invoice'))
const Enquiries = lazy(() => import('./pages/Enquiries'))
const Notifications = lazy(() => import('./pages/Notifications'))
const ReceptionistProfile = lazy(() => import('./pages/ReceptionistProfile'))

const PharmacistDashboard = lazy(() => import('./pages/PharmacistDashboard'))
const PrescriptionManagement = lazy(() => import('./pages/PrescriptionManagement'))
const MedicineInventory = lazy(() => import('./pages/MedicineInventory'))
const PharmacyBilling = lazy(() => import('./pages/PharmacyBilling'))
const PurchaseManagement = lazy(() => import('./pages/PurchaseManagement'))
const PharmacistProfile = lazy(() => import('./pages/PharmacistProfile'))

const LabDashboard = lazy(() => import('./pages/LabDashboard'))
const LabTests = lazy(() => import('./pages/LabTests'))
const LabSamples = lazy(() => import('./pages/LabSamples'))
const LabResults = lazy(() => import('./pages/LabResults'))
const LabReports = lazy(() => import('./pages/LabReports'))
const LabNotifications = lazy(() => import('./pages/LabNotifications'))
const LabProfile = lazy(() => import('./pages/LabProfile'))

const NurseDashboard = lazy(() => import('./pages/NurseDashboard'))
const NursePatients = lazy(() => import('./pages/NursePatients'))
const NurseVitals = lazy(() => import('./pages/NurseVitals'))
const NurseMedications = lazy(() => import('./pages/NurseMedications'))
const NurseNotes = lazy(() => import('./pages/NurseNotes'))
const NurseTasks = lazy(() => import('./pages/NurseTasks'))
const NurseLabReports = lazy(() => import('./pages/NurseLabReports'))
const NurseWardManagement = lazy(() => import('./pages/NurseWardManagement'))
const NurseNotifications = lazy(() => import('./pages/NurseNotifications'))
const NurseProfile = lazy(() => import('./pages/NurseProfile'))

const NotFound = lazy(() => import('./pages/NotFound'))

const PageLoader = () => (
  <div style={{
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    blockSize: '100vh',
    gap: '12px',
    color: '#475569',
    fontFamily: 'system-ui, -apple-system, sans-serif'
  }}>
    <div style={{
      width: '36px',
      height: '36px',
      border: '3px solid #e2e8f0',
      borderTopColor: '#2563eb',
      borderRadius: '50%',
      animation: 'spin 0.7s linear infinite'
    }} />
    <span style={{ fontSize: '0.95rem', fontWeight: 500 }}>Loading...</span>
  </div>
)

// Protected Route Component with role-based access
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        blockSize: '100vh' 
      }}>
        Loading...
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check if user has required role
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Admin/Staff Login Page */}
      <Route path="/login" element={<Login />} />
      
      {/* Patient Portal Routes */}
      <Route path="/patient-login" element={<PatientLogin />} />
      
      {/* Patient Portal with PatientLayout */}
      <Route 
        element={
          <ProtectedRoute allowedRoles={['Patient']}>
            <PatientLayout />
          </ProtectedRoute>
        }
      >
        <Route path="patient/dashboard" element={<PatientDashboard />} />
        <Route path="patient/appointments" element={<PatientAppointments />} />
        <Route path="patient/doctors" element={<PatientDoctors />} />
        <Route path="patient/medical-records" element={<PatientMedicalRecords />} />
        <Route path="patient/prescriptions" element={<PatientPrescriptions />} />
        <Route path="patient/lab-reports" element={<PatientLabReports />} />
        <Route path="patient/billing" element={<PatientBilling />} />
        <Route path="patient/notifications" element={<PatientNotifications />} />
        <Route path="patient/profile" element={<PatientProfile />} />
        <Route path="patient/support" element={<PatientSupport />} />
      </Route>
      
      {/* Default route redirects to login */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Legacy route redirects */}
      <Route path="/appointments" element={<Navigate to="/login" replace />} />
      <Route path="/patients" element={<Navigate to="/admin/patients" replace />} />
      <Route path="/doctors" element={<Navigate to="/login" replace />} />
      <Route path="/departments" element={<Navigate to="/login" replace />} />
      <Route path="/medical-records" element={<Navigate to="/login" replace />} />
      
      {/* Doctor Routes with DoctorLayout */}
      <Route 
        element={
          <ProtectedRoute allowedRoles={['Doctor']}>
            <DoctorLayout />
          </ProtectedRoute>
        }
      >
        <Route path="doctor-dashboard" element={<DoctorDashboard />} />
        <Route path="doctor-appointments" element={<DoctorAppointments />} />
        <Route path="doctor-patients" element={<DoctorPatients />} />
        <Route path="doctor-prescriptions" element={<DoctorPrescriptions />} />
        <Route path="doctor-medical-records" element={<DoctorMedicalRecords />} />
        <Route path="doctor-lab-reports" element={<DoctorLabReports />} />
        <Route path="doctor-notifications" element={<DoctorNotifications />} />
        <Route path="doctor-profile" element={<DoctorProfile />} />
      </Route>
      
      {/* Receptionist Routes with ReceptionistLayout */}
      <Route 
        element={
          <ProtectedRoute allowedRoles={['Receptionist']}>
            <ReceptionistLayout />
          </ProtectedRoute>
        }
      >
        <Route path="receptionist-dashboard" element={<ReceptionistDashboard />} />
        <Route path="patient-registration" element={<PatientRegistration />} />
        <Route path="patient-list" element={<ReceptionistPatientList />} />
        <Route path="receptionist-appointments" element={<ReceptionistAppointments />} />
        <Route path="doctor-schedule" element={<DoctorSchedule />} />
        <Route path="billing" element={<Billing />} />
        <Route path="invoice/:id" element={<Invoice />} />
        <Route path="enquiries" element={<Enquiries />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="receptionist-profile" element={<ReceptionistProfile />} />
      </Route>
      
      {/* Admin Routes - Redirect to Admin Portal */}
      {/* All admin users should use AdminLayout with /admin/* routes */}
      <Route 
        element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="admin/dashboard" element={<AdminDashboard />} />
        <Route path="admin/users" element={<AdminUsers />} />
        <Route path="admin-user-management" element={<AdminUserManagement />} />
        <Route path="admin/patients" element={<AdminPatients />} />
        <Route path="admin/departments" element={<AdminDepartments />} />
        <Route path="admin/appointments" element={<AdminAppointments />} />
        <Route path="admin/pharmacy" element={<AdminPharmacy />} />
        <Route path="admin/lab" element={<AdminLab />} />
        <Route path="admin/financial" element={<AdminFinancial />} />
        <Route path="admin/reports" element={<AdminReports />} />
        <Route path="admin/notifications" element={<AdminNotifications />} />
        <Route path="admin/settings" element={<AdminSettings />} />
        <Route path="admin/profile" element={<AdminProfile />} />
      </Route>

      {/* Pharmacist Routes */}
      <Route path="/pharmacy-login" element={<PharmacistLogin />} />
      
      <Route 
        element={
          <ProtectedRoute allowedRoles={['Pharmacist']}>
            <PharmacistLayout />
          </ProtectedRoute>
        }
      >
        <Route path="pharmacy-dashboard" element={<PharmacistDashboard />} />
        <Route path="pharmacy/prescriptions" element={<PrescriptionManagement />} />
        <Route path="pharmacy/inventory" element={<MedicineInventory />} />
        <Route path="pharmacy/billing" element={<PharmacyBilling />} />
        <Route path="pharmacy/purchases" element={<PurchaseManagement />} />
        <Route path="pharmacy/profile" element={<PharmacistProfile />} />
      </Route>

      {/* Lab Technician Routes */}
      <Route 
        element={
          <ProtectedRoute allowedRoles={['Lab Technician']}>
            <LabLayout />
          </ProtectedRoute>
        }
      >
        <Route path="lab-dashboard" element={<LabDashboard />} />
        <Route path="lab-tests" element={<LabTests />} />
        <Route path="lab-samples" element={<LabSamples />} />
        <Route path="lab-results" element={<LabResults />} />
        <Route path="lab-reports" element={<LabReports />} />
        <Route path="lab-notifications" element={<LabNotifications />} />
        <Route path="lab-profile" element={<LabProfile />} />
      </Route>

      {/* Nurse Routes */}
      <Route 
        element={
          <ProtectedRoute allowedRoles={['Nurse']}>
            <NurseLayout />
          </ProtectedRoute>
        }
      >
        <Route path="nurse-dashboard" element={<NurseDashboard />} />
        <Route path="nurse-patients" element={<NursePatients />} />
        <Route path="nurse-vitals" element={<NurseVitals />} />
        <Route path="nurse-medications" element={<NurseMedications />} />
        <Route path="nurse-notes" element={<NurseNotes />} />
        <Route path="nurse-tasks" element={<NurseTasks />} />
        <Route path="nurse-lab-reports" element={<NurseLabReports />} />
        <Route path="nurse-ward" element={<NurseWardManagement />} />
        <Route path="nurse-notifications" element={<NurseNotifications />} />
        <Route path="nurse-profile" element={<NurseProfile />} />
      </Route>

      {/* 404 - catch all unmatched routes */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    const msg = error?.message || ''
    const isChunkError =
      msg.includes('Failed to fetch dynamically imported module') ||
      msg.includes('Importing a module script failed') ||
      error?.name === 'ChunkLoadError'

    if (isChunkError && !sessionStorage.getItem('chunk_reloaded')) {
      sessionStorage.setItem('chunk_reloaded', '1')
      window.location.reload()
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', minHeight: '100vh', gap: '12px',
          fontFamily: 'system-ui, sans-serif', color: '#0f172a'
        }}>
          <h2>Page update available</h2>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: '10px 18px', borderRadius: '8px', border: 'none',
              background: '#2563eb', color: 'white', fontWeight: 600, cursor: 'pointer'
            }}
          >
            Reload Page
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

function App() {
  return (
    <AppErrorBoundary>
      <AuthProvider>
        <Router>
          <Suspense fallback={<PageLoader />}>
            <AppRoutes />
          </Suspense>
        </Router>
      </AuthProvider>
    </AppErrorBoundary>
  )
}

export default App
