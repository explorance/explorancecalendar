import { Navigate } from 'react-router';
import { useEvents } from '../../contexts/EventContext';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAdmin } = useEvents();

  if (!isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  return <>{children}</>;
}
