import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./StudentDashboard.module.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Order matters: index of the backend status decides how many steps are green
const STAGES = [
  { key: "initiated", label: "Application Initiated" },
  { key: "in_progress", label: "Application In Progress" },
  { key: "submitted", label: "Application Submitted" },
];

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState({
    name: "",
    applicationNo: "",
    submittedDate: null,
    status: "", // "" (nothing yet) | initiated | in_progress | submitted
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const titleMap = {
      "/": "Admission Portal",
      "/admin": "Admin Dashboard",
      "/student": "Student Dashboard",
    };
    document.title = titleMap[window.location.pathname] || "Admission Portal";
  }, []);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_URL}/api/student/dashboard`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to load dashboard");
        const json = await res.json();
        setData((prev) => ({ ...prev, ...json }));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const currentIndex = STAGES.findIndex((s) => s.key === data.status);

  const handleDownload = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/api/student/application/download`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Application_${data.applicationNo || "form"}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* Top row */}
        <div className={styles.topRow}>
          <div>
            <h1 className={styles.welcome}>
              Welcome{" "}
              {data.name && <span className={styles.name}>{data.name}</span>}
            </h1>
            <p className={styles.sub}>Dashboard</p>
          </div>

          <button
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
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </button>
        </div>

        {/* Card */}
        <div className={styles.card}>
          <div className={styles.left}>
            <h2 className={styles.cardTitle}>Application form</h2>
            <hr className={styles.divider} />

            <div className={styles.details}>
              <div>
                <p className={styles.label}>Application No.</p>
                <p className={styles.value}>
                  {loading ? "Loading..." : data.applicationNo || "—"}
                </p>
              </div>
              <div>
                <p className={styles.label}>Application Submitted On</p>
                <p className={styles.value}>
                  {loading ? "Loading..." : formatDate(data.submittedDate)}
                </p>
              </div>
            </div>

            <div className={styles.downloadWrap}>
              <button
                className={styles.downloadBtn}
                onClick={handleDownload}
                disabled={data.status !== "submitted"}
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
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                Download Application
              </button>
            </div>
          </div>

          <div className={styles.right}>
            <h2 className={styles.cardTitle}>Enrolment Journey</h2>

            <ul className={styles.journey}>
              {STAGES.map((stage, i) => {
                const done = i <= currentIndex;
                return (
                  <li
                    key={stage.key}
                    className={`${styles.step} ${done ? styles.done : styles.pending}`}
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