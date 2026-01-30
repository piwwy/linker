// src/App.tsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// USE THE REAL AUTH CONTEXT
import { AuthProvider, useAuth } from './context/AuthContext';

// --- PUBLIC PAGES ---
import LandingPage from './pages/LandingPage';
import Login from './pages/Login'; // Unified Login Page
import Register from './pages/Register';
import Alumni2FA from './pages/Alumni2FA';
import PendingApproval from './pages/PendingApproval';
import Onboarding from './pages/Onboarding';
// REMOVED: import AdminLogin from './pages/AdminLogin'; <-- DELETE THIS
import SignUpOptions from './pages/SignUpOptions';

// --- ADMIN PAGES ---
import VerificationPage from './pages/admin/VerificationPage';
import RegistrationApprovals from './pages/admin/Registrationapprovals';
import AlumniDirectory from './pages/admin/Alumnidirectory';
import AlumniProfiles from './pages/admin/Alumniprofiles';
import AllAlumniRecords from './pages/admin/Allalumnirecords';
import ApplicationSubmitted from './pages/ApplicationSubmitted';

// --- DASHBOARDS ---
import AlumniDashboard from './components/dashboard/AlumniDashboard';
import DashboardAdmin from './components/dashboard/DashboardAdmin';

// --- LAYOUTS ---
import DashboardLayout from './layouts/DashboardLayout';

// --- PROTECTED ROUTE (Role Checker) ---
interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  // Kung hindi naka-login, balik sa Unified Login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Security Gate: Check Role
  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    // Redirect sa tamang dashboard base sa role ng user
    switch (user.role) {
      case 'superadmin': return <Navigate to="/superadmin/dashboard" replace />;
      case 'admin': return <Navigate to="/admin/dashboard" replace />;
      case 'alumni': return <Navigate to="/alumni/dashboard" replace />;
      default: return <Navigate to="/" replace />;
    }
  }

  return <>{children}</>;
};

// --- PLACEHOLDER ---
const ModulePlaceholder: React.FC<{ title: string; module: string }> = ({ title, module }) => (
  <div className="p-8">
    <div className="bg-white border-2 border-dashed border-indigo-200 rounded-2xl p-16 text-center shadow-sm">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">{title}</h1>
      <p className="text-gray-500 mb-6">Module: {module}</p>
    </div>
  </div>
);

function AppRoutes() {
  return (
    <Routes>
      {/* --- PUBLIC ACCESS --- */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} /> {/* UNIFIED LOGIN */}
      <Route path="/register" element={<Register />} />
      <Route path="/alumni/2fa" element={<Alumni2FA />} />
      <Route path="/pending-approval" element={<PendingApproval />} />
      <Route path="/application-submitted" element={<ApplicationSubmitted />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/signup-options" element={<SignUpOptions />} />
      
      {/* DELETE THIS LINE: <Route path="/admin/login" ... /> */}


      {/* =========================================================
          ADMIN PORTAL
         ========================================================= */}
      <Route path="/admin/*" element={
          <ProtectedRoute allowedRoles={['admin', 'registrar']}> {/* Added registrar just in case */}
            <DashboardLayout>
              <Routes>
                <Route path="dashboard" element={<DashboardAdmin />} />
                
                {/* Management Pages */}
                <Route path="alumni/verify" element={<VerificationPage />} />
                <Route path="alumni/approvals" element={<RegistrationApprovals />} />
                <Route path="alumni/directory" element={<AlumniDirectory />} />
                <Route path="alumni/profiles" element={<AlumniProfiles />} />
                <Route path="alumni/records" element={<AllAlumniRecords />} />
                
                {/* Placeholders */}
                <Route path="tracking/career" element={<ModulePlaceholder title="Career Tracking" module="Admin" />} />
                <Route path="jobs/board" element={<ModulePlaceholder title="Manage Job Board" module="Admin" />} />
                <Route path="events/calendar" element={<ModulePlaceholder title="Events Calendar" module="Admin" />} />
                <Route path="reports" element={<ModulePlaceholder title="System Reports" module="Admin" />} />

                <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
              </Routes>
            </DashboardLayout>
          </ProtectedRoute>
      } />

      {/* =========================================================
          SUPER ADMIN PORTAL
         ========================================================= */}
      <Route path="/superadmin/*" element={
          <ProtectedRoute allowedRoles={['superadmin']}>
            <DashboardLayout>
              <Routes>
                <Route path="dashboard" element={<ModulePlaceholder title="Super Admin Dashboard" module="SuperAdmin" />} />
                <Route path="settings" element={<ModulePlaceholder title="System Settings" module="SuperAdmin" />} />
                <Route path="*" element={<Navigate to="/superadmin/dashboard" replace />} />
              </Routes>
            </DashboardLayout>
          </ProtectedRoute>
      } />

      {/* =========================================================
          ALUMNI PORTAL
         ========================================================= */}
      <Route path="/alumni/*" element={
          <ProtectedRoute allowedRoles={['alumni']}>
            <DashboardLayout>
              <Routes>
                <Route path="dashboard" element={<AlumniDashboard />} />
                <Route path="profile" element={<ModulePlaceholder title="My Profile" module="Alumni" />} />
                <Route path="jobs" element={<ModulePlaceholder title="Job Opportunities" module="Alumni" />} />
                <Route path="events" element={<ModulePlaceholder title="Upcoming Events" module="Alumni" />} />
                <Route path="*" element={<Navigate to="/alumni/dashboard" replace />} />
              </Routes>
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;