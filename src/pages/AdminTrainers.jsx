import "../css/style.css";
import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import {
  getAdminTrainers,
  toggleTrainerBlock as toggleTrainerBlockApi,
} from "../api/scheduleApi";

function AdminTrainers() {
  const [trainers, setTrainers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(null);

  const fetchTrainers = async (searchValue = "") => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminTrainers(searchValue);
      console.log("GET Admin Trainers API:", response);

      const list = response.trainers?.data || [];

      setTrainers(
        (Array.isArray(list) ? list : []).map((trainer) => ({
          ...trainer,
          id: trainer.id || trainer.user_id || trainer.user?.id,
          name:
            trainer.name || trainer.full_name || trainer.user?.name || "N/A",
          email: trainer.email || trainer.user?.email || "N/A",
          status:
            Number(trainer.instructor_block_status) === 1 ||
            (response.blockedUserIds || []).includes(trainer.id)
              ? "Blocked"
              : "Active",
          avatar: (
            trainer.name ||
            trainer.full_name ||
            trainer.user?.name ||
            "T"
          )
            .charAt(0)
            .toUpperCase(),
        })),
      );
    } catch (err) {
      console.error("Fetch trainers error:", err.response?.data || err);
      setError("Unable to load trainers. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainers();
  }, []);

  const handleSearch = () => {
    fetchTrainers(search);
  };

  const handleToggleBlock = async (trainer) => {
    if (!trainer.id) {
      alert("Trainer ID is missing.");
      return;
    }

    try {
      setActionLoading(trainer.id);

      const response = await toggleTrainerBlockApi(trainer.id);
      console.log("Toggle Trainer Block API:", response);

      await fetchTrainers(search);
    } catch (err) {
      console.error("Toggle trainer error:", err.response?.data || err);
      alert("Unable to update trainer status.");
    } finally {
      setActionLoading(null);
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
                style={{ color: "#1e293b", fontSize: "1.2rem" }}
              >
                <i className="bi bi-list"></i>
              </button>

              <span className="navbar-text ms-0 fw-semibold fs-5 text-dark">
                Manage Trainers Directory
              </span>
            </div>
          </nav>

          <div className="content-wrapper">
            <div
              className="card shadow-sm border-0"
              style={{ borderRadius: "12px" }}
            >
              <div className="card-header bg-white px-4 py-3 d-flex justify-content-between align-items-center">
                <h6 className="m-0 fw-bold text-dark">All System Trainers</h6>
                <span
                  className="badge"
                  style={{ background: "#eef2ff", color: "#4f46e5" }}
                >
                  {trainers.length} Total
                </span>
              </div>

              <div className="card-body px-4 py-3">
                <div className="row g-2 mb-3">
                  <div className="col-md-4">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Search by name or email..."
                      style={{ borderRadius: "8px" }}
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    />
                  </div>

                  <div className="col-md-2">
                    <button
                      className="btn btn-sm w-100"
                      style={{
                        background: "#4f46e5",
                        color: "#fff",
                        borderRadius: "8px",
                      }}
                      onClick={handleSearch}
                      disabled={loading}
                    >
                      <i className="bi bi-search"></i> Search
                    </button>
                  </div>
                </div>

                {error && <div className="alert alert-danger">{error}</div>}

                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead style={{ background: "#f8fafc" }}>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Status</th>
                        <th className="text-end pe-3">Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan="4" className="text-center py-4">
                            Loading trainers...
                          </td>
                        </tr>
                      ) : trainers.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="text-center py-4">
                            No trainers found.
                          </td>
                        </tr>
                      ) : (
                        trainers.map((trainer) => (
                          <tr key={trainer.id}>
                            <td>
                              <div className="d-flex align-items-center gap-2">
                                <div
                                  style={{
                                    width: "32px",
                                    height: "32px",
                                    borderRadius: "8px",
                                    background: "#4f46e5",
                                    color: "#fff",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontWeight: "700",
                                  }}
                                >
                                  {trainer.avatar}
                                </div>
                                <span className="fw-semibold">
                                  {trainer.name}
                                </span>
                              </div>
                            </td>

                            <td className="text-muted">{trainer.email}</td>

                            <td>
                              <span
                                className="badge"
                                style={{
                                  background:
                                    trainer.status === "Active"
                                      ? "#dcfce7"
                                      : "#fee2e2",
                                  color:
                                    trainer.status === "Active"
                                      ? "#166534"
                                      : "#991b1b",
                                }}
                              >
                                {trainer.status}
                              </span>
                            </td>

                            <td className="text-end pe-3">
                              <button
                                className="btn btn-sm"
                                disabled={actionLoading === trainer.id}
                                style={{
                                  background:
                                    trainer.status === "Active"
                                      ? "#fee2e2"
                                      : "#dcfce7",
                                  color:
                                    trainer.status === "Active"
                                      ? "#991b1b"
                                      : "#166534",
                                  border: "none",
                                  borderRadius: "8px",
                                  fontWeight: "600",
                                }}
                                onClick={() => handleToggleBlock(trainer)}
                              >
                                {actionLoading === trainer.id
                                  ? "Updating..."
                                  : trainer.status === "Active"
                                    ? "Block"
                                    : "Unblock"}
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <footer
            className="text-center mt-auto border-top py-3 text-muted"
            style={{ background: "#fff" }}
          >
            &copy; 2026 Pedestal Classroom. All rights reserved.
          </footer>
        </div>
      </div>
    </div>
  );
}

export default AdminTrainers;
