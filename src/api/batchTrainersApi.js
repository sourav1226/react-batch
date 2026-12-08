
import api from "./axiosInstance";

// Get trainers assigned to a batch
export const getBatchTrainers = async (batchId) => {
  const response = await api.get(`/batches/${batchId}/trainers`);
  return response.data;
};

// Assign a trainer to a batch
export const assignTrainer = async (batchId, trainerData) => {
  const response = await api.post(
    `/batches/${batchId}/trainers/assign`,
    trainerData
  );
  return response.data;
};

// Send login guide to a trainer
export const sendTrainerLoginGuide = async (batchId, userId) => {
  const response = await api.post(
    `/batches/${batchId}/trainers/${userId}/send-login-guide`
  );
  return response.data;
};

// Remove a trainer from a batch
export const removeTrainer = async (batchId, userId) => {
  const response = await api.delete(
    `/batches/${batchId}/trainers/${userId}/remove`
  );
  return response.data;
};

// Get batches assigned to a trainer
export const getTrainerBatches = async (userId) => {
  const response = await api.get(`/trainers/${userId}/batches`);
  return response.data;
};

// Get students in a batch
export const getBatchStudents = async (batchId) => {
  const response = await api.get(`/batches/${batchId}/students`);
  return response.data;
};
