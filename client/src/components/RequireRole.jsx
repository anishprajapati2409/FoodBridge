import { Navigate } from 'react-router-dom';
import { useDemoUser, homeForRole } from '../context/DemoUserContext.jsx';

// Route guard (UI convenience only; the API enforces roles itself)
export default function RequireRole({ roles, children }) {
  const { user } = useDemoUser();
  if (!user) return <Navigate to="/role" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homeForRole(user.role)} replace />;
  return children;
}
