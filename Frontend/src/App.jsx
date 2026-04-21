import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { MainLayout } from './layouts/MainLayout';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { PendingApproval } from './pages/PendingApproval';

import { useAuth } from './context/AuthContext';
import { AdminDashboard } from './pages/AdminDashboard';
import { CitizenDashboard } from './pages/CitizenDashboard';
import { OfficerDashboard } from './pages/OfficerDashboard';
import { SupervisorDashboard } from './pages/SupervisorDashboard';
import { ReportPothole } from './pages/ReportPothole';
import { LandingPage } from './pages/LandingPage';
import { EngineerDashboard } from './pages/EngineerDashboard';
import { UserManagement } from './pages/UserManagement';
import { AllComplaints } from './pages/AllComplaints';

const DashboardSwitch = () => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" />

  switch (user.role) {
    case 'ADMIN':
      return <AdminDashboard />;
    case 'CITIZEN':
      return <CitizenDashboard />;
    case 'MUNICIPAL_OFFICER':
      return <OfficerDashboard />;
    case 'SUPERVISOR':
      return <SupervisorDashboard />;
    case 'ENGINEER':
      return <EngineerDashboard />;
    default:
      return <div>Welcome to Dashboard. Role not recognized.</div>;
  }
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/pending" element={<PendingApproval />} />
          
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }>
            <Route index element={<DashboardSwitch />} />
            <Route path="report" element={<ReportPothole />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="complaints" element={<AllComplaints />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
