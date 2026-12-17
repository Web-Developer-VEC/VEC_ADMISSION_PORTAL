import { useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import VECLogo from "../assets/VEC_Logo.png";
import QueryCard from "../pages/student/querycard"; // adjust the path if QueryCard.jsx is elsewhere

const Header = () => {
  const headerRef = useRef(null);
  const helpButtonRef = useRef(null);
  const [queryOpen, setQueryOpen] = useState(false);
  const navigate = useNavigate();

  const closeQuery = () => {
    setQueryOpen(false);
    helpButtonRef.current?.focus();
  };

  const handleSubmit = (data) => {
    console.log("Query submitted:", data); // connect your API here
    closeQuery();
  };

  const handleMyQueries = () => {
    setQueryOpen(false); // close the popup, then open the page
    navigate("/student/myqueries");
  };

  useLayoutEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    const setHeightVar = () => {
      document.documentElement.style.setProperty(
        "--header-height",
        `${el.offsetHeight}px`
      );
    };

    setHeightVar();

    const observer = new ResizeObserver(setHeightVar);
    observer.observe(el);

    window.addEventListener("resize", setHeightVar);

    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", setHeightVar);
    }

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", setHeightVar);

      if (window.visualViewport) {
        window.visualViewport.removeEventListener("resize", setHeightVar);
      }
    };
  }, []);

  return (
    <>
      <nav ref={headerRef} className="fixed top-0 z-[1000] w-full">
        <div className="flex items-center font-popp bg-white w-full h-[7.5rem] md:h-[8rem]">

          {/* VEC Logo and College Name */}
          <a
            href="/"
            className="flex flex-col items-center justify-center select-none ml-4"
          >
            <img
              src={VECLogo}
              alt="VEC Logo"
              className="w-[2.5rem] md:w-[3.5rem] h-auto object-contain"
            />

            <div className="text-center leading-tight mt-1 md:mt-1.5">
              <span className="font-rome text-[0.75rem] md:text-[1.2rem] text-[#4B1E1E] font-thin block">
                VELAMMAL
              </span>

              <span className="font-rome text-[0.45rem] md:text-[0.8rem] text-gray-800 block tracking-wide">
                ENGINEERING COLLEGE
              </span>

              <span className="font-rome text-[0.35rem] md:text-[0.65rem] text-gray-500 italic block">
                The Wheel of Knowledge rolls on!
              </span>
            </div>
          </a>

          {/* Admission Portal Title */}
          <div className="flex-grow text-center">
            <h1 className="text-[1.7vmax] font-semibold text-amber-800 w-[80%] mx-auto">
              Digital Admission Portal
            </h1>
          </div>

          {/* Help Button */}
          <button
            ref={helpButtonRef}
            type="button"
            onClick={() => setQueryOpen(true)}
            className="mr-5 md:mr-8 w-9 h-9 md:w-11 md:h-11 
            rounded-full border-2 border-[#800000] 
            text-[#800000] font-bold text-xl md:text-2xl
            flex items-center justify-center
            hover:bg-[#800000] hover:text-white
            transition-all duration-200"
            title="Submit a query"
            aria-label="Submit a query"
            aria-haspopup="dialog"
          >
            ?
          </button>

        </div>

        {/* Bottom Header Strip */}
        <div className="w-full h-[0.75rem] bg-[#FDCC03]"></div>
      </nav>

      {/* Query popup: opens on top of whatever page is showing */}
      <QueryCard
        open={queryOpen}
        onClose={closeQuery}
        onSubmit={handleSubmit}
        onMyQueries={handleMyQueries}
      />
    </>
  );
};

export default Header;