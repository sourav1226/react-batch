import api from "./axiosInstance";

const dataFrom = (request) => request.then((response) => response.data);

export const runMigrations = () => dataFrom(api.get("/run-migrate"));

export const syncTeamsRecordings = () => dataFrom(api.get("/run-sync"));

export const syncDatabaseFromOneDrive = () => dataFrom(api.get("/run-db-sync"));

export const loadMigrationProgress = () =>
  dataFrom(api.get("/migration-hub/load"));

export const saveMigrationProgress = (payload) =>
  dataFrom(api.post("/migration-hub/save", payload));
