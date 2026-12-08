
import api from "./axiosInstance";

// Get all batches
export const getBatches = () => {
  return api.get("/batches");
};

// Update batch
export const updateBatch = (batchId, data) => {
  return api.put(`/batches/${batchId}`, data);
};

// Complete batch
export const completeBatch = (batchId) => {
  return api.post(`/batches/${batchId}/complete`);
};

// Delete batch
export const deleteBatch = (batchId) => {
  return api.delete(`/batches/${batchId}`);
};

// Fetch batch recordings
export const getBatchRecordings = (batchId, play = "") => {
    return api.get(`/batches/${batchId}/recordings`, {
        params: { play }
    });
};

// Sync Teams recordings
export const syncBatchRecordings = (batchId) => {
    return api.post(`/batches/${batchId}/recordings/sync`);
};

// Stream a recording
export const streamBatchRecording = (batchId, recordingId) => {
    return api.get(
        `/batches/${batchId}/recordings/stream/${recordingId}`,
        {
            responseType: "blob"
        }
    );
};
