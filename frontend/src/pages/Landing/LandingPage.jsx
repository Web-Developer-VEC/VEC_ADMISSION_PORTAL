
import { useEffect, useRef, useState } from "react";

import BANNER from "../../assets/BANNER.jpeg";
import Instruction from "../../assets/instruction.jpeg";

import VECLogo from "../../assets/VEC_Logo.png";

import {
  MapPin,
  Phone,
  Mail,
  Facebook,
  Instagram,
  Linkedin,
  Youtube,
  Globe,
} from "lucide-react";

import styles from "./LandingPage.module.css";

/* =========================================
   ANIMATED COUNTER COMPONENT
========================================= */

const Counter = ({ target, suffix = "", duration = 1800 }) => {
  const [count, setCount] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const counterRef = useRef(null);

  useEffect(() => {
    const element = counterRef.current;

    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasStarted) return;

    let animationFrame;
    const startTime = performance.now();

    const animate = (currentTime) => {
      const progress = Math.min(
        (currentTime - startTime) / duration,
        1
      );

      const easedProgress = 1 - Math.pow(1 - progress, 3);

      setCount(Math.floor(easedProgress * target));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        setCount(target);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrame);
  }, [hasStarted, target, duration]);

  return (
    <span ref={counterRef}>
      {count.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
};


/* =========================================
   LANDING PAGE
========================================= */

const LandingPage = () => {

  const highlights = [
    {
      icon: <GraduationCap size={32} />,
      title: "Quality Education",
      description:
        "Focus on academic excellence and professional development.",
    },
    {
      icon: <BookOpen size={32} />,
      title: "Learning Opportunities",
      description:
        "Encouraging knowledge, innovation and practical learning.",
    },
    {
      icon: <Award size={32} />,
      title: "Recognition",
      description:
        "Institutional recognition and commitment to quality education.",
    },
  ];

  const admissionSteps = [
    {
      icon: <UserRoundPlus size={25} />,
      title: "Register Yourself",
    },
    {
      icon: <MailCheck size={25} />,
      title: "Verify Email",
    },
    {
      icon: <FileText size={25} />,
      title: "Fill Application Form",
    },
    {
      icon: <ClipboardCheck size={25} />,
      title: "Submit Application",
    },
    {
      icon: <School size={25} />,
      title: "Visit the Campus",
    },
  ];

  const instructions = [
    "The online application is for admission to programmes offered at Velammal Engineering College.",

    "Email ID submitted at the time of registration will be used for all correspondence until enrolment is completed. Email cannot be changed later.",

    "Applicants are advised to use the Velammal Engineering College Query Management System (QMS) for faster responses instead of email.",
  ];

  return (
    <div className={styles.landingPage}>

      {/* =====================================
          SECTION 1 - HERO
      ===================================== */}

      <section className={styles.hero}>

        <img
          src={BANNER}
          alt="Velammal Engineering College"
          className={styles.heroImage}
        />

        <div className={styles.heroOverlay}></div>

        <div className={styles.tneaCode}>
          <span>TNEA Code</span>
          <strong>1120</strong>
        </div>

        <div className={styles.heroContainer}>

          <div className={styles.heroLeft}>

            <div className={styles.heroMessage}>

              <h1>
                Calling
                <span>Bachelor of</span>
                <span>Technology &</span>
                <span>Engineering</span>
                <span className={styles.whiteText}>and</span>
                <span>Master of</span>
                <span>Engineering</span>
                <span>Aspirants</span>
              </h1>

            </div>

          </div>

          {/* REGISTRATION FORM */}

          <div className={styles.formWrapper}>

            <div className={styles.registrationCard}>

              <h2>Admissions Open 2026</h2>

              <div className={styles.formTabs}>

                <button
                  type="button"
                  className={styles.activeTab}
                >
                  Register
                </button>

                <button
                  type="button"
                  className={styles.loginTab}
                >
                  Login
                </button>

              </div>

              <p className={styles.formSubtitle}>
                UG Application Form 2026
              </p>

              <form className={styles.registrationForm}>

                <input
                  type="text"
                  placeholder="Enter Name *"
                  required
                />

                <input
                  type="email"
                  placeholder="Enter Email Address *"
                  required
                />

                <div className={styles.formRow}>

                  <select defaultValue="+91">
                    <option value="+91">+91</option>
                  </select>

                  <input
                    type="tel"
                    placeholder="Enter Mobile Number *"
                    required
                  />

                </div>

                <div className={styles.formRow}>

                  <select defaultValue="">
                    <option value="" disabled>
                      Select State *
                    </option>
                    <option>Tamil Nadu</option>
                    <option>Kerala</option>
                    <option>Karnataka</option>
                    <option>Andhra Pradesh</option>
                  </select>

                  <select defaultValue="">
                    <option value="" disabled>
                      Select City *
                    </option>
                    <option>Chennai</option>
                    <option>Ambur</option>
                    <option>Vellore</option>
                    <option>Tiruvallur</option>
                  </select>

                </div>

                <div className={styles.formRow}>

                  <select defaultValue="">
                    <option value="" disabled>
                      Select Program *
                    </option>
                    <option>UG</option>
                    <option>PG</option>
                  </select>

                  <select defaultValue="">
                    <option value="" disabled>
                      Select Course *
                    </option>
                    <option>B.E. Computer Science</option>
                    <option>B.Tech AI & DS</option>
                    <option>B.E. Electronics</option>
                  </select>

                </div>

                <div className={styles.verificationBox}>
                  <span>✓</span>
                  <p>Verification section</p>
                </div>

                <p className={styles.formDisclaimer}>
                  By submitting this form, you agree to receive
                  admission-related communications from the college.
                </p>

                <button
                  type="submit"
                  className={styles.submitButton}
                >
                  Register Now
                </button>

              </form>

            </div>

          </div>

        </div>
      </section>


      {/* =====================================
          SECTION 2 - ADMISSION PROCESS
      ===================================== */}

      <section
        id="admission"
        className={styles.admissionProcessSection}
      >

        <div className={styles.processHeading}>

          <h2>Admission Process</h2>

          <p>
            Follow these steps to complete your admission application
          </p>

        </div>

        <div className={styles.processCardsContainer}>

          {admissionSteps.map((step, index) => (

            <div
              className={styles.processCard}
              key={index}
            >

              <span className={styles.processNumber}>
                {String(index + 1).padStart(2, "0")}
              </span>

              <div className={styles.processIcon}>
                {step.icon}
              </div>

              <h3>{step.title}</h3>

            </div>

          ))}

        </div>

      </section>


      {/* =====================================
          SECTION 3 - INSTRUCTIONS
      ===================================== */}

      <section className={styles.instructionsSection}>

        <div className={styles.instructionsHeading}>

          <h2>Instructions</h2>

          <p>
            Please read the following instructions carefully before applying
          </p>

        </div>

        <div className={styles.instructionsContainer}>

          {/* LEFT ILLUSTRATION */}

          <div className={styles.instructionImageContainer}>

            <img
              src={Instruction}
              alt="Admission application instructions illustration"
              className={styles.instructionImage}
            />

          </div>

          {/* RIGHT INSTRUCTIONS CARD */}

          <div className={styles.instructionCard}>

            {instructions.map((item, index) => (

              <div
                className={styles.instructionItem}
                key={index}
              >

                <CheckCircle
                  size={17}
                  className={styles.instructionCheck}
                />

                <p>{item}</p>

              </div>

            ))}

            {/* THREE NUMBERED CHECKPOINTS */}

            <div className={styles.instructionCheckpoints}>

              <div className={styles.checkpointItem}>
                <span>1</span>
                <p>Register and verify your Email ID</p>
              </div>

              <div className={styles.checkpointItem}>
                <span>2</span>
                <p>
                  Click on Any Queries? Ask Us in your dashboard
                </p>
              </div>

              <div className={styles.checkpointItem}>
                <span>3</span>
                <p>
                  Select query category and submit your query
                </p>
              </div>

            </div>

          </div>

        </div>

      </section>


      {/* =====================================
          SECTION 4 - ABOUT US
      ===================================== */}

      <section
        id="about"
        className={styles.aboutSection}
      >

        <div className={styles.aboutHeading}>

          <h2>About Us</h2>

        </div>

        <div className={styles.statsContainer}>

          {/* STAT 1 */}

          <div className={styles.statCard}>

            <div className={styles.statIcon}>
              <GraduationCap size={34} />
            </div>

            <h3>
              <Counter
                target={34500}
                suffix="+"
              />
            </h3>

            <p>Active Learners</p>

          </div>


          {/* STAT 2 */}

          <div className={styles.statCard}>

            <div className={styles.statIcon}>
              <Award size={34} />
            </div>

            <h3>
              <Counter
                target={25}
                suffix=" LPA"
              />
            </h3>

            <p>Highest Salary Offered</p>

          </div>


          {/* STAT 3 */}

          <div className={styles.statCard}>

            <div className={styles.statIcon}>
              <BookOpen size={34} />
            </div>

            <h3>
              <Counter
                target={300}
                suffix="+"
              />
            </h3>

            <p>Hiring Partners</p>

          </div>


          {/* STAT 4 */}

          <div className={styles.statCard}>

            <div className={styles.statIcon}>
              <CheckCircle size={34} />
            </div>

            <h3>
              <Counter
                target={52}
                suffix="%"
              />
            </h3>

            <p>Average Salary Hike</p>

          </div>

        </div>

      </section>


      {/* =====================================
          HIGHLIGHTS
      ===================================== */}

      <section className={styles.highlightsSection}>

        <div className={styles.contentContainer}>

          <div className={styles.sectionHeading}>

            <span className={styles.sectionLabel}>
              Why Choose Us
            </span>

            <h2 className={styles.sectionTitle}>
              Building Tomorrow's Professionals
            </h2>

          </div>

          <div className={styles.highlightsGrid}>

            {highlights.map((item, index) => (

              <div
                key={index}
                className={styles.highlightCard}
              >

                <div className={styles.highlightIcon}>
                  {item.icon}
                </div>

                <h3>{item.title}</h3>

                <p>{item.description}</p>

              </div>

            ))}

          </div>

        </div>

      </section>


      {/* =====================================
          CALL TO ACTION
      ===================================== */}

      <section className={styles.ctaSection}>

        <div className={styles.ctaContainer}>

          <h2>Your Future Starts Here!</h2>

          <p>
            Take the next step towards your academic journey.
            Explore the opportunities available at Velammal Engineering College.
          </p>

          <a
            href="#admission"
            className={styles.ctaButton}
          >
            Start Your Application
            <ArrowRight size={18} />
          </a>

        </div>

      </section>

      {/* =====================================
    SECTION 6 - FOOTER
===================================== */}

      <footer className={styles.footerSection}>

        {/* DECORATIVE SHAPES */}

        <div className={styles.footerShapeLeft}></div>
        <div className={styles.footerShapeRight}></div>

        <div className={styles.footerContainer}>

          {/* COLLEGE DETAILS */}

          <div className={styles.footerCollege}>

            <img
              src={VECLogo}
              alt="Velammal Engineering College"
              className={styles.footerLogo}
            />

            <h3>VELAMMAL ENGINEERING COLLEGE</h3>

            <p>The Wheel of Knowledge rolls on!</p>

          </div>


          {/* CONTACT DETAILS */}

          <div className={styles.footerContact}>

            <h3>Contact Address</h3>

            <div className={styles.footerContactItem}>
              <MapPin size={19} />
              <p>
                Velammal Nagar, Ambattur–Redhills Road,
                Surapet, Chennai – 600 066,
                Tamil Nadu, India.
              </p>
            </div>

            <div className={styles.footerContactItem}>
              <Phone size={18} />
              <a href="tel:04426590758">
                044-26590758
              </a>
            </div>

            <div className={styles.footerContactItem}>
              <Mail size={18} />
              <a href="mailto:principal@velammal.edu.in">
                principal@velammal.edu.in
              </a>
            </div>

            <div className={styles.footerContactItem}>
              <Globe size={18} />
              <a
                href="https://www.velammal.edu.in/"
                target="_blank"
                rel="noreferrer"
              >
                www.velammal.edu.in
              </a>
            </div>

          </div>


          {/* SOCIAL MEDIA */}

          <div className={styles.footerSocial}>

            <h3>Follow Us</h3>

            <div className={styles.socialIcons}>

              <a href="#" aria-label="Facebook">
                <Facebook size={21} />
              </a>

              <a href="#" aria-label="Instagram">
                <Instagram size={21} />
              </a>

              <a href="#" aria-label="LinkedIn">
                <Linkedin size={21} />
              </a>

              <a href="#" aria-label="YouTube">
                <Youtube size={21} />
              </a>

            </div>

          </div>

        </div>


        {/* COPYRIGHT */}

        <div className={styles.footerBottom}>

          <p>
            © {new Date().getFullYear()} Velammal Engineering College.
            All Rights Reserved.
          </p>

          <p>
            Designed for Velammal Engineering College
          </p>

        </div>

      </footer>


    </div>
  );
};

export default LandingPage;
