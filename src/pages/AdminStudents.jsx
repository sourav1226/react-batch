import "../css/style.css";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import StudentDetails from "./StudentDetails";
import Sidebar from "../components/Sidebar";
import {
  getAdminStudents,
  toggleStudentBlock as toggleStudentBlockApi,
} from "../api/scheduleApi";

function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(null);
  const [totalStudents, setTotalStudents] = useState(0);
  const fetchStudents = async (searchValue = "") => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminStudents(searchValue);
      console.log("GET Admin Students API:", response);

      const list = response.students?.data || [];
      setTotalStudents(response.students?.total || 0);
      setStudents(
        list.map((student) => ({
          ...student,
          id: student.id || student.user_id || student.user?.id,
          name:
            student.name || student.full_name || student.user?.name || "N/A",
          email: student.email || student.user?.email || "N/A",
          status: (response.blockedUserIds || []).includes(Number(student.id))
            ? "Blocked"
            : "Active",
          avatar: (
            student.name ||
            student.full_name ||
            student.user?.name ||
            "S"
          )
            .charAt(0)
            .toUpperCase(),
        })),
      );
    } catch (err) {
      console.error("Fetch students error:", err.response?.data || err);
      setError("Unable to load students. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleSearch = () => {
    fetchStudents(search);
  };

  const handleToggleBlock = async (student) => {
    if (!student.id) {
      alert("Student ID is missing.");
      return;
    }

    try {
      setActionLoading(student.id);

      const response = await toggleStudentBlockApi(student.id);
      console.log("Toggle Student Block API:", response);

      await fetchStudents(search);
    } catch (err) {
      console.error("Toggle student error:", err.response?.data || err);
      alert("Unable to update student status.");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <>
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
                  Manage Students Directory
                </span>
                <Link className="btn btn-sm btn-outline-primary ms-auto" to="/admin/students/batch-assignments">
                  Batch assignments
                </Link>
              </div>
            </nav>

            <div className="content-wrapper">
              {selectedStudent ? (
                <StudentDetails
                  student={selectedStudent}
                  onBack={() => setSelectedStudent(null)}
                />
              ) : (
                <div
                  className="card shadow-sm border-0"
                  style={{ borderRadius: "12px" }}
                >
                  <div className="card-header bg-white px-4 py-3 d-flex justify-content-between align-items-center">
                    <h6 className="m-0 fw-bold text-dark">
                      All Enrolled Students
                    </h6>

                    <span
                      className="badge"
                      style={{ background: "#eef2ff", color: "#4f46e5" }}
                    >
                      {totalStudents} Total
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
                            fontWeight: "600",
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
                                Loading students...
                              </td>
                            </tr>
                          ) : students.length === 0 ? (
                            <tr>
                              <td colSpan="4" className="text-center py-4">
                                No students found.
                              </td>
                            </tr>
                          ) : (
                            students.map((student) => (
                              <tr key={student.id}>
                                <td>
                                  <div className="d-flex align-items-center gap-2">
                                    <div
                                      style={{
                                        width: "32px",
                                        height: "32px",
                                        borderRadius: "8px",
                                        background: "#0891b2",
                                        color: "#fff",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        fontWeight: "700",
                                      }}
                                    >
                                      {student.avatar}
                                    </div>
                                    <span className="fw-semibold">
                                      {student.name}
                                    </span>
                                  </div>
                                </td>

                                <td className="text-muted">{student.email}</td>

                                <td>
                                  <span
                                    className="badge"
                                    style={{
                                      background:
                                        student.status === "Active"
                                          ? "#dcfce7"
                                          : "#fee2e2",
                                      color:
                                        student.status === "Active"
                                          ? "#166534"
                                          : "#991b1b",
                                    }}
                                  >
                                    {student.status}
                                  </span>
                                </td>

                                <td className="text-end pe-3">
                                  <button
                                    className="btn btn-sm me-2"
                                    style={{
                                      background: "#e0e7ff",
                                      color: "#3730a3",
                                      border: "none",
                                      borderRadius: "8px",
                                      fontWeight: "600",
                                    }}
                                    onClick={() => setSelectedStudent(student)}
                                  >
                                    <i className="bi bi-eye"></i> View
                                  </button>

                                  <button
                                    className="btn btn-sm"
                                    disabled={actionLoading === student.id}
                                    style={{
                                      background:
                                        student.status === "Active"
                                          ? "#fee2e2"
                                          : "#dcfce7",
                                      color:
                                        student.status === "Active"
                                          ? "#991b1b"
                                          : "#166534",
                                      border: "none",
                                      borderRadius: "8px",
                                      fontWeight: "600",
                                    }}
                                    onClick={() => handleToggleBlock(student)}
                                  >
                                    {actionLoading === student.id
                                      ? "Updating..."
                                      : student.status === "Active"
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
              )}
            </div>

            <footer
              className="text-center mt-auto border-top py-3 text-muted"
              style={{ background: "#fff" }}
            >
              &copy; 2026 Pedestal class Room. All rights reserved.
            </footer>
          </div>
        </div>
      </div>
    </>
  );
}

export default AdminStudents;
