import api from "./axiosInstance";

const dataFrom = (request) => request.then((response) => response.data);

export const getDashboard = () => dataFrom(api.get("/dashboard"));

export const getAdminLogs = ({ search = "", type = "", level = "" } = {}) =>
  dataFrom(
    api.get("/admin/logs", {
      params: { search, type, level, sort: "created_at", dir: "desc" },
    })
  );

export const getAdminSystemLogs = ({ level = "", search = "", page = 1 } = {}) =>
  dataFrom(api.get("/admin/logs/system", { params: { level, search, page } }));

export const getAdminStatus = () => dataFrom(api.get("/admin/status"));
