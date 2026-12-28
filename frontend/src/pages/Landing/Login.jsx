
import styles from "./Login.module.css";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    getMasterData,
    getCities,
    getCourses
} from "../../services/registrationService";
import { useAuth } from "../../context/AuthContext";
import { Turnstile } from "@marsidev/react-turnstile";
import tnea from "../../assets/tnea.png";
import {
    sendEmailOTP,
    verifyEmailOTP,
    registerStudent,
    loginWithPassword,
    sendLoginOTP,
    verifyLoginOTP
} from "../../services/authService";
export default function FormSection() {
    const [name, setName] = useState("");
    const [registerLoading, setRegisterLoading] = useState(false);
    const navigate = useNavigate();
    const { login } = useAuth();

    // Registration dropdown data
    const [states, setStates] = useState([]);
    const [cities, setCities] = useState([]);
    const [programs, setPrograms] = useState([]);
    const [courses, setCourses] = useState([]);
    // Login
    const [loginEmail, setLoginEmail] = useState("");
    const [loginPassword, setLoginPassword] = useState("");
    const [loginRole, setLoginRole] = useState("lead");
    const [loginOtp, setLoginOtp] = useState("");
    const [loginOtpSent, setLoginOtpSent] = useState(false);
    const [loginLoading, setLoginLoading] = useState(false);
    const [loginMessage, setLoginMessage] = useState("");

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

    const passwordsMatch =
        password.length > 0 && password === confirmPassword;

    const handleLoginSuccess = (data) => {
    const role = (data.role || data.user?.role || "").toLowerCase();

    if (!data.token || !role || !data.user) {
        setLoginMessage("Invalid login response.");
        return;
    }

    if (!["lead", "admin", "superadmin"].includes(role)) {
        setLoginMessage("Unauthorized account role.");
        return;
    }

    // Store user details in AuthContext
    login({
        ...data.user,
        role: role
    });
    console.log("LOGIN RESPONSE:", data);
    sessionStorage.setItem("accessToken", data.token);
    sessionStorage.setItem("role", role);

    if (role === "lead") {
        navigate("/student", { replace: true });
    } else {
        navigate("/admin", { replace: true });
    }
};

    const handlePasswordLogin = async (e) => {
        e.preventDefault();
        try {
            setLoginLoading(true);
            setLoginMessage("");

            const data = await loginWithPassword(
                loginEmail.trim(),
                loginPassword,
            );

            handleLoginSuccess(data);

        } catch (error) {
            setLoginMessage(
                error.response?.data?.error || "Login failed."
            );
        } finally {
            setLoginLoading(false);
        }
    };
    const handleSendLoginOTP = async () => {
        if (!loginEmail.trim()) {
            setLoginMessage("Please enter your email.");
            return;
        }

        try {
            setLoginLoading(true);
            setLoginMessage("");

            const data = await sendLoginOTP(
                loginEmail.trim(),
            );

            setLoginOtpSent(true);
            setLoginOtp("");
            setLoginMessage(data.message);

        } catch (error) {
            setLoginMessage(
                error.response?.data?.error || "Unable to send OTP."
            );
        } finally {
            setLoginLoading(false);
        }
    };
    const handleVerifyLoginOTP = async (e) => {
        e.preventDefault();

        try {
            setLoginLoading(true);
            setLoginMessage("");

            const data = await verifyLoginOTP(
                loginEmail.trim(),
                loginOtp,
            );

            handleLoginSuccess(data);

        } catch (error) {
            setLoginMessage(
                error.response?.data?.error || "OTP verification failed."
            );
        } finally {
            setLoginLoading(false);
        }
    };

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

            const response = await registerStudent(studentData);

            if (response.token && response.role === "lead") {
                sessionStorage.setItem("accessToken", response.token);
                sessionStorage.setItem("role", response.role);

                navigate("/student", { replace: true });
            }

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
                        <form
                            className={styles.form}
                            onSubmit={
                                loginMode === "password"
                                    ? handlePasswordLogin
                                    : handleVerifyLoginOTP
                            }
                        >
                            <input
                                type="email"
                                placeholder="Email Address *"
                                value={loginEmail}
                                onChange={(e) => {
                                    setLoginEmail(e.target.value);
                                    setLoginOtpSent(false);
                                    setLoginOtp("");
                                    setLoginMessage("");
                                }}
                                required
                            />

                            {loginMode === "password" && (
                                <>
                                    <input
                                        type="password"
                                        placeholder="Password *"
                                        value={loginPassword}
                                        onChange={(e) => setLoginPassword(e.target.value)}
                                        required
                                    />

                                    <div className={styles.loginOptions}>
                                        <span
                                            onClick={() => {
                                                setLoginMode("otp");
                                                setLoginMessage("");
                                            }}
                                        >
                                            Login with OTP
                                        </span>

                                        <span>Forgot Password?</span>
                                    </div>
                                </>
                            )}

                            {loginMode === "otp" && (
                                <>
                                    {loginOtpSent && (
                                        <input
                                            type="text"
                                            inputMode="numeric"
                                            placeholder="Enter OTP"
                                            value={loginOtp}
                                            onChange={(e) =>
                                                setLoginOtp(e.target.value.replace(/\D/g, ""))
                                            }
                                            maxLength={6}
                                            required
                                        />
                                    )}

                                    <div className={styles.loginOptions}>
                                        <span
                                            onClick={() => {
                                                setLoginMode("password");
                                                setLoginMessage("");
                                            }}
                                        >
                                            Login with Password
                                        </span>

                                        <span onClick={handleSendLoginOTP}>
                                            Resend OTP
                                        </span>
                                    </div>

                                    {!loginOtpSent && (
                                        <button
                                            type="button"
                                            className={styles.verifyBtn}
                                            onClick={handleSendLoginOTP}
                                            disabled={loginLoading}
                                        >
                                            {loginLoading ? "Sending..." : "Send OTP"}
                                        </button>
                                    )}
                                </>
                            )}

                            {loginMessage && (
                                <p className={styles.emailMessage}>
                                    {loginMessage}
                                </p>
                            )}

                            <button
                                type="submit"
                                className={styles.applyBtn}
                                disabled={
                                    loginLoading ||
                                    (loginMode === "otp" && !loginOtpSent)
                                }
                            >
                                {loginLoading
                                    ? "PLEASE WAIT..."
                                    : loginMode === "password"
                                        ? "LOGIN"
                                        : "VERIFY & LOGIN"}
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
