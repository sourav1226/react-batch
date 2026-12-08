import React, { useCallback, useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import "./Notifications.css";
import {
  getNotifications,
  getUnreadNotificationCount,
  markAllNotificationsRead as markAllNotificationsReadApi,
  markNotificationRead as markNotificationReadApi,
} from "../api/notificationsApi";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(null);
  const [readIds, setReadIds] = useState(() => new Set());
  const [allRead, setAllRead] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [showToast, setShowToast] = useState(false);

  const loadUnreadCount = useCallback(async () => {
    try {
      setUnreadCount(await getUnreadNotificationCount());
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || "Could not load unread notification count.");
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await getNotifications(1);
      const payload = response.data;
      const list = payload?.notifications?.data ?? payload?.notifications ?? payload?.data ?? payload;
      setNotifications(Array.isArray(list) ? list : []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || "Could not load notifications.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    loadUnreadCount();
  }, [fetchNotifications, loadUnreadCount]);

  const markOneRead = async (notificationId) => {
    if (notificationId === null || notificationId === undefined) return;
    setActionLoading(true);
    setError("");
    try {
      await markNotificationReadApi(notificationId);
      setReadIds((previous) => new Set(previous).add(String(notificationId)));
      await loadUnreadCount();
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || "Could not mark this notification as read.");
    } finally {
      setActionLoading(false);
    }
  };

  const markAllRead = async () => {
    setActionLoading(true);
    setError("");
    try {
      await markAllNotificationsReadApi();
      setAllRead(true);
      setReadIds((previous) => new Set([...previous, ...notifications.map((item) => String(item.id))]));
      setShowToast(true);
      window.setTimeout(() => setShowToast(false), 3500);
      await loadUnreadCount();
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || "Could not mark notifications as read.");
    } finally {
      setActionLoading(false);
    }
  };

  const unreadCountLabel = unreadCount === null
    ? "—"
    : typeof unreadCount === "object"
    ? JSON.stringify(unreadCount)
    : String(unreadCount);

  return (
    <>
      <div className="container-fluid">
        <div className="row">
          <Sidebar />
          <div className="col-md-10 col-lg-10 ms-auto px-0 main-content">
            <nav className="navbar navbar-expand navbar-light navbar-top px-4 py-2">
              <div className="container-fluid">
                <button className="btn d-md-none me-2 p-1 border-0" type="button" data-bs-toggle="offcanvas" data-bs-target="#sidebarOffcanvas" style={{ color: "#1e293b", fontSize: "1.2rem" }}>
                  <i className="bi bi-list" />
                </button>
                <span className="navbar-text fw-semibold fs-5 text-dark">Notification Center</span>
              </div>
            </nav>

            <div className="content-wrapper">
              <div className="card shadow-sm border-0" style={{ borderRadius: 12 }}>
                <div className="card-header bg-white px-4 py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
                  <h6 className="m-0 fw-bold text-dark"><i className="bi bi-bell me-2 text-primary" />Notification Feed</h6>
                  <span className="badge bg-primary">Unread: {unreadCountLabel}</span>
                  <div className="d-flex gap-2">
                    <button className="btn btn-sm btn-outline-secondary" type="button" onClick={fetchNotifications} disabled={loading || actionLoading}>
                      <i className="bi bi-arrow-clockwise me-1" />Refresh
                    </button>
                    <button className="btn btn-sm btn-primary" type="button" onClick={markAllRead} disabled={actionLoading || allRead}>
                      <i className="bi bi-check2-all me-1" />{actionLoading ? "Working..." : "Mark All Read"}
                    </button>
                  </div>
                </div>

                <div className="card-body px-3 py-3" id="notif-list-container">
                  {error && <div className="alert alert-danger" role="alert">{error}</div>}
                  {loading && <div className="text-center py-5"><div className="spinner-border text-primary" /><p className="text-muted mt-2 mb-0">Loading notifications...</p></div>}
                  {!loading && !error && notifications.length === 0 && <div className="text-center py-5"><i className="bi bi-bell-slash text-muted fs-2" /><h6 className="fw-semibold mt-3">No notifications yet</h6><p className="text-muted small mb-0">You're all caught up!</p></div>}
                  {!loading && notifications.map((notification, index) => {
                    const notificationId = notification.id;
                    const isRead = allRead || readIds.has(String(notificationId));
                    return (
                      <React.Fragment key={notificationId ?? index}>
                        <div className={`notif-item ${isRead ? "" : "unread"} mb-1`}>
                          <div className="d-flex align-items-start gap-3">
                            <div className="notif-icon" style={{ background: "#4f46e5" }}><i className="bi bi-bell" /></div>
                            <div className="flex-grow-1 min-width-0">
                              <div className="d-flex justify-content-between align-items-start gap-2">
                                <div className="flex-grow-1 min-width-0">
                                  <div className="fw-semibold text-dark">{notification.title || "Notification"}</div>
                                  <div className="text-muted small mt-1">{notification.message || notification.body || ""}</div>
                                </div>
                                <div className="notif-time">{notification.created_at ? new Date(notification.created_at).toLocaleString() : ""}</div>
                              </div>
                              {!isRead && <button className="btn btn-sm btn-link px-0 mt-1" type="button" onClick={() => markOneRead(notificationId)} disabled={actionLoading || notificationId == null}>Mark as read</button>}
                            </div>
                          </div>
                        </div>
                        {index !== notifications.length - 1 && <hr className="my-1 mx-2" style={{ opacity: ".3" }} />}
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            </div>

            <footer className="text-center mt-auto border-top py-3 text-muted bg-white">&copy; 2026 Pedestal Classroom. All rights reserved.</footer>
          </div>
        </div>
      </div>
      {showToast && <div className="toast-container position-fixed bottom-0 end-0 p-3" style={{ zIndex: 1100 }}><div className="toast show align-items-center border-0"><div className="d-flex"><div className="toast-body">All notifications marked as read.</div><button type="button" className="btn-close me-2 m-auto" onClick={() => setShowToast(false)} aria-label="Close" /></div></div></div>}
    </>
  );
}

export default Notifications;
