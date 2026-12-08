import api from "./axiosInstance";

// This helper returns the Axios response because the shared header reads its
// `data.count` field for the notification badge.
export const getUnreadCount = () =>
  api.get("/notifications/unread-count");

// Existing notification-page helper returns the response body.
export const getUnreadNotificationCount = async () => {
  const response = await api.get("/notifications/unread-count");
  return response.data;
};

export const getNotifications = (page = 1) =>
  api.get("/notifications", { params: { page } });

export const markNotificationRead = (notificationId) =>
  api.put(`/notifications/${encodeURIComponent(notificationId)}/read`);

export const markAllNotificationsRead = () =>
  api.put("/notifications/read-all");
