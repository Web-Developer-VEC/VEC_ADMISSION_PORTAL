import { Routes, Route } from "react-router-dom";

import LandingPage from "./pages/Landing/Landing";
import AdminDashboard from "./pages/admin/Admindashboard";
import StudentDashboard from "./pages/student/studentdashboard";
import History from "./pages/student/History";
import QueryCard from "./pages/student/querycard"
import Communication from "./pages/student/Communication";
import ApplicationForm from "./pages/student/ApplicationForm";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route path="/admin" element={<AdminDashboard />} />

      <Route path="/student" element={<StudentDashboard />} />

      <Route path="/student/history" element={<History />} />
      
      <Route path="/student/querycard" element={<QueryCard/>}/>

      <Route path="/student/communication" element={<Communication />} />

      <Route path="/application" element={<ApplicationForm />} />
    </Routes>
  );
};

export default AppRoutes;