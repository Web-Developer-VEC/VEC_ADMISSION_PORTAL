import { Routes, Route } from "react-router-dom";

import LandingPage from "./pages/Landing/Landing";
import AdminDashboard from "./pages/admin/Admindashboard";
import StudentDashboard from "./pages/student/studentdashboard";
import Communication from "./pages/student/Communication";
import QueryCard from "./pages/student/querycard";
import MyQueries from "./pages/student/MyQueries";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route path="/admin" element={<AdminDashboard />} />

      <Route path="/student" element={<StudentDashboard />} />

      <Route path="/student/history" element={<History />} />
      
      <Route path="/student/querycard" element={<QueryCard/>}/>

      <Route path="/student/myqueries" element={<MyQueries/>}/>

    </Routes>
  );
};

export default AppRoutes;