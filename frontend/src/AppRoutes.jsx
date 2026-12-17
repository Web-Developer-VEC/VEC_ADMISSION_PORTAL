import { Routes, Route } from "react-router-dom";

import LandingPage from "./pages/Landing/Landing";
import AdminDashboard from "./pages/admin/Admindashboard";
import StudentDashboard from "./pages/student/studentdashboard";
import History from "./pages/student/History";
import MyQueries from "./pages/student/MyQueries";
import ApplicationForm from "./pages/student/ApplicationForm";
import StudentProfile from "./pages/student/StudentProfile";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route path="/admin" element={<AdminDashboard />} />

      <Route path="/student/dashboard" element={<StudentDashboard />} />

      <Route path="/student/profile" element={<StudentProfile />} />

      <Route path="/student/history" element={<History />} />
      
      <Route path="/student/myqueries" element={<MyQueries/>}/>

      <Route path="/student/application" element={<ApplicationForm />} />
    </Routes>
  );
};

export default AppRoutes;