
import "../css/style.css";
import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import {
  getBatchTrainers,
  assignTrainer,
  sendTrainerLoginGuide,
  removeTrainer,
} from "../api/batchTrainersApi";

const BATCH_ID = 14;

function AdminTrainers() {
  const [trainers, setTrainers] = useState([]);
  const [search, setSearch] = useState("");
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Fetch trainers assigned to this batch
  const fetchTrainers = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getBatchTrainers(BATCH_ID);

      const list = Array.isArray(data)
        ? data
        : data?.trainers ?? data?.data ?? [];

      setTrainers(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to fetch trainers."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainers();
  }, []);

  const getTrainerId = (trainer) =>
    trainer.user_id ?? trainer.user?.id ?? trainer.id;

  const getTrainerName = (trainer) =>
    trainer.name ?? trainer.user?.name ?? trainer.full_name ?? "Unknown";

  const getTrainerEmail = (trainer) =>
    trainer.email ?? trainer.user?.email ?? "—";

  // Assign trainer to batch
  const handleAssign = async () => {
    if (!userId.trim()) {
      setError("Enter a trainer user ID first.");
      return;
    }

    try {
      setError("");
      setMessage("");

      const data = await assignTrainer(BATCH_ID, {
        user_id: Number(userId),
      });

      setMessage(data?.message || "Trainer assigned successfully.");
      setUserId("");
      await fetchTrainers();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to assign trainer."
      );
    }
  };

  // Send login guide
  const handleSendGuide = async (trainerId) => {
    try {
      setError("");
      setMessage("");

      const data = await sendTrainerLoginGuide(BATCH_ID, trainerId);

      setMessage(data?.message || "Login guide request successful.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to send login guide."
      );
    }
  };

  // Remove trainer from batch
  const handleRemove = async (trainerId) => {
    if (!window.confirm("Remove this trainer from the batch?")) return;

    try {
      setError("");
      setMessage("");

      const data = await removeTrainer(BATCH_ID, trainerId);

      setMessage(data?.message || "Trainer removed successfully.");
      await fetchTrainers();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to remove trainer."
      );
    }
  };

  const filteredTrainers = trainers.filter((trainer) => {
    const name = getTrainerName(trainer).toLowerCase();
    const email = getTrainerEmail(trainer).toLowerCase();
    const query = search.toLowerCase();

    return name.includes(query) || email.includes(query);
  });

  return (
    <div className="container-fluid">
      <div className="row">
        <Sidebar />

        <div className="col-md-10 col-lg-10 ms-auto px-0 main-content">
          <nav className="navbar navbar-expand navbar-light navbar-top px-4 py-2">
            <div className="container-fluid">
              <span className="navbar-text fw-semibold fs-5 text-dark">
                Manage Trainers Directory
              </span>
            </div>
          </nav>

          <div className="content-wrapper">
            <div
              className="card shadow-sm border-0"
              style={{ borderRadius: 12 }}
            >
              <div className="card-header bg-white px-4 py-3 d-flex justify-content-between align-items-center">
                <h6 className="m-0 fw-bold text-dark">
                  Trainers — Batch {BATCH_ID}
                </h6>

                <span className="badge bg-primary">
                  {trainers.length} Total
                </span>
              </div>

              <div className="card-body px-4 py-3">
                {error && (
                  <div className="alert alert-danger">{error}</div>
                )}

                {message && (
                  <div className="alert alert-success">{message}</div>
                )}

                <div className="row g-2 mb-3">
                  <div className="col-md-4">
                    <input
                      className="form-control form-control-sm"
                      placeholder="Search by name or email..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>

                  <div className="col-md-4">
                    <input
                      className="form-control form-control-sm"
                      type="number"
                      placeholder="Trainer user ID to assign"
                      value={userId}
                      onChange={(e) => setUserId(e.target.value)}
                    />
                  </div>

                  <div className="col-md-2">
                    <button
                      className="btn btn-sm btn-primary w-100"
                      onClick={handleAssign}
                      disabled={!userId.trim()}
                    >
                      Assign Trainer
                    </button>
                  </div>

                  <div className="col-md-2">
                    <button
                      className="btn btn-sm btn-outline-secondary w-100"
                      onClick={fetchTrainers}
                      disabled={loading}
                    >
                      Refresh
                    </button>
                  </div>
                </div>

                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Status</th>
                        <th className="text-end">Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan="4" className="text-center py-4">
                            Loading trainers...
                          </td>
                        </tr>
                      ) : filteredTrainers.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="text-center py-4">
                            No trainers found.
                          </td>
                        </tr>
                      ) : (
                        filteredTrainers.map((trainer, index) => {
                          const id = getTrainerId(trainer);
                          const name = getTrainerName(trainer);
                          const email = getTrainerEmail(trainer);

                          return (
                            <tr key={id ?? index}>
                              <td>
                                <div className="d-flex align-items-center gap-2">
                                  <div
                                    className="rounded d-flex align-items-center justify-content-center"
                                    style={{
                                      width: 32,
                                      height: 32,
                                      background: "#4f46e5",
                                      color: "#fff",
                                      fontWeight: 700,
                                    }}
                                  >
                                    {name.charAt(0).toUpperCase()}
                                  </div>

                                  <span className="fw-semibold">{name}</span>
                                </div>
                              </td>

                              <td className="text-muted">{email}</td>

                              <td>
                                <span className="badge bg-light text-dark">
                                  {trainer.status ?? "Assigned"}
                                </span>
                              </td>

                              <td className="text-end">
                                <button
                                  className="btn btn-sm btn-outline-primary me-2"
                                  disabled={!id}
                                  onClick={() => handleSendGuide(id)}
                                >
                                  Send Guide
                                </button>

                                <button
                                  className="btn btn-sm btn-outline-danger"
                                  disabled={!id}
                                  onClick={() => handleRemove(id)}
                                >
                                  Remove
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <footer className="text-center mt-auto border-top py-3 text-muted bg-white">
            &copy; 2026 Pedestal Classroom. All rights reserved.
          </footer>
        </div>
      </div>
    </div>
  );
}

export default AdminTrainers;
