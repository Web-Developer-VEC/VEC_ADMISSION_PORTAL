import styles from "./AboutSection.module.css";
import CampusSlider from "./CampusSlider";

function AboutSection({
  tagline,
  title,
  subtitle,
  description1,
  description2,
  images = []
}) {
  return (
    <section className={styles.aboutSection}>

      <div className={styles.aboutContainer}>

        <div className={styles.aboutText}>

          <p className={styles.aboutTagline}>{tagline}</p>

          <h2>{title}</h2>

          <h4>{subtitle}</h4>

          <p>{description1}</p>

          <p>{description2}</p>

        </div>

        <div className={styles.aboutImage}>
          <CampusSlider images={images} altPrefix={title} />
        </div>

      </div>

    </section>
  );
}

export default AboutSection;