import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserRound, Phone, MapPin, GraduationCap, LockKeyhole, Mail,
  ArrowLeft, Eye, EyeOff, CheckCircle2, AlertCircle,
} from "lucide-react";

import api from "../../api/api";
import styles from "./StudentProfile.module.css";

const INITIAL_PROFILE = {
  name: "", email: "", mobile: "", alternateMobile: "",
  state: "", city: "", program: "", course: "",
};

const INITIAL_PASSWORDS = { currentPassword: "", newPassword: "", confirmPassword: "" };

// Only these fields can be edited. Email & mobile are locked.
const EDITABLE = ["name", "alternateMobile", "state", "city", "program", "course"];

const STATE_CITIES = {
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Vellore", "Tiruchirappalli"],
  Kerala: ["Kochi", "Thiruvananthapuram", "Kozhikode"],
  Karnataka: ["Bengaluru", "Mysuru", "Mangaluru"],
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Tirupati"],
  Telangana: ["Hyderabad", "Warangal"],
};

const COURSES = [
  "B.E. Computer Science and Engineering",
  "B.Tech Artificial Intelligence and Data Science",
  "B.E. Electronics and Communication Engineering",
  "B.E. Mechanical Engineering",
];

const STRENGTH_LABELS = ["Too short", "Weak", "Fair", "Good", "Strong"];

const getStrength = (p) => {
  if (!p) return 0;
  let s = 0;
  if (p.length >= 8) s++;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++;
  if (/\d/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  return s;
};

export default function StudentProfile() {
  const navigate = useNavigate();

  const [saved, setSaved] = useState(INITIAL_PROFILE);     // last saved copy
  const [profile, setProfile] = useState(INITIAL_PROFILE); // what the form shows
  const [passwords, setPasswords] = useState(INITIAL_PASSWORDS);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  // Fetch logged-in student's profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/api/student/profile");
        const user = response.data.user || {};
        const data = { ...INITIAL_PROFILE, ...user, mobile: user.mobile || user.phone || "" };
        setSaved(data);
        setProfile(data);
      } catch (error) {
        console.error("Profile loading error:", error.response?.data || error.message);
        const stored = JSON.parse(sessionStorage.getItem("user") || "{}");
        const data = {
          ...INITIAL_PROFILE,
          name: stored.name || "",
          email: stored.email || "",
          mobile: stored.phone || stored.mobile || "",
          state: stored.state || "",
          city: stored.city || "",
          program: stored.program || "",
          course: stored.course || "",
        };
        setSaved(data);
        setProfile(data);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  // true when something was changed
  const dirty = useMemo(
    () =>
      EDITABLE.some((k) => profile[k] !== saved[k]) ||
      Boolean(passwords.newPassword || passwords.currentPassword),
    [profile, saved, passwords]
  );

  // cities depend on the selected state
  const cityOptions = useMemo(() => {
    const list = STATE_CITIES[profile.state] || [];
    return profile.city && !list.includes(profile.city) ? [profile.city, ...list] : list;
  }, [profile.state, profile.city]);

  const strength = getStrength(passwords.newPassword);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setErrors((prev) => ({ ...prev, [name]: "" }));

    if (name === "alternateMobile") {
      setProfile((prev) => ({ ...prev, alternateMobile: value.replace(/\D/g, "").slice(0, 10) }));
    } else if (name === "state") {
      setProfile((prev) => ({ ...prev, state: value, city: "" }));
    } else {
      setProfile((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setPasswords((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const e = {};
    if (!profile.name.trim()) e.name = "Name is required";
    if (profile.alternateMobile) {
      if (!/^\d{10}$/.test(profile.alternateMobile)) e.alternateMobile = "Enter a valid 10-digit number";
      else if (profile.alternateMobile === profile.mobile) e.alternateMobile = "Must differ from registered mobile";
    }
    if (!profile.state) e.state = "Select a state";
    if (!profile.city) e.city = "Select a city";
    if (!profile.program) e.program = "Select a program";
    if (!profile.course) e.course = "Select a course";
    if (passwords.newPassword || passwords.currentPassword) {
      if (!passwords.currentPassword) e.currentPassword = "Enter your current password";
      if (passwords.newPassword.length < 8) e.newPassword = "Use at least 8 characters";
      if (passwords.newPassword !== passwords.confirmPassword) e.confirmPassword = "Passwords do not match";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return showToast("error", "Please fix the highlighted fields.");

    try {
      setSaving(true);

      // email & mobile are NOT sent (locked)
      const payload = {
        name: profile.name.trim(),
        alternateMobile: profile.alternateMobile,
        state: profile.state,
        city: profile.city,
        program: profile.program,
        course: profile.course,
        ...(passwords.newPassword
          ? { currentPassword: passwords.currentPassword, newPassword: passwords.newPassword }
          : {}),
      };

      const response = await api.put("/api/student/profile", payload);

      const storedUser = JSON.parse(sessionStorage.getItem("user") || "{}");
      sessionStorage.setItem(
        "user",
        JSON.stringify({
          ...storedUser,
          name: payload.name, state: payload.state, city: payload.city,
          program: payload.program, course: payload.course,
        })
      );

      setSaved({ ...profile, name: payload.name });
      setPasswords(INITIAL_PASSWORDS);
      showToast("success", response.data.message || "Profile updated successfully!");
    } catch (error) {
      console.error("Profile update error:", error.response?.data || error.message);
      showToast("error", error.response?.data?.message || "Unable to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = () => {
    setProfile(saved);
    setPasswords(INITIAL_PASSWORDS);
    setErrors({});
  };

  if (loading) return <div className={styles.loading}>Loading profile...</div>;

  return (
    <main className={styles.page}>
      <div className={styles.container}>

        {/* Back button */}
        <button type="button" className={styles.backButton} onClick={() => navigate("/student/dashboard")}>
          <ArrowLeft size={19} />
          Back to Dashboard
        </button>

        {/* Page heading */}
        <div className={styles.heading}>
          <div className={styles.headingIcon}>
            <UserRound size={30} />
          </div>
          <div>
            <h1>My Profile</h1>
            <p>Manage and update your personal, contact, academic and account details.</p>
          </div>
        </div>

        <form className={styles.card} onSubmit={handleSave} noValidate>

          {/* PERSONAL */}
          <section className={styles.section}>
            <SectionTitle icon={<UserRound />} title="Personal" />
            <div className={styles.grid}>
              <Field label="Name" required error={errors.name}>
                <input
                  type="text" name="name" value={profile.name}
                  onChange={handleProfileChange} placeholder="Enter your full name"
                />
              </Field>

              <Field label="Email Address">
                <LockedField icon={<Mail size={18} />} value={profile.email} />
              </Field>
            </div>
          </section>

          {/* CONTACT */}
          <section className={styles.section}>
            <SectionTitle icon={<Phone />} title="Contact" />
            <div className={styles.grid}>
              <Field label="Mobile Number">
                <LockedField icon={<Phone size={18} />} value={profile.mobile} prefix="+91" />
              </Field>

              <Field label="Alternate Mobile No" optional error={errors.alternateMobile}>
                <div className={styles.withIcon}>
                  <Phone size={17} />
                  <input
                    type="tel" name="alternateMobile" inputMode="numeric"
                    value={profile.alternateMobile} onChange={handleProfileChange}
                    placeholder="Enter mobile number"
                  />
                </div>
              </Field>
            </div>
            <p className={styles.note}>
              Your email and mobile number were used to register, so they can't be changed.
            </p>
          </section>

          {/* LOCATION */}
          <section className={styles.section}>
            <SectionTitle icon={<MapPin />} title="Location" />
            <div className={styles.grid}>
              <Field label="State" required error={errors.state}>
                <select name="state" value={profile.state} onChange={handleProfileChange}>
                  <option value="">Select State</option>
                  {Object.keys(STATE_CITIES).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </Field>

              <Field label="City" required error={errors.city}>
                <select name="city" value={profile.city} onChange={handleProfileChange} disabled={!profile.state}>
                  <option value="">{profile.state ? "Select City" : "Select a state first"}</option>
                  {cityOptions.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </Field>
            </div>
          </section>

          {/* ACADEMIC */}
          <section className={styles.section}>
            <SectionTitle icon={<GraduationCap />} title="Academic" />
            <div className={styles.grid}>
              <Field label="Program" required error={errors.program}>
                <select name="program" value={profile.program} onChange={handleProfileChange}>
                  <option value="">Select Program</option>
                  <option value="UG">UG</option>
                  <option value="PG">PG</option>
                </select>
              </Field>

              <Field label="Course" required error={errors.course}>
                <select name="course" value={profile.course} onChange={handleProfileChange}>
                  <option value="">Select Course</option>
                  {COURSES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </Field>
            </div>
          </section>

          {/* PASSWORD */}
          <section className={styles.section}>
            <SectionTitle icon={<LockKeyhole />} title="Password" />
            <div className={styles.grid}>
              <Field label="Current Password" error={errors.currentPassword}>
                <PasswordInput
                  name="currentPassword" value={passwords.currentPassword}
                  onChange={handlePasswordChange} placeholder="Enter current password"
                />
              </Field>

              <div />

              <Field label="New Password" error={errors.newPassword}>
                <PasswordInput
                  name="newPassword" value={passwords.newPassword}
                  onChange={handlePasswordChange} placeholder="Enter new password"
                />
                {passwords.newPassword && (
                  <div className={styles.strength}>
                    <div className={styles.bars}>
                      {[1, 2, 3, 4].map((n) => (
                        <i key={n} className={n <= strength ? styles[`s${strength}`] : ""} />
                      ))}
                    </div>
                    <span>{STRENGTH_LABELS[strength]}</span>
                  </div>
                )}
              </Field>

              <Field label="Confirm New Password" error={errors.confirmPassword}>
                <PasswordInput
                  name="confirmPassword" value={passwords.confirmPassword}
                  onChange={handlePasswordChange} placeholder="Re-enter new password"
                />
              </Field>
            </div>
          </section>

          {/* ACTION BUTTONS */}
          <div className={styles.actions}>
            <button type="button" className={styles.discardButton}
              onClick={handleDiscard} disabled={!dirty || saving}>
              Discard
            </button>
            <button type="submit" className={styles.saveButton} disabled={!dirty || saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>

      {toast && (
        <div className={`${styles.toast} ${toast.type === "success" ? styles.ok : styles.bad}`}>
          {toast.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          {toast.text}
        </div>
      )}
    </main>
  );
}

// Section heading
function SectionTitle({ icon, title }) {
  return (
    <div className={styles.sectionTitle}>
      <span>{icon}</span>
      <h2>{title}</h2>
    </div>
  );
}

// Form field with label + error
function Field({ label, required, optional, error, children }) {
  return (
    <div className={styles.field}>
      <label>
        {label}
        {required && <b> *</b>}
        {optional && <small> (Optional)</small>}
      </label>
      {children}
      {error && <p className={styles.error}>{error}</p>}
    </div>
  );
}

// Non-editable field (registered email / mobile)
function LockedField({ icon, value, prefix }) {
  return (
    <div className={styles.locked}>
      {prefix && <em>{prefix}</em>}
      <span>{value || "—"}</span>
      {icon}
      <small>Locked</small>
    </div>
  );
}

// Password input with show / hide
function PasswordInput(props) {
  const [show, setShow] = useState(false);
  return (
    <div className={styles.withIcon}>
      <LockKeyhole size={17} />
      <input type={show ? "text" : "password"} autoComplete="off" {...props} />
      <button type="button" className={styles.eye} onClick={() => setShow((v) => !v)}
        aria-label={show ? "Hide password" : "Show password"}>
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}