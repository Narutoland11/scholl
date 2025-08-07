import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import theme from './theme';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import AdminLogin from './components/auth/AdminLogin';
import ProtectedRoute from './components/auth/ProtectedRoute';
import UnifiedLayout from './components/shared/UnifiedLayout';
// Admin Components
import AdminDashboard from './components/admin/AdminDashboard';
import UsersManagement from './components/admin/UsersManagement';
import ReservationsManagement from './components/admin/ReservationsManagement';
import ComputersManagement from './components/admin/ComputersManagement';
import SchedulesManagement from './components/admin/SchedulesManagement';
import ProblemsManagement from './components/admin/ProblemsManagement';
import ReportsManagement from './components/admin/ReportsManagement';
// User Components
import UserInterface from './components/user/UserInterface';
import UserProfile from './components/user/UserProfile';
import ReservationHistory from './components/user/ReservationHistory';
import ReportIssue from './components/user/ReportIssue';
import NotificationsPanel from './components/user/NotificationsPanel';
import UserSettings from './components/user/UserSettings';

const AppRoutes: React.FC = () => {
  const { currentUser, isAdmin } = useAuth();

  if (!currentUser) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      {/* Admin Routes - Integrated with Unified Layout */}
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute adminOnly>
            <UnifiedLayout>
              <Routes>
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="users" element={<UsersManagement />} />
                <Route path="reservations" element={<ReservationsManagement />} />
                <Route path="computers" element={<ComputersManagement />} />
                <Route path="schedules" element={<SchedulesManagement />} />
                <Route path="problems" element={<ProblemsManagement />} />
                <Route path="reports" element={<ReportsManagement />} />
                <Route index element={<Navigate to="dashboard" replace />} />
              </Routes>
            </UnifiedLayout>
          </ProtectedRoute>
        }
      />

      {/* User Routes - Integrated with Unified Layout */}
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <UnifiedLayout>
              <Routes>
                <Route path="dashboard" element={<UserInterface />} />
                <Route path="profile" element={<UserProfile />} />
                <Route path="history" element={<ReservationHistory />} />
                <Route path="report-issue" element={<ReportIssue />} />
                <Route path="notifications" element={<NotificationsPanel />} />
                <Route path="settings" element={<UserSettings />} />
                <Route path="reservations" element={<ReservationHistory />} />
                <Route path="computers" element={<UserInterface />} />
                <Route index element={<Navigate to="dashboard" replace />} />
              </Routes>
            </UnifiedLayout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <AppRoutes />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
