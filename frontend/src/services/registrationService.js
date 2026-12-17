
import api from "../api/api";

// Fetch states and available programs
export const getMasterData = async () => {
  const response = await api.get("/api/pagedata/");
  return response.data;
};

// Fetch cities based on selected state
export const getCities = async (state) => {
  const response = await api.get("/api/pagedata/cities", {
    params: { state }
  });

  return response.data;
};

// Fetch courses based on selected program
export const getCourses = async (program) => {
  const response = await api.get("/api/pagedata/courses", {
    params: { program }
  });

  return response.data;
};
