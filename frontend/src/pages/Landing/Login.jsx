
import styles from "./Login.module.css";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    getMasterData,
    getCities,
    getCourses
} from "../../services/registrationService";
import { Turnstile } from "@marsidev/react-turnstile";
import tnea from "../../assets/tnea.png";
import {
    sendEmailOTP,
    verifyEmailOTP,
    registerStudent
} from "../../services/authService";
export default function FormSection() {
    const [name, setName] = useState("");
    const [registerLoading, setRegisterLoading] = useState(false);
    const navigate = useNavigate();

    // Registration dropdown data
    const [states, setStates] = useState([]);
    const [cities, setCities] = useState([]);
    const [programs, setPrograms] = useState([]);
    const [courses, setCourses] = useState([]);

    // Selected dropdown values
    const [selectedState, setSelectedState] = useState("");
    const [selectedCity, setSelectedCity] = useState("");
    const [selectedProgram, setSelectedProgram] = useState("");
    const [selectedCourse, setSelectedCourse] = useState("");

    // Loading and error states
    const [masterLoading, setMasterLoading] = useState(false);
    const [dropdownError, setDropdownError] = useState("");

    const [activeTab, setActiveTab] = useState("register");
    const [loginMode, setLoginMode] = useState("password");
    const [mobile, setMobile] = useState("");

    // Email verification
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [emailVerified, setEmailVerified] = useState(false);
    const [emailLoading, setEmailLoading] = useState(false);
    const [emailMessage, setEmailMessage] = useState("");

    // Password
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    // Replace with your actual backend URL
    const API_URL = "http://localhost:5000/api/auth";

    const passwordsMatch =
        password.length > 0 && password === confirmPassword;

    // Send OTP to email
    const handleSendOTP = async () => {
        if (!email.trim()) {
            setEmailMessage("Please enter your email address.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setEmailMessage("Please enter a valid email address.");
            return;
        }

        try {
            setEmailLoading(true);
            setEmailMessage("");

            const data = await sendEmailOTP(email);

            setOtpSent(true);
            setOtp("");
            setEmailMessage(data.message);

        } catch (error) {
            setEmailMessage(
                error.response?.data?.error ||
                error.message ||
                "Unable to send OTP."
            );
        } finally {
            setEmailLoading(false);
        }
    };

    // Verify OTP
    const handleVerifyOTP = async () => {
        if (!otp.trim()) {
            setEmailMessage("Please enter the OTP.");
            return;
        }

        try {
            setEmailLoading(true);
            setEmailMessage("");

            const data = await verifyEmailOTP(email, otp);

            setEmailVerified(data.verified);
            setEmailMessage(data.message);

        } catch (error) {
            setEmailMessage(
                error.response?.data?.error ||
                error.message ||
                "OTP verification failed."
            );
        } finally {
            setEmailLoading(false);
        }
    };

    // Reset verification when email changes
    const handleEmailChange = (value) => {
        setEmail(value);
        setOtpSent(false);
        setEmailVerified(false);
        setOtp("");
        setEmailMessage("");
        setPassword("");
        setConfirmPassword("");
    };


    const handleRegister = async (e) => {
        e.preventDefault();

        if (!emailVerified) {
            setEmailMessage("Please verify your email first.");
            return;
        }

        if (!passwordsMatch) {
            setEmailMessage("Passwords do not match.");
            return;
        }

        if (!mobile.trim() || mobile.length !== 10) {
            setEmailMessage("Please enter a valid 10-digit mobile number.");
            return;
        }

        try {
            setRegisterLoading(true);
            setEmailMessage("");

            const studentData = {
                name: name.trim(),
                email: email.trim(),
                phone: mobile,
                state: selectedState,
                city: selectedCity,
                program: selectedProgram,
                course: selectedCourse,
                password
            };

            const data = await registerStudent(studentData);

            // Registration successful
            setEmailMessage(data.message || "Registration successful!");

            // Redirect to student page
            navigate("/student");

            // Clear sensitive form fields after successful registration
            setPassword("");
            setConfirmPassword("");
            setOtp("");
            setEmailVerified(false);
            setOtpSent(false);

        } catch (error) {
            console.error("Registration failed:", error);

            setEmailMessage(
                error.response?.data?.error ||
                "Registration failed. Please try again."
            );

        } finally {
            setRegisterLoading(false);
        }
    };



    const handleStateChange = async (e) => {
        const state = e.target.value;

        setSelectedState(state);
        setSelectedCity("");
        setCities([]);

        if (!state) return;

        try {
            setDropdownError("");

            const data = await getCities(state);
            setCities(data.cities || []);

        } catch (error) {
            console.error("City loading failed:", error);

            setDropdownError(
                error.response?.data?.error || "Unable to load cities."
            );
        }
    };

    const handleProgramChange = async (e) => {
        const program = e.target.value;

        setSelectedProgram(program);
        setSelectedCourse("");
        setCourses([]);

        if (!program) return;

        try {
            setDropdownError("");

            const data = await getCourses(program);
            setCourses(data.courses || []);

        } catch (error) {
            console.error("Course loading failed:", error);

            setDropdownError(
                error.response?.data?.error || "Unable to load courses."
            );
        }
    };


    useEffect(() => {
        const loadMasterData = async () => {
            try {
                setMasterLoading(true);
                setDropdownError("");

                const data = await getMasterData();

                setStates(data.states || []);
                setPrograms(data.programs || []);

            } catch (error) {
                console.error("Master data loading failed:", error);

                setDropdownError(
                    error.response?.data?.error ||
                    "Unable to load registration options."
                );
            } finally {
                setMasterLoading(false);
            }
        };

        loadMasterData();
    }, []);


    return (
        <section className={styles.section}>
            <div className={styles.overlay}></div>

            <img src={tnea} alt="TNEA Code" className={styles.tnea} />

            <div className={styles.container}>

                {/* LEFT SIDE */}
                <div className={styles.callingBox}>
                    <h1>
                        Calling <br />
                        <span>Bachelor of Technology & Engineering</span><br />
                        and <br />
                        <span>Master of Engineering</span><br />
                        Aspirants
                    </h1>
                </div>

                {/* RIGHT SIDE FORM */}
                <div className={styles.formContainer}>
                    <h2>Admissions Open 2026</h2>

                    <div className={styles.tabs}>
                        <button
                            type="button"
                            className={`${styles.tabButton} ${activeTab === "register" ? styles.active : ""}`}
                            onClick={() => setActiveTab("register")}
                        >
                            Register
                        </button>

                        <button
                            type="button"
                            className={`${styles.tabButton} ${activeTab === "login" ? styles.active : ""}`}
                            onClick={() => setActiveTab("login")}
                        >
                            Login
                        </button>
                    </div>

                    {/* REGISTER */}
                    {activeTab === "register" && (
                        <form className={styles.form} onSubmit={handleRegister}>
                            <p>UG Application Form 2026</p>

                            <input
                                type="text"
                                placeholder="Enter Name *"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />

                            {/* EMAIL VERIFICATION */}
                            <div className={styles.emailRow}>
                                <input
                                    type="email"
                                    placeholder="Enter Email Address *"
                                    value={email}
                                    onChange={(e) => handleEmailChange(e.target.value)}
                                    required
                                    disabled={emailVerified}
                                />

                                {!emailVerified && (
                                    <button
                                        type="button"
                                        className={styles.verifyBtn}
                                        onClick={handleSendOTP}
                                        disabled={emailLoading}
                                    >
                                        {emailLoading ? "Sending..." : otpSent ? "Resend" : "Verify"}
                                    </button>
                                )}

                                {emailVerified && (
                                    <span className={styles.verifiedBadge}>
                                        ✓ Verified
                                    </span>
                                )}
                            </div>

                            {/* OTP FIELD */}
                            {otpSent && !emailVerified && (
                                <div className={styles.otpRow}>
                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        placeholder="Enter Email OTP"
                                        value={otp}
                                        onChange={(e) =>
                                            setOtp(e.target.value.replace(/\D/g, ""))
                                        }
                                        maxLength={6}
                                    />

                                    <button
                                        type="button"
                                        className={styles.verifyBtn}
                                        onClick={handleVerifyOTP}
                                        disabled={emailLoading}
                                    >
                                        {emailLoading ? "Checking..." : "Verify OTP"}
                                    </button>
                                </div>
                            )}

                            {emailMessage && (
                                <p className={styles.emailMessage}>
                                    {emailMessage}
                                </p>
                            )}

                            {/* PASSWORD FIELDS */}
                            {emailVerified && (
                                <>
                                    <input
                                        type="password"
                                        placeholder="Set Password *"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        minLength={8}
                                    />

                                    <input
                                        type="password"
                                        placeholder="Confirm Password *"
                                        value={confirmPassword}
                                        onChange={(e) =>
                                            setConfirmPassword(e.target.value)
                                        }
                                        required
                                        minLength={8}
                                    />

                                    {confirmPassword.length > 0 && (
                                        <p className={
                                            passwordsMatch
                                                ? styles.passwordSuccess
                                                : styles.passwordError
                                        }>
                                            {passwordsMatch
                                                ? "Passwords match."
                                                : "Passwords do not match."}
                                        </p>
                                    )}
                                </>
                            )}

                            <div className={styles.phoneRow}>
                                <select>
                                    <option>+91</option>
                                </select>

                                <input
                                    type="tel"
                                    inputMode="numeric"
                                    value={mobile}
                                    onChange={(e) =>
                                        setMobile(e.target.value.replace(/\D/g, ""))
                                    }
                                    maxLength={10}
                                    placeholder="Enter Mobile Number"
                                    required
                                />
                            </div>


                            {/* STATE AND CITY */}
                            <div className={styles.grid}>
                                <select
                                    value={selectedState}
                                    onChange={handleStateChange}
                                    required
                                    disabled={masterLoading}
                                >
                                    <option value="">
                                        {masterLoading ? "Loading states..." : "Select State *"}
                                    </option>

                                    {states.map((state) => (
                                        <option key={state} value={state}>
                                            {state}
                                        </option>
                                    ))}
                                </select>

                                <select
                                    value={selectedCity}
                                    onChange={(e) => setSelectedCity(e.target.value)}
                                    required
                                    disabled={!selectedState || cities.length === 0}
                                >
                                    <option value="">Select City *</option>

                                    {cities.map((city) => (
                                        <option key={city} value={city}>
                                            {city}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* PROGRAM AND COURSE */}
                            <div className={styles.grid}>
                                <select
                                    value={selectedProgram}
                                    onChange={handleProgramChange}
                                    required
                                    disabled={masterLoading}
                                >
                                    <option value="">Select Program *</option>

                                    {programs.map((program) => (
                                        <option key={program} value={program}>
                                            {program === "UG"
                                                ? "Undergraduate (UG)"
                                                : program === "PG"
                                                    ? "Postgraduate (PG)"
                                                    : program}
                                        </option>
                                    ))}
                                </select>

                                <select
                                    value={selectedCourse}
                                    onChange={(e) => setSelectedCourse(e.target.value)}
                                    required
                                    disabled={!selectedProgram || courses.length === 0}
                                >
                                    <option value="">Select Course *</option>

                                    {courses.map((course) => (
                                        <option key={course} value={course}>
                                            {course}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {dropdownError && (
                                <p className={styles.emailMessage}>
                                    {dropdownError}
                                </p>
                            )}

                            <div className={styles.captcha}>
                                <Turnstile siteKey="0x4AAAAAACpwC8jw4RBLF4Ei" />
                            </div>

                            <label className={styles.checkbox}>
                                <input type="checkbox" required />
                                I authorize Velammal Engineering College and its
                                representatives to contact me via Email, SMS,
                                WhatsApp, or Call for updates and notifications,
                                even if I am on DND/NDNC *
                            </label>

                            <button
                                type="submit"
                                className={styles.applyBtn}
                                disabled={
                                    !emailVerified ||
                                    !passwordsMatch ||
                                    registerLoading
                                }
                            >
                                {registerLoading ? "REGISTERING..." : "REGISTER"}
                            </button>
                        </form>
                    )}

                    {/* LOGIN */}
                    {activeTab === "login" && (
                        <form className={styles.form}>
                            <input
                                type="email"
                                placeholder="Email Address *"
                                required
                            />

                            {loginMode === "password" && (
                                <>
                                    <input
                                        type="password"
                                        placeholder="Password *"
                                        required
                                    />

                                    <div className={styles.loginOptions}>
                                        <span onClick={() => setLoginMode("otp")}>
                                            Login with OTP
                                        </span>
                                        <span>Forgot Password?</span>
                                    </div>
                                </>
                            )}

                            {loginMode === "otp" && (
                                <>
                                    <input type="text" placeholder="Enter OTP" />

                                    <div className={styles.loginOptions}>
                                        <span onClick={() => setLoginMode("password")}>
                                            Login with Password
                                        </span>
                                        <span>Resend OTP</span>
                                    </div>
                                </>
                            )}

                            <div className={styles.captcha}>
                                <Turnstile siteKey="0x4AAAAAACpwC8jw4RBLF4Ei" />
                            </div>

                            <button className={styles.applyBtn}>
                                LOGIN
                            </button>
                        </form>
                    )}
                </div>
            </div>

            <div className={styles.bottomBar}>
                B.Tech, B.E., M.E., and MBA Aspirants Call: +91 89392 21120
            </div>
        </section>
    );
}
