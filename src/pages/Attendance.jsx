import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import "../css/style.css";
import Sidebar from "../components/Sidebar";
import {
  getAttendanceReport,
  getBatchAttendance,
  getScheduleAttendance,
} from "../api/batchAttendanceApi";

const AVATARS = ["bg-primary", "bg-success", "bg-warning", "bg-danger", "bg-purple"];

function unwrapObject(value) {
  let current = value;
  for (let i = 0; i < 3 && current && !Array.isArray(current); i += 1) {
    if (current.data !== undefined) current = current.data;
    else break;
  }
  return current;
}

function findList(value, keys) {
  const root = unwrapObject(value);
  if (Array.isArray(root)) return root;
  if (!root || typeof root !== "object") return [];
  for (const key of keys) {
    if (Array.isArray(root[key])) return root[key];
  }
  // Some API responses wrap named collections in a second data object.
  if (root.data && root.data !== root) return findList(root.data, keys);
  return [];
}

function getRecordId(record) {
  return record?.id ?? record?.schedule_id ?? record?.class_id ?? record?.user_id ?? record?.student_id;
}

function getPersonName(person) {
  const explicit = person?.name || person?.full_name || person?.student_name;
  if (explicit) return explicit;
  const first = person?.first_name || person?.firstName || "";
  const last = person?.last_name || person?.lastName || "";
  return `${first} ${last}`.trim() || `Student ${getRecordId(person) ?? ""}`.trim();
}

function normaliseStatus(status) {
  const value = String(status ?? "").toLowerCase();
  if (["p", "present", "1"].includes(value)) return "present";
  if (["a", "absent", "0"].includes(value)) return "absent";
  if (["l", "late", "late_present"].includes(value)) return "late";
  return "";
}

function normaliseStudent(student, index) {
  const id =
    student?.user_id ??
    student?.student_id ??
    student?.id ??
    student?.pivot?.student_id ??
    student?.pivot?.user_id ??
    `row-${index}`;
  return {
    ...student,
    id,
    name: getPersonName(student),
    email: student?.email ?? student?.student_email ?? "—",
    phone: student?.phone ?? student?.mobile ?? student?.phone_number ?? "—",
    status: normaliseStatus(
      student?.status ??
      student?.attendance_status ??
      student?.attendance ??
      student?.pivot?.status
    ),
    initials: getPersonName(student)
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join(""),
    avatar: AVATARS[index % AVATARS.length],
  };
}

function getScheduleLabel(schedule) {
  const title =
    schedule?.title ||
    schedule?.name ||
    schedule?.topic ||
    schedule?.class_name ||
    schedule?.session_name ||
    `Session ${getRecordId(schedule) ?? ""}`;
  const date =
    schedule?.date ||
    schedule?.start_date ||
    schedule?.scheduled_at ||
    schedule?.class_date;
  const time = schedule?.start_time || schedule?.time;
  return [title, date, time].filter(Boolean).join(" — ");
}

function errorText(error, fallback) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback
  );
}

function Attendance() {
  const [searchParams] = useSearchParams();
  const [batchId, setBatchId] = useState(searchParams.get("batchId") || "1");
  const [schedules, setSchedules] = useState([]);
  const [scheduleId, setScheduleId] = useState("");
  const [students, setStudents] = useState([]);
  const [loadingSchedules, setLoadingSchedules] = useState(false);
  const [loadingRoster, setLoadingRoster] = useState(false);
  const [scheduleError, setScheduleError] = useState("");
  const [rosterError, setRosterError] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState("success");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [report, setReport] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState("");

  const loadSchedules = useCallback(async () => {
    setLoadingSchedules(true);
    setScheduleError("");
    setNotice("");
    setSchedules([]);
    setScheduleId("");
    setStudents([]);
    try {
      const response = await getBatchAttendance(batchId);
      const list = findList(response, ["schedules", "classes", "attendance", "items", "results"]);
      setSchedules(list);
      if (list.length) setScheduleId(String(getRecordId(list[0]) ?? ""));
    } catch (error) {
      setScheduleError(errorText(error, "Could not load schedules for this batch."));
    } finally {
      setLoadingSchedules(false);
    }
  }, [batchId]);

  useEffect(() => {
    loadSchedules();
  }, [loadSchedules]);

  const loadRoster = useCallback(async () => {
    if (!scheduleId) {
      setStudents([]);
      setRosterError("Choose a schedule first.");
      return;
    }
    setLoadingRoster(true);
    setRosterError("");
    setNotice("");
    try {
      const response = await getScheduleAttendance(scheduleId);
      const list = findList(response, [
        "students",
        "roster",
        "attendance",
        "records",
        "users",
        "items",
      ]);
      setStudents(list.map(normaliseStudent));
    } catch (error) {
      setStudents([]);
      setRosterError(errorText(error, "Could not load the class roster."));
    } finally {
      setLoadingRoster(false);
    }
  }, [scheduleId]);

  useEffect(() => {
    if (scheduleId) loadRoster();
  }, [scheduleId, loadRoster]);

  const updateStatus = (studentId, status) => {
    setStudents((previous) =>
      previous.map((student) =>
        String(student.id) === String(studentId) ? { ...student, status } : student
      )
    );
  };

  const present = useMemo(
    () => students.filter((student) => student.status === "present").length,
    [students]
  );
  const absent = useMemo(
    () => students.filter((student) => student.status === "absent").length,
    [students]
  );
  const late = useMemo(
    () => students.filter((student) => student.status === "late").length,
    [students]
  );
  const rate = students.length
    ? Math.round(((present + late * 0.5) / students.length) * 100)
    : 0;

  const submitMarks = async () => {
    if (!scheduleId) {
      setNoticeType("danger");
      setNotice("Choose a schedule before saving attendance.");
      return;
    }
    if (!students.length) {
      setNoticeType("danger");
      setNotice("The roster is empty. Load a class roster first.");
      return;
    }
    if (students.some((student) => !student.status)) {
      setNoticeType("danger");
      setNotice("Mark every student Present, Absent, or Late before saving.");
      return;
    }

    setNoticeType("warning");
    setNotice("Attendance is ready, but the API request payload is not specified in the endpoint sheet. Confirm the required schema before saving.");
  };

  const loadReport = async (event) => {
    event.preventDefault();
    setReportLoading(true);
    setReportError("");
    setReport(null);
    try {
      const response = await getAttendanceReport(batchId, startDate, endDate);
      setReport(unwrapObject(response));
    } catch (error) {
      setReportError(errorText(error, "Could not load the attendance report."));
    } finally {
      setReportLoading(false);
    }
  };

  const reportObject =
    report?.summary ||
    report?.report ||
    report?.data ||
    report;
  const reportEntries =
    reportObject && !Array.isArray(reportObject) && typeof reportObject === "object"
      ? Object.entries(reportObject).filter(
          ([, value]) =>
            value === null ||
            ["string", "number", "boolean"].includes(typeof value)
        )
      : [];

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
                Mark Attendance
              </span>
              <div className="ms-auto">
                <button
                  className="btn btn-primary btn-sm d-flex align-items-center gap-1"
                  onClick={submitMarks}
                  disabled={loadingRoster}
                >
                  <i className="bi bi-check-lg" />
                  Save Attendance
                </button>
              </div>
            </div>
          </nav>

          <div className="content-wrapper">
            {notice && (
              <div className={`alert alert-${noticeType} py-2`} role="status">
                {notice}
              </div>
            )}

            <div className="card p-3 mb-3 shadow-sm border-0">
              <div className="row g-2">
                <div className="col-md-3">
                  <label className="form-label text-muted small fw-bold" htmlFor="batch-sel">
                    Select Batch
                  </label>
                  <select
                    className="form-select"
                    id="batch-sel"
                    value={batchId}
                    onChange={(event) => {
                      setBatchId(event.target.value);
                      setReport(null);
                    }}
                  >
                    <option value="1">Batch React Native</option>
                    <option value="2">Batch Node.js Gateway</option>
                    <option value="3">Batch Laravel Framework</option>
                  </select>
                </div>
                <div className="col-md-7">
                  <label className="form-label text-muted small fw-bold" htmlFor="date-sel">
                    Select Class / Schedule
                  </label>
                  <select
                    className="form-select"
                    id="date-sel"
                    value={scheduleId}
                    onChange={(event) => setScheduleId(event.target.value)}
                    disabled={loadingSchedules || !schedules.length}
                  >
                    {!schedules.length && (
                      <option value="">
                        {loadingSchedules ? "Loading schedules..." : "No schedules found"}
                      </option>
                    )}
                    {schedules.map((schedule, index) => {
                      const id = getRecordId(schedule);
                      return (
                        <option key={id ?? index} value={String(id ?? "")}>
                          {getScheduleLabel(schedule)}
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div className="col-md-2 d-flex align-items-end">
                  <button
                    className="btn btn-light w-100 border text-muted fw-bold"
                    onClick={loadRoster}
                    disabled={!scheduleId || loadingRoster}
                  >
                    {loadingRoster ? "Loading..." : "Load Roster"}
                  </button>
                </div>
              </div>
              {scheduleError && <div className="text-danger small mt-2">{scheduleError}</div>}
              {rosterError && <div className="text-danger small mt-2">{rosterError}</div>}
            </div>

            <div className="row g-2 mb-3">
              <div className="col-6 col-md-3">
                <div className="card p-2 text-center border-0 shadow-sm">
                  <div className="text-muted small fw-bold">TOTAL STUDENTS</div>
                  <div className="fs-4 fw-bold text-dark">{students.length}</div>
                </div>
              </div>
              <div className="col-6 col-md-3">
                <div className="card p-2 text-center border-0 shadow-sm">
                  <div className="text-muted small fw-bold">PRESENT</div>
                  <div className="fs-4 fw-bold text-success">{present}</div>
                </div>
              </div>
              <div className="col-6 col-md-3">
                <div className="card p-2 text-center border-0 shadow-sm">
                  <div className="text-muted small fw-bold">ABSENT</div>
                  <div className="fs-4 fw-bold text-danger">{absent}</div>
                </div>
              </div>
              <div className="col-6 col-md-3">
                <div className="card p-2 text-center border-0 shadow-sm">
                  <div className="text-muted small fw-bold">ATTENDANCE RATE</div>
                  <div className="fs-4 fw-bold text-warning">{rate}%</div>
                  <small className="text-muted">{late} late</small>
                </div>
              </div>
            </div>

            <div className="card border-0 shadow-sm mb-4">
              <div className="table-responsive-stack">
                <table className="table table-hover mb-0 align-middle">
                  <thead className="table-light">
                    <tr>
                      <th className="ps-4" style={{ width: "80px" }}>Roster</th>
                      <th>Student Name</th>
                      <th>Email Address</th>
                      <th>Phone Contact</th>
                      <th className="pe-4 text-center" style={{ width: "220px" }}>
                        Mark Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="attendance-table-body">
                    {!loadingRoster && !students.length && (
                      <tr>
                        <td className="text-muted text-center py-4" colSpan={5}>
                          Select a batch and class to load students from the API.
                        </td>
                      </tr>
                    )}
                    {students.map((student) => (
                      <tr className="attendance-row" key={student.id}>
                        <td className="ps-4">
                          <div
                            className={`rounded-circle d-flex align-items-center justify-content-center fw-bold text-white ${student.avatar}`}
                            style={{ width: "32px", height: "32px", fontSize: "0.75rem" }}
                          >
                            {student.initials || "—"}
                          </div>
                        </td>
                        <td className="student-name fw-bold">{student.name}</td>
                        <td>{student.email}</td>
                        <td>{student.phone}</td>
                        <td className="pe-4 text-center">
                          <div className="d-flex gap-2 justify-content-center">
                            {[
                              ["present", "P", "btn-p"],
                              ["absent", "A", "btn-a"],
                              ["late", "L", "btn-l"],
                            ].map(([value, label, className]) => (
                              <button
                                type="button"
                                key={value}
                                title={
                                  value === "present"
                                    ? "Present"
                                    : value === "absent"
                                    ? "Absent"
                                    : "Late"
                                }
                                aria-pressed={student.status === value}
                                className={`attendance-circle-btn ${className} ${
                                  student.status === value ? "active" : ""
                                }`}
                                onClick={() => updateStatus(student.id, value)}
                              >
                                {label}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="card border-0 shadow-sm mb-4">
              <div className="card-header bg-white">
                <h6 className="mb-0 fw-bold">Attendance Report</h6>
              </div>
              <div className="card-body">
                <form className="row g-2 align-items-end" onSubmit={loadReport}>
                  <div className="col-sm-4">
                    <label htmlFor="report-start-date" className="form-label small fw-bold">
                      Start date
                    </label>
                    <input
                      id="report-start-date"
                      type="date"
                      className="form-control"
                      value={startDate}
                      onChange={(event) => setStartDate(event.target.value)}
                    />
                  </div>
                  <div className="col-sm-4">
                    <label htmlFor="report-end-date" className="form-label small fw-bold">
                      End date
                    </label>
                    <input
                      id="report-end-date"
                      type="date"
                      className="form-control"
                      value={endDate}
                      min={startDate || undefined}
                      onChange={(event) => setEndDate(event.target.value)}
                    />
                  </div>
                  <div className="col-sm-4">
                    <button className="btn btn-outline-primary w-100" type="submit" disabled={reportLoading}>
                      {reportLoading ? "Loading report..." : "Load Report"}
                    </button>
                  </div>
                </form>
                {reportError && <div className="alert alert-danger mt-3 mb-0">{reportError}</div>}
                {reportEntries.length > 0 && (
                  <div className="row g-3 mt-1">
                    {reportEntries.map(([key, value]) => (
                      <div className="col-sm-6 col-lg-3" key={key}>
                        <div className="border rounded p-3 h-100">
                          <div className="small text-muted text-uppercase">
                            {key.replace(/_/g, " ")}
                          </div>
                          <div className="fw-bold mt-1">
                            {value === null ? "—" : String(value)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {report && Array.isArray(report) && (
                  <div className="table-responsive mt-3">
                    <table className="table table-sm">
                      <thead>
                        <tr>
                          {Object.keys(report[0] || {}).map((key) => (
                            <th key={key}>{key.replace(/_/g, " ")}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {report.map((row, index) => (
                          <tr key={row.id ?? index}>
                            {Object.values(row).map((value, cellIndex) => (
                              <td key={cellIndex}>{String(value ?? "—")}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {report && !reportEntries.length && !Array.isArray(report) && (
                  <pre className="bg-light rounded p-3 mt-3 mb-0 small text-wrap">
                    {JSON.stringify(report, null, 2)}
                  </pre>
                )}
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

export default Attendance;
