import api from "../api/api";

export const getApplications = async () => {
  const response = await api.get("/api/application/get_", {
    params: {
      fields: [
        "applicationNo",
        "status",
        "submittedAt",
        "personalDetails",
        "academics",
        "preferences",
        "docs",
        "statusUpdatedBy",
        "createdAt",
        "updatedAt"
      ].join(",")
    }
  });

  return Array.isArray(response.data)
    ? response.data
    : response.data?.data || [];
};