import api from "./axiosInstance";

export const getCoursesAndInternships = async () => {
  const response = await api.get("/courses-internships");
  return response.data;
};
