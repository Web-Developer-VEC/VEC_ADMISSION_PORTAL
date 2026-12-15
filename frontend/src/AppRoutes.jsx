import { Routes, Route } from "react-router-dom";

import LandingPage from "./pages/Landing/LandingPage";
import AdminDashboard from "./pages/admin/Admindashboard";
import StudentDashboard from "./pages/student/studentdashboard";
import Communication from "./pages/student/Communication";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route path="/admin" element={<AdminDashboard />} />

      <Route path="/student" element={<StudentDashboard />} />

      <Route path="/student/communication" element={<Communication />} />
    </Routes>
  );
};

export default AppRoutes;
