
import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import { getNotifications } from '../api/notificationsApi';
import './Notifications.css';

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await getNotifications(1);

      setNotifications(response.data?.notifications?.data || []);
    } catch (err) {
      console.error('Error fetching notifications:', err);
      setError(
        err.response?.data?.message ||
        'Failed to load notifications.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid">
      <div className="row">
        <Sidebar />

        <div className="col-md-10 col-lg-10 ms-auto px-0 main-content">

          <nav className="navbar navbar-expand navbar-light navbar-top px-4 py-2">
            <div className="container-fluid">
              <button
                className="btn d-md-none me-2 p-1 border-0"
                type="button"
                data-bs-toggle="offcanvas"
                data-bs-target="#sidebarOffcanvas"
                style={{ color: '#1e293b', fontSize: '1.2rem' }}
              >
                <i className="bi bi-list"></i>
              </button>

              <span className="navbar-text ms-0 fw-semibold fs-5 text-dark">
                Notification Center
              </span>
            </div>
          </nav>

          <div className="content-wrapper">

            <div className="card shadow-sm border-0" style={{ borderRadius: '12px' }}>

              <div
                className="card-header bg-white px-4 py-3 d-flex justify-content-between align-items-center"
                style={{ borderBottom: '1px solid #f1f5f9' }}
              >
                <h6 className="m-0 fw-bold" style={{ color: '#1e293b' }}>
                  <i className="bi bi-bell me-2" style={{ color: '#4f46e5' }}></i>
                  Notification Feed
                </h6>

                <button
                  className="btn btn-sm"
                  style={{
                    background: '#f1f5f9',
                    color: '#475569',
                    borderRadius: '8px',
                    fontWeight: '600'
                  }}
                  onClick={fetchNotifications}
                >
                  <i className="bi bi-arrow-clockwise me-1"></i>
                  Refresh
                </button>
              </div>

              <div className="card-body px-3 py-3" id="notif-list-container">

                {loading && (
                  <div className="text-center py-5">
                    <div className="spinner-border text-primary"></div>
                    <p className="text-muted mt-2 mb-0">
                      Loading notifications...
                    </p>
                  </div>
                )}

                {!loading && error && (
                  <div className="alert alert-danger text-center">
                    {error}
                    <button
                      className="btn btn-sm btn-outline-danger ms-2"
                      onClick={fetchNotifications}
                    >
                      Retry
                    </button>
                  </div>
                )}

                {!loading && !error && notifications.length === 0 && (
                  <div className="text-center py-5">
                    <i
                      className="bi bi-bell-slash"
                      style={{ fontSize: '2.5rem', color: '#94a3b8' }}
                    ></i>

                    <h6 className="fw-semibold mt-3">
                      No notifications yet
                    </h6>

                    <p className="text-muted small mb-0">
                      You're all caught up!
                    </p>
                  </div>
                )}

                {!loading && !error && notifications.map((notification, index) => (
                  <React.Fragment key={notification.id || index}>
                    <div className="notif-item mb-1">
                      <div className="d-flex align-items-start gap-3">

                        <div
                          className="notif-icon"
                          style={{ background: '#4f46e5' }}
                        >
                          <i className="bi bi-bell"></i>
                        </div>

                        <div className="flex-grow-1 min-width-0">
                          <div className="d-flex justify-content-between align-items-start gap-2">

                            <div className="flex-grow-1 min-width-0">
                              <div className="fw-semibold text-dark">
                                {notification.title || 'Notification'}
                              </div>

                              <div className="text-muted small mt-1">
                                {notification.message || notification.body || ''}
                              </div>
                            </div>

                            <div className="notif-time">
                              {notification.created_at
                                ? new Date(notification.created_at).toLocaleString()
                                : ''}
                            </div>

                          </div>
                        </div>

                      </div>
                    </div>

                    {index !== notifications.length - 1 && (
                      <hr className="my-1 mx-2" style={{ opacity: '.3' }} />
                    )}
                  </React.Fragment>
                ))}

              </div>
            </div>
          </div>

          <footer
            className="text-center mt-auto border-top py-3 text-muted"
            style={{ background: '#fff' }}
          >
            &copy; 2026 Pedestal Classroom. All rights reserved.
          </footer>

        </div>
      </div>
    </div>
  );
}

export default Notifications;
