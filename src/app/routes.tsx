import { createBrowserRouter, Navigate } from 'react-router';
import { CalendarView } from './pages/CalendarView';
import { AdminLogin } from './pages/AdminLogin';
import { AdminDashboard } from './pages/AdminDashboard';
import { ProtectedRoute } from './components/calendar/ProtectedRoute';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <CalendarView />,
  },
  {
    path: '/admin',
    element: <AdminLogin />,
  },
  {
    path: '/admin/dashboard',
    element: (
      <ProtectedRoute>
        <AdminDashboard />
      </ProtectedRoute>
    ),
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);