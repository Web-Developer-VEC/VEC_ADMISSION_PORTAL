import api from "../api/api";

// Send email verification OTP
export const sendEmailOTP = async (email) => {
    const response = await api.post(
        "/api/student/send-email-otp",
        { email }
    );

    return response.data;
};

// Verify email OTP
export const verifyEmailOTP = async (email, otp) => {
    const response = await api.post(
        "/api/student/verify-email-otp",
        { email, otp }
    );

    return response.data;
};

export const registerStudent = async (studentData) => {
  const response = await api.post(
    "/api/student/register",
    studentData
  );

  return response.data;
};
