import { Routes, Route } from "react-router-dom";

import LandingPage from "./pages/Landing/LandingPage";
import AdminDashboard from "./pages/admin/Admindashboard";
import StudentDashboard from "./pages/student/studentdashboard";
import Communication from "./pages/student/Communication";
import QueryCard from "./pages/student/querycard"

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route path="/admin" element={<AdminDashboard />} />

      <Route path="/student" element={<StudentDashboard />} />

      <Route path="/student/communication" element={<Communication />} />
      
      <Route path="/student/querycard" element={<QueryCard/>}/>

    </Routes>
  );
};

export default AppRoutes;
