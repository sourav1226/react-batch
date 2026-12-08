import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import "./AdminStatus.css";
import { getAdminStatus } from "../api/dashboardAdminApi";

function AdminStatus() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getAdminStatus()
      .then((result) => { if (active) setData(result); })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || requestError.message || "Could not load system status.");
      });
    return () => { active = false; };
  }, []);

  return (
    <div className="container-fluid">
      <div className="row">
        <Sidebar />
        <div className="col-md-10 col-lg-10 ms-auto px-0 main-content">
          <nav className="navbar navbar-expand navbar-light navbar-top px-4 py-2">
            <div className="container-fluid">
              <span className="navbar-text fw-semibold fs-5 text-dark">System Health &amp; Diagnostics Status</span>
            </div>
          </nav>
          <div className="content-wrapper">
            <div className="card stat-card border-0 shadow-sm">
              <div className="card-header bg-white fw-semibold">System status</div>
              <div className="card-body">
                {error ? <div className="alert alert-danger mb-0" role="alert">{error}</div> :
                  data === null ? <div className="text-muted">Loading system status...</div> :
                  <pre className="bg-light border rounded p-3 mb-0 small text-wrap">{JSON.stringify(data, null, 2)}</pre>}
              </div>
            </div>
          </div>
          <footer className="text-center mt-auto border-top py-3 text-muted bg-white">&copy; 2026 Pedestal Classroom. All rights reserved.</footer>
        </div>
      </div>
    </div>
  );
}

export default AdminStatus;
