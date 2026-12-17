import { BrowserRouter } from "react-router-dom";
import Header from "./components/Header";
import AppRoutes from "./AppRoutes";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { logo, tnea, NAAC, NBA, ISO, IQ } from "../src/assets";

const extraImages = [NAAC, NBA, ISO, IQ];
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

      <Header 
        logo={logo}
        tnea={tnea}
        extraImages={extraImages}
      />
    
      <main className="pt-[var(--header-height)]">
        <AppRoutes />
      </main>
    </BrowserRouter>
  );
}

export default App;