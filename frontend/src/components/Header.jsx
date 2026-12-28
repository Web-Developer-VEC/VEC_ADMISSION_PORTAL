import { useState, useEffect, useRef } from "react";
import {
  SquareUserRound,
  CircleHelp,
  UserRound,
  History,
  LogOut
} from "lucide-react";
import campus1 from "../assets/campus1.png";
import QueryCard from "./querycard";
import { useNavigate, useLocation } from "react-router-dom";
import styles from "./Header.module.css";

export default function Header({
  logo,
  extraImages = [],
  campusImage = campus1, // optional: college building photo shown on the right
  title = "ADMISSION PORTAL",
  portalTagline = "Your Future Begins Here",
  collegeName = "VELAMMAL",
  collegeFull = "ENGINEERING COLLEGE",
  tagline = "The Wheel of Knowledge rolls on!",
  subtitle = "(An Autonomous Institution)"
}) {
  const [loaded, setLoaded] = useState(false);
  const [queryOpen, setQueryOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setLoaded(true);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  if (location.pathname === "/") return null;

  const handleNavigation = (path) => {
    setProfileOpen(false);
    navigate(path);
  };

  // "ADMISSION PORTAL" -> "ADMISSION" in white, "PORTAL" in gold
  const titleWords = title.trim().split(/\s+/);
  const accentWord = titleWords.length > 1 ? titleWords.pop() : "";
  const leadWords = titleWords.join(" ");

  return (
    <header className={styles.header}>
      {/* BACKGROUND: maroon gradient, campus photo, gold wave */}
      <div className={styles.bg} aria-hidden="true">
        {campusImage && (
          <img src={campusImage} alt="" className={styles.campus} />
        )}

        <svg
          className={styles.wave}
          viewBox="0 0 1440 70"
          preserveAspectRatio="none"
          focusable="false"
        >
          <path
            className={styles.waveGold}
            d="M0 10 C240 44 560 54 880 36 C1120 22 1300 4 1440 12 L1440 70 L0 70 Z"
          />
          {/* <path
            className={styles.waveBase}
            d="M0 28 C250 60 570 68 890 52 C1130 40 1310 24 1440 30 L1440 70 L0 70 Z"
          /> */}
        </svg>
      </div>

      <div className={styles.inner}>
        {/* LEFT SECTION: original logo block + badges, on the header background */}
        <div className={styles.brandPanel}>
          <div className={styles.leftSection}>
            <div className={styles.logoBox}>
              <img src={logo} className={styles.logo} alt="college logo" />

              <div className={styles.collegeText}>
                <h1 style={{ fontFamily: "Times New Roman,serif" }}>
                  {collegeName}
                </h1>
                <p style={{ fontFamily: "Times New Roman,serif" }}>
                  {collegeFull}
                </p>
                <p style={{
                  fontFamily: '"Times New Roman", serif',
                  fontStyle: "italic",
                  fontSize: "9px",
                  color: "rgba(255,255,255,0.85)"
                }}>
                  {tagline}
                </p>
                <p style={{
                  fontFamily: '"Times New Roman", serif',
                  fontStyle: "italic",
                  fontSize: "8px",
                  color: "rgba(255,255,255,0.85)"
                }}>
                  {subtitle}
                </p>
              </div>
            </div>

            <div className={`${styles.extraImages} ${styles.badges}`}>
              {extraImages.map((img, index) => (
                <img key={index} src={img} alt="certificate" />
              ))}
            </div>
          </div>
        </div>

        {/* CENTER TITLE */}
        <div className={styles.center}>
          <p className={styles.title}>
            {loaded && (
              <>
                {leadWords}
                {accentWord && (
                  <>
                    {" "}
                    <span className={styles.accent}>{accentWord}</span>
                  </>
                )}
              </>
            )}
          </p>

          {portalTagline && (
            <div className={styles.taglineRow}>
              <span className={styles.portalTagline}>{portalTagline}</span>
            </div>
          )}
        </div>

        {/* RIGHT SECTION */}
        <div className={styles.actions}>
          {/* HELP / QUERY BUTTON */}
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => setQueryOpen(true)}
            title="Queries"
            aria-label="Open queries"
          >
            <CircleHelp size={22} strokeWidth={1.9} />
          </button>

          {/* PROFILE DROPDOWN */}
          <div className={styles.profileWrapper} ref={dropdownRef}>
            <button
              type="button"
              className={styles.iconBtn}
              onClick={() => setProfileOpen((prev) => !prev)}
              title="Profile menu"
              aria-label="Profile menu"
              aria-haspopup="menu"
              aria-expanded={profileOpen}
            >
              <SquareUserRound size={22} strokeWidth={1.9} />
            </button>

            {profileOpen && (
              <div className={styles.dropdown} role="menu">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleNavigation("/student/profile")}
                >
                  <UserRound size={17} />
                  <span>Profile</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleNavigation("/student/history")}
                >
                  <History size={17} />
                  <span>History</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  className={styles.logout}
                  onClick={() => handleNavigation("/")}
                >
                  <LogOut size={17} />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <QueryCard
        open={queryOpen}
        onClose={() => setQueryOpen(false)}
        onMyQueries={() => {
          setQueryOpen(false);
          navigate("/student/myqueries");
        }}
      />
    </header>
  );
}