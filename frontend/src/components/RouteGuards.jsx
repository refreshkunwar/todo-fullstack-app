// components/RouteGuards.jsx - decides who may open which page
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { DashboardSkeleton } from './Skeletons.jsx';

// Dashboard: visitors without a session are sent to the login page
export function ProtectedRoute() {
  const { user, checking } = useAuth();
  if (checking) return <DashboardSkeleton />;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

// Login and signup: people who already have a session go straight to their tasks
export function GuestRoute() {
  const { user, checking } = useAuth();
  if (checking) return null;
  return user ? <Navigate to="/" replace /> : <Outlet />;
}
