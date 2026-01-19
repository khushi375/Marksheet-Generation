import axiosInstance from "./axiosInstance";

//==================== AUTH ==========================//
export const loginUser = async (email, password) => {
  return await axiosInstance.post("/auth/login", {
    email,
    password,
  });
};

export const registerUser = async ({
  name,
  email,
  password,
  isSuperAdmin = false,
}) => {
  return await axiosInstance.post("/admins/register", {
    name,
    email,
    password,
    isSuperAdmin,
  });
};

//==================== RESULT ==========================//
export const uploadSemesterResultService = async (formData) => {
  return await axiosInstance.post("/admin/results/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const getStudentResultAllSemService = async (enrollmentNo) => {
  return await axiosInstance.get(`/admin/results/${enrollmentNo}`);
};

export const getZipDownloadOptionsService = async () => {
  return await axiosInstance.get("/admin/results/zip/options");
};

export const downloadMarksheetPdfService = async (enrollmentNo, resultData) => {
  return await axiosInstance.post(
    `/admin/results/${enrollmentNo}/pdf`,
    resultData,
    {
      responseType: "blob", // 🔑 MUST
    }
  );
};

export const downloadStudentAllSemZipService = async (enrollmentNo) => {
  return await axiosInstance.get(`/admin/results/${enrollmentNo}/zip`, {
    responseType: "blob", // 🔑 IMPORTANT
  });
};

export const downloadResultZipService = async (payload) => {
  return await axiosInstance.post(`/admin/results/semester/zip`, payload, {
    responseType: "blob", // 🔑 IMPORTANT
  });
};

//==================== ADMIN MANAGEMENT ==========================//
export const getAllAdminsService = async () => {
  return await axiosInstance.get("/admins/all");
};

export const updateAdminService = async (id, data) => {
  return await axiosInstance.put(`/admins/${id}`, data);
};

export const deleteAdminService = async (id) => {
  return await axiosInstance.delete(`/admins/${id}`);
};
