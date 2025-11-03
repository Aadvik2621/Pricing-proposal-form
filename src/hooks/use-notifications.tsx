import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Notification as NotificationType } from '@/types/comments';

export const useNotifications = (userId: string) => {
  const [notifications, setNotifications] = useState<NotificationType[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    // Load notifications from storage
    const stored = localStorage.getItem(`notifications_${userId}`);
    if (stored) {
      const parsed = JSON.parse(stored) as NotificationType[];
      setNotifications(parsed);
      setUnreadCount(parsed.filter((n: NotificationType) => !n.isRead).length);
    }
  }, [userId]);

  const addNotification = (notification: Omit<NotificationType, "id" | "isRead" | 'createdAt'>) => {
    const now = new Date().toISOString();
    const newNotification: NotificationType = {
      ...notification,
      id: crypto.randomUUID(),
      isRead: false,
      createdAt: now,
      timestamp: (notification as any).timestamp || now,
    };

    setNotifications(prev => {
      const updated = [newNotification, ...prev];
      localStorage.setItem(`notifications_${userId}`, JSON.stringify(updated));
      return updated;
    });
    setUnreadCount(prev => prev + 1);
  };

  const markAsRead = (notificationId: string) => {
    setNotifications(prev => {
      const updated = prev.map(n => 
        n.id === notificationId ? { ...n, isRead: true } : n
      );
      localStorage.setItem(`notifications_${userId}`, JSON.stringify(updated));
      return updated;
    });
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const markAllAsRead = () => {
    setNotifications(prev => {
      const updated = prev.map(n => ({ ...n, isRead: true }));
      localStorage.setItem(`notifications_${userId}`, JSON.stringify(updated));
      return updated;
    });
    setUnreadCount(0);
  };

  return {
    notifications,
    unreadCount,
    addNotification,
    markAsRead,
    markAllAsRead,
  };
};

interface NotificationToastProps {
  notification: NotificationType;
  onDismiss: () => void;
}

export const NotificationToast: React.FC<NotificationToastProps> = ({
  notification,
  onDismiss,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -50 }}
      className="bg-white rounded-lg shadow-lg p-4 mb-2 border border-primary/10"
    >
      <div className="flex items-start gap-3">
        <div className="bg-primary/10 p-2 rounded-full">
          <Bell className="h-4 w-4 text-primary" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium">{notification.message}</p>
          <p className="text-xs text-muted-foreground">
            {new Date(notification.timestamp).toLocaleString()}
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onDismiss}
          className="h-6 w-6 p-0"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  );
};