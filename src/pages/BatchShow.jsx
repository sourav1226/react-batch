import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "../css/style.css";
import Sidebar from "../components/Sidebar";
import {
  assignBatchTrainer,
  getBatchStudents,
  getBatchTrainers,
  getTrainerBatches,
  removeBatchTrainer,
  sendTrainerLoginGuide,
} from "../api/batchAttendanceApi";
import { getBatchById } from "../api/scheduleApi";
import {
  getBatchRecordings,
  streamBatchRecording,
  syncBatchRecordings,
} from "../api/batchesApi";

function responseRoot(value) {
  let current = value;
  for (let i = 0; i < 3 && current && !Array.isArray(current); i += 1) {
    if (current.data !== undefined) current = current.data;
    else break;
  }
  return current;
}

function findArray(value, keys) {
  const root = responseRoot(value);
  if (Array.isArray(root)) return root;
  if (!root || typeof root !== "object") return [];
  for (const key of keys) {
    if (Array.isArray(root[key])) return root[key];
  }
  if (root.data && root.data !== root) return findArray(root.data, keys);
  return [];
}

function recordId(record) {
  return record?.user_id ?? record?.trainer_id ?? record?.student_id ?? record?.id;
}

function displayName(record, fallback = "Unnamed user") {
  if (record?.name || record?.full_name) return record.name || record.full_name;
  const name = `${record?.first_name || ""} ${record?.last_name || ""}`.trim();
  return name || fallback;
}

function displayEmail(record) {
  return record?.email || record?.email_address || "—";
}

function getError(error, fallback) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback
  );
}

function splitTrainers(response) {
  const root = responseRoot(response);
  if (root && !Array.isArray(root)) {
    const assigned = findArray(root, [
      "assigned_trainers",
      "assignedTrainers",
      "assigned",
      "trainers_assigned",
    ]);
    const available = findArray(root, [
      "available_trainers",
      "availableTrainers",
      "available",
      "trainers_available",
    ]);
    if (assigned.length || available.length) return { assigned, available };
    const all = findArray(root, ["trainers", "items", "results"]);
    if (all.length) {
      return {
        assigned: all.filter((trainer) => trainer.is_assigned || trainer.assigned || trainer.batch_id),
        available: all.filter((trainer) => !(trainer.is_assigned || trainer.assigned || trainer.batch_id)),
      };
    }
  }
  const all = Array.isArray(root) ? root : [];
  return {
    assigned: all.filter((trainer) => trainer.is_assigned || trainer.assigned || trainer.batch_id),
    available: all.filter((trainer) => !(trainer.is_assigned || trainer.assigned || trainer.batch_id)),
  };
}

function splitStudents(response) {
  const root = responseRoot(response);
  if (root && !Array.isArray(root)) {
    const assigned = findArray(root, [
      "assigned_students",
      "assignedStudents",
      "students",
      "assigned",
      "enrolled",
    ]);
    const available = findArray(root, [
      "available_students",
      "availableStudents",
      "available",
      "unassigned",
    ]);
    if (assigned.length || available.length) return { assigned, available };
  }
  return { assigned: findArray(response, ["students", "items", "results"]), available: [] };
}

function BatchShow() {
  const { id } = useParams();
  const [batch, setBatch] = useState(null);
  const [batchLoading, setBatchLoading] = useState(true);
  const [batchError, setBatchError] = useState("");
  const [assignedTrainers, setAssignedTrainers] = useState([]);
  const [availableTrainers, setAvailableTrainers] = useState([]);
  const [assignedStudents, setAssignedStudents] = useState([]);
  const [availableStudents, setAvailableStudents] = useState([]);
  const [selectedTrainerId, setSelectedTrainerId] = useState("");
  const [trainersLoading, setTrainersLoading] = useState(false);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [trainerBatches, setTrainerBatches] = useState([]);
  const [trainerBatchesFor, setTrainerBatchesFor] = useState("");
  const [trainerBatchesLoading, setTrainerBatchesLoading] = useState(false);
  const [status, setStatus] = useState("Active");
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState("success");
  const [recordings, setRecordings] = useState([]);
  const [recordingsLoading, setRecordingsLoading] = useState(false);
  const [recordingsError, setRecordingsError] = useState("");
  const [syncingRecordings, setSyncingRecordings] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const [playingRecordingId, setPlayingRecordingId] = useState(null);
  const [loadingVideo, setLoadingVideo] = useState(false);

  const loadBatch = useCallback(async () => {
    setBatchLoading(true);
    setBatchError("");
    try {
      const response = await getBatchById(id);
      setBatch(response?.batch ?? response?.data?.batch ?? response?.data ?? response);
    } catch (error) {
      setBatchError(getError(error, "Could not load batch details."));
    } finally {
      setBatchLoading(false);
    }
  }, [id]);

  const loadTrainers = useCallback(async () => {
    setTrainersLoading(true);
    try {
      const response = await getBatchTrainers(id);
      const result = splitTrainers(response);
      setAssignedTrainers(result.assigned);
      setAvailableTrainers(result.available);
      setSelectedTrainerId((previous) =>
        result.available.some((trainer) => String(recordId(trainer)) === String(previous))
          ? previous
          : String(recordId(result.available[0]) ?? "")
      );
    } catch (error) {
      setNoticeType("danger");
      setNotice(getError(error, "Could not load trainer assignment data."));
    } finally {
      setTrainersLoading(false);
    }
  }, [id]);

  const loadStudents = useCallback(async () => {
    setStudentsLoading(true);
    try {
      const response = await getBatchStudents(id);
      const result = splitStudents(response);
      setAssignedStudents(result.assigned);
      setAvailableStudents(result.available);
    } catch (error) {
      setNoticeType("danger");
      setNotice(getError(error, "Could not load students for this batch."));
    } finally {
      setStudentsLoading(false);
    }
  }, [id]);

  const loadRecordings = useCallback(async () => {
    setRecordingsLoading(true);
    setRecordingsError("");
    try {
      const response = await getBatchRecordings(id);
      setRecordings(response.data?.recordings || []);
    } catch (error) {
      setRecordingsError(getError(error, "Unable to load batch recordings."));
    } finally {
      setRecordingsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadBatch();
    loadTrainers();
    loadStudents();
  }, [loadBatch, loadTrainers, loadStudents]);

  useEffect(() => {
    loadRecordings();
  }, [loadRecordings]);

  useEffect(() => () => {
    if (videoUrl) URL.revokeObjectURL(videoUrl);
  }, [videoUrl]);

  const handleSyncRecordings = async () => {
    setSyncingRecordings(true);
    setRecordingsError("");
    try {
      await syncBatchRecordings(id);
      await loadRecordings();
    } catch (error) {
      setRecordingsError(getError(error, "Unable to sync Teams recordings."));
    } finally {
      setSyncingRecordings(false);
    }
  };

  const handlePlayRecording = async (recording) => {
    setLoadingVideo(true);
    setRecordingsError("");
    setVideoUrl("");
    setPlayingRecordingId(recording.id);
    try {
      const response = await streamBatchRecording(id, recording.source_id);
      setVideoUrl(URL.createObjectURL(new Blob([response.data], { type: "video/mp4" })));
    } catch (error) {
      setPlayingRecordingId(null);
      setRecordingsError(error.response?.status === 404
        ? "This recording is currently unavailable."
        : getError(error, "Unable to play this recording."));
    } finally {
      setLoadingVideo(false);
    }
  };

const assignTrainer = async (event) => {
  event.preventDefault();

  if (!selectedTrainerId) {
    setNoticeType("danger");
    setNotice("Choose an available trainer first.");
    return;
  }

  setActionLoading(true);
  setNotice("");

  try {
    await assignBatchTrainer(id, selectedTrainerId);

    setNoticeType("success");
    setNotice("Trainer assigned successfully.");

    await loadTrainers();
  } catch (error) {
    setNoticeType("danger");
    setNotice(getError(error, "Could not assign trainer."));
  } finally {
    setActionLoading(false);
  }
};

  const sendLoginGuide = async (trainer) => {
    const userId = recordId(trainer);
    setActionLoading(true);
    setNotice("");
    try {
      await sendTrainerLoginGuide(id, userId);
      setNoticeType("success");
      setNotice(`Login guide request sent for ${displayName(trainer)}.`);
    } catch (error) {
      setNoticeType("danger");
      setNotice(getError(error, "Could not send the trainer login guide."));
    } finally {
      setActionLoading(false);
    }
  };

  const removeTrainer = async (trainer) => {
    const userId = recordId(trainer);
    if (!window.confirm(`Remove ${displayName(trainer)} from this batch?`)) return;
    setActionLoading(true);
    setNotice("");
    try {
      await removeBatchTrainer(id, userId);
      setNoticeType("success");
      setNotice(`${displayName(trainer)} removed from this batch.`);
      await loadTrainers();
    } catch (error) {
      setNoticeType("danger");
      setNotice(getError(error, "Could not remove this trainer."));
    } finally {
      setActionLoading(false);
    }
  };

  const loadAllTrainerBatches = async (trainer) => {
    const userId = recordId(trainer);
    setTrainerBatchesFor(String(userId));
    setTrainerBatches([]);
    setTrainerBatchesLoading(true);
    try {
      const response = await getTrainerBatches(userId);
      setTrainerBatches(findArray(response, ["batches", "assigned_batches", "items", "results"]));
    } catch (error) {
      setNoticeType("danger");
      setNotice(getError(error, "Could not load this trainer's assigned batches."));
    } finally {
      setTrainerBatchesLoading(false);
    }
  };

  const studentCount = assignedStudents.length;
  const capacity = Number(batch?.capacity || 24);
  const capacityPercent = Math.min(100, Math.round((studentCount / capacity) * 100));

  const batchTitle = useMemo(
    () => batch?.batch_name || `Batch Details: Batch #${id}`,
    [batch, id]
  );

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
                <i className="bi bi-list" />
              </button>
              <span className="navbar-text ms-0 fw-semibold fs-5 text-dark">
                {batchTitle}
              </span>
              <div className="ms-auto d-flex gap-2">
                <Link to={`/attendance?batchId=${id}`} className="btn btn-primary btn-sm">
                  <i className="bi bi-clipboard-check me-1" />
                  Attendance
                </Link>
                <Link to="/batches" className="btn btn-light btn-sm border">
                  <i className="bi bi-arrow-left me-1" />
                  Back to Batches
                </Link>
              </div>
            </div>
          </nav>

          <div className="content-wrapper">
            {notice && (
              <div className={`alert alert-${noticeType} py-2`} role="status">
                {notice}
              </div>
            )}

            {batchError && <div className="alert alert-danger py-2" role="alert">{batchError}</div>}
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-header bg-white d-flex justify-content-between align-items-center">
                <h6 className="mb-0 fw-bold">Batch Details</h6>
                <span className="text-muted small">{batchLoading ? "Loading..." : `Batch #${id}`}</span>
              </div>
              <div className="card-body">
                {batchLoading ? <p className="text-muted mb-0">Loading batch details...</p> : batch ? (
                  <div className="row g-3">
                    <div className="col-md-6"><span className="small text-muted d-block">Batch name</span><strong>{batch.batch_name || batch.name || `Batch #${id}`}</strong></div>
                    <div className="col-md-6"><span className="small text-muted d-block">Capacity</span><strong>{batch.capacity ?? "—"}</strong></div>
                    <div className="col-md-6"><span className="small text-muted d-block">Start date</span><strong>{batch.start_date || "—"}</strong></div>
                    <div className="col-md-6"><span className="small text-muted d-block">End date</span><strong>{batch.end_date || "—"}</strong></div>
                    <div className="col-12"><span className="small text-muted d-block">Description</span><span>{batch.description || "—"}</span></div>
                  </div>
                ) : <p className="text-muted mb-0">No batch details returned.</p>}
              </div>
            </div>

            <div className="card border-0 shadow-sm mb-4">
              <div className="card-header bg-white d-flex justify-content-between align-items-center">
                <h6 className="mb-0 fw-bold">Trainer Assignment</h6>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => {
                    loadTrainers();
                    loadStudents();
                  }}
                  disabled={trainersLoading || studentsLoading}
                >
                  <i className="bi bi-arrow-clockwise me-1" />
                  Refresh
                </button>
              </div>
              <div className="card-body">
                <form className="row g-2 mb-3 align-items-end" onSubmit={assignTrainer}>
                  <div className="col-md-9">
                    <label htmlFor="available-trainer" className="form-label small fw-bold">
                      Assign an available trainer
                    </label>
                    <select
                      id="available-trainer"
                      className="form-select"
                      value={selectedTrainerId}
                      onChange={(event) => setSelectedTrainerId(event.target.value)}
                      disabled={trainersLoading || !availableTrainers.length}
                    >
                      {!availableTrainers.length && (
                        <option value="">No available trainers returned</option>
                      )}
                      {availableTrainers.map((trainer, index) => (
                        <option
                          key={recordId(trainer) ?? index}
                          value={String(recordId(trainer) ?? "")}
                        >
                          {displayName(trainer)} — {displayEmail(trainer)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-3">
                    <button
                      type="submit"
                      className="btn btn-primary w-100"
                      disabled={actionLoading || trainersLoading || !selectedTrainerId}
                    >
                      {actionLoading ? "Working..." : "Assign Trainer"}
                    </button>
                  </div>
                </form>

                {trainersLoading ? (
                  <p className="text-muted mb-0">Loading trainer assignments…</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Assigned Trainer</th>
                          <th>Email</th>
                          <th className="text-end">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {!assignedTrainers.length && (
                          <tr>
                            <td colSpan={3} className="text-center text-muted py-4">
                              No assigned trainers returned for this batch.
                            </td>
                          </tr>
                        )}
                        {assignedTrainers.map((trainer, index) => (
                          <tr key={recordId(trainer) ?? index}>
                            <td className="fw-semibold">{displayName(trainer)}</td>
                            <td>{displayEmail(trainer)}</td>
                            <td className="text-end">
                              <div className="d-flex justify-content-end gap-2 flex-wrap">
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-primary"
                                  onClick={() => loadAllTrainerBatches(trainer)}
                                  disabled={trainerBatchesLoading}
                                >
                                  View batches
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-secondary"
                                  onClick={() => sendLoginGuide(trainer)}
                                  disabled={actionLoading}
                                >
                                  Send login guide
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() => removeTrainer(trainer)}
                                  disabled={actionLoading}
                                >
                                  Remove
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {trainerBatchesFor && (
                  <div className="border rounded p-3 mt-3">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <strong>Trainer's assigned batches (user ID: {trainerBatchesFor})</strong>
                      <button
                        type="button"
                        className="btn btn-sm btn-light border"
                        onClick={() => {
                          setTrainerBatchesFor("");
                          setTrainerBatches([]);
                        }}
                      >
                        Close
                      </button>
                    </div>
                    {trainerBatchesLoading ? (
                      <p className="text-muted mb-0">Loading assigned batches…</p>
                    ) : trainerBatches.length ? (
                      <ul className="mb-0">
                        {trainerBatches.map((batch, index) => (
                          <li key={recordId(batch) ?? index}>
                            {batch.name || batch.batch_name || batch.title || `Batch #${recordId(batch)}`}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-muted mb-0">No batches returned for this trainer.</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="card border-0 shadow-sm mb-4">
              <div className="card-header bg-white d-flex justify-content-between align-items-center">
                <h6 className="mb-0 fw-bold">Students in Batch</h6>
                <span className="badge bg-primary">{studentCount} assigned</span>
              </div>
              <div className="card-body">
                {studentsLoading ? (
                  <p className="text-muted mb-0">Loading students…</p>
                ) : (
                  <>
                    <div className="table-responsive">
                      <table className="table table-hover align-middle mb-0">
                        <thead className="table-light">
                          <tr>
                            <th>Student</th>
                            <th>Email</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {!assignedStudents.length && (
                            <tr>
                              <td colSpan={3} className="text-center text-muted py-4">
                                No assigned students returned for this batch.
                              </td>
                            </tr>
                          )}
                          {assignedStudents.map((student, index) => (
                            <tr key={recordId(student) ?? index}>
                              <td className="fw-semibold">{displayName(student, `Student ${index + 1}`)}</td>
                              <td>{displayEmail(student)}</td>
                              <td>
                                <span className="badge bg-success">
                                  {student.status || student.pivot?.status || "Assigned"}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {availableStudents.length > 0 && (
                      <div className="mt-4">
                        <h6 className="fw-bold">Available Students</h6>
                        <div className="table-responsive">
                          <table className="table table-sm align-middle mb-0">
                            <thead className="table-light">
                              <tr>
                                <th>Student</th>
                                <th>Email</th>
                              </tr>
                            </thead>
                            <tbody>
                              {availableStudents.map((student, index) => (
                                <tr key={recordId(student) ?? index}>
                                  <td>{displayName(student, `Student ${index + 1}`)}</td>
                                  <td>{displayEmail(student)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            <div className="card border-0 shadow-sm mb-4">
              <div className="card-header bg-white d-flex justify-content-between align-items-center">
                <h6 className="mb-0 fw-bold">Batch Recordings</h6>
                <button type="button" className="btn btn-sm btn-outline-primary" onClick={handleSyncRecordings} disabled={syncingRecordings}>
                  {syncingRecordings ? "Syncing..." : "Sync Teams recordings"}
                </button>
              </div>
              <div className="card-body">
                {recordingsError && <div className="alert alert-danger" role="alert">{recordingsError}</div>}
                {recordingsLoading && <p className="text-muted">Loading recordings...</p>}
                {!recordingsLoading && recordings.length === 0 && <p className="text-muted mb-0">No recordings available.</p>}
                {recordings.length > 0 && (
                  <div className="list-group mb-3">
                    {recordings.map((recording) => (
                      <div className="list-group-item d-flex justify-content-between align-items-center gap-3" key={recording.id}>
                        <div><strong>{recording.title || `Recording ${recording.id}`}</strong><div className="small text-muted">{recording.created_at || ""}</div></div>
                        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => handlePlayRecording(recording)} disabled={loadingVideo}>
                          {loadingVideo && playingRecordingId === recording.id ? "Loading..." : "Play"}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {videoUrl && <video className="w-100" controls src={videoUrl}>Your browser does not support video playback.</video>}
              </div>
            </div>

            <div className="card border-0 shadow-sm mb-4">
              <div className="card-header bg-white">
                <h6 className="mb-0 fw-bold">Capacity Utilization</h6>
              </div>
              <div className="card-body">
                <div className="d-flex justify-content-between small text-muted mb-1">
                  <span>Assigned students</span>
                  <span>{studentCount} / {capacity}</span>
                </div>
                <div className="progress" style={{ height: "18px" }}>
                  <div
                    className="progress-bar bg-success"
                    role="progressbar"
                    style={{ width: `${capacityPercent}%` }}
                    aria-valuenow={capacityPercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    {capacityPercent}%
                  </div>
                </div>
                <div className="mt-3">
                  <span className={`badge ${status === "Active" ? "bg-success" : "bg-secondary"}`}>
                    {status}
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary ms-2"
                    onClick={() => setStatus((previous) => previous === "Active" ? "Completed" : "Active")}
                  >
                    Toggle local status
                  </button>
                  <small className="text-muted ms-2">
                    Status is display-only; no batch-status endpoint was included in the supplied list.
                  </small>
                </div>
              </div>
            </div>
          </div>

          <footer className="text-center mt-auto border-top py-3 text-muted" style={{ background: "#fff" }}>
            &copy; 2026 Pedestal Classroom. All rights reserved.
          </footer>
        </div>
      </div>
    </div>
  );
}

export default BatchShow;
