import { useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export function useNavigation() {
  const navigate = useNavigate();
  const [isNavigating, setIsNavigating] = useState(false);
  const [showExitDialog, setShowExitDialog] = useState(false);
  const navigationTimeoutRef = useRef<NodeJS.Timeout>();
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      if (navigationTimeoutRef.current) {
        clearTimeout(navigationTimeoutRef.current);
      }
    };
  }, []);

  const handleNavigation = useCallback(async (path: string, options?: { replace?: boolean }) => {
    if (!isMounted.current || isNavigating) return false;

    setIsNavigating(true);
    setShowExitDialog(false);

    try {
      // Clear any pending navigation timeouts
      if (navigationTimeoutRef.current) {
        clearTimeout(navigationTimeoutRef.current);
      }

      // Add a small delay to allow state updates to complete
      await new Promise(resolve => {
        navigationTimeoutRef.current = setTimeout(resolve, 50);
      });

      if (isMounted.current) {
        navigate(path, options);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Navigation error:', error);
      return false;
    } finally {
      if (isMounted.current) {
        setIsNavigating(false);
      }
    }
  }, [navigate, isNavigating]);

  return {
    isNavigating,
    showExitDialog,
    setShowExitDialog,
    handleNavigation
  };
}