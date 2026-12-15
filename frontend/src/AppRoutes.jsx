import { Routes, Route } from "react-router-dom";

import LandingPage from "./pages/Landing/LandingPage";
import AdminDashboard from "./pages/admin/Admindashboard";
import StudentDashboard from "./pages/student/studentdashboard";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route path="/admin" element={<AdminDashboard />} />

      <Route path="/student" element={<StudentDashboard />} />
    </Routes>
  );
};

export default AppRoutes;