import { Navigate, Outlet } from 'react-router-dom';
import { adminAddresses } from '../auth';

function AdminRoute({ userAddress }) {
  const isAdmin = userAddress && adminAddresses.includes(userAddress);

  return isAdmin ? <Outlet /> : <Navigate to="/" />;
}

export default AdminRoute;
