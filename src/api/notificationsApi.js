import api from "./axiosInstance";

const dataFrom = (request) => request.then((response) => response.data);

export const getUnreadNotificationCount = () =>
  dataFrom(api.get("/notifications/unread-count"));

export const markNotificationRead = (notificationId) =>
  dataFrom(api.put(`/notifications/${notificationId}/read`));

export const markAllNotificationsRead = () =>
  dataFrom(api.put("/notifications/read-all"));
