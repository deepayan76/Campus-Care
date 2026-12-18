import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { ToastProvider } from './hooks/useToast';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';
import ToastContainer from './components/ToastContainer';

import LandingPage from './pages/LandingPage';
import CataloguePage from './pages/CataloguePage';
import SubmitRequestPage from './pages/SubmitRequestPage';
import TrackRequestPage from './pages/TrackRequestPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import UserDashboardPage from './pages/UserDashboardPage';
import MyRequestsPage from './pages/MyRequestsPage';
import RequestDetailPage from './pages/RequestDetailPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import TeamDashboardPage from './pages/TeamDashboardPage';
import TeamRequestDetailPage from './pages/TeamRequestDetailPage';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/catalogue" element={<CataloguePage />} />
            <Route path="/submit" element={<SubmitRequestPage />} />
            <Route path="/track" element={<TrackRequestPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['USER', 'DEPT_ADMIN', 'TEAM_MEMBER']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<UserDashboardPage />} />
            <Route path="submit" element={<SubmitRequestPage />} />
            <Route path="requests" element={<MyRequestsPage />} />
            <Route path="requests/:requestCode" element={<RequestDetailPage />} />
          </Route>

          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['DEPT_ADMIN']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboardPage />} />
          </Route>

          <Route
            path="/team"
            element={
              <ProtectedRoute allowedRoles={['TEAM_MEMBER']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<TeamDashboardPage />} />
            <Route path="requests/:requestCode" element={<TeamRequestDetailPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
      </AuthProvider>
    </ToastProvider>
  );
}
