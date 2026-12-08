import React from "react";

function CreateBatchModal({
  batchName,
  setBatchName,
  courseProgram,
  setCourseProgram,
  commencementDate,
  setCommencementDate,
  graduationDate,
  setGraduationDate,
  capacity,
  setCapacity,
  batchStatus,
  setBatchStatus,
  meetingType,
  setMeetingType,
  addBatch,
  courses,
}) {
  return (
    <>
      <div
        className="modal fade"
        id="create-batch-modal"
        tabIndex="-1"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div
              className="modal-header"
              style={{ backgroundColor: "#050978", color: "#fff" }}
            >
              <h5 className="modal-title">Create Batch</h5>
              <button
                type="button"
                className="btn-close btn-close-white"
                data-bs-dismiss="modal"
                aria-label="Close"
              ></button>
            </div>
            <div className="modal-body">
              <div className="mb-3">
                <label
                  className="form-label fw-semibold text-muted small"
                  htmlFor="m-batch-name"
                >
                  Batch Designation
                </label>
                <input
                  type="text"
                  id="m-batch-name"
                  className="form-control"
                  placeholder="e.g. Batch Flutter Core"
                  value={batchName}
                  onChange={(e) => setBatchName(e.target.value)}
                />
              </div>
              <div className="mb-3">
                <label
                  className="form-label fw-semibold text-muted small"
                  htmlFor="m-batch-program"
                >
                  Course Program
                </label>
                <select
                  id="m-batch-program"
                  className="form-select"
                  value={courseProgram}
                  onChange={(e) => setCourseProgram(e.target.value)}
                >
                  <option value="">Select Course</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="row g-2 mb-3">
                <div className="col">
                  <label className="form-label fw-semibold text-muted small">
                    Commencement Date
                  </label>
                  <input
                    type="date"
                    id="m-batch-start"
                    className="form-control"
                    value={commencementDate}
                    onChange={(e) => setCommencementDate(e.target.value)}
                  />
                </div>
                <div className="col">
                  <label className="form-label fw-semibold text-muted small">
                    Graduation Date
                  </label>
                  <input
                    type="date"
                    id="m-batch-end"
                    className="form-control"
                    value={graduationDate}
                    onChange={(e) => setGraduationDate(e.target.value)}
                  />
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold text-muted small" htmlFor="m-batch-capacity">Capacity</label>
                <input id="m-batch-capacity" type="number" min="1" className="form-control" value={capacity} onChange={(event) => setCapacity(Number(event.target.value))} />
              </div>
              <div className="row g-2 mb-3">
                <div className="col">
                  <label className="form-label fw-semibold text-muted small" htmlFor="m-batch-status">Status</label>
                  <select id="m-batch-status" className="form-select" value={batchStatus} onChange={(event) => setBatchStatus(event.target.value)}>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
                <div className="col">
                  <label className="form-label fw-semibold text-muted small" htmlFor="m-meeting-type">Meeting Type</label>
                  <select id="m-meeting-type" className="form-select" value={meetingType} onChange={(event) => setMeetingType(event.target.value)}>
                    <option value="online">Online</option>
                    <option value="offline">Offline</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                data-bs-dismiss="modal"
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={addBatch}
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default CreateBatchModal;
