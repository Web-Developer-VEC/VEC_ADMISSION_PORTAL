
import styles from "./Login.module.css";
import { useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";
import tnea from "../../assets/tnea.png";
import { sendEmailOTP, verifyEmailOTP } from "../../services/authService";
export default function FormSection() {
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

    const handleRegister = (e) => {
        e.preventDefault();

        if (!emailVerified) {
            alert("Please verify your email first.");
            return;
        }

        if (!passwordsMatch) {
            alert("Passwords do not match.");
            return;
        }

        // TODO: Connect your registration API here.
        // Send name, email, mobile, password, state, city,
        // program, course and Turnstile token to your backend.
    };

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
                                />
                            </div>

                            <div className={styles.grid}>
                                <select required>
                                    <option value="">Select State *</option>
                                </select>

                                <select required>
                                    <option value="">Select City *</option>
                                </select>
                            </div>

                            <div className={styles.grid}>
                                <select required>
                                    <option value="">Select Program *</option>
                                </select>

                                <select required>
                                    <option value="">Select Course *</option>
                                </select>
                            </div>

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
                                disabled={!emailVerified || !passwordsMatch}
                            >
                                REGISTER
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
