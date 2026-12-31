
import { Routes, Route } from "react-router-dom";
// import ProtectedRoute from "./components/ProtectedRoute";
import LandingPage from "./pages/Landing/Landing";

// import AdminDashboard from "./pages/admin/Admindashboard";

import StudentDashboard from "./pages/student/studentdashboard";
import History from "./pages/student/History";
import MyQueries from "./pages/student/MyQueries";
import ApplicationForm from "./pages/student/ApplicationForm";
import ApplicationManager from "./pages/admin/ApplicationManager";
import StudentProfile from "./pages/student/StudentProfile";


import LeadProfile from "./pages/admin/Leadprofile";
import LeadsDetails from "./pages/admin/LeadsDetails";
import QueryManager from "./pages/admin/QueryManager";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public route */}
      <Route path="/" element={<LandingPage />} />

      {/* Student routes */}
      {/* <Route element={<ProtectedRoute allowedRoles={["lead"]} />}> */}
      <Route path="/student" element={<StudentDashboard />} />
      <Route path="/student/profile" element={<StudentProfile />} />
      <Route path="/student/history" element={<History />} />
      <Route path="/student/myqueries" element={<MyQueries />} />
      <Route path="/student/application" element={<ApplicationForm />} />
      <Route path="/student/dashboard" element={<StudentDashboard/>} />



      {/* </Route> */}

      {/* Shared Staff + Admin routes */}
      {/* <Route element={ <ProtectedRoute allowedRoles={["admin", "superadmin"]} />}> */}
      {/* <Route path="/admin" element={<AdminDashboard />} /> */}
      {/* </Route> */}

      <Route path="/admin/leadprofile" element={<LeadProfile/>}/>
      <Route path="/admin/leadsdetails" element ={< LeadsDetails />} />
      <Route path="/admin/query-manager" element={<QueryManager />} />
      <Route path="/admin/application-manager" element={<ApplicationManager />} />


      
    </Routes>
  );
};

export default AppRoutes;
