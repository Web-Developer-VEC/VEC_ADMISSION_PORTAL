import { useEffect, useLayoutEffect, useRef } from "react";
import VECLogo from "../assets/VEC_Logo.png";

const Header = () => {
  const headerRef = useRef(null);

  // Dynamically calculate header height
  useLayoutEffect(() => {
    const el = headerRef.current;
    if (!el) return;

  const setHeightVar = () => {
  const height = el.getBoundingClientRect().height;

  document.documentElement.style.setProperty(
    "--header-height",
    `${height}px`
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
      <nav
        ref={headerRef}
        className="fixed top-0 z-[1000] w-full"
      >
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
              Admission Portal
            </h1>
          </div>

        </div>

        {/* Bottom Header Strip */}
        <div className="w-full h-[0.75rem] bg-[#FDCC03]"></div>      </nav>
    </>
  );
};

export default Header;