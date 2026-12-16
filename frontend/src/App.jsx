import { BrowserRouter } from "react-router-dom";
import Header from "./components/Header";
import AppRoutes from "./AppRoutes";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const DynamicTitle = () => {
  const location = useLocation();

  useEffect(() => {
    const titleMap = {
      "/": "Admission Portal",
      "/admin": "Admin Dashboard",
      "/student": "Student Dashboard",
    };

    document.title = titleMap[location.pathname] || "VEC Admission Portal";
  }, [location.pathname]);

  return null;
};

function App() {
  return (
    <BrowserRouter>
      <DynamicTitle />

      <Header />

      <main className="pt-[var(--header-height)]">
        <AppRoutes />
      </main>
    </BrowserRouter>
  );
}

export default App;