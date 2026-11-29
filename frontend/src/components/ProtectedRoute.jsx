import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Renders children only for logged-in users with an allowed role
export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-8 text-center text-gray-500">Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}
