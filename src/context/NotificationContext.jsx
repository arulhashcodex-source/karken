import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { io } from "socket.io-client";
import { useProfile } from "./profileContext";
import { getNotifications, getUnreadCount, markAsRead as markAsReadApi, clearAllNotifications as clearAllApi } from "@/serviceApi/notification";
import { toast } from "sonner";

const NotificationContext = createContext(null);

const getSocketURL = () => {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
    return apiUrl.replace(/\/api$/, '');
};

const SOCKET_URL = getSocketURL();

export const NotificationProvider = ({ children }) => {
  const { profile } = useProfile();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [socket, setSocket] = useState(null);

  const fetchCount = useCallback(async () => {
    try {
      const countRes = await getUnreadCount();
      console.log("Initial unread count fetched:", countRes.data.result);
      setUnreadCount(countRes.data.result || 0);
    } catch (error) {
      console.error("Error fetching unread count:", error);
    }
  }, []);

  const refreshNotifications = useCallback(async () => {
    try {
      const notifsRes = await getNotifications("unread");
      setNotifications(notifsRes.data.result?.notifications || []);
      setUnreadCount(notifsRes.data.result?.unreadCount || 0);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  }, []);

  useEffect(() => {
    if (profile && profile._id) {
      fetchCount();

      console.log("Attempting Socket connection to:", SOCKET_URL);
      const newSocket = io(SOCKET_URL, {
        transports: ['websocket', 'polling'],
        query: { token: localStorage.getItem("token") }
      });

      newSocket.on("connect", () => {
        console.log("Socket connected successfully with ID:", newSocket.id);
        console.log("Joining user room:", profile._id);
        newSocket.emit("join_user", { userId: profile._id });
      });

      newSocket.on("connect_error", (err) => {
        console.error("Socket connection error:", err.message);
      });

      newSocket.on("notification", (notification) => {
        console.log("Received socket notification:", notification);
        setNotifications((prev) => [notification, ...prev]);
        setUnreadCount((prev) => prev + 1);
        
        toast.info(notification.title || "New Notification", {
          description: notification.message,
        });
      });

      newSocket.on("notificationCount", ({ unreadCount }) => {
        console.log("Received socket unreadCount:", unreadCount);
        setUnreadCount(unreadCount);
      });

      setSocket(newSocket);

      return () => {
        newSocket.disconnect();
      };
    } else {
        setNotifications([]);
        setUnreadCount(0);
        if (socket) {
            socket.disconnect();
            setSocket(null);
        }
    }
  }, [profile, fetchCount]);

  const markAsRead = async (id) => {
    try {
      await markAsReadApi(id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const clearAll = async () => {
    try {
      await clearAllApi();
      setNotifications([]);
      setUnreadCount(0);
    } catch (error) {
      console.error("Error clearing notifications:", error);
    }
  };

  const value = {
    notifications,
    unreadCount,
    markAsRead,
    clearAll,
    refreshNotifications
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotifications must be used within a NotificationProvider");
  }
  return context;
};
