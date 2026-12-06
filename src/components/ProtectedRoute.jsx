import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';

export function ProtectedRoute({ children }) {
  const token = useSelector((state) => state.auth.token);
  const location = useLocation();
  if (!token) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}

export function GuestRoute({ children }) {
  const token = useSelector((state) => state.auth.token);
  const location = useLocation();
  if (token) return <Navigate to={location.state?.from?.pathname || '/'} replace />;
  return children;
}
