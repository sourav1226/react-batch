import React, { useCallback, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import Footer from "../components/Footer";
import CreateBatchModal from "../components/CreateBatchModal";
import { createBatch, getCreateBatchData, getEditBatchData } from "../api/scheduleApi";
import {
  completeBatch,
  deleteBatch as deleteBatchApi,
  getBatches,
  updateBatch,
} from "../api/batchesApi";
import "./Batches.css";
function Batches() {
  const [batchName, setBatchName] = useState("");
  const [courseProgram, setCourseProgram] = useState("");
  const [commencementDate, setCommencementDate] = useState("");
  const [graduationDate, setGraduationDate] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [editingBatchId, setEditingBatchId] = useState(null);
  const [batches, setBatches] = useState([]);
  const [courses, setCourses] = useState([]);
  const [capacity, setCapacity] = useState(30);
  const [batchStatus, setBatchStatus] = useState("active");
  const [meetingType, setMeetingType] = useState("online");

  const fetchBatches = useCallback(async () => {
    try {
      const response = await getBatches();
      const batchData = response.data?.batches?.data ?? response.data?.batches ?? [];
      setBatches(batchData.map((batch) => ({
        ...batch,
        batchName: batch.batch_name || batch.name || `Batch #${batch.id}`,
        courseProgram: [
          ...(batch.courses || []).map((course) => course.name || course.title),
          ...(batch.internships || []).map((internship) => internship.name || internship.title),
        ].filter(Boolean).join(", ") || batch.course?.title || "N/A",
        commencementDate: batch.start_date?.split("T")[0] || "",
        graduationDate: batch.end_date?.split("T")[0] || "",
        rosterCount: batch.students_count ?? batch.roster_count ?? 0,
        status: (batch.status || "active").charAt(0).toUpperCase() + (batch.status || "active").slice(1),
        capacity: batch.capacity ?? 30,
        meeting_type: batch.meeting_type || "online",
        course_ids: (batch.courses || []).map((course) => course.id),
        internship_ids: (batch.internships || []).map((internship) => internship.id),
      })));
    } catch (err) {
      console.error("Batches API error:", err.response?.data || err);
      alert(err.response?.data?.message || "Unable to load batches.");
    }
  }, []);

  const addBatch = async () => {
    if (
      batchName.trim() === "" ||
      courseProgram.trim() === "" ||
      commencementDate === "" ||
      graduationDate === ""
    ) {
      alert("Please fill all fields.");
      return;
    }

    const existingBatch = batches.find((batch) => batch.id === editingBatchId);
    const payload = {
      batch_name: batchName,
      course_ids: courseProgram ? [Number(courseProgram)] : [],
      internship_ids: existingBatch?.internship_ids || [],
      capacity: Number(capacity),
      start_date: commencementDate,
      end_date: graduationDate,
      status: batchStatus,
      meeting_type: meetingType,
    };

    try {
      if (editingBatchId !== null) {
        await updateBatch(editingBatchId, payload);
        alert("Batch updated successfully!");
      } else {
        await createBatch(payload);
        alert("Batch created successfully!");
      }
      await fetchBatches();
      setEditingBatchId(null);
      setBatchName("");
      setCourseProgram("");
      setCommencementDate("");
      setGraduationDate("");
      setCapacity(30);
      setBatchStatus("active");
      setMeetingType("online");
    } catch (err) {
      console.error("Save batch API error:", err.response?.data || err);
      alert(err.response?.data?.message || "Unable to save batch.");
    }
  };

  const deleteBatch = async (id) => {
    if (!window.confirm("Are you sure you want to delete this batch?")) return;
    try {
      await deleteBatchApi(id);
      setBatches((previous) => previous.filter((batch) => batch.id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Unable to delete batch.");
    }
  };

  const handleCompleteBatch = async (id) => {
    if (!window.confirm("Are you sure you want to mark this batch as completed?")) return;
    try {
      await completeBatch(id);
      setBatches((previous) => previous.map((batch) => batch.id === id ? { ...batch, status: "Completed" } : batch));
    } catch (err) {
      alert(err.response?.data?.message || "Unable to complete batch.");
    }
  };
  const filteredBatches = batches.filter((batch) => {
    const matchesSearch = (batch.batchName || "")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "" ||
      batch.status.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });
  const editBatch = async (batch) => {
    try {
      const data = await getEditBatchData(batch.id);
      const selectedBatch = data.batch || data.data?.batch || data;
      setCourses(data.courses || data.data?.courses || []);
      setEditingBatchId(selectedBatch.id);
      setBatchName(selectedBatch.batch_name || "");
      setCourseProgram(String(selectedBatch.courses?.[0]?.id || batch.course_ids?.[0] || ""));
      setCommencementDate(selectedBatch.start_date?.split("T")[0] || "");
      setGraduationDate(selectedBatch.end_date?.split("T")[0] || "");
      setCapacity(Number(selectedBatch.capacity || 30));
      setBatchStatus((selectedBatch.status || "active").toLowerCase());
      setMeetingType(selectedBatch.meeting_type || "online");
    } catch (err) {
      console.error("Get Edit Batch API error:", err.response?.data || err);
      alert(err.response?.data?.message || "Unable to load batch details.");
    }
  };
  useEffect(() => {
    fetchBatches();
  }, [fetchBatches]);
  useEffect(() => {
    const fetchCreateBatchData = async () => {
      try {
        const data = await getCreateBatchData();
        setCourses(data.courses || []);
      } catch (err) {
        console.error("Create Batch API error:", err);
      }
    };

    fetchCreateBatchData();
  }, []);
  return (
    <>
      <div className="container-fluid">
        <div className="row">
          <Sidebar />

          <div className="col-md-10 col-lg-10 ms-auto px-0 main-content">
            <Header title="Batches" />

            <div className="content-wrapper">
              <div className="card p-3 mb-3 shadow-sm border-0">
                <div className="row g-2">
                  <div className="col-md-6">
                    <label className="form-label text-muted small fw-bold">
                      Search
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0">
                        <i className="bi bi-search text-muted"></i>
                      </span>
                      <input
                        type="text"
                        className="form-control border-start-0"
                        placeholder="Filter by batch name..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="col-md-3">
                    <label className="form-label text-muted small fw-bold">
                      Status
                    </label>
                    <select
                      className="form-select"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <option value="">All Statuses</option>
                      <option value="active">Active</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                  <div className="col-md-3 d-flex align-items-end">
                    <button className="btn btn-light w-100 border text-muted fw-bold">
                      Apply Filters
                    </button>
                  </div>
                </div>
              </div>

              <div className="card border-0 shadow-sm">
                <div className="table-responsive-stack">
                  <table className="table table-hover mb-0 align-middle">
                    <thead className="table-light">
                      <tr>
                        <th className="ps-4">Batch Name</th>
                        <th>Course Program</th>
                        <th>Commencement - End Date</th>
                        <th>Roster Count</th>
                        <th>Status</th>
                        <th className="pe-4 text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBatches.map((batch) => (
                        <tr key={batch.id}>
                          <td className="ps-4">
                            <Link
                              to={`/batches/${batch.id}`}
                              className="fw-bold text-decoration-none text-dark text-hover-primary"
                            >
                              {batch.batchName}
                            </Link>
                          </td>

                          <td>{batch.courseProgram}</td>

                          <td>
                            {batch.commencementDate} &mdash;{" "}
                            {batch.graduationDate}
                          </td>

                          <td>{batch.rosterCount} Students</td>

                          <td>
                            <span
                              className={`badge ${
                                batch.status === "Active"
                                  ? "bg-success"
                                  : "bg-secondary"
                              }`}
                            >
                              {batch.status}
                            </span>
                          </td>

                          <td className="pe-4 text-end">
                            <div className="btn-group btn-group-actions">
                              <Link
                                to={`/batches/${batch.id}`}
                                className="btn btn-outline-secondary btn-sm"
                              >
                                <i className="bi bi-eye"></i>
                              </Link>

                              <Link
                                to="/attendance"
                                className="btn btn-outline-secondary btn-sm"
                              >
                                <i className="bi bi-clipboard-check"></i>
                              </Link>

                              <button
                                className="btn btn-outline-secondary btn-sm"
                                data-bs-toggle="modal"
                                data-bs-target="#create-batch-modal"
                                onClick={() => editBatch(batch)}
                              >
                                <i className="bi bi-pencil"></i>
                              </button>

                              <button
                                className="btn btn-outline-danger btn-sm"
                                onClick={() => deleteBatch(batch.id)}
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                              <button
                                className="btn btn-success btn-sm"
                                onClick={() => handleCompleteBatch(batch.id)}
                                disabled={batch.status === "Completed"}
                              >
                                Complete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <Footer />
          </div>
        </div>
      </div>

      <CreateBatchModal
        batchName={batchName}
        setBatchName={setBatchName}
        courseProgram={courseProgram}
        setCourseProgram={setCourseProgram}
        commencementDate={commencementDate}
        setCommencementDate={setCommencementDate}
        graduationDate={graduationDate}
        setGraduationDate={setGraduationDate}
        addBatch={addBatch}
        courses={courses}
        capacity={capacity}
        setCapacity={setCapacity}
        batchStatus={batchStatus}
        setBatchStatus={setBatchStatus}
        meetingType={meetingType}
        setMeetingType={setMeetingType}
      />
    </>
  );
}

export default Batches;
