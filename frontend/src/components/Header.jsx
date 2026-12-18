
import { useState, useEffect, useRef } from "react";
import {
  SquareUserRound,
  CircleHelp,
  UserRound,
  History,
  LogOut
} from "lucide-react";
import QueryCard from "./querycard";
import { useNavigate, useLocation } from "react-router-dom";
import styles from "../pages/Landing/Navbar.module.css";

export default function Header({
  logo,
  tnea,
  extraImages = [],
  title = "ADMISSION PORTAL",
  collegeName = "VELAMMAL",
  collegeFull = "ENGINEERING COLLEGE",
  tagline = "The Wheel of Knowledge rolls on!",
  subtitle = "(An Autonomous Institution)",
  onHelpClick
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

  return (
    <nav className={`${styles.navbar} ${styles.headerNavbar}`}>
      {/* LEFT SECTION */}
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
              color: "grey"
            }}>
              {tagline}
            </p>
            <p style={{
              fontFamily: '"Times New Roman", serif',
              fontStyle: "italic",
              fontSize: "8px",
              color: "grey"
            }}>
              {subtitle}
            </p>
          </div>
        </div>

        <div className={styles.extraImages}>
          {extraImages.map((img, index) => (
            <img key={index} src={img} alt="certificate" />
          ))}
        </div>
      </div>

      {/* CENTER TITLE */}
      <div className={styles.centerTitle}>
        {loaded && title}
      </div>

      {/* RIGHT SECTION */}
      <div className={styles.studentActions}>

        {/* HELP / QUERY BUTTON */}
        <button
          type="button"
          className={styles.actionButton}
          onClick={() => setQueryOpen(true)}
          title="Queries"
          aria-label="Open queries"
        >
          <CircleHelp size={24} strokeWidth={1.8} />
        </button>

        {/* PROFILE DROPDOWN */}
        <div className={styles.profileWrapper} ref={dropdownRef}>
          <button
            type="button"
            className={styles.actionButton}
            onClick={() => setProfileOpen((prev) => !prev)}
            title="Profile menu"
            aria-label="Profile menu"
            aria-expanded={profileOpen}
          >
            <SquareUserRound size={24} strokeWidth={1.8} />
          </button>

          {profileOpen && (
            <div className={styles.profileDropdown}>

              <button
                type="button"
                onClick={() => handleNavigation("/student/profile")}
              >
                <UserRound size={17} />
                <span>Profile</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavigation("/student/history")}
              >
                <History size={17} />
                <span>History</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavigation("/")}
              >
                <LogOut size={17} />
                <span>Logout</span>
              </button>

            </div>
          )}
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
    </nav>
  );
}
