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


// Password login
export const loginWithPassword = async (email, password) => {
    const response = await api.post("/api/login/password", {
        email,
        password
    });

    return response.data;
};

// Send login OTP
export const sendLoginOTP = async (email) => {
    const response = await api.post("/api/login/send-otp", {
        email
    });

    return response.data;
};

// Verify login OTP
export const verifyLoginOTP = async (email, otp) => {
    const response = await api.post("/api/login/verify-otp", {
        email,
        otp
    });

    return response.data;
};

