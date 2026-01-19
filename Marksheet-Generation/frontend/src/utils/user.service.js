import axiosInstance from "./axiosInstance";

//==================== RESULT ==========================//
export const getStudentResultService = async (enrollmentNo) => {
  return await axiosInstance.get(`/results/${enrollmentNo}`);
};

export const downloadMarksheetPdfService = async (enrollmentNo, resultData) => {
  return await axiosInstance.post(`/results/${enrollmentNo}/pdf`, resultData, {
    responseType: "blob", // 🔑 MUST
  });
};
