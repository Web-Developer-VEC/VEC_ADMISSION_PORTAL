import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import {
  UserRound,
  Phone,
  MapPin,
  GraduationCap,
  LockKeyhole,
  ArrowLeft,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import api from "../../api/api";
import styles from "./StudentProfile.module.css";

// ==========================================
// INITIAL DATA
// ==========================================

const INITIAL_PROFILE = {
  name: "",
  email: "",
  countryCode: "+91",
  mobile: "",
  alternateMobile: "",
  state: "",
  city: "",
  program: "",
  course: "",
};

const INITIAL_PASSWORDS = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

const EDITABLE = [
  "name",
  "alternateMobile",
  "state",
  "city",
  "program",
  "course",
];

// ==========================================
// STATE AND CITY
// ==========================================

const STATE_CITIES = {
  "Tamil Nadu": [
    "Chennai",
    "Coimbatore",
    "Madurai",
    "Vellore",
    "Tiruchirappalli",
  ],

  Kerala: [
    "Kochi",
    "Thiruvananthapuram",
    "Kozhikode",
  ],

  Karnataka: [
    "Bengaluru",
    "Mysuru",
    "Mangaluru",
  ],

  "Andhra Pradesh": [
    "Visakhapatnam",
    "Vijayawada",
    "Tirupati",
  ],

  Telangana: [
    "Hyderabad",
    "Warangal",
  ],
};

// ==========================================
// COURSES
// ==========================================

const COURSES = [
  "B.E. Computer Science and Engineering",
  "B.Tech Artificial Intelligence and Data Science",
  "B.E. Electronics and Communication Engineering",
  "B.E. Mechanical Engineering",
];

// ==========================================
// PASSWORD STRENGTH
// ==========================================

const STRENGTH_LABELS = [
  "Too short",
  "Weak",
  "Fair",
  "Good",
  "Strong",
];

const getStrength = (password) => {
  if (!password) return 0;

  let strength = 0;

  if (password.length >= 8) strength++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
  if (/\d/.test(password)) strength++;
  if (/[^A-Za-z0-9]/.test(password)) strength++;

  return strength;
};

// ==========================================
// EXTRACT PROFILE FROM API RESPONSE
// ==========================================

const extractProfile = (responseData) => {
  let data = responseData;

  // Support common backend response formats:
  // { user: {...} }, { profile: {...} }, { data: {...} }
  for (let i = 0; i < 3; i += 1) {
    if (data?.user && typeof data.user === "object") {
      data = data.user;
    } else if (data?.profile && typeof data.profile === "object") {
      data = data.profile;
    } else if (data?.data && typeof data.data === "object") {
      data = data.data;
    } else {
      break;
    }
  }

  return data || {};
};

// Read the email saved at login. The JWT fallback is useful while
// integrating older login code that has not saved studentEmail yet.
const getLoggedInStudentEmail = () => {
  const storedEmail =
    sessionStorage.getItem("studentEmail") ||
    sessionStorage.getItem("email");

  if (storedEmail) return storedEmail.trim();

  const token = sessionStorage.getItem("accessToken");
  if (!token) return "";

  try {
    const payloadPart = token.split(".")[1];
    if (!payloadPart) return "";

    const normalized = payloadPart
      .replace(/-/g, "+")
      .replace(/_/g, "/");
    const decoded = JSON.parse(atob(normalized));

    return (
      decoded.email ||
      decoded.user?.email ||
      decoded.student?.email ||
      ""
    ).trim();
  } catch (error) {
    console.warn("Unable to read email from login token:", error);
    return "";
  }
};

// ==========================================
// STUDENT PROFILE COMPONENT
// ==========================================

export default function StudentProfile() {
  const navigate = useNavigate();

  const [saved, setSaved] = useState(INITIAL_PROFILE);
  const [profile, setProfile] = useState(INITIAL_PROFILE);

  const [passwords, setPasswords] = useState(INITIAL_PASSWORDS);

  const [errors, setErrors] = useState({});

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [toast, setToast] = useState(null);

  // ========================================
  // TOAST NOTIFICATION
  // ========================================

  const showToast = (type, message) => {
    setToast({
      type,
      text: message,
    });

    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // ========================================
  // GET PROFILE WITHOUT BEARER TOKEN
  // GET /api/profile/get_by_email?email=...
  // ========================================

  useEffect(() => {
    let mounted = true;

    const fetchProfile = async () => {
      try {
        const studentEmail = getLoggedInStudentEmail();

        if (!studentEmail) {
          throw new Error(
            "Student email not found in login session. Please login again."
          );
        }

        const baseURL = (
          import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"
        ).replace(/\/$/, "");

        // Use plain axios here intentionally: this GET request does not
        // attach the Bearer token, as requested for endpoint testing.
        const response = await axios.get(
          `${baseURL}/api/profile/get_by_email`,
          {
            params: { email: studentEmail },
          }
        );

        console.log("Profile API response:", response.data);

        const user = extractProfile(response.data);

        const data = {
          ...INITIAL_PROFILE,
          name: user.name || user.fullName || "",
          email: user.email || studentEmail,
          countryCode: user.countryCode || "+91",
          mobile: user.phone || user.mobile || "",
          alternateMobile: user.alternateMobile || "",
          state: user.state || "",
          city: user.city || "",
          program: user.program || "",
          course: user.course || "",
        };

        if (mounted) {
          setSaved(data);
          setProfile(data);
        }
      } catch (error) {
        console.error(
          "Profile loading error:",
          error.response?.data || error.message
        );

        if (mounted) {
          const message =
            error.response?.data?.error ||
            error.response?.data?.message ||
            error.message ||
            "Unable to load student profile.";

          showToast("error", message);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchProfile();

    return () => {
      mounted = false;
    };
  }, []);

  // ========================================
  // CHECK CHANGES
  // ========================================

  const dirty = useMemo(() => {
    const profileChanged = EDITABLE.some(
      (key) => profile[key] !== saved[key]
    );

    const passwordChanged = Boolean(
      passwords.currentPassword ||
      passwords.newPassword ||
      passwords.confirmPassword
    );

    return profileChanged || passwordChanged;

  }, [profile, saved, passwords]);

  // ========================================
  // CITY OPTIONS
  // ========================================

  const cityOptions = useMemo(() => {
    const list = STATE_CITIES[profile.state] || [];

    return profile.city && !list.includes(profile.city)
      ? [profile.city, ...list]
      : list;

  }, [profile.state, profile.city]);

  const strength = getStrength(passwords.newPassword);

  // ========================================
  // PROFILE INPUT CHANGE
  // ========================================

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    if (name === "alternateMobile") {
      setProfile((previous) => ({
        ...previous,
        alternateMobile: value
          .replace(/\D/g, "")
          .slice(0, 10),
      }));

    } else if (name === "state") {
      setProfile((previous) => ({
        ...previous,
        state: value,
        city: "",
      }));

    } else {
      setProfile((previous) => ({
        ...previous,
        [name]: value,
      }));
    }
  };

  // ========================================
  // PASSWORD INPUT CHANGE
  // ========================================

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setPasswords((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ========================================
  // VALIDATION
  // ========================================

  const validate = () => {
    const validationErrors = {};

    if (!profile.email) {
      validationErrors.email = "Student email is missing.";
    }

    if (!profile.name.trim()) {
      validationErrors.name = "Name is required";
    }

    if (profile.alternateMobile) {
      if (!/^\d{10}$/.test(profile.alternateMobile)) {
        validationErrors.alternateMobile = "Enter a valid 10-digit number";
      } else if (profile.alternateMobile === profile.mobile) {
        validationErrors.alternateMobile =
          "Must differ from registered mobile";
      }
    }

    if (!profile.state) {
      validationErrors.state = "Select a state";
    }

    if (!profile.city) {
      validationErrors.city = "Select a city";
    }

    if (!profile.program) {
      validationErrors.program = "Select a program";
    }

    if (!profile.course) {
      validationErrors.course = "Select a course";
    }

    // Password change is optional.
    // Validate only when the user starts entering password details.
    const changingPassword =
      passwords.currentPassword ||
      passwords.newPassword ||
      passwords.confirmPassword;

    if (changingPassword) {
      if (!passwords.currentPassword) {
        validationErrors.currentPassword =
          "Enter your current password";
      }

      if (!passwords.newPassword) {
        validationErrors.newPassword =
          "Enter your new password";
      } else if (passwords.newPassword.length < 8) {
        validationErrors.newPassword =
          "Use at least 8 characters";
      }

      if (!passwords.confirmPassword) {
        validationErrors.confirmPassword =
          "Confirm your new password";
      } else if (
        passwords.newPassword !== passwords.confirmPassword
      ) {
        validationErrors.confirmPassword =
          "Passwords do not match";
      }
    }

    setErrors(validationErrors);

    return Object.keys(validationErrors).length === 0;
  };

  // ========================================
  // UPDATE PROFILE
  // PUT /api/profile/update
  // ========================================

  const handleSave = async (e) => {
    e.preventDefault();

    if (!validate()) {
      showToast(
        "error",
        "Please fix the highlighted fields."
      );

      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: profile.name.trim(),

        email: profile.email,

        countryCode: profile.countryCode,

        phone: profile.mobile,

        alternateMobile: profile.alternateMobile,

        state: profile.state,

        city: profile.city,

        program: profile.program,

        course: profile.course,

        ...(passwords.newPassword
          ? {
              currentPassword: passwords.currentPassword,
              newPassword: passwords.newPassword,
            }
          : {}),
      };

      console.log("Updating student profile...");

      const response = await api.put(
        "/api/profile/update",
        payload
      );

      console.log(
        "Profile update response:",
        response.data
      );

      const updatedProfile = {
        ...profile,
        ...payload,
        mobile: payload.phone,
      };

      setSaved(updatedProfile);
      setProfile(updatedProfile);

      setPasswords(INITIAL_PASSWORDS);

      setErrors({});

      showToast(
        "success",
        response.data?.message ||
          "Profile updated successfully!"
      );

    } catch (error) {
      console.error(
        "Profile update error:",
        error.response?.data || error.message
      );

      const message =
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.message ||
        "Unable to update profile. Please try again.";

      showToast("error", message);

    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // DISCARD CHANGES
  // ========================================

  const handleDiscard = () => {
    setProfile(saved);

    setPasswords(INITIAL_PASSWORDS);

    setErrors({});
  };

  // ========================================
  // LOADING SCREEN
  // ========================================

  if (loading) {
    return (
      <div className={styles.loading}>
        Loading profile...
      </div>
    );
  }

  // ========================================
  // MAIN PROFILE PAGE
  // ========================================

  return (
    <main className={styles.page}>

      <div className={styles.container}>

        {/* TITLE (left) AND BACK BUTTON (right) */}

        <div className={styles.topRow}>

          <div className={styles.heading}>
            <h1>My Profile</h1>

            <div className={styles.bar} />

            <p>
              Manage and update your personal, contact,
              academic and account details.
            </p>
          </div>

          <button
            type="button"
            className={styles.backButton}
            onClick={() => navigate("/student")}
          >
            <ArrowLeft size={19} />
            Back to Dashboard
          </button>

        </div>

        <form
          className={styles.card}
          onSubmit={handleSave}
          noValidate
        >

          {/* PERSONAL INFORMATION */}

          <section className={styles.section}>

            <SectionTitle
              icon={<UserRound />}
              title="Personal"
            />

            <div className={styles.grid}>

              <Field
                label="Name"
                required
                error={errors.name}
              >
                <input
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={handleProfileChange}
                  placeholder="Enter your full name"
                />
              </Field>

              <Field
                label="Email Address"
                error={errors.email}
              >
                <input
                  type="email"
                  value={profile.email}
                  disabled
                />
              </Field>

            </div>
          </section>

          {/* CONTACT INFORMATION */}

          <section className={styles.section}>

            <SectionTitle
              icon={<Phone />}
              title="Contact"
            />

            <div className={styles.grid}>

              <Field label="Mobile Number">

                <div className={styles.phoneRow}>

                  <select disabled>
                    <option>{profile.countryCode}</option>
                  </select>

                  <input
                    type="tel"
                    value={profile.mobile}
                    disabled
                  />

                </div>

              </Field>

              <Field
                label="Alternate Mobile No"
                optional
                error={errors.alternateMobile}
              >

                <div className={styles.withIcon}>

                  <Phone size={17} />

                  <input
                    type="tel"
                    name="alternateMobile"
                    inputMode="numeric"
                    value={profile.alternateMobile}
                    onChange={handleProfileChange}
                    placeholder="Enter mobile number (Optional)"
                  />

                </div>

              </Field>

            </div>

            <p className={styles.note}>
              Your email and registered mobile number
              cannot be changed.
            </p>

          </section>

          {/* LOCATION */}

          <section className={styles.section}>

            <SectionTitle
              icon={<MapPin />}
              title="Location"
            />

            <div className={styles.grid}>

              <Field
                label="State"
                required
                error={errors.state}
              >

                <select
                  name="state"
                  value={profile.state}
                  onChange={handleProfileChange}
                >

                  <option value="">
                    Select State
                  </option>

                  {Object.keys(STATE_CITIES).map((state) => (
                    <option
                      key={state}
                      value={state}
                    >
                      {state}
                    </option>
                  ))}

                </select>

              </Field>

              <Field
                label="City"
                required
                error={errors.city}
              >

                <select
                  name="city"
                  value={profile.city}
                  onChange={handleProfileChange}
                  disabled={!profile.state}
                >

                  <option value="">
                    {profile.state
                      ? "Select City"
                      : "Select a state first"}
                  </option>

                  {cityOptions.map((city) => (
                    <option
                      key={city}
                      value={city}
                    >
                      {city}
                    </option>
                  ))}

                </select>

              </Field>

            </div>

          </section>

          {/* ACADEMIC INFORMATION */}

          <section className={styles.section}>

            <SectionTitle
              icon={<GraduationCap />}
              title="Academic"
            />

            <div className={styles.grid}>

              <Field
                label="Program"
                required
                error={errors.program}
              >

                <select
                  name="program"
                  value={profile.program}
                  onChange={handleProfileChange}
                >

                  <option value="">
                    Select Program
                  </option>

                  <option value="UG">
                    UG
                  </option>

                  <option value="PG">
                    PG
                  </option>

                </select>

              </Field>

              <Field
                label="Course"
                required
                error={errors.course}
              >

                <select
                  name="course"
                  value={profile.course}
                  onChange={handleProfileChange}
                >

                  <option value="">
                    Select Course
                  </option>

                  {COURSES.map((course) => (
                    <option
                      key={course}
                      value={course}
                    >
                      {course}
                    </option>
                  ))}

                </select>

              </Field>

            </div>

          </section>

          {/* PASSWORD */}

          <section className={styles.section}>

            <SectionTitle
              icon={<LockKeyhole />}
              title="Password"
            />

            <div className={styles.grid}>

              <Field
                label="Current Password *"
                
                error={errors.currentPassword}
              >

                <PasswordInput
                  name="currentPassword"
                  value={passwords.currentPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter current password"
                  required
                />

              </Field>

              <div />

              <Field
                label="New Password"
                optional
                error={errors.newPassword}
              >

                <PasswordInput
                  name="newPassword"
                  value={passwords.newPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter new password"
                />

                {passwords.newPassword && (

                  <div className={styles.strength}>

                    <div className={styles.bars}>

                      {[1, 2, 3, 4].map((number) => (
                        <i
                          key={number}
                          className={
                            number <= strength
                              ? styles[`s${strength}`]
                              : ""
                          }
                        />
                      ))}

                    </div>

                    <span>
                      {STRENGTH_LABELS[strength]}
                    </span>

                  </div>

                )}

              </Field>

              <Field
                label="Confirm New Password"
                optional
                error={errors.confirmPassword}
              >

                <PasswordInput
                  name="confirmPassword"
                  value={passwords.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder="Re-enter new password"
                />

              </Field>

            </div>

          </section>

          {/* ACTION BUTTONS */}

          <div className={styles.actions}>

            <button
              type="button"
              className={styles.discardButton}
              onClick={handleDiscard}
              disabled={!dirty || saving}
            >
              Discard
            </button>

            <button
              type="submit"
              className={styles.saveButton}
              disabled={!dirty || saving || !profile.email}
            >
              {saving
                ? "Saving..."
                : "Save Changes"}
            </button>

          </div>

        </form>

      </div>

      {/* TOAST */}

      {toast && (

        <div
          className={`${styles.toast} ${
            toast.type === "success"
              ? styles.ok
              : styles.bad
          }`}
        >

          {toast.type === "success" ? (
            <CheckCircle2 size={18} />
          ) : (
            <AlertCircle size={18} />
          )}

          {toast.text}

        </div>

      )}

    </main>
  );
}

// ==========================================
// SECTION TITLE
// ==========================================

function SectionTitle({ icon, title }) {
  return (
    <div className={styles.sectionTitle}>

      <span>{icon}</span>

      <h2>{title}</h2>

    </div>
  );
}

// ==========================================
// REUSABLE FIELD
// ==========================================

function Field({
  label,
  required,
  optional,
  error,
  children,
}) {
  return (
    <div className={styles.field}>

      <label>

        {label}

        {required && <b> *</b>}

        {optional && <small> (Optional)</small>}

      </label>

      {children}

      {error && (
        <p className={styles.error}>
          {error}
        </p>
      )}

    </div>
  );
}

// ==========================================
// PASSWORD INPUT
// ==========================================

function PasswordInput(props) {
  const [show, setShow] = useState(false);

  return (
    <div className={styles.withIcon}>

      <LockKeyhole size={17} />

      <input
        type={show ? "text" : "password"}
        autoComplete="off"
        {...props}
      />

      <button
        type="button"
        className={styles.eye}
        onClick={() => setShow((previous) => !previous)}
        aria-label={
          show
            ? "Hide password"
            : "Show password"
        }
      >

        {show ? (
          <EyeOff size={18} />
        ) : (
          <Eye size={18} />
        )}

      </button>

    </div>
  );
}