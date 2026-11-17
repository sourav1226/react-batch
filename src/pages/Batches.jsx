import React, { useState, useEffect } from 'react'
import {
    getBatches,
    updateBatch,
    completeBatch,
    deleteBatch as deleteBatchAPI
} from '../api/batchesApi'
import { Link } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import Footer from '../components/Footer'
import CreateBatchModal from '../components/CreateBatchModal'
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
    const [capacity, setCapacity] = useState(30);
    const [batchStatus, setBatchStatus] = useState("active");
    const [meetingType, setMeetingType] = useState("online");
    useEffect(() => {
        const fetchBatches = async () => {
            try {
                const response = await getBatches();

                const batchData = response.data.batches.data;
                console.log("Latest batches from API:", batchData);

                const formattedBatches = batchData.map((batch) => ({
                    id: batch.id,
                    batchName: batch.batch_name,
                    courseProgram: [
                        ...(batch.courses || []).map((course) => course.name),
                        ...(batch.internships || []).map((internship) => internship.name)
                    ].join(", ") || "No course assigned",
                    commencementDate: new Date(batch.start_date).toLocaleDateString(
                        "en-GB",
                        { day: "2-digit", month: "short", year: "numeric" }
                    ),
                    graduationDate: new Date(batch.end_date).toLocaleDateString(
                        "en-GB",
                        { day: "2-digit", month: "short", year: "numeric" }
                    ),
                    rosterCount: 0,
                    status: batch.status.charAt(0).toUpperCase() + batch.status.slice(1),
                    start_date: batch.start_date,
                    end_date: batch.end_date,
                    capacity: batch.capacity,
                    meeting_type: batch.meeting_type,
                    course_ids: (batch.courses || []).map((course) => course.id),
                    internship_ids: (batch.internships || []).map((internship) => internship.id),
                }));

                setBatches(formattedBatches);

            } catch (error) {
                console.error("Error fetching batches:", error);
                alert("Unable to fetch batches.");
            }
        };

        fetchBatches();
    }, []);
    const nextBatchId = () =>
        batches.reduce((maxId, batch) => Math.max(maxId, batch.id), 0) + 1;


    const handleCompleteBatch = async (batchId) => {
        const confirmComplete = window.confirm(
            "Are you sure you want to mark this batch as completed?"
        );

        if (!confirmComplete) {
            return;
        }

        try {
            const response = await completeBatch(batchId);

            if (response.data.success) {
                setBatches((prevBatches) =>
                    prevBatches.map((batch) =>
                        batch.id === batchId
                            ? { ...batch, status: "Completed" }
                            : batch
                    )
                );

                alert("Batch marked as completed!");
            }
        } catch (error) {
            console.error("Error completing batch:", error);
            alert(
                error.response?.data?.message ||
                "Unable to complete batch."
            );
        }
    };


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

        if (editingBatchId !== null) {
            const selectedBatch = batches.find(
                (batch) => batch.id === editingBatchId
            );

            const updateData = {
                batch_name: batchName,
                capacity: capacity,
                start_date: commencementDate,
                end_date: graduationDate,
                status: batchStatus,
                meeting_type: meetingType,
                course_ids: selectedBatch.course_ids || [],
                internship_ids: selectedBatch.internship_ids || [],
            };

            try {
                const response = await updateBatch(editingBatchId, updateData);

                if (response.data.success) {
                    const updatedBatches = batches.map((batch) =>
                        batch.id === editingBatchId
                            ? {
                                ...batch,
                                batchName,
                                courseProgram,
                                commencementDate,
                                graduationDate,
                                start_date: commencementDate,
                                end_date: graduationDate,
                                capacity,
                                status: batchStatus.charAt(0).toUpperCase() + batchStatus.slice(1),
                                meeting_type: meetingType,
                            }
                            : batch
                    );

                    setBatches(updatedBatches);
                    setEditingBatchId(null);

                    alert("Batch updated successfully!");
                }
            } catch (error) {
                console.error("Error updating batch:", error);
                alert(
                    error.response?.data?.message ||
                    "Unable to update batch."
                );
                return;
            }

        } else {
            const newBatch = {
                id: nextBatchId(),
                batchName,
                courseProgram,
                commencementDate,
                graduationDate,
                rosterCount: 0,
                status: "Active",
            };

            setBatches([...batches, newBatch]);
        }

        setBatchName("");
        setCourseProgram("");
        setCommencementDate("");
        setGraduationDate("");
        setCapacity(30);
        setBatchStatus("active");
        setMeetingType("online");
    };

    const deleteBatch = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this batch?"
        );

        if (!confirmDelete) {
            return;
        }

        try {
            const response = await deleteBatchAPI(id);

            if (response.data.success) {
                setBatches((prevBatches) =>
                    prevBatches.filter((batch) => batch.id !== id)
                );

                alert("Batch deleted successfully!");
            }
        } catch (error) {
            console.error("Error deleting batch:", error);
            alert(
                error.response?.data?.message ||
                "Unable to delete batch."
            );
        }
    };

    const filteredBatches = batches.filter((batch) => {
        const matchesSearch = batch.batchName
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesStatus =
            statusFilter === "" ||
            batch.status.toLowerCase() === statusFilter.toLowerCase();

        return matchesSearch && matchesStatus;
    });
    const editBatch = (batch) => {
        setEditingBatchId(batch.id);

        setBatchName(batch.batchName);
        setCourseProgram(batch.courseProgram);

        setCommencementDate(
            batch.start_date
                ? batch.start_date.split("T")[0]
                : ""
        );

        setGraduationDate(
            batch.end_date
                ? batch.end_date.split("T")[0]
                : ""
        );

        setCapacity(batch.capacity || 30);
        setBatchStatus(batch.status?.toLowerCase() || "active");
        setMeetingType(batch.meeting_type || "online");
    };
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
                                        <label className="form-label text-muted small fw-bold">Search</label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-light border-end-0"><i className="bi bi-search text-muted"></i></span>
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
                                        <label className="form-label text-muted small fw-bold">Status</label>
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
                                                        {batch.commencementDate} &mdash; {batch.graduationDate}
                                                    </td>

                                                    <td>{batch.rosterCount} Students</td>

                                                    <td>
                                                        <span
                                                            className={`badge ${batch.status === "Active"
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
                                                                className="btn btn-success btn-sm me-2"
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
                capacity={capacity}
                setCapacity={setCapacity}
                batchStatus={batchStatus}
                setBatchStatus={setBatchStatus}
                meetingType={meetingType}
                setMeetingType={setMeetingType}
            />
        </>
    )
}

export default Batches