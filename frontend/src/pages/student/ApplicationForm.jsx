import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import Swal from "sweetalert2";
import styles from "./ApplicationForm.module.css";
import {
  markInProgress,
  markSubmitted,
} from "../../services/applicationProgress";

const steps = ["Personal", "Academics", "Preferences", "Documents"];

const initialData = {
  title: "Mr.",
  firstName: "",
  lastName: "",
  email: "",
  mobile: "",
  alternateMobile: "",
  gender: "",
  dob: "",
  bloodGroup: "",
  religion: "",
  nationality: "Indian",
  category: "",
  aadhaar: "",
  pan: "",

  passportCountry: "",
  passportNumber: "",
  passportValidUpto: "",

  fatherTitle: "Mr.",
  fatherName: "",
  fatherMobile: "",
  fatherEmail: "",
  fatherOccupation: "",

  motherTitle: "Ms.",
  motherName: "",
  motherMobile: "",
  motherEmail: "",
  motherOccupation: "",

  guardianTitle: "",
  guardianName: "",
  guardianMobile: "",
  guardianEmail: "",
  guardianOccupation: "",
  guardianRelationship: "",
  familyIncome: "",

  country: "India",
  state: "",
  district: "",
  city: "",
  address1: "",
  address2: "",
  pincode: "",
  sameAddress: false,

  permanentCountry: "India",
  permanentState: "",
  permanentDistrict: "",
  permanentCity: "",
  permanentAddress1: "",
  permanentAddress2: "",
  permanentPincode: "",

  qualification: "HSC",

  tenthSchool: "",
  tenthBoard: "",
  tenthYear: "",
  tenthScheme: "Percentage",
  tenthMarks: "",

  twelfthSchool: "",
  twelfthBoard: "",
  twelfthYear: "",
  twelfthStatus: "",
  twelfthScheme: "Percentage",
  twelfthMarks: "",

  diplomaInstitute: "",
  diplomaBoard: "",
  diplomaYear: "",
  diplomaStatus: "",
  diplomaScheme: "Percentage",
  diplomaMarks: "",

  graduationUniversity: "",
  graduationDegree: "",
  graduationYear: "",
  graduationStatus: "",
  graduationScheme: "Percentage",
  graduationMarks: "",

  program: "UG",
  preference1: "",
  preference2: "",
  preference3: "",
  lateralEntry: "No",
  collegeName: "",

  maths: "",
  physics: "",
  chemistry: "",
  cutoff: "",

  entranceGiven: "No",

  applicantName: "",
  parentName: "",
  date: new Date().toISOString().split("T")[0],
  place: "",
  declaration: false,
};

const ugCourseOptions = [
  "B.E. Computer Science and Engineering",
  "B.E. Electronics and Communication Engineering",
  "B.E. Electrical and Electronics Engineering",
  "B.E. Mechanical Engineering",
  "B.E. Civil Engineering",
  "B.Tech Information Technology",
  "B.Tech Artificial Intelligence and Data Science",
  "B.Tech Computer Science and Business Systems",
];

const pgCourseOptions = [
  "M.E. Computer Science and Engineering",
  "M.E. Applied Electronics",
  "M.E. Engineering Design",
  "M.Tech Information Technology",
];

function FieldShell({ label, name, required, error, wide, children }) {
  return (
    <div
      className={`${styles.field} ${wide ? styles.full : ""} ${error ? styles.hasError : ""
        }`}
    >
      <label htmlFor={name} className={styles.label}>
        {label}
        {required && <span className={styles.required}>*</span>}
      </label>

      {children}

      {error && <p className={styles.error}>{error}</p>}
    </div>
  );
}

function InputField({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = false,
  placeholder = "",
  error,
  wide,
}) {
  return (
    <FieldShell
      label={label}
      name={name}
      required={required}
      error={error}
      wide={wide}
    >
      <input
        id={name}
        type={type}
        name={name}
        value={value ?? ""}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        aria-invalid={Boolean(error)}
        className={styles.control}
      />
    </FieldShell>
  );
}

function SelectField({
  label,
  name,
  value,
  onChange,
  options,
  required = false,
  error,
  wide,
}) {
  return (
    <FieldShell
      label={label}
      name={name}
      required={required}
      error={error}
      wide={wide}
    >
      <select
        id={name}
        name={name}
        value={value ?? ""}
        onChange={onChange}
        required={required}
        aria-invalid={Boolean(error)}
        className={styles.control}
      >
        <option value="">Select</option>

        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

function Section({ title, description, columns = 3, action, children }) {
  return (
    <section className={styles.card}>
      <header className={styles.cardHeader}>
        <div>
          <h3 className={styles.cardTitle}>{title}</h3>
          {description && <p className={styles.cardText}>{description}</p>}
        </div>

        {action}
      </header>

      <div className={`${styles.grid} ${styles[`cols${columns}`] || ""}`}>
        {children}
      </div>
    </section>
  );
}

function StepHeading({ title, description }) {
  return (
    <div className={styles.stepHeading}>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );
}

function UploadField({ label, name, file, onChange, required = false }) {
  return (
    <div className={styles.upload}>
      <span className={styles.uploadLabel}>
        {label}
        {required && <span className={styles.required}>*</span>}
      </span>

      <input
        type="file"
        name={name}
        aria-label={label}
        accept=".pdf,.jpg,.jpeg,.png"
        required={required && !file}
        onChange={onChange}
      />

      {file && (
        <span className={styles.fileName}>
          Selected: {file.name}
        </span>
      )}
    </div>
  );
}

function App() {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  const [data, setData] = useState(initialData);
  const [files, setFiles] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [exams, setExams] = useState([
    { name: "", year: "", percentile: "", rank: "" },
  ]);

  const [errors, setErrors] = useState({});

  const courseOptions =
    data.program === "PG" ? pgCourseOptions : ugCourseOptions;


  const update = (e) => {
    const { name, value, type, checked } = e.target;

    let updatedValue = type === "checkbox" ? checked : value;

    if (name === "mobile") {
      updatedValue = value.replace(/\D/g, "").slice(0, 10);
    }

    setData((prev) => ({
      ...prev,
      [name]: updatedValue,
    }));

    // Update dashboard progress
    markInProgress();

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

 

  // Store original selected files
  const updateFile = (e) => {
    const { name, files: selectedFiles } = e.target;

    if (!selectedFiles || !selectedFiles[0]) return;

    setFiles((prev) => ({
      ...prev,
      [name]: selectedFiles[0],
    }));
      markInProgress();
  };

  // Validate current step
  const validateStep = () => {
    const newErrors = {};

    if (step === 0) {
      ["firstName", "email", "mobile", "gender", "dob"].forEach(
        (field) => {
          if (!String(data[field] || "").trim()) {
            newErrors[field] = "This field is required";
          }
        }
      );

      if (
        data.email &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)
      ) {
        newErrors.email = "Enter a valid email address";
      }

      if (data.mobile && !/^[6-9]\d{9}$/.test(data.mobile)) {
        newErrors.mobile = "Enter a valid 10-digit mobile number";
      }
    }

    if (step === 1) {
      const requiredFields = [
        "tenthSchool",
        "tenthBoard",
        "tenthYear",
        "tenthMarks",
      ];

      if (data.qualification === "HSC") {
        requiredFields.push("twelfthSchool");
      }

      if (data.qualification === "Diploma") {
        requiredFields.push("diplomaInstitute");
      }

      requiredFields.forEach((field) => {
        if (!String(data[field] || "").trim()) {
          newErrors[field] = "This field is required";
        }
      });
    }

    if (step === 2 && !data.preference1) {
      newErrors.preference1 = "Select your first course preference";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Move to next step
  const nextStep = () => {
    if (!validateStep()) {
      const requiredFields =
        step === 0
          ? ["firstName", "email", "mobile", "gender", "dob"]
          : step === 1
            ? [
              "tenthSchool",
              "tenthBoard",
              "tenthYear",
              "tenthMarks",
              ...(data.qualification === "HSC"
                ? ["twelfthSchool"]
                : []),
              ...(data.qualification === "Diploma"
                ? ["diplomaInstitute"]
                : []),
            ]
            : step === 2
              ? ["preference1"]
              : [];

      const targetField = requiredFields.find((field) => {
        if (!String(data[field] || "").trim()) return true;

        if (
          field === "email" &&
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)
        ) {
          return true;
        }

        return false;
      });

      if (targetField) {
        requestAnimationFrame(() => {
          const element = document.getElementById(targetField);

          if (element) {
            element.scrollIntoView({
              behavior: "smooth",
              block: "center",
            });

            element.focus({ preventScroll: true });
          }
        });
      }

      return;
    }

    setStep((prev) => Math.min(prev + 1, 3));

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Move to previous step
  const previousStep = () => {
    setStep((prev) => Math.max(prev - 1, 0));

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Add entrance examination
  const addExam = () => {
    if (exams.length < 3) {
      setExams((prev) => [
        ...prev,
        { name: "", year: "", percentile: "", rank: "" },
      ]);
    }
  };

  // Update entrance examination
  const updateExam = (index, field, value) => {
    setExams((prev) =>
      prev.map((exam, i) =>
        i === index ? { ...exam, [field]: value } : exam
      )
    );
  };

  // Build payload in backend structure
  const buildApplicationPayload = () => {
    const correspondenceAddress = {
      country: data.country,
      state: data.state,
      district: data.district,
      city: data.city,
      address1: data.address1,
      address2: data.address2,
      pincode: data.pincode,
    };

    const permanentAddress = data.sameAddress
      ? { ...correspondenceAddress }
      : {
        country: data.permanentCountry,
        state: data.permanentState,
        district: data.permanentDistrict,
        city: data.permanentCity,
        address1: data.permanentAddress1,
        address2: data.permanentAddress2,
        pincode: data.permanentPincode,
      };

    const applicantFullName = [
      data.title,
      data.firstName,
      data.lastName,
    ]
      .filter(Boolean)
      .join(" ");

    return {
      isDraft: false,

      personalDetails: {
        basicInfo: {
          title: data.title,
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          mobile: data.mobile,
          alternateMobile: data.alternateMobile,
          gender: data.gender,
          dob: data.dob,
          bloodGroup: data.bloodGroup,
          religion: data.religion,
          nationality: data.nationality,
          category: data.category,
          aadhaar: data.aadhaar,
          pan: data.pan,
        },

        passport: {
          issuingCountry: data.passportCountry,
          number: data.passportNumber,
          validUpto: data.passportValidUpto,
        },

        father: {
          title: data.fatherTitle,
          name: data.fatherName,
          mobile: data.fatherMobile,
          email: data.fatherEmail,
          occupation: data.fatherOccupation,
        },

        mother: {
          title: data.motherTitle,
          name: data.motherName,
          mobile: data.motherMobile,
          email: data.motherEmail,
          occupation: data.motherOccupation,
        },

        guardian: {
          title: data.guardianTitle,
          name: data.guardianName,
          mobile: data.guardianMobile,
          email: data.guardianEmail,
          occupation: data.guardianOccupation,
          relationship: data.guardianRelationship,
          familyIncome: data.familyIncome,
        },

        address: {
          sameAddress: data.sameAddress,
          correspondence: correspondenceAddress,
          permanent: permanentAddress,
        },
      },

      academics: {
        qualification: data.qualification,

        tenth: {
          school: data.tenthSchool,
          board: data.tenthBoard,
          year: data.tenthYear,
          scheme: data.tenthScheme,
          marks: data.tenthMarks,
        },

        twelfth: {
          school: data.twelfthSchool,
          board: data.twelfthBoard,
          year: data.twelfthYear,
          status: data.twelfthStatus,
          scheme: data.twelfthScheme,
          marks: data.twelfthMarks,
        },

        diploma: {
          institute: data.diplomaInstitute,
          board: data.diplomaBoard,
          year: data.diplomaYear,
          status: data.diplomaStatus,
          scheme: data.diplomaScheme,
          marks: data.diplomaMarks,
        },

        graduation: {
          university: data.graduationUniversity,
          degree: data.graduationDegree,
          year: data.graduationYear,
          status: data.graduationStatus,
          scheme: data.graduationScheme,
          marks: data.graduationMarks,
        },
      },

      preferences: {
        program: data.program,
        preference1: data.preference1,
        preference2: data.preference2,
        preference3: data.preference3,
        lateralEntry: data.lateralEntry,
        collegeName: data.collegeName,

        cutoffDetails: {
          maths: data.maths,
          physics: data.physics,
          chemistry: data.chemistry,
          cutoff: data.cutoff,
        },

        entranceGiven: data.entranceGiven,

        entranceExams:
          data.entranceGiven === "Yes" ? exams : [],
      },

      docs: {
        files: {
          aadhaarCard: null,
          tenthMarksheet: null,
          twelfthMarksheet: null,
          diplomaMarksheet: null,
          graduationMarksheet: null,
          entranceScorecard: null,
          experienceCertificates: null,
          passport: null,
        },

        declaration: {
          applicantName:
            data.applicantName.trim() || applicantFullName,

          parentName:
            data.parentName.trim() || data.fatherName,

          date: data.date,
          place: data.place,
          accepted: data.declaration,
        },
      },
    };
  };

  // Submit application
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    if (!data.declaration) {
      Swal.fire({
        icon: "warning",
        title: "Declaration Required",
        text: "Please accept the declaration before submitting.",
        confirmButtonText: "Okay",
        confirmButtonColor: "#861F32",
      });
      return;
    }

    // Validate required documents
    const requiredDocuments = [
      ["aadhaarCard", "Aadhaar Card"],
      ["tenthMarksheet", "Class X Marksheet"],
    ];

    if (data.qualification === "HSC") {
      requiredDocuments.push([
        "twelfthMarksheet",
        "Class XII Marksheet",
      ]);
    }

    if (data.qualification === "Diploma") {
      requiredDocuments.push([
        "diplomaMarksheet",
        "Diploma Marksheet",
      ]);
    }

    if (data.program === "PG") {
      requiredDocuments.push([
        "graduationMarksheet",
        "Graduation Marksheet",
      ]);
    }

    const missingDocument = requiredDocuments.find(
      ([field]) => !files[field]
    );

    if (missingDocument) {
      Swal.fire({
        icon: "warning",
        title: "Document Required!",
        text: `Please upload ${missingDocument[1]}.`,
        confirmButtonText: "Okay",
        confirmButtonColor: "#861F32",
      });
      return;
    }

    try {
      setIsSubmitting(true);

      // Build application payload
      const applicationPayload = buildApplicationPayload();

      // Create multipart FormData
      const formData = new FormData();

      // Append backend's expected top-level fields
      formData.append(
        "personalDetails",
        JSON.stringify(applicationPayload.personalDetails)
      );

      formData.append(
        "academics",
        JSON.stringify(applicationPayload.academics)
      );

      formData.append(
        "preferences",
        JSON.stringify(applicationPayload.preferences)
      );

      formData.append(
        "docs",
        JSON.stringify(applicationPayload.docs)
      );

      formData.append("isDraft", "false");

      // Append original selected files
      Object.entries(files).forEach(([fieldName, file]) => {
        if (file instanceof File) {
          formData.append(fieldName, file);
        }
      });

      console.log("Application payload:", applicationPayload);

      // Debug FormData
      for (const [key, value] of formData.entries()) {
        console.log(
          key,
          value instanceof File ? value.name : value
        );
      }

      // Send to backend
      const response = await api.post(
        "/api/application/save",
        formData
      );
      // Mark application as successfully submitted
    // Store actual backend application details
markSubmitted(
  response.data?.data?.applicationNo,
  response.data?.data?.submittedAt
);

      console.log("Backend response:", response.data);

      Swal.fire({
        icon: "success",
        title: "Application Submitted!",
        text: response.data?.message ||
          "Application submitted successfully!",
        confirmButtonText: "Done",
        confirmButtonColor: "#861F32",
      }).then((result) => {
        if (result.isConfirmed) {
          navigate("/student");
        }
      });
    } catch (error) {
      console.error("Application submission error:", error);

      console.error(
        "Backend error response:",
        error.response?.data
      );

      const errorMessage =
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.message ||
        "Something went wrong while submitting your application.";

      Swal.fire({
        icon: "error",
        title: "Submission Failed!",
        text: `Submission failed: ${errorMessage}`,
        confirmButtonText: "Try Again",
        confirmButtonColor: "#861F32",
      });

    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className={`${styles.page} min-h-screen`}
      style={{ paddingTop: "120px" }}
    >
      <main
        style={{
          maxWidth: "1200px",
          width: "100%",
          marginLeft: "auto",
          marginRight: "auto",
          padding: "16px 24px 24px 24px",
        }}
      >
        <div style={{ marginBottom: "14px" }}>
          <h2 className={styles.applicationTitle}>
            Application Form
          </h2>

          <p
            className="text-[11px] text-gray-600 sm:text-xs"
            style={{ marginTop: "4px" }}
          >
            {/* Complete all the required details to submit your application. */}
          </p>
        </div>

        {/* Progress Stepper */}
        <div style={{ marginBottom: "16px" }}>
          <div
            className="flex items-center justify-between gap-2 overflow-x-auto"
            style={{ paddingBottom: "4px" }}
          >
            {steps.map((item, index) => (
              <div
                key={item}
                className="flex min-w-fit flex-1 items-center"
              >
                <div className="flex items-center gap-1.5">
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${index < step
                      ? "bg-[#E5B900] text-[#A51C30]"
                      : index === step
                        ? "bg-[#A51C30] text-white ring-2 ring-[#E5B900]/40"
                        : "bg-[#E5B900]/20 text-[#A51C30]"
                      }`}
                  >
                    {index < step ? "✓" : index + 1}
                  </div>

                  <div className="hidden sm:block">
                    <p className="whitespace-nowrap text-[15.5px] font-semibold text-gray-800">
                      {item}
                    </p>

                    <p className="text-[11px] text-gray-500">
                      {index < step
                        ? "Completed"
                        : index === step
                          ? "Current Stage"
                          : "Pending"}
                    </p>
                  </div>
                </div>

                {index !== steps.length - 1 && (
                  <div
                    className="h-[3px] min-w-3 flex-1 overflow-hidden rounded-full bg-[#E5B900]/25"
                    style={{
                      marginLeft: "8px",
                      marginRight: "8px",
                    }}
                  >
                    <div
                      className="h-full rounded-full bg-[#A51C30] transition-all duration-500"
                      style={{ width: index < step ? "100%" : "0%" }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="sm:hidden" style={{ marginTop: "8px" }}>
            <p className="text-[15.5px] font-semibold text-[#A51C30]">
              Step {step + 1} of 4: {steps[step]}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {/* STEP 1: PERSONAL DETAILS */}
          {step === 0 && (
            <>
              <StepHeading
                title="Personal Details"
                description="Provide your personal, family and address information."
              />

              <Section title="Basic Information">
                <SelectField
                  label="Title"
                  name="title"
                  value={data.title}
                  onChange={update}
                  options={["Mr.", "Ms.", "Mrs.", "Dr."]}
                />

                <InputField
                  label="First Name"
                  name="firstName"
                  value={data.firstName}
                  onChange={update}
                  required
                  error={errors.firstName}
                />

                <InputField
                  label="Last Name"
                  name="lastName"
                  value={data.lastName}
                  onChange={update}
                />

                <InputField
                  label="Email Address"
                  name="email"
                  type="email"
                  placeholder="name@example.com"
                  value={data.email}
                  onChange={update}
                  required
                  error={errors.email}
                />

                <InputField
                  label="Mobile Number"
                  name="mobile"
                  type="tel"
                  placeholder="10-digit number"
                  value={data.mobile}
                  onChange={update}
                  required
                  error={errors.mobile}
                />

                <InputField
                  label="Alternate Mobile Number"
                  name="alternateMobile"
                  value={data.alternateMobile}
                  onChange={update}
                />

                <SelectField
                  label="Gender"
                  name="gender"
                  value={data.gender}
                  onChange={update}
                  options={["Male", "Female", "Other"]}
                  required
                  error={errors.gender}
                />

                <InputField
                  label="Date of Birth"
                  name="dob"
                  type="date"
                  value={data.dob}
                  onChange={update}
                  required
                  error={errors.dob}
                />

                <SelectField
                  label="Blood Group"
                  name="bloodGroup"
                  value={data.bloodGroup}
                  onChange={update}
                  options={[
                    "A+", "A-", "B+", "B-", "O+", "O-",
                    "AB+", "AB-",
                  ]}
                />

                <InputField
                  label="Religion"
                  name="religion"
                  value={data.religion}
                  onChange={update}
                />

                <InputField
                  label="Nationality"
                  name="nationality"
                  value={data.nationality}
                  onChange={update}
                />

                <SelectField
                  label="Category"
                  name="category"
                  value={data.category}
                  onChange={update}
                  options={[
                    "General", "BC", "MBC", "OBC",
                    "SC", "ST", "Other",
                  ]}
                />

                <InputField
                  label="Aadhaar Number"
                  name="aadhaar"
                  value={data.aadhaar}
                  onChange={update}
                  placeholder="12-digit number"
                />
              </Section>

              <Section title="Passport Details">
                <InputField
                  label="Passport Issuing Country"
                  name="passportCountry"
                  value={data.passportCountry}
                  onChange={update}
                />

                <InputField
                  label="Passport Number"
                  name="passportNumber"
                  value={data.passportNumber}
                  onChange={update}
                />

                <InputField
                  label="Passport Valid Upto"
                  name="passportValidUpto"
                  type="date"
                  value={data.passportValidUpto}
                  onChange={update}
                />
              </Section>

              <Section title="Father's Details">
                <SelectField
                  label="Father's Title"
                  name="fatherTitle"
                  value={data.fatherTitle}
                  onChange={update}
                  options={["Mr.", "Dr."]}
                />

                <InputField
                  label="Father's Name"
                  name="fatherName"
                  value={data.fatherName}
                  onChange={update}
                />

                <InputField
                  label="Father's Mobile Number"
                  name="fatherMobile"
                  value={data.fatherMobile}
                  onChange={update}
                />

                <InputField
                  label="Father's Email Address"
                  name="fatherEmail"
                  value={data.fatherEmail}
                  onChange={update}
                  type="email"
                />

                <InputField
                  label="Father's Occupation"
                  name="fatherOccupation"
                  value={data.fatherOccupation}
                  onChange={update}
                />
              </Section>

              <Section title="Mother's Details">
                <SelectField
                  label="Mother's Title"
                  name="motherTitle"
                  value={data.motherTitle}
                  onChange={update}
                  options={["Mrs.", "Ms.", "Dr."]}
                />

                <InputField
                  label="Mother's Name"
                  name="motherName"
                  value={data.motherName}
                  onChange={update}
                />

                <InputField
                  label="Mother's Mobile Number"
                  name="motherMobile"
                  value={data.motherMobile}
                  onChange={update}
                />

                <InputField
                  label="Mother's Email Address"
                  name="motherEmail"
                  value={data.motherEmail}
                  onChange={update}
                  type="email"
                />

                <InputField
                  label="Mother's Occupation"
                  name="motherOccupation"
                  value={data.motherOccupation}
                  onChange={update}
                />
              </Section>

              <Section title="Guardian's Details">
                <SelectField
                  label="Guardian's Title"
                  name="guardianTitle"
                  value={data.guardianTitle}
                  onChange={update}
                  options={["Mr.", "Mrs.", "Ms.", "Dr."]}
                />

                <InputField
                  label="Guardian's Name"
                  name="guardianName"
                  value={data.guardianName}
                  onChange={update}
                />

                <InputField
                  label="Guardian's Mobile Number"
                  name="guardianMobile"
                  value={data.guardianMobile}
                  onChange={update}
                />

                <InputField
                  label="Guardian's Email Address"
                  name="guardianEmail"
                  value={data.guardianEmail}
                  onChange={update}
                  type="email"
                />

                <InputField
                  label="Guardian's Occupation"
                  name="guardianOccupation"
                  value={data.guardianOccupation}
                  onChange={update}
                />

                <InputField
                  label="Relationship with Student"
                  name="guardianRelationship"
                  value={data.guardianRelationship}
                  onChange={update}
                />

                <SelectField
                  label="Family Annual Income"
                  name="familyIncome"
                  value={data.familyIncome}
                  onChange={update}
                  options={[
                    "Below 1 Lakh",
                    "0-3 Lakh",
                    "3-5 Lakh",
                    "5-10 Lakh",
                    "Above 10 Lakh",
                  ]}
                />
              </Section>

              <Section title="Address for Correspondence">
                <InputField
                  label="Address Line 1"
                  name="address1"
                  value={data.address1}
                  onChange={update}
                  wide
                />

                <InputField
                  label="Address Line 2"
                  name="address2"
                  value={data.address2}
                  onChange={update}
                  wide
                />

                <InputField
                  label="City"
                  name="city"
                  value={data.city}
                  onChange={update}
                />

                <InputField
                  label="District"
                  name="district"
                  value={data.district}
                  onChange={update}
                />

                <InputField
                  label="State"
                  name="state"
                  value={data.state}
                  onChange={update}
                />

                <InputField
                  label="Country"
                  name="country"
                  value={data.country}
                  onChange={update}
                />

                <InputField
                  label="Pincode"
                  name="pincode"
                  value={data.pincode}
                  onChange={update}
                />

                <label className={`${styles.check} ${styles.full}`}>
                  <input
                    type="checkbox"
                    name="sameAddress"
                    checked={data.sameAddress}
                    onChange={(e) => {
                      const checked = e.target.checked;

                      setData((prev) => ({
                        ...prev,
                        sameAddress: checked,
                        ...(checked
                          ? {
                            permanentCountry: prev.country,
                            permanentState: prev.state,
                            permanentDistrict: prev.district,
                            permanentCity: prev.city,
                            permanentAddress1: prev.address1,
                            permanentAddress2: prev.address2,
                            permanentPincode: prev.pincode,
                          }
                          : {}),
                      }));
                    }}
                  />

                  Permanent address is same as correspondence address
                </label>
              </Section>

              {!data.sameAddress && (
                <Section title="Permanent Address">
                  <InputField
                    label="Address Line 1"
                    name="permanentAddress1"
                    value={data.permanentAddress1}
                    onChange={update}
                    wide
                  />

                  <InputField
                    label="Address Line 2"
                    name="permanentAddress2"
                    value={data.permanentAddress2}
                    onChange={update}
                    wide
                  />

                  <InputField
                    label="City"
                    name="permanentCity"
                    value={data.permanentCity}
                    onChange={update}
                  />

                  <InputField
                    label="District"
                    name="permanentDistrict"
                    value={data.permanentDistrict}
                    onChange={update}
                  />

                  <InputField
                    label="State"
                    name="permanentState"
                    value={data.permanentState}
                    onChange={update}
                  />

                  <InputField
                    label="Country"
                    name="permanentCountry"
                    value={data.permanentCountry}
                    onChange={update}
                  />

                  <InputField
                    label="Pincode"
                    name="permanentPincode"
                    value={data.permanentPincode}
                    onChange={update}
                  />
                </Section>
              )}
            </>
          )}

          {/* STEP 2: ACADEMICS */}
          {step === 1 && (
            <>
              <StepHeading
                title="Academic Details"
                description="Enter your educational qualification details."
              />

              <Section title="Class X / SSC Details">
                <InputField
                  label="School Name"
                  name="tenthSchool"
                  value={data.tenthSchool}
                  onChange={update}
                  required
                  error={errors.tenthSchool}
                />

                <SelectField
                  label="Board"
                  name="tenthBoard"
                  value={data.tenthBoard}
                  onChange={update}
                  options={[
                    "Tamil Nadu Board of Secondary Education",
                    "CBSE",
                    "ICSE",
                    "Other",
                  ]}
                  required
                  error={errors.tenthBoard}
                />

                <InputField
                  label="Year of Passing"
                  name="tenthYear"
                  value={data.tenthYear}
                  onChange={update}
                  required
                  error={errors.tenthYear}
                />

                <SelectField
                  label="Marking Scheme"
                  name="tenthScheme"
                  value={data.tenthScheme}
                  onChange={update}
                  options={["Percentage", "CGPA"]}
                />

                <InputField
                  label="Percentage / CGPA"
                  name="tenthMarks"
                  value={data.tenthMarks}
                  onChange={update}
                  required
                  error={errors.tenthMarks}
                />
              </Section>

              <Section
                title="Qualification After Class X"
                description="Select the qualification you pursued after completing Class X."
              >
                <SelectField
                  label="Qualification"
                  name="qualification"
                  value={data.qualification}
                  onChange={update}
                  options={["HSC", "Diploma"]}
                />
              </Section>

              {data.qualification === "HSC" && (
                <Section title="Class XII / HSC Details">
                  <InputField
                    label="School Name"
                    name="twelfthSchool"
                    value={data.twelfthSchool}
                    onChange={update}
                    required
                    error={errors.twelfthSchool}
                  />

                  <SelectField
                    label="Board"
                    name="twelfthBoard"
                    value={data.twelfthBoard}
                    onChange={update}
                    options={[
                      "Tamil Nadu Board of Higher Secondary Education",
                      "CBSE",
                      "ICSE",
                      "Other",
                    ]}
                  />

                  <InputField
                    label="Year of Passing"
                    name="twelfthYear"
                    value={data.twelfthYear}
                    onChange={update}
                  />

                  <SelectField
                    label="Result Status"
                    name="twelfthStatus"
                    value={data.twelfthStatus}
                    onChange={update}
                    options={["Passed", "Awaited"]}
                  />

                  <SelectField
                    label="Marking Scheme"
                    name="twelfthScheme"
                    value={data.twelfthScheme}
                    onChange={update}
                    options={["Percentage", "CGPA"]}
                  />

                  <InputField
                    label="Percentage / CGPA"
                    name="twelfthMarks"
                    value={data.twelfthMarks}
                    onChange={update}
                  />
                </Section>
              )}

              {data.qualification === "Diploma" && (
                <Section title="Diploma Details">
                  <InputField
                    label="Institute Name"
                    name="diplomaInstitute"
                    value={data.diplomaInstitute}
                    onChange={update}
                    required
                    error={errors.diplomaInstitute}
                  />

                  <InputField
                    label="Board / University"
                    name="diplomaBoard"
                    value={data.diplomaBoard}
                    onChange={update}
                  />

                  <InputField
                    label="Year of Passing"
                    name="diplomaYear"
                    value={data.diplomaYear}
                    onChange={update}
                  />

                  <SelectField
                    label="Result Status"
                    name="diplomaStatus"
                    value={data.diplomaStatus}
                    onChange={update}
                    options={["Passed", "Awaited"]}
                  />

                  <SelectField
                    label="Marking Scheme"
                    name="diplomaScheme"
                    value={data.diplomaScheme}
                    onChange={update}
                    options={["Percentage", "CGPA"]}
                  />

                  <InputField
                    label="Percentage / CGPA"
                    name="diplomaMarks"
                    value={data.diplomaMarks}
                    onChange={update}
                  />
                </Section>
              )}

              <Section title="Graduation Details (If Applicable)">
                <InputField
                  label="University Name"
                  name="graduationUniversity"
                  value={data.graduationUniversity}
                  onChange={update}
                />

                <InputField
                  label="Name of Degree"
                  name="graduationDegree"
                  value={data.graduationDegree}
                  onChange={update}
                />

                <InputField
                  label="Year of Passing"
                  name="graduationYear"
                  value={data.graduationYear}
                  onChange={update}
                />

                <SelectField
                  label="Result Status"
                  name="graduationStatus"
                  value={data.graduationStatus}
                  onChange={update}
                  options={["Passed", "Awaited", "Pursuing"]}
                />

                <SelectField
                  label="Marking Scheme"
                  name="graduationScheme"
                  value={data.graduationScheme}
                  onChange={update}
                  options={["Percentage", "CGPA"]}
                />

                <InputField
                  label="Percentage / CGPA"
                  name="graduationMarks"
                  value={data.graduationMarks}
                  onChange={update}
                />
              </Section>
            </>
          )}

          {/* STEP 3: PREFERENCES */}
          {step === 2 && (
            <>
              <StepHeading
                title="Course Preferences"
                description="Select your preferred program and entrance examination details."
              />

              <Section title="Program Details">
                <SelectField
                  label="Program"
                  name="program"
                  value={data.program}
                  onChange={update}
                  options={["UG", "PG"]}
                />

                <SelectField
                  label="Course Preference 1"
                  name="preference1"
                  value={data.preference1}
                  onChange={update}
                  options={courseOptions}
                  required
                  error={errors.preference1}
                />

                <SelectField
                  label="Course Preference 2"
                  name="preference2"
                  value={data.preference2}
                  onChange={update}
                  options={["None", ...courseOptions]}
                />

                <SelectField
                  label="Course Preference 3"
                  name="preference3"
                  value={data.preference3}
                  onChange={update}
                  options={["None", ...courseOptions]}
                />

                <SelectField
                  label="Have you appeared for Lateral Entry?"
                  name="lateralEntry"
                  value={data.lateralEntry}
                  onChange={update}
                  options={["Yes", "No"]}
                />

                <InputField
                  label="College Name"
                  name="collegeName"
                  value={data.collegeName}
                  onChange={update}
                />
              </Section>

              {data.lateralEntry === "No" && (
                <Section title="Cutoff Mark Details" columns={4}>
                  <InputField
                    label="Mathematics"
                    name="maths"
                    value={data.maths}
                    onChange={update}
                  />

                  <InputField
                    label="Physics"
                    name="physics"
                    value={data.physics}
                    onChange={update}
                  />

                  <InputField
                    label="Chemistry"
                    name="chemistry"
                    value={data.chemistry}
                    onChange={update}
                  />

                  <InputField
                    label="Cutoff Mark"
                    name="cutoff"
                    value={data.cutoff}
                    onChange={update}
                  />
                </Section>
              )}

              {data.lateralEntry === "Yes" && (
                <Section title="Diploma Eligibility" columns={2}>
                  <InputField
                    label="Diploma Percentage / CGPA"
                    name="diplomaMarks"
                    value={data.diplomaMarks}
                    onChange={update}
                  />

                  <InputField
                    label="Diploma Board / University"
                    name="diplomaBoard"
                    value={data.diplomaBoard}
                    onChange={update}
                  />
                </Section>
              )}

              <Section title="Entrance Examination Details">
                <SelectField
                  label="Have you given any Entrance Exam?"
                  name="entranceGiven"
                  value={data.entranceGiven}
                  onChange={update}
                  options={["Yes", "No"]}
                />
              </Section>

              {data.entranceGiven === "Yes" &&
                exams.map((exam, index) => (
                  <Section
                    key={index}
                    title={`Entrance Examination ${index + 1}`}
                    columns={2}
                    action={
                      index === 0 && exams.length < 3 ? (
                        <button
                          type="button"
                          onClick={addExam}
                          className={`${styles.button} ${styles.small}`}
                        >
                          + Add Examination
                        </button>
                      ) : null
                    }
                  >
                    {[
                      ["name", "Name of Examination"],
                      ["year", "Year of Passing"],
                      ["percentile", "Percentile Obtained"],
                      ["rank", "Rank Obtained"],
                    ].map(([field, label]) => (
                      <InputField
                        key={field}
                        label={label}
                        name={`exam-${index}-${field}`}
                        value={exam[field]}
                        onChange={(e) =>
                          updateExam(index, field, e.target.value)
                        }
                      />
                    ))}
                  </Section>
                ))}
            </>
          )}

          {/* STEP 4: DOCUMENTS */}
          {step === 3 && (
            <>
              <StepHeading
                title="Document Vault and Declaration"
                description="Upload the required documents and complete your application."
              />

              <Section title="Upload Documents" columns={2}>
                <UploadField
                  label="Aadhaar Card"
                  name="aadhaarCard"
                  file={files.aadhaarCard}
                  onChange={updateFile}
                  required
                />

                <UploadField
                  label="Class X / SSC Marksheet"
                  name="tenthMarksheet"
                  file={files.tenthMarksheet}
                  onChange={updateFile}
                  required
                />

                {data.qualification === "HSC" && (
                  <UploadField
                    label="Class XII / HSC Marksheet"
                    name="twelfthMarksheet"
                    file={files.twelfthMarksheet}
                    onChange={updateFile}
                    required
                  />
                )}

                {data.qualification === "Diploma" && (
                  <UploadField
                    label="Diploma Marksheet"
                    name="diplomaMarksheet"
                    file={files.diplomaMarksheet}
                    onChange={updateFile}
                    required
                  />
                )}

                {data.program === "PG" && (
                  <UploadField
                    label="Graduation Marksheet"
                    name="graduationMarksheet"
                    file={files.graduationMarksheet}
                    onChange={updateFile}
                    required
                  />
                )}

                {data.program === "PG" && (
                  <UploadField
                    label="Work Experience Certificates"
                    name="experienceCertificates"
                    file={files.experienceCertificates}
                    onChange={updateFile}
                  />
                )}

                {data.entranceGiven === "Yes" && (
                  <UploadField
                    label="Entrance Examination Scorecard"
                    name="entranceScorecard"
                    file={files.entranceScorecard}
                    onChange={updateFile}
                  />
                )}
              </Section>

              <Section title="Declaration Details">
                <p className={`${styles.note} ${styles.full}`}>
                  I hereby declare that the above information is true and
                  complete to the best of my knowledge. I am aware that if
                  any information herein is found to be incorrect or
                  incomplete at any stage of the admission process, my
                  application form will be rejected and my claim for this
                  admission will be forfeited.
                </p>

                <label className={`${styles.check} ${styles.full}`}>
                  <input
                    type="checkbox"
                    name="declaration"
                    checked={data.declaration}
                    onChange={update}
                  />

                  I agree to the above declaration and confirm that all
                  the information provided is correct.
                </label>
              </Section>
            </>
          )}

          {/* Navigation Buttons */}
          <div className={styles.actions}>
            <button
              type="button"
              onClick={previousStep}
              disabled={step === 0 || isSubmitting}
              className={styles.button}
            >
              ← Previous
            </button>

            {step < 3 ? (
              <button
                key="next"
                type="button"
                onClick={nextStep}
                className={`${styles.button} ${styles.primary}`}
              >
                Save & Continue →
              </button>
            ) : (
              <button
                key="submit"
                type="submit"
                disabled={isSubmitting}
                className={`${styles.button} ${styles.primary}`}
              >
                {isSubmitting
                  ? "Submitting..."
                  : "Submit Application →"}
              </button>
            )}
          </div>
        </form>
      </main>
    </div>
  );
}

export default App;
