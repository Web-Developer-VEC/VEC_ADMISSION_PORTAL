import { useState, useEffect } from "react";
import campus1 from "../../assets/campus1.png";
import styles from "./Navbar.module.css";

export default function Navbar({
  logo,
  tnea,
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

  useEffect(() => {
    setLoaded(true);
  }, []);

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
        </svg>
      </div>

      <div className={styles.inner}>
        {/* LEFT SECTION: logo block + accreditation badges */}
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
                <p
                  style={{
                    fontFamily: '"Times New Roman", serif',
                    fontStyle: "italic",
                    fontSize: "9px",
                    color: "rgba(255,255,255,0.85)"
                  }}
                >
                  {tagline}
                </p>
                <p
                  style={{
                    fontFamily: '"Times New Roman", serif',
                    fontStyle: "italic",
                    fontSize: "8px",
                    color: "rgba(255,255,255,0.85)"
                  }}
                >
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

        {/* RIGHT SPACER: keeps the title centered (no query/profile buttons here) */}
        <div className={styles.spacer} aria-hidden="true" />
      </div>
    </header>
  );
}