import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import styles from "./StudentDashboard.module.css";
import { getProgress } from "../../services/applicationProgress";

const STAGES = [
  { key: "initiated", label: "Application Initiated" },
  { key: "in_progress", label: "Application In Progress" },
  { key: "submitted", label: "Application Submitted" },
];

// Dummy name for dashboard display
const DUMMY_NAME = "MOHAMMED AKSEER VP";

const formatDate = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const StudentDashboard = () => {
  const navigate = useNavigate();

  const [name, setName] = useState(DUMMY_NAME);

  const [data, setData] = useState({
    applicationNo: "",
    submittedDate: null,
    status: "initiated",
  });

  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    document.title = "Student Dashboard";

    const storedUser = JSON.parse(
      sessionStorage.getItem("user") || "{}"
    );

    setName(storedUser.name || DUMMY_NAME);

    const progress = getProgress();

    setData({
      applicationNo: progress.applicationNo || "",
      submittedDate: progress.submittedDate || null,
      status: progress.status || "initiated",
    });
  }, []);

  // Download the logged-in student's particular application PDF
  const handleDownload = async () => {
    if (data.status !== "submitted") {
      alert("Please submit your application before downloading.");
      return;
    }

    if (!data.applicationNo) {
      alert("Application number not found.");
      return;
    }

    try {
      setDownloading(true);

      // Download using Application Number
      const response = await api.get(
        `/api/application/download/${encodeURIComponent(
          data.applicationNo
        )}`,
        {
          responseType: "blob",
        }
      );

      const blob = new Blob([response.data], {
        type: "application/pdf",
      });

      if (blob.size === 0) {
        throw new Error("Downloaded PDF is empty.");
      }

      // Create PDF download
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `Application_${data.applicationNo}.pdf`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Release temporary URL
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);
    } catch (error) {
      console.error("Application download failed:", error);

      alert(
        "Unable to download application. Please check the application number."
      );
    } finally {
      setDownloading(false);
    }
  };

  const currentIndex = Math.max(
    STAGES.findIndex((stage) => stage.key === data.status),
    0
  );

  return (
    <div className={styles.page}>
      <div className={styles.container}>

        {/* HEADER */}

        <div className={styles.topRow}>
          <div>
            <h1 className={styles.title}>Dashboard</h1>
            <div className={styles.bar} />
          </div>

          <button
            type="button"
            className={styles.formBtn}
            onClick={() => navigate("/student/application")}
          >
            Go to Application Form

            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </button>
        </div>

        {/* WELCOME */}

        <div className={styles.welcome}>
          <h2 className={styles.welcomeTitle}>Welcome, {name}!</h2>

          <p className={styles.welcomeText}>
            We are delighted to have you begin your academic journey with us.
            <br />
            Complete your application, track its progress and download your
            submitted form right here.
          </p>
        </div>

        {/* APPLICATION CARD */}

        <div className={styles.card}>

          {/* LEFT SECTION */}

          <div className={styles.left}>
            <h2 className={styles.cardTitle}>
              <svg
                className={styles.titleIcon}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="8" y1="13" x2="16" y2="13" />
                <line x1="8" y1="17" x2="16" y2="17" />
              </svg>
              Application form
            </h2>

            <hr className={styles.divider} />

            <div className={styles.details}>
              <div>
                <p className={styles.label}>Application No.</p>
                <p className={styles.value}>{data.applicationNo || "—"}</p>
              </div>

              <div>
                <p className={styles.label}>Application Submitted On</p>
                <p className={styles.value}>
                  {formatDate(data.submittedDate)}
                </p>
              </div>
            </div>

            {/* DOWNLOAD BUTTON */}

            <div className={styles.downloadWrap}>
              <button
                type="button"
                className={styles.downloadBtn}
                onClick={handleDownload}
                disabled={data.status !== "submitted" || downloading}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>

                {downloading ? "Downloading..." : "Download Application"}
              </button>
            </div>
          </div>

          {/* RIGHT SECTION */}

          <div className={styles.right}>
            <h2 className={styles.cardTitle}>
              <svg
                className={`${styles.titleIcon} ${styles.pinIcon}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              Enrolment Journey
            </h2>

            <ul className={styles.journey}>
              {STAGES.map((stage, index) => {
                const done = index <= currentIndex;
                const linked = index < currentIndex;

                return (
                  <li
                    key={stage.key}
                    className={`
                      ${styles.step}
                      ${done ? styles.done : styles.pending}
                      ${linked ? styles.linked : ""}
                    `}
                  >
                    <span className={styles.circle}>
                      <span className={styles.dot} />
                    </span>

                    <span className={styles.pill}>{stage.label}</span>
                  </li>
                );
              })}
            </ul>
          </div>

        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;