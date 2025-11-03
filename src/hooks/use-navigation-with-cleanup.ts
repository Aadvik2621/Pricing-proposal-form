import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from './use-toast';

export const useNavigationWithCleanup = (cleanupFn?: () => Promise<void>) => {
  const navigate = useNavigate();
  const [isNavigating, setIsNavigating] = useState(false);

  const navigateWithCleanup = useCallback(async (to: number | string) => {
    if (isNavigating) return;
    
    try {
      setIsNavigating(true);
      
      // Run cleanup if provided
      if (cleanupFn) {
        await cleanupFn();
      }

      // Small delay to ensure cleanup is complete
      await new Promise(resolve => setTimeout(resolve, 50));
      
      if (typeof to === 'number') {
        navigate(to);
      } else {
        navigate(to);
      }
    } catch (error) {
      console.error('Navigation error:', error);
      toast({
        title: "Error",
        description: "Failed to navigate. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsNavigating(false);
    }
  }, [navigate, cleanupFn, isNavigating]);

  return {
    navigateWithCleanup,
    isNavigating
  };
};