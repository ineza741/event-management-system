import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import ToastHost from './components/ui/ToastHost';
import ProtectedRoute from './routes/ProtectedRoute';
import AccessDenied from './pages/AccessDenied';
import BookingsPage from './pages/BookingsPage';
import CategoriesPage from './pages/CategoriesPage';
import ClientDashboard from './pages/dashboards/ClientDashboard';
import EventDetailsPage from './pages/EventDetailsPage';
import EventsPage from './pages/EventsPage';
import FeedbackPage from './pages/FeedbackPage';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import ManagerDashboard from './pages/dashboards/ManagerDashboard';
import AdminDashboard from './pages/dashboards/AdminDashboard';
import RegisterPage from './pages/RegisterPage';
import ReportsPage from './pages/ReportsPage';
import UsersPage from './pages/UsersPage';
import VenuesPage from './pages/VenuesPage';

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/access-denied" element={<AccessDenied />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/app" element={<AppLayout />}>
            <Route index element={<Navigate to="/app/events" replace />} />
            <Route element={<ProtectedRoute roles={['admin']} />}>
              <Route path="admin" element={<AdminDashboard />} />
              <Route path="users" element={<UsersPage />} />
            </Route>
            <Route element={<ProtectedRoute roles={['manager']} />}>
              <Route path="manager" element={<ManagerDashboard />} />
            </Route>
            <Route element={<ProtectedRoute roles={['client']} />}>
              <Route path="client" element={<ClientDashboard />} />
            </Route>
            <Route path="events" element={<EventsPage />} />
            <Route path="events/:eventId" element={<EventDetailsPage />} />
            <Route path="bookings" element={<BookingsPage />} />
            <Route path="feedback" element={<FeedbackPage />} />
            <Route path="venues" element={<VenuesPage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route element={<ProtectedRoute roles={['admin', 'manager']} />}>
              <Route path="reports" element={<ReportsPage />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastHost />
    </>
  );
}
