import axiosInstance from "./BaseUrl";



export const getNotifications = async (status) => {
  const response = await axiosInstance.get(`/notifications${status ? `?status=${status}` : ""}`);
  return response;
};

export const getUnreadCount = async () => {
  const response = await axiosInstance.get("/notifications/unread-count");
  return response;
};

export const markAsRead = async (id) => {
  const response = await axiosInstance.patch(`/notifications/mark-as-read?id=${id || ""}`);
  return response;
};

export const clearAllNotifications = async () => {
  const response = await axiosInstance.delete("/notifications/clear-all");
  return response;
};
