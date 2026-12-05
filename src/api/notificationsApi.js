
import api from './axiosInstance';

// Get all notifications
export const getNotifications = (page = 1) => {
  return api.get('/notifications', {
    params: { page },
  });
};

// Get unread notification count
export const getUnreadCount = () => {
  return api.get('/notifications/unread-count');
};
