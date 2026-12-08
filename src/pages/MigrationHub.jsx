import React, { useCallback, useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import "./MigrationHub.css";
import {
  loadMigrationProgress,
  runMigrations,
  saveMigrationProgress,
  syncDatabaseFromOneDrive,
  syncTeamsRecordings,
} from "../api/migrationHubApi";

function MigrationHubApiControls() {
  const [progress, setProgress] = useState(null);
  const [payloadText, setPayloadText] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeOperation, setActiveOperation] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const loadProgress = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await loadMigrationProgress();
      setProgress(response);
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || "Could not load migration progress.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadProgress(); }, [loadProgress]);

  const runOperation = async (name, operation) => {
    setActiveOperation(name);
    setError("");
    setResult(null);
    try {
      const response = await operation();
      setResult({ operation: name, response });
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || `${name} failed.`);
    } finally {
      setActiveOperation("");
    }
  };

  const saveProgress = async (event) => {
    event.preventDefault();
    let payload;
    try {
      payload = JSON.parse(payloadText);
    } catch {
      setError("Enter valid JSON for the migration progress request body.");
      return;
    }
    await runOperation("Save migration progress", () => saveMigrationProgress(payload));
  };

  return (
    <div className="glass-panel mb-3">
      <h6 className="text-white fw-bold mb-3">API Operations</h6>
      <div className="d-flex flex-wrap gap-2 mb-3">
        <button className="btn btn-sm btn-outline-light" disabled={Boolean(activeOperation)} onClick={() => runOperation("Run migrations", runMigrations)}>
          {activeOperation === "Run migrations" ? "Running..." : "Run migrations"}
        </button>
        <button className="btn btn-sm btn-outline-light" disabled={Boolean(activeOperation)} onClick={() => runOperation("Sync Teams recordings", syncTeamsRecordings)}>
          {activeOperation === "Sync Teams recordings" ? "Syncing..." : "Sync Teams recordings"}
        </button>
        <button className="btn btn-sm btn-outline-light" disabled={Boolean(activeOperation)} onClick={() => runOperation("Sync database from OneDrive", syncDatabaseFromOneDrive)}>
          {activeOperation === "Sync database from OneDrive" ? "Syncing..." : "Sync database from OneDrive"}
        </button>
        <button className="btn btn-sm btn-outline-info" disabled={loading || Boolean(activeOperation)} onClick={loadProgress}>
          {loading ? "Loading..." : "Reload progress"}
        </button>
      </div>
      {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}
      {result && <pre className="bg-dark text-light border rounded p-3 small text-wrap">{JSON.stringify(result, null, 2)}</pre>}
      <div className="mb-3">
        <div className="small text-secondary mb-1">Migration progress response</div>
        {loading && progress === null ? <div className="text-secondary">Loading...</div> : progress !== null ?
          <pre className="bg-dark text-light border rounded p-3 small text-wrap">{JSON.stringify(progress, null, 2)}</pre> :
          !error && <div className="text-secondary">No progress response.</div>}
      </div>
      <form onSubmit={saveProgress}>
        <label htmlFor="migration-save-payload" className="form-label small text-secondary">Save progress request JSON</label>
        <textarea id="migration-save-payload" className="form-control form-control-sm mb-2" rows="3" value={payloadText} onChange={(event) => setPayloadText(event.target.value)} placeholder='Enter the documented JSON request body' />
        <button type="submit" className="btn btn-sm btn-primary" disabled={Boolean(activeOperation) || !payloadText.trim()}>
          {activeOperation === "Save migration progress" ? "Saving..." : "Save progress"}
        </button>
      </form>
    </div>
  );
}

function MigrationHub() {
  return (
    <div className="migration-dashboard-body" data-theme="dark">

  <div className="container-fluid">
    <div className="row">
      
      {/* <!-- Left Sidebar Navigation --> */}
      <div className="col-md-2 col-lg-2 d-none d-md-block sidebar p-0 migration-sidebar">
        <div className="brand" style={{borderBottom:"1px solid var(--border-color)"}}>
          <div className="d-flex align-items-center gap-2">
            <div className="logo-icon">P</div>
            <div className="logo-text">
              <h1 className="mb-0 text-white">Pedestal</h1>
              <span>Academy</span>
            </div>
          </div>
        </div>
        <nav className="nav flex-column">
          <div className="sidebar-heading" style={{color:"var(--text-muted)"}}>Main</div>
          <NavLink className="nav-link text-white-50" to="/dashboard">
            <i className="bi bi-speedometer2"></i> Dashboard
          </NavLink>
          <NavLink className={({ isActive }) => `nav-link${isActive ? " active text-white" : " text-white-50"}`} to="/migration-hub" end style={({ isActive }) => (isActive ? {background:"linear-gradient(90deg, rgba(0, 130, 243, 0.12), transparent)", borderLeft:"3px solid var(--color-blue)", color:"var(--color-blue)"} : undefined)}>
            <i className="bi bi-git"></i> Migration Hub
          </NavLink>

          <div className="sidebar-heading" style={{color:"var(--text-muted)"}}>Academic</div>
          <NavLink className="nav-link text-white-50" to="/batches">
            <i className="bi bi-collection"></i> Batches
          </NavLink>
          <NavLink className="nav-link text-white-50" to="/attendance">
            <i className="bi bi-clipboard-check"></i> Attendance
          </NavLink>
          <NavLink className="nav-link text-white-50" to="/schedules">
            <i className="bi bi-calendar-event"></i> Schedules
          </NavLink>
          <a className="nav-link text-white-50" href="tasks.md" target="_blank" rel="noopener noreferrer">
            <i className="bi bi-journal-check"></i> Frontend Tracker
          </a>
        </nav>
      </div>

      {/* <!-- Mobile Sidebar Offcanvas --> */}
      <div className="offcanvas offcanvas-start offcanvas-sidebar d-md-none" tabIndex="-1" id="sidebarOffcanvas">
        <div className="brand">
          <img src="https://pedestaltechnoworld.com/front-end/asset/images/header-logo.png" alt="Pedestal"/>
          <button type="button" className="btn-close btn-close-white" data-bs-dismiss="offcanvas"></button>
        </div>
        <nav className="nav flex-column">
          <div className="sidebar-heading">Main</div>
          <NavLink className="nav-link" to="/dashboard" data-bs-dismiss="offcanvas">
            <i className="bi bi-speedometer2"></i> Dashboard
          </NavLink>
          <NavLink className={({ isActive }) => `nav-link${isActive ? " active" : ""}`} to="/migration-hub" end data-bs-dismiss="offcanvas">
            <i className="bi bi-git"></i> Migration Hub
          </NavLink>

          <div className="sidebar-heading">Academic</div>
          <NavLink className="nav-link" to="/batches" data-bs-dismiss="offcanvas">
            <i className="bi bi-collection"></i> Batches
          </NavLink>
          <NavLink className="nav-link" to="/attendance" data-bs-dismiss="offcanvas">
            <i className="bi bi-clipboard-check"></i> Attendance
          </NavLink>
          <NavLink className="nav-link" to="/schedules" data-bs-dismiss="offcanvas">
            <i className="bi bi-calendar-event"></i> Schedules
          </NavLink>
          <a className="nav-link" href="tasks.md" target="_blank" rel="noopener noreferrer" data-bs-dismiss="offcanvas">
            <i className="bi bi-journal-check"></i> Frontend Tracker
          </a>
        </nav>
      </div>

      {/* <!-- Right Main Content Area --> */}
      <div className="col-md-10 col-lg-10 ms-auto px-0 main-content" style={{backgroundColor: "var(--bg-dark)"}}>
        
        {/* <!-- Header Top navigation --> */}
        <nav className="navbar navbar-expand navbar-top px-4 py-2" style={{backgroundColor: "var(--bg-sidebar)", borderBottom: "1px solid var(--border-color)"}}>
          <div className="container-fluid">
            <button className="btn d-md-none me-2 p-1 border-0" type="button" data-bs-toggle="offcanvas" data-bs-target="#sidebarOffcanvas" style={{color: "var(--text-primary)", fontSize: "1.2rem"}}>
              <i className="bi bi-list"></i>
            </button>
            
            <span className="navbar-text ms-0 fw-semibold fs-5 text-white">
              Migration Hub (Laravel &rarr; React + Node)
            </span>
            
            <ul className="navbar-nav ms-auto align-items-center gap-2">
              {/* <!-- Global Progress bar capsule --> */}
              <div className="global-progress-capsule">
              <span
                className="text-secondary"
                style={{ fontSize: "0.75rem" }}
              >
                Progress
              </span>
                <div className="progress-bar-bg">
                <div
                  className="progress-bar-fill"
                  style={{ width: "78%" }}
                ></div>
                </div>
                <span id="global-progress-label">78%</span>
              </div>
            </ul>
          </div>
        </nav>

        {/* <!-- Main Inner Content Wrapper --> */}
        <div className="content-wrapper" style={{backgroundColor: "var(--bg-dark)"}}>
          <MigrationHubApiControls />
          
          {/* <!-- Statistics Cards Grid Dark --> */}
          <div className="stats-grid-dark">
            
            <div className="stat-card-dark card-glow-blue">
              <div className="stat-icon" style={{color: "var(--color-blue)"}}><i className="bi bi-code-slash"></i></div>
              <div className="stat-details-dark">
                <h3>Total Endpoints</h3>
                <div className="stat-number-dark text-white">42</div>
              </div>
            </div>

            <div className="stat-card-dark card-glow-green">
              <div className="stat-icon" style={{color: "var(--color-green)"}}><i className="bi bi-shield-check"></i></div>
              <div className="stat-details-dark">
                <h3>APIs Ready</h3>
                <div className="stat-number-dark text-white">33</div>
              </div>
            </div>

            <div className="stat-card-dark card-glow-yellow">
              <div className="stat-icon" style={{color: "var(--color-yellow)"}}><i className="bi bi-hourglass-split"></i></div>
              <div className="stat-details-dark">
                <h3>In Progress</h3>
                <div className="stat-number-dark text-white">6</div>
              </div>
            </div>

            <div className="stat-card-dark card-glow-purple">
              <div className="stat-icon" style={{color: "var(--color-purple)"}}><i className="bi bi-exclamation-triangle"></i></div>
              <div className="stat-details-dark">
                <h3>Pending</h3>
                <div className="stat-number-dark text-white">3</div>
              </div>
            </div>

          </div>

          {/* <!-- Bottom Splits: Routes list and Feature Progress --> */}
          <div className="row g-3">
            <div className="col-lg-8">
              <div className="glass-panel p-0 overflow-hidden">
                <div className="p-3 border-bottom border-secondary d-flex justify-content-between align-items-center" style={{borderColor: "var(--border-color) !important" }}>
                  <h6 className="mb-0 text-white fw-bold"><i className="bi bi-bezier2 me-1 text-primary"></i> API Route Mapping</h6>
                </div>
                
                <table className="routes-table">
                  <thead>
                    <tr style={{borderBottom: "1px solid var(--border-color)"}}>
                      <th className="ps-4" style={{backgroundColor: "var(--bg-sidebar)", borderBottom: "1px solid var(--border-color)", color: "var(--text-secondary)"}}>Method</th>
                      <th style={{backgroundColor: "var(--bg-sidebar)", borderBottom: "1px solid var(--border-color)", color: "var(--text-secondary)"}}>Laravel Monolith Route</th>
                      <th style={{backgroundColor: "var(--bg-sidebar)", borderBottom: "1px solid var(--border-color)", color: "var(--text-secondary)"}}>Express API Gateway Equivalent</th>
                      <th className="pe-4" style={{backgroundColor: "var(--bg-sidebar)", borderBottom: "1px solid var(--border-color)", color: "var(--text-secondary)"}}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    
                    {/* <!-- Row 1 --> */}
                    <tr className="migration-endpoint-row main-row" data-target="drawer-route-1">
                      <td className="ps-4"><span className="method-badge get">GET</span></td>
                      <td className="route-path">/dashboard</td>
                      <td className="api-path">/api/dashboard</td>
                      <td className="pe-4"><span className="badge bg-success">Completed</span></td>
                    </tr>
                    <tr className="route-details-row" id="drawer-route-1">
                      <td colSpan="4" className="p-0">
                        <div className="details-container">
                          <div className="details-box">
                                <h5>Express Knex Controller</h5>
                                    <pre>{`// src/modules/dashboard/dashboard.controller.js
 exports.getStats = async (req, res) => {
const totalBatches = await db.batch('batches').count('id as cnt');
res.json({ totalBatches });
};`} </pre> 
                            </div>
                            <div className="details-box">
                                <h5>Auth Permissions</h5>
                                    <pre>router.get('/dashboard', authenticate, authorize('admin', 'user'));</pre>
                          </div>
                        </div>
                      </td>
                    </tr>

                    {/* <!-- Row 2 --> */}
                    <tr className="migration-endpoint-row main-row" data-target="drawer-route-2">
                      <td className="ps-4"><span className="method-badge post">POST</span></td>
                      <td className="route-path">/batches</td>
                      <td className="api-path">/api/batches</td>
                      <td className="pe-4"><span className="badge bg-success">Completed</span></td>
                    </tr>
                    <tr className="route-details-row" id="drawer-route-2">
                      <td colSpan="4" className="p-0">
                        <div className="details-container">
                          <div className="details-box">
                            <h5>Express Knex Controller</h5>
                            <pre>{`// src/modules/batches/batches.controller.js
exports.createBatch = async (req, res) => {
  const [id] = await db.batch('batches').insert(req.body);
  res.json({ id });
};`}</pre>
                          </div>
                          <div className="details-box">
                            <h5>Auth Permissions</h5>
                            <pre>{`router.post('/batches', authenticate, authorize('admin'));`}</pre>
                          </div>
                        </div>
                      </td>
                    </tr>

                    {/* <!-- Row 2b (Single Batch Details Show) --> */}
                    <tr className="migration-endpoint-row main-row" data-target="drawer-route-2b">
                      <td className="ps-4"><span className="method-badge get">GET</span></td>
                      <td className="route-path">{"/batches/{batch}"}</td>
                      <td className="api-path">/api/batches/:id</td>
                      <td className="pe-4"><span className="badge bg-success">Completed</span></td>
                    </tr>
                    <tr className="route-details-row" id="drawer-route-2b">
                      <td colSpan="4" className="p-0">
                        <div className="details-container">
                          <div className="details-box">
                            <h5>Express Knex Controller</h5>
                            <pre>{`// src/modules/batches/batches.controller.js
exports.getBatchDetails = async (req, res) => {
  const batch = await db.batch('batches').where({ id: req.params.id }).first();
  const students = await db.pedestal('users').where({ batch_id: req.params.id });
  res.json({ batch, students });
};}`}</pre>
                          </div>
                          <div className="details-box">
                            <h5>Auth Permissions</h5>
                            <pre>{`router.get('/batches/:id', authenticate, authorize('admin', 'trainer', 'user'));`}</pre>
                          </div>
                        </div>
                      </td>
                    </tr>

                    {/* <!-- Row 3 --> */}
                    <tr className="migration-endpoint-row main-row" data-target="drawer-route-3">
                      <td className="ps-4"><span className="method-badge put">PUT</span></td>
                      <td className="route-path">{"/attendance/{id}"}</td>
                      <td className="api-path">/api/attendance/:id</td>
                      <td className="pe-4"><span className="badge bg-warning text-dark">In Progress</span></td>
                    </tr>
                    <tr className="route-details-row" id="drawer-route-3">
                      <td colSpan="4" className="p-0">
                        <div className="details-container">
                          <div className="details-box">
                            <h5>Express Knex Controller</h5>
                            <pre>{`// Under Development: writing Knex bulk update schemas`}</pre>
                          </div>
                          <div className="details-box">
                            <h5>Auth Permissions</h5>
                            <pre>{`router.put('/attendance/:id', authenticate, authorize('admin', 'trainer'));`}</pre>
                          </div>
                        </div>
                      </td>
                    </tr>

                  </tbody>
                </table>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="glass-panel">
                <h6 className="mb-3 text-white fw-bold"><i className="bi-percent text-info me-1"></i> Migration Progress</h6>
                
                <div className="mb-3">
                  <div className="d-flex justify-content-between text-secondary small mb-1">
                    <span>Authentication (JWT)</span>
                    <span className="text-info fw-bold">100%</span>
                  </div>
                  <div className="progress" style={{height:"6px", backgroundColor:"rgba(255,255,255,0.05)"}}>
                    <div className="progress-bar bg-success" style={{width: "100%"}}></div>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="d-flex justify-content-between text-secondary small mb-1">
                    <span>Batches Management CRUD</span>
                    <span className="text-info fw-bold">90%</span>
                  </div>
                  <div className="progress" style={{height:"6px", backgroundColor:"rgba(255,255,255,0.05)"}}>
                    <div className="progress-bar bg-primary" style={{width: "90%"}}></div>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="d-flex justify-content-between text-secondary small mb-1">
                    <span>Attendance Sheets</span>
                    <span className="text-info fw-bold">60%</span>
                  </div>
                  <div className="progress" style={{height:"6px", backgroundColor:"rgba(255,255,255,0.05)"}}>
                    <div className="progress-bar bg-warning" style={{width: "60%"}}></div>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="d-flex justify-content-between text-secondary small mb-1">
                    <span>Microsoft Graph Sync</span>
                    <span className="text-info fw-bold">30%</span>
                  </div>
                  <div className="progress" style={{height:"6px", backgroundColor:"rgba(255,255,255,0.05)"}}>
                    <div className="progress-bar bg-danger" style={{width: "30%"}}></div>
                  </div>
                </div>

              </div>
            </div>
          </div>

        </div>

        {/* <!-- Footer --> */}
        <footer className="text-center mt-auto border-top py-3 text-muted" style={{backgroundColor:"var(--bg-sidebar)", borderColor: "var(--border-color) !important"}}>
          &copy; 2026 Pedestal Class Room. All rights reserved.
        </footer>
      </div>

    </div>
  </div>

  {/* <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
  <script src="js/app.js"></script> */}
</div>
  );
}
export default MigrationHub;
