import "../css/style.css";
import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import {
  getBatchSchedules,
  getBatchScheduleCalendar,
  createBatchSchedule,
  getAdminTrainers,
  getScheduleGeneratorOptions,
  generateBatchSchedules,
  updateBatchSchedule,
  deleteBatchSchedule,
  getAllSchedules,
} from "../api/scheduleApi";

function Schedules() {
  const params = new URLSearchParams(window.location.search);
  const batchId = params.get("batch_id");

  const [events, setEvents] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [schedulesLoading, setSchedulesLoading] = useState(true);
  const [schedulesError, setSchedulesError] = useState("");
  const [showScheduleForm, setShowScheduleForm] = useState(false);

  const [scheduleForm, setScheduleForm] = useState({
    trainer_user_id: "",
    class_date: "",
    start_time: "",
    end_time: "",
    remarks: "",
  });
  const [editingScheduleId, setEditingScheduleId] = useState(null);
  const [editForm, setEditForm] = useState({
    trainer_user_id: "",
    class_date: "",
    start_time: "",
    end_time: "",
    remarks: "",
  });
  const [updatingSchedule, setUpdatingSchedule] = useState(false);
  const [updateError, setUpdateError] = useState("");
  const [updateSuccess, setUpdateSuccess] = useState("");

  const [creatingSchedule, setCreatingSchedule] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState("");
  const [trainers, setTrainers] = useState([]);
  const [trainersLoading, setTrainersLoading] = useState(false);
  const [generatorOptions, setGeneratorOptions] = useState(null);
  const [generatorLoading, setGeneratorLoading] = useState(false);
  const [generatorError, setGeneratorError] = useState("");
  const [bulkForm, setBulkForm] = useState({
    trainer_user_id: "",
    start_time: "",
    end_time: "",
    weekdays: [],
  });

  const [generatingSchedules, setGeneratingSchedules] = useState(false);
  const [bulkSuccess, setBulkSuccess] = useState("");
  const [bulkError, setBulkError] = useState("");
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [allSchedules, setAllSchedules] = useState([]);
  const [allSchedulesLoading, setAllSchedulesLoading] = useState(true);
  const [allSchedulesError, setAllSchedulesError] = useState("");
  useEffect(() => {
    if (!batchId) {
      setError("Batch ID is missing. Please open the calendar from a batch.");
      setLoading(false);
      return;
    }

    let active = true;

    const fetchCalendar = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getBatchScheduleCalendar(batchId);

        if (!active) return;

        const calendarEvents = Array.isArray(data)
          ? data
          : data.events || data.schedules || [];

        setEvents(calendarEvents);

        // Initially show the month of the latest available event.
        if (calendarEvents.length > 0) {
          const latestEvent = calendarEvents[0];
          const date = latestEvent.start?.split("T")[0];

          if (date) {
            const [year, month] = date.split("-").map(Number);
            setCurrentMonth(new Date(year, month - 1, 1));
          }
        }
      } catch (err) {
        if (active) {
          console.error("Calendar API error:", err);
          setError(
            err.response?.data?.message ||
              "Unable to load schedules. Please try again.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchCalendar();

    return () => {
      active = false;
    };
  }, [batchId]);

  useEffect(() => {
    const fetchAllSchedules = async () => {
      try {
        setAllSchedulesLoading(true);
        setAllSchedulesError("");

        const data = await getAllSchedules();
        console.log("All Schedules API:", data);

        setAllSchedules(data.batches?.data || []);
      } catch (err) {
        console.error("All Schedules API error:", err);
        setAllSchedulesError(
          err.response?.data?.message || "Unable to load all schedules.",
        );
      } finally {
        setAllSchedulesLoading(false);
      }
    };

    fetchAllSchedules();
  }, []);

  useEffect(() => {
    if (!batchId) {
      setSchedulesError("Batch ID is missing.");
      setSchedulesLoading(false);
      return;
    }

    let active = true;

    const fetchSchedules = async () => {
      try {
        setSchedulesLoading(true);
        setSchedulesError("");

        const data = await getBatchSchedules(batchId);

        if (!active) return;

        const scheduleList = Array.isArray(data) ? data : data.schedules || [];

        setSchedules(scheduleList);
      } catch (err) {
        if (active) {
          console.error("Schedules API error:", err);
          setSchedulesError(
            err.response?.data?.message || "Unable to load batch schedules.",
          );
        }
      } finally {
        if (active) setSchedulesLoading(false);
      }
    };

    fetchSchedules();

    return () => {
      active = false;
    };
  }, [batchId]);


  useEffect(() => {
    if (!batchId) return;

    const fetchGeneratorOptions = async () => {
      try {
        setGeneratorLoading(true);
        setGeneratorError("");

        const data = await getScheduleGeneratorOptions(batchId);

        setGeneratorOptions(data);
        console.log("Generator Options API:", data);
      } catch (err) {
        console.error("Generator Options API error:", err);
        setGeneratorError(
          err.response?.data?.message || "Unable to load generator options.",
        );
      } finally {
        setGeneratorLoading(false);
      }
    };

    fetchGeneratorOptions();
  }, [batchId]);
  // NEW useEffect: fetch trainers
  useEffect(() => {
    const fetchTrainers = async () => {
      try {
        setTrainersLoading(true);

        const data = await getAdminTrainers();

        setTrainers(data?.trainers?.data || []);
      } catch (error) {
        console.error("Error fetching trainers:", error);
        setCreateError("Unable to load trainers. Please try again.");
      } finally {
        setTrainersLoading(false);
      }
    };

    fetchTrainers();
  }, []);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const monthName = currentMonth.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;

  const getDateKey = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");

    return `${y}-${m}-${d}`;
  };

  const getEventsForDate = (date) => {
    const dateKey = getDateKey(date);

    return events.filter((event) => event.start?.split("T")[0] === dateKey);
  };

  const formatTime = (dateTime) => {
    if (!dateTime || !dateTime.includes("T")) return "";

    const time = dateTime.split("T")[1].slice(0, 5);
    const [hours, minutes] = time.split(":").map(Number);

    const period = hours >= 12 ? "PM" : "AM";
    const formattedHours = hours % 12 || 12;

    return `${formattedHours}:${String(minutes).padStart(2, "0")} ${period}`;
  };
  const handleCreateSchedule = async (e) => {
    e.preventDefault();

    if (!batchId) {
      setCreateError("Batch ID is missing.");
      return;
    }

    if (scheduleForm.end_time <= scheduleForm.start_time) {
      setCreateError("End time must be later than start time.");
      return;
    }

    try {
      setCreatingSchedule(true);
      setCreateError("");
      setCreateSuccess("");

      const response = await createBatchSchedule(batchId, {
        trainer_user_id: Number(scheduleForm.trainer_user_id),
        class_date: scheduleForm.class_date,
        start_time: scheduleForm.start_time,
        end_time: scheduleForm.end_time,
        remarks: scheduleForm.remarks,
      });

      setCreateSuccess(response.message || "Schedule created successfully!");

      setScheduleForm({
        trainer_user_id: "",
        class_date: "",
        start_time: "",
        end_time: "",
        remarks: "",
      });

      const [scheduleData, calendarData] = await Promise.all([
        getBatchSchedules(batchId),
        getBatchScheduleCalendar(batchId),
      ]);

      setSchedules(
        Array.isArray(scheduleData)
          ? scheduleData
          : scheduleData.schedules || [],
      );

      setEvents(
        Array.isArray(calendarData)
          ? calendarData
          : calendarData.events || calendarData.schedules || [],
      );
    } catch (err) {
      console.error("Create schedule error:", err);

      setCreateError(
        err.response?.data?.message ||
          "Unable to create schedule. Please check the entered details.",
      );
    } finally {
      setCreatingSchedule(false);
    }
  };
  const handleUpdateSchedule = async (e) => {
    e.preventDefault();

    if (editForm.end_time <= editForm.start_time) {
      setUpdateError("End time must be later than start time.");
      return;
    }

    try {
      setUpdatingSchedule(true);
      setUpdateError("");
      setUpdateSuccess("");

      const response = await updateBatchSchedule(batchId, editingScheduleId, {
        trainer_user_id: Number(editForm.trainer_user_id),
        class_date: editForm.class_date,
        start_time: editForm.start_time,
        end_time: editForm.end_time,
        remarks: editForm.remarks,
      });

      setUpdateSuccess(response.message || "Schedule updated successfully!");
      setEditingScheduleId(null);

      const [scheduleData, calendarData] = await Promise.all([
        getBatchSchedules(batchId),
        getBatchScheduleCalendar(batchId),
      ]);

      setSchedules(
        Array.isArray(scheduleData)
          ? scheduleData
          : scheduleData.schedules || [],
      );
      setEvents(
        Array.isArray(calendarData)
          ? calendarData
          : calendarData.events || calendarData.schedules || [],
      );
    } catch (err) {
      console.error("Update schedule error:", err);
      setUpdateError(
        err.response?.data?.message || "Unable to update schedule.",
      );
    } finally {
      setUpdatingSchedule(false);
    }
  };
  const handleDeleteSchedule = async (scheduleId) => {
    if (!window.confirm("Are you sure you want to delete this schedule?")) {
      return;
    }

    try {
      await deleteBatchSchedule(batchId, scheduleId);

      const [scheduleData, calendarData] = await Promise.all([
        getBatchSchedules(batchId),
        getBatchScheduleCalendar(batchId),
      ]);

      setSchedules(
        Array.isArray(scheduleData)
          ? scheduleData
          : scheduleData.schedules || [],
      );

      setEvents(
        Array.isArray(calendarData)
          ? calendarData
          : calendarData.events || calendarData.schedules || [],
      );

      alert("Schedule deleted successfully!");
    } catch (err) {
      console.error("Delete schedule error:", err);
      alert(err.response?.data?.message || "Unable to delete schedule.");
    }
  };
  const handleGenerateSchedules = async (e) => {
    e.preventDefault();

    if (bulkForm.end_time <= bulkForm.start_time) {
      setBulkError("End time must be later than start time.");
      return;
    }

    if (bulkForm.weekdays.length === 0) {
      setBulkError("Please select at least one weekday.");
      return;
    }

    try {
      setGeneratingSchedules(true);
      setBulkError("");
      setBulkSuccess("");

      const response = await generateBatchSchedules(batchId, {
        trainer_user_id: Number(bulkForm.trainer_user_id),
        start_time: bulkForm.start_time,
        end_time: bulkForm.end_time,
        weekdays: bulkForm.weekdays,
      });

      setBulkSuccess(
        response.message || "Bulk schedules generated successfully!",
      );

      const [scheduleData, calendarData] = await Promise.all([
        getBatchSchedules(batchId),
        getBatchScheduleCalendar(batchId),
      ]);

      setSchedules(
        Array.isArray(scheduleData)
          ? scheduleData
          : scheduleData.schedules || [],
      );

      setEvents(
        Array.isArray(calendarData)
          ? calendarData
          : calendarData.events || calendarData.schedules || [],
      );
    } catch (err) {
      console.error("Bulk generation error:", err);
      setBulkError(
        err.response?.data?.message || "Unable to generate schedules.",
      );
    } finally {
      setGeneratingSchedules(false);
    }
  };
  const changeMonth = (direction) => {
    setCurrentMonth(new Date(year, month + direction, 1));
  };

  const calendarDays = Array.from(
    { length: totalCells },
    (_, index) => new Date(year, month, index - firstDay + 1),
  );

  return (
    <div>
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
                  Academic Calendar
                </span>
              </div>
            </nav>

            <div className="content-wrapper">
              <div className="card p-3 mb-4">
                <h5 className="fw-bold">Bulk Schedule Generator</h5>

                {bulkError && (
                  <div className="alert alert-danger">{bulkError}</div>
                )}
                {bulkSuccess && (
                  <div className="alert alert-success">{bulkSuccess}</div>
                )}

                <form onSubmit={handleGenerateSchedules}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">Select Trainer</label>
                      <select
                        className="form-select"
                        value={bulkForm.trainer_user_id}
                        onChange={(e) =>
                          setBulkForm({
                            ...bulkForm,
                            trainer_user_id: e.target.value,
                          })
                        }
                        required
                      >
                        <option value="">Choose Trainer</option>
                        {trainers.map((trainer) => (
                          <option key={trainer.id} value={trainer.id}>
                            {trainer.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-3">
                      <label className="form-label">Start Time</label>
                      <input
                        type="time"
                        className="form-control"
                        value={bulkForm.start_time}
                        onChange={(e) =>
                          setBulkForm({
                            ...bulkForm,
                            start_time: e.target.value,
                          })
                        }
                        required
                      />
                    </div>

                    <div className="col-md-3">
                      <label className="form-label">End Time</label>
                      <input
                        type="time"
                        className="form-control"
                        value={bulkForm.end_time}
                        onChange={(e) =>
                          setBulkForm({ ...bulkForm, end_time: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold">
                        Select Weekdays
                      </label>
                      <div className="d-flex flex-wrap gap-3">
                        <div className="d-flex flex-wrap gap-3">
                          {[
                            { label: "Sunday", value: 0 },
                            { label: "Monday", value: 1 },
                            { label: "Tuesday", value: 2 },
                            { label: "Wednesday", value: 3 },
                            { label: "Thursday", value: 4 },
                            { label: "Friday", value: 5 },
                            { label: "Saturday", value: 6 },
                          ].map((day) => (
                            <label key={day.value} className="form-check">
                              <input
                                type="checkbox"
                                className="form-check-input"
                                checked={bulkForm.weekdays.includes(day.value)}
                                onChange={(e) => {
                                  setBulkForm((prev) => ({
                                    ...prev,
                                    weekdays: e.target.checked
                                      ? [...prev.weekdays, day.value]
                                      : prev.weekdays.filter(
                                          (d) => d !== day.value,
                                        ),
                                  }));
                                }}
                              />
                              <span className="form-check-label">
                                {day.label}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="col-12">
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={generatingSchedules}
                      >
                        {generatingSchedules
                          ? "Generating..."
                          : "Generate Schedules"}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
              <div className="card p-3 mb-4">
                <h5 className="fw-bold">Bulk Schedule Generator Options</h5>

                {generatorLoading && (
                  <p className="text-muted">Loading generator options...</p>
                )}

                {generatorError && (
                  <div className="alert alert-danger">{generatorError}</div>
                )}

                {generatorOptions && (
                  <>
                    <p>
                      <strong>Batch:</strong>{" "}
                      {generatorOptions.batch?.batch_name || "N/A"}
                    </p>

                    <p>
                      <strong>Capacity:</strong>{" "}
                      {generatorOptions.batch?.capacity || "N/A"}
                    </p>

                    <p>
                      <strong>Start Date:</strong>{" "}
                      {generatorOptions.batch?.start_date?.split("T")[0] ||
                        "N/A"}
                    </p>

                    <p>
                      <strong>End Date:</strong>{" "}
                      {generatorOptions.batch?.end_date?.split("T")[0] || "N/A"}
                    </p>

                    <p>
                      <strong>Available Trainers:</strong>{" "}
                      {generatorOptions.trainers?.length || 0}
                    </p>
                  </>
                )}
              </div>
              <div className="d-flex justify-content-end mb-3">
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    setShowScheduleForm(!showScheduleForm);
                    setCreateError("");
                    setCreateSuccess("");
                  }}
                  disabled={!batchId}
                >
                  <i className="bi bi-plus-lg me-2"></i>
                  Add Schedule
                </button>
              </div>

              {showScheduleForm && (
                <div className="card shadow-sm border-0 mb-4">
                  <div className="card-header bg-white">
                    <h5 className="mb-0">Create New Schedule</h5>
                  </div>

                  <div className="card-body">
                    {createError && <div className="alert alert-danger" role="alert">{createError}</div>}
                    {createSuccess && <div className="alert alert-success" role="status">{createSuccess}</div>}
                    <form onSubmit={handleCreateSchedule}>
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="form-label">Select Trainer</label>

                          <select
                            className="form-select"
                            value={scheduleForm.trainer_user_id}
                            onChange={(e) =>
                              setScheduleForm({
                                ...scheduleForm,
                                trainer_user_id: e.target.value,
                              })
                            }
                            required
                          >
                            <option value="">Choose a trainer</option>

                            {trainers.map((trainer) => (
                              <option key={trainer.id} value={trainer.id}>
                                {trainer.name}
                              </option>
                            ))}
                          </select>

                          {trainersLoading && (
                            <small className="text-muted">
                              Loading trainers...
                            </small>
                          )}
                        </div>
                        <div className="col-md-6">
                          <label className="form-label">Class Date</label>
                          <input
                            type="date"
                            className="form-control"
                            value={scheduleForm.class_date}
                            onChange={(e) =>
                              setScheduleForm({
                                ...scheduleForm,
                                class_date: e.target.value,
                              })
                            }
                            required
                          />
                        </div>

                        <div className="col-md-6">
                          <label className="form-label">Start Time</label>
                          <input
                            type="time"
                            className="form-control"
                            value={scheduleForm.start_time}
                            onChange={(e) =>
                              setScheduleForm({
                                ...scheduleForm,
                                start_time: e.target.value,
                              })
                            }
                            required
                          />
                        </div>

                        <div className="col-md-6">
                          <label className="form-label">End Time</label>
                          <input
                            type="time"
                            className="form-control"
                            value={scheduleForm.end_time}
                            onChange={(e) =>
                              setScheduleForm({
                                ...scheduleForm,
                                end_time: e.target.value,
                              })
                            }
                            required
                          />
                        </div>

                        <div className="col-md-6">
                          <label className="form-label">Remarks</label>
                          <input
                            type="text"
                            className="form-control"
                            value={scheduleForm.remarks}
                            onChange={(e) =>
                              setScheduleForm({
                                ...scheduleForm,
                                remarks: e.target.value,
                              })
                            }
                            placeholder="Enter session remarks"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="btn btn-success mt-3"
                        disabled={creatingSchedule}
                      >
                        {creatingSchedule ? "Saving..." : "Save Schedule"}
                      </button>
                    </form>
                  </div>
                </div>
              )}

              <div className="d-flex justify-content-between align-items-center mb-3">
                <div className="d-flex align-items-center gap-2">
                  <button
                    className="btn btn-light border btn-sm"
                    onClick={() => changeMonth(-1)}
                  >
                    <i className="bi bi-chevron-left"></i>
                  </button>

                  <h5 className="fw-bold mb-0 text-dark">{monthName}</h5>

                  <button
                    className="btn btn-light border btn-sm"
                    onClick={() => changeMonth(1)}
                  >
                    <i className="bi bi-chevron-right"></i>
                  </button>
                </div>

                <span className="text-muted small">
                  {events.length} scheduled sessions
                </span>
              </div>

              {loading && (
                <div className="alert alert-info">Loading schedules...</div>
              )}

              {error && <div className="alert alert-danger">{error}</div>}

              {!loading && !error && (
                <div className="calendar-grid-wrap">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                    (day) => (
                      <div className="calendar-header-day" key={day}>
                        {day}
                      </div>
                    ),
                  )}

                  {calendarDays.map((date, index) => {
                    const isCurrentMonth = date.getMonth() === month;
                    const dayEvents = isCurrentMonth
                      ? getEventsForDate(date)
                      : [];

                    return (
                      <div
                        className={`calendar-day-cell ${
                          !isCurrentMonth ? "muted-day" : ""
                        }`}
                        key={getDateKey(date)}
                      >
                        <div className="calendar-pills">
                          {dayEvents.map((event) => (
                            <div
                              className="calendar-pill"
                              key={event.id}
                              style={{
                                backgroundColor: event.color || "#050978",
                                cursor: "default",
                              }}
                              title={`${event.title || "Class session"}: ${formatTime(event.start)} - ${formatTime(event.end)}`}
                            >
                              <i className="bi bi-clock me-1"></i>
                              {event.title && event.title !== "Unknown"
                                ? event.title
                                : "Class session"}
                              {" ("}
                              {formatTime(event.start)}
                              {")"}
                            </div>
                          ))}
                        </div>

                        <span className="date-num">{date.getDate()}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {!loading && !error && events.length === 0 && (
                <div className="alert alert-secondary mt-3">
                  No schedules are available for this batch.
                </div>
              )}
              {editingScheduleId && (
                <div className="card p-3 mb-4">
                  <h5>Edit Schedule</h5>

                  {updateError && (
                    <div className="alert alert-danger">{updateError}</div>
                  )}
                  {updateSuccess && (
                    <div className="alert alert-success">{updateSuccess}</div>
                  )}

                  <form onSubmit={handleUpdateSchedule}>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label">Trainer</label>
                        <select
                          className="form-select"
                          value={editForm.trainer_user_id}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              trainer_user_id: e.target.value,
                            })
                          }
                          required
                        >
                          <option value="">Choose Trainer</option>
                          {trainers.map((trainer) => (
                            <option key={trainer.id} value={trainer.id}>
                              {trainer.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-md-6">
                        <label className="form-label">Class Date</label>
                        <input
                          type="date"
                          className="form-control"
                          value={editForm.class_date}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              class_date: e.target.value,
                            })
                          }
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label">Start Time</label>
                        <input
                          type="time"
                          className="form-control"
                          value={editForm.start_time}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              start_time: e.target.value,
                            })
                          }
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label">End Time</label>
                        <input
                          type="time"
                          className="form-control"
                          value={editForm.end_time}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              end_time: e.target.value,
                            })
                          }
                          required
                        />
                      </div>

                      <div className="col-12">
                        <label className="form-label">Remarks</label>
                        <input
                          className="form-control"
                          value={editForm.remarks}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              remarks: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>

                    <button
                      className="btn btn-success mt-3"
                      disabled={updatingSchedule}
                    >
                      {updatingSchedule ? "Updating..." : "Update Schedule"}
                    </button>

                    <button
                      type="button"
                      className="btn btn-secondary mt-3 ms-2"
                      onClick={() => setEditingScheduleId(null)}
                    >
                      Cancel
                    </button>
                  </form>
                </div>
              )}
              <div className="card p-3 mb-4">
                <h5 className="fw-bold mb-3">All Schedules</h5>

                {allSchedulesLoading && <p>Loading all schedules...</p>}

                {allSchedulesError && (
                  <div className="alert alert-danger">{allSchedulesError}</div>
                )}

                {!allSchedulesLoading && !allSchedulesError && (
                  <div className="table-responsive">
                    <table className="table table-bordered table-hover">
                      <thead className="table-light">
                        <tr>
                          <th>Batch Name</th>
                          <th>Batch ID</th>
                          <th>Capacity</th>
                          <th>Start Date</th>
                          <th>End Date</th>
                        </tr>
                      </thead>

                      <tbody>
                        {allSchedules.map((item) => (
                          <tr key={item.id}>
                            <td>{item.batch_name || "—"}</td>
                            <td>{item.id}</td>
                            <td>{item.capacity ?? "—"}</td>
                            <td>{item.start_date?.split("T")[0] || "—"}</td>
                            <td>{item.end_date?.split("T")[0] || "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
              <div className="mt-4">
                <h5 className="fw-bold mb-3">Batch Schedule List</h5>

                {schedulesLoading && (
                  <div className="alert alert-info">
                    Loading batch schedules...
                  </div>
                )}

                {schedulesError && (
                  <div className="alert alert-danger">{schedulesError}</div>
                )}

                {!schedulesLoading &&
                  !schedulesError &&
                  schedules.length === 0 && (
                    <div className="alert alert-secondary">
                      No batch schedules found.
                    </div>
                  )}

                {!schedulesLoading &&
                  !schedulesError &&
                  schedules.length > 0 && (
                    <div className="table-responsive">
                      <table className="table table-bordered table-hover align-middle">
                        <thead className="table-light">
                          <tr>
                            <th>Date</th>
                            <th>Start Time</th>
                            <th>End Time</th>
                            <th>Remarks</th>
                            <th>Actions</th>
                          </tr>
                        </thead>

                        <tbody>
                          {schedules.map((schedule) => (
                            <tr key={schedule.id}>
                              <td>
                                {schedule.class_date
                                  ? new Date(
                                      schedule.class_date,
                                    ).toLocaleDateString("en-IN", {
                                      day: "2-digit",
                                      month: "long",
                                      year: "numeric",
                                      timeZone: "UTC",
                                    })
                                  : "—"}
                              </td>
                              <td>{schedule.start_time || "—"}</td>
                              <td>{schedule.end_time || "—"}</td>
                              <td>{schedule.remarks || "—"}</td>
                              <td>
                                <button
                                  className="btn btn-sm btn-primary"
                                  onClick={() => {
                                    setEditingScheduleId(schedule.id);
                                    setEditForm({
                                      trainer_user_id: String(
                                        schedule.trainer_user_id || "",
                                      ),
                                      class_date:
                                        schedule.class_date?.split("T")[0] ||
                                        "",
                                      start_time:
                                        schedule.start_time?.slice(0, 5) || "",
                                      end_time:
                                        schedule.end_time?.slice(0, 5) || "",
                                      remarks: schedule.remarks || "",
                                    });
                                    setUpdateError("");
                                    setUpdateSuccess("");
                                  }}
                                >
                                  Edit
                                </button>
                                <button
                                  className="btn btn-sm btn-danger ms-2"
                                  onClick={() =>
                                    handleDeleteSchedule(schedule.id)
                                  }
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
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
    </div>
  );
}

export default Schedules;
