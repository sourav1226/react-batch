import { useEffect, useState } from "react";
import "./AdminLogs.css";
import Sidebar from "../components/Sidebar";
import { getAdminLogs, getAdminSystemLogs } from "../api/dashboardAdminApi";

function AdminLogs() {
  const [view, setView] = useState("activity");
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [level, setLevel] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadLogs = async () => {
    setLoading(true);
    setError("");
    setData(null);
    try {
      const result = view === "activity"
        ? await getAdminLogs({ search, type, level })
        : await getAdminSystemLogs({ level, search, page: 1 });
      setData(result);
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || "Could not load logs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
    // Filters are submitted explicitly; only tab changes trigger this effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  return (
    <div className="container-fluid">
      <div className="row">
        <Sidebar />
        <div className="col-md-10 col-lg-10 ms-auto px-0 main-content">
          <nav className="navbar navbar-expand navbar-light navbar-top px-4 py-2">
            <div className="container-fluid">
              <span className="navbar-text fw-semibold fs-5 text-dark">Activity &amp; Security Audit Logs</span>
            </div>
          </nav>
          <div className="content-wrapper">
            <ul className="nav nav-tabs mb-3">
              <li className="nav-item">
                <button className={`nav-link ${view === "activity" ? "active" : ""}`} onClick={() => setView("activity")}>Activity Logs</button>
              </li>
              <li className="nav-item">
                <button className={`nav-link ${view === "system" ? "active" : ""}`} onClick={() => setView("system")}>System Exception Logs</button>
              </li>
            </ul>
            <div className="card shadow-sm border-0">
              <div className="card-header bg-white px-4 py-3 fw-bold">
                {view === "activity" ? "Audit Log Entries" : "System Log Entries"}
              </div>
              <div className="card-body px-4 py-3">
                <form className="row g-2 mb-3" onSubmit={(event) => { event.preventDefault(); loadLogs(); }}>
                  <div className="col-md-4">
                    <input className="form-control form-control-sm" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search logs..." />
                  </div>
                  {view === "activity" && (
                    <div className="col-md-3">
                      <select className="form-select form-select-sm" value={type} onChange={(event) => setType(event.target.value)}>
                        <option value="">All Log Types</option><option value="login">Login</option><option value="create">Create</option><option value="update">Update</option><option value="block">Block</option>
                      </select>
                    </div>
                  )}
                  <div className="col-md-3">
                    <select className="form-select form-select-sm" value={level} onChange={(event) => setLevel(event.target.value)}>
                      <option value="">All Levels</option><option value="info">Info</option><option value="warning">Warning</option><option value="error">Error</option>
                    </select>
                  </div>
                  <div className="col-md-2">
                    <button className="btn btn-primary btn-sm w-100" type="submit" disabled={loading}>{loading ? "Loading..." : "Search"}</button>
                  </div>
                </form>
                {error && <div className="alert alert-danger" role="alert">{error}</div>}
                {loading && <div className="text-muted">Loading logs...</div>}
                {!loading && !error && data !== null && <pre className="bg-light border rounded p-3 mb-0 small text-wrap">{JSON.stringify(data, null, 2)}</pre>}
              </div>
            </div>
          </div>
          <footer className="text-center mt-auto border-top py-3 text-muted bg-white">&copy; 2026 Pedestal Class Room. All rights reserved.</footer>
        </div>
      </div>
    </div>
  );
}

export default AdminLogs;
