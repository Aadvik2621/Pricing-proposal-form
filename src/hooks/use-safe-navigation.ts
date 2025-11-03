import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

export const useSafeNavigation = () => {
  const navigate = useNavigate();

  const safeNavigate = useCallback((to: number | string, options?: { replace?: boolean }) => {
    try {
      if (typeof to === 'number') {
        navigate(to);
      } else {
        navigate(to, options);
      }
      return true;
    } catch (error) {
      console.error('Navigation error:', error);
      return false;
    }
  }, [navigate]);

  return safeNavigate;
};