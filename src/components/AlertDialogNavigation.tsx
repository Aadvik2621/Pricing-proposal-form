// AlertDialogNavigation.tsx
import React, { useCallback, useEffect, useRef } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Loader2 } from "lucide-react";

interface AlertDialogNavigationProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void>;
  isNavigating: boolean;
  title?: string;
  description?: string;
}

export function AlertDialogNavigation({
  open,
  onOpenChange,
  onConfirm,
  isNavigating,
  title = "Leave form?",
  description = "Any unsaved changes will be lost. Are you sure you want to leave?"
}: AlertDialogNavigationProps) {
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

    const handleCancel = useCallback(() => {
      if (!isNavigating && isMounted.current) {
        onOpenChange(false);
      }
    }, [isNavigating, onOpenChange]);

    const handleConfirm = useCallback(async (e: React.MouseEvent) => {
      e.preventDefault();
      if (!isNavigating && isMounted.current) {
        try {
          await onConfirm();
          // Only close the dialog if navigation was successful
          if (isMounted.current) {
            onOpenChange(false);
          }
        } catch (error) {
          console.error('Navigation confirmation error:', error);
          if (isMounted.current) {
            onOpenChange(false);
          }
        }
      }
    }, [isNavigating, onConfirm, onOpenChange]);

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isNavigating} onClick={handleCancel}>
            Stay
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={isNavigating}
            onClick={handleConfirm}
          >
            {isNavigating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Leaving...
              </>
            ) : (
              "Leave"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}