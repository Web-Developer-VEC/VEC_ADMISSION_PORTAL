import { useState, useEffect } from "react";
import styles from "./Navbar.module.css";

export default function Navbar({
  logo,
  tnea,
  extraImages = [],
  title = "ADMISSION PORTAL",
  collegeName = "VELAMMAL",
  collegeFull = "ENGINEERING COLLEGE",
  tagline = "The Wheel of Knowledge rolls on!",
  subtitle = "(An Autonomous Institution)"
}) {

  const [loaded, setLoaded] = useState(false);

  /* Example Hook */

  useEffect(() => {
    setLoaded(true);
  }, []);



return (
  <nav className={`${styles.navbar} ${styles.landingNavbar}`}>

    {/* LEFT SECTION: COLLEGE BRANDING + ACCREDITATION */}
    <div className={styles.leftSection}>

      <div className={styles.logoBox}>
        <img
          src={logo}
          className={styles.logo}
          alt="college logo"
        />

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
            fontSize: "7px",
            color: "grey"
          }}>
            {tagline}
          </p>

          <p style={{
            fontFamily: '"Times New Roman", serif',
            fontStyle: "italic",
            fontSize: "7px",
            color: "grey"
          }}>
            {subtitle}
          </p>
        </div>
      </div>

      {/* ACCREDITATION IMAGES */}
      <div className={styles.extraImages}>
        {extraImages.map((img, index) => (
          <img key={index} src={img} alt="certificate" />
        ))}
      </div>

    </div>

    {/* CENTER TITLE - OUTSIDE LEFT SECTION */}
    <div className={styles.centerTitle}>
      {loaded && title}
    </div>

  </nav>
);


}