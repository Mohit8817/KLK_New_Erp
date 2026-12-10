/*
 * KLK Solar ERP System — Direct logout handler (route "pages/logout").
 * Clears session immediately and redirects straight to /login without an intermediate page.
 */
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function Logout() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    let active = true;
    void logout().finally(() => {
      if (active) {
        navigate('/login', { replace: true });
      }
    });
    return () => {
      active = false;
    };
  }, [logout, navigate]);

  return null;
}

export default Logout;
