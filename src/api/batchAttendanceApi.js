import api from "./axiosInstance";

const dataFrom = (request) => request.then((response) => response.data);

// Batches - trainers
export const getBatchTrainers = (batchId) =>
  dataFrom(api.get(`/batches/${batchId}/trainers`));

export const assignBatchTrainer = (batchId, userId) =>
  dataFrom(
    api.post(
      `/batches/${batchId}/trainers/assign`,
      new URLSearchParams({ user_id: userId }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    )
  );

export const sendTrainerLoginGuide = (batchId, userId) =>
  dataFrom(api.post(`/batches/${batchId}/trainers/${userId}/send-login-guide`));

export const removeBatchTrainer = (batchId, userId) =>
  dataFrom(api.delete(`/batches/${batchId}/trainers/${userId}/remove`));

export const getTrainerBatches = (userId) =>
  dataFrom(api.get(`/trainers/${userId}/batches`));

// Batches - students
export const getBatchStudents = (batchId) =>
  dataFrom(api.get(`/batches/${batchId}/students`));

// Attendance
export const getBatchAttendance = (batchId) =>
  dataFrom(api.get(`/batches/${batchId}/attendance`));

export const getScheduleAttendance = (scheduleId) =>
  dataFrom(api.get(`/schedules/${scheduleId}/attendance/mark`));

export const storeScheduleAttendance = (scheduleId, payload) =>
  dataFrom(api.post(`/schedules/${scheduleId}/attendance/store`, payload));

export const getAttendanceReport = (batchId, startDate = "", endDate = "") =>
  dataFrom(
    api.get(`/batches/${batchId}/attendance/report`, {
      params: {
        start_date: startDate,
        end_date: endDate,
      },
    })
  );
