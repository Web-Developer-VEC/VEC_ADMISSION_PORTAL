
import { useEffect, useMemo, useState } from "react";
import { getApplications } from "../../services/applicationService";
import "./ApplicationManager.css";

// --------------------------------------
// Helpers: support backend and mock data
// --------------------------------------

const getPersonalDetails = (app) => app?.personalDetails || {};

const getBasicInfo = (app) => {
  const personal = getPersonalDetails(app);
  return personal.basicInfo || personal;
};

const getApplicantName = (app) => {
  const info = getBasicInfo(app);

  return [
    info.title,
    info.firstName,
    info.lastName
  ].filter(Boolean).join(" ") || "Unnamed Applicant";
};

const getEmail = (app) => getBasicInfo(app).email || "-";
const getMobile = (app) => getBasicInfo(app).mobile || "-";

const getApplicationOwner = (app) => {
  const owner = app?.statusUpdatedBy;

  if (owner && typeof owner === "object") {
    return owner.email || owner.name || "Not assigned";
  }

  return owner ? String(owner) : "Not assigned";
};

const getApplicationId = (app) =>
  String(app?._id || app?.id || app?.applicationNo || "");

const getStatus = (app) => {
  const status = String(app?.status || app?.formStatus || "")
    .toLowerCase()
    .trim();

  return ["completed", "complete", "submitted"].includes(status)
    ? "Complete"
    : "Incomplete";
};

const getCourse = (app) => {
  const preferences = app?.preferences;

  if (typeof preferences === "string") return preferences;

  return (
    preferences?.preference1 ||
    preferences?.coursePreference1 ||
    preferences?.course1 ||
    preferences?.firstPreference ||
    preferences?.course ||
    preferences?.program ||
    "Not specified"
  );
};

const getDate = (app) =>
  app?.registrationDate ||
  app?.submittedAt ||
  app?.createdAt ||
  app?.updatedAt;

const formatDate = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const formatValue = (value) => {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  if (Array.isArray(value)) {
    return value.length ? value.map(formatValue).join(", ") : "-";
  }

  if (typeof value === "object") {
    return Object.entries(value)
      .filter(([, val]) => val !== null && val !== undefined && val !== "")
      .map(([key, val]) => `${key}: ${formatValue(val)}`)
      .join(", ") || "-";
  }

  return String(value);
};

// --------------------------------------
// Reusable details components
// --------------------------------------

const DetailField = ({ label, value }) => (
  <div className="am-detail-field">
    <span>{label}</span>
    <strong>{formatValue(value)}</strong>
  </div>
);

const DetailSection = ({ title, children }) => (
  <section className="am-detail-section">
    <h3>{title}</h3>
    <div className="am-detail-grid">{children}</div>
  </section>
);

const ApplicationDetails = ({ application, onClose }) => {
  if (!application) return null;

  const personal = getPersonalDetails(application);
  const basic = personal.basicInfo || {};
  const parentDetails = personal.parentDetails || {};
  const address = personal.address || {};
  const correspondence = address.correspondence || {};
  const permanent = address.permanent || {};
  const academics = application.academics || {};
  const tenth = academics.tenth || {};
  const twelfth = academics.twelfth || {};
  const diploma = academics.diploma || {};
  const graduation = academics.graduation || {};
  const preferences = application.preferences || {};
  const entranceExam = academics.entranceExam || {};
  const documents = application.docs?.files || {};
  const declaration = application.docs?.declaration || {};

  const documentNames = {
    aadhaarCard: "Aadhaar Card",
    tenthMarksheet: "Class X Marksheet",
    twelfthMarksheet: "Class XII Marksheet",
    diplomaMarksheet: "Diploma Marksheet",
    graduationMarksheet: "Graduation Marksheet",
    entranceScorecard: "Entrance Scorecard",
    experienceCertificates: "Experience Certificates",
    passport: "Passport",
  };

  const renderDocument = (key, label) => {
    const fileValue = documents[key];
    const uploaded = Boolean(fileValue);

    return (
      <div className="am-document-item" key={key}>
        <span>{label}</span>
        {uploaded && typeof fileValue === "string" &&
        /^https?:\/\//i.test(fileValue) ? (
          <a
            className="am-document-uploaded"
            href={fileValue}
            target="_blank"
            rel="noreferrer"
          >
            View Document
          </a>
        ) : (
          <strong
            className={
              uploaded ? "am-document-uploaded" : "am-document-missing"
            }
          >
            {uploaded ? "Uploaded" : "Not uploaded"}
          </strong>
        )}
      </div>
    );
  };

  return (
    <div className="am-drawer-overlay" onClick={onClose}>
      <aside
        className="am-details-drawer"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="am-drawer-header">
          <div>
            <span className="am-drawer-eyebrow">APPLICATION DETAILS</span>
            <h2>{getApplicantName(application)}</h2>
            <p>{application.applicationNo || "Application"}</p>
          </div>

          <button
            className="am-drawer-close"
            type="button"
            onClick={onClose}
            aria-label="Close details"
          >
            ×
          </button>
        </div>

        <div className="am-drawer-body">
          <div className="am-detail-status">
            <div>
              <span>Form Status</span>
              <strong>{getStatus(application)}</strong>
            </div>
            <div>
              <span>Registration Date</span>
              <strong>{formatDate(getDate(application))}</strong>
            </div>
          </div>

          <DetailSection title="Personal Information">
            <DetailField label="Title" value={basic.title} />
            <DetailField label="First Name" value={basic.firstName} />
            <DetailField label="Last Name" value={basic.lastName} />
            <DetailField label="Email" value={basic.email} />
            <DetailField label="Mobile" value={basic.mobile} />
            <DetailField label="Alternate Mobile" value={basic.alternateMobile} />
            <DetailField label="Gender" value={basic.gender} />
            <DetailField label="Date of Birth" value={basic.dob} />
            <DetailField label="Blood Group" value={basic.bloodGroup} />
            <DetailField label="Religion" value={basic.religion} />
            <DetailField label="Nationality" value={basic.nationality} />
            <DetailField label="Category" value={basic.category} />
            <DetailField label="Aadhaar Number" value={basic.aadhaar} />
            <DetailField label="PAN" value={basic.pan} />
          </DetailSection>

          <DetailSection title="Parent Details">
            <DetailField label="Father's Name" value={parentDetails.fatherName} />
            <DetailField label="Father's Mobile" value={parentDetails.fatherMobile} />
            <DetailField label="Mother's Name" value={parentDetails.motherName} />
            <DetailField label="Mother's Mobile" value={parentDetails.motherMobile} />
          </DetailSection>

          <DetailSection title="Correspondence Address">
            <DetailField label="Country" value={correspondence.country} />
            <DetailField label="State" value={correspondence.state} />
            <DetailField label="District" value={correspondence.district} />
            <DetailField label="City" value={correspondence.city} />
            <DetailField label="Address Line 1" value={correspondence.line1} />
            <DetailField label="Address Line 2" value={correspondence.line2} />
            <DetailField label="Pincode" value={correspondence.pincode} />
          </DetailSection>

          <DetailSection title="Permanent Address">
            <DetailField label="Same as Correspondence" value={address.sameAddress} />
            <DetailField label="Country" value={permanent.country} />
            <DetailField label="State" value={permanent.state} />
            <DetailField label="District" value={permanent.district} />
            <DetailField label="City" value={permanent.city} />
            <DetailField label="Address Line 1" value={permanent.line1} />
            <DetailField label="Address Line 2" value={permanent.line2} />
            <DetailField label="Pincode" value={permanent.pincode} />
          </DetailSection>

          <DetailSection title="Academic Overview">
            <DetailField label="Qualification" value={academics.qualification} />
          </DetailSection>

          <DetailSection title="Class X Academic Details">
            <DetailField label="School" value={tenth.schoolName} />
            <DetailField label="Board" value={tenth.board} />
            <DetailField label="Year" value={tenth.yearOfPassing} />
            <DetailField label="Mark Scheme" value={tenth.scheme} />
            <DetailField label="Marks / Percentage" value={tenth.percentage} />
          </DetailSection>

          <DetailSection title="Class XII Academic Details">
            <DetailField label="School" value={twelfth.schoolName} />
            <DetailField label="Board" value={twelfth.board} />
            <DetailField label="Year" value={twelfth.yearOfPassing} />
            <DetailField label="Status" value={twelfth.stream} />
            <DetailField label="Mark Scheme" value={twelfth.scheme} />
            <DetailField label="Marks / Percentage" value={twelfth.percentage} />
          </DetailSection>

          <DetailSection title="Diploma Details">
            <DetailField label="Institute" value={diploma.institute} />
            <DetailField label="Board" value={diploma.board} />
            <DetailField label="Year" value={diploma.year} />
            <DetailField label="Status" value={diploma.status} />
            <DetailField label="Mark Scheme" value={diploma.scheme} />
            <DetailField label="Marks / Percentage" value={diploma.marks} />
          </DetailSection>

          <DetailSection title="Graduation Details">
            <DetailField label="University" value={graduation.university} />
            <DetailField label="Degree" value={graduation.degree} />
            <DetailField label="Year" value={graduation.year} />
            <DetailField label="Status" value={graduation.status} />
            <DetailField label="Mark Scheme" value={graduation.scheme} />
            <DetailField label="Marks / Percentage" value={graduation.marks} />
          </DetailSection>

          <DetailSection title="Course Preferences">
            <DetailField label="Program" value={preferences.program} />
            <DetailField label="First Preference" value={preferences.firstChoice} />
            <DetailField label="Second Preference" value={preferences.secondChoice} />
            <DetailField label="Hostel Required" value={preferences.hostelRequired} />
            <DetailField label="Transport Required" value={preferences.transportRequired} />
          </DetailSection>

          <DetailSection title="Entrance Examination Details">
            <DetailField label="Exam Name" value={entranceExam.examName} />
            <DetailField label="Score" value={entranceExam.score} />
            <DetailField label="Year" value={entranceExam.year} />
          </DetailSection>

          <DetailSection title="Uploaded Documents">
            {Object.entries(documentNames).map(([key, label]) =>
              renderDocument(key, label)
            )}
          </DetailSection>

          <DetailSection title="Declaration">
            <DetailField label="Applicant Name" value={declaration.applicantName} />
            <DetailField label="Parent Name" value={declaration.parentName} />
            <DetailField label="Date" value={declaration.date} />
            <DetailField label="Place" value={declaration.place} />
            <DetailField label="Accepted" value={declaration.accepted} />
          </DetailSection>

          <DetailSection title="Application Tracking">
            <DetailField label="Application Number" value={application.applicationNo} />
            <DetailField label="Application Status" value={application.status} />
            <DetailField
              label="Status Updated By"
              value={application.statusUpdatedBy?.email || application.statusUpdatedBy?.role}
            />
            <DetailField label="Created At" value={formatDate(application.createdAt)} />
            <DetailField label="Last Updated" value={formatDate(application.updatedAt)} />
          </DetailSection>
        </div>

        <div className="am-drawer-footer">
          <button type="button" onClick={onClose}>Close</button>
        </div>
      </aside>
    </div>
  );
};

// --------------------------------------
// Main Application Manager
// --------------------------------------

const ApplicationManager = () => {
  const [applications, setApplications] = useState([]);
  const [courseFilter, setCourseFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [ownerFilter, setOwnerFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [showInfo, setShowInfo] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedRows, setSelectedRows] = useState([]);
  const [selectedApplication, setSelectedApplication] = useState(null);

  const [sortConfig, setSortConfig] = useState({
    key: "date",
    direction: "desc"
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(8);
  const courseOptions = useMemo(() => {
    return [
      ...new Set(
        applications
          .map((app) => getCourse(app))
          .filter((course) => course && course !== "Not specified")
      ),
    ].sort();
  }, [applications]);

  const ownerOptions = useMemo(() => {
    return [
      ...new Set(
        applications
          .map((app) => getApplicationOwner(app))
          .filter((owner) => owner && owner !== "Not assigned")
      ),
    ].sort((a, b) => a.localeCompare(b));
  }, [applications]);

  useEffect(() => {
    const loadApplications = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getApplications();

        setApplications(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(
          "Application loading error:",
          err.response?.data || err.message
        );

        setError(
          err.response?.data?.error ||
          "Unable to load applications. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    loadApplications();
  }, []);

  const exportSelectedCSV = () => {
    const selectedApplications = applications.filter((app) =>
      selectedRows.includes(getApplicationId(app))
    );

    if (selectedApplications.length === 0) {
      alert("No matching applications found.");
      return;
    }

    const headers = [
      "Registered Name",
      "Application Number",
      "Registered Email",
      "Registered Mobile",
      "Form Status",
      "Course Preference",
      "Registration Date",
    ];

    const rows = selectedApplications.map((app) => [
      getApplicantName(app),
      app.applicationNo || "",
      getEmail(app),
      getMobile(app),
      getStatus(app),
      getCourse(app),
      formatDate(getDate(app)),
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "selected-applications.csv";

    document.body.appendChild(link);
    link.click();

    setTimeout(() => {
      window.URL.revokeObjectURL(url);
      link.remove();
    }, 1000);
  };

  // Close details drawer using Escape
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedApplication(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);



  const filteredApplications = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    const result = applications.filter((app) => {
      const matchesSearch =
        !searchValue ||
        getApplicantName(app).toLowerCase().includes(searchValue) ||
        String(app.applicationNo || "").toLowerCase().includes(searchValue) ||
        getEmail(app).toLowerCase().includes(searchValue) ||
        getMobile(app).toLowerCase().includes(searchValue);

      const matchesCourse =
        !courseFilter || getCourse(app) === courseFilter;

      const matchesStatus =
        !statusFilter || getStatus(app) === statusFilter;

      const matchesOwner =
        !ownerFilter || getApplicationOwner(app) === ownerFilter;

      return matchesSearch && matchesCourse && matchesStatus && matchesOwner;
    });

    result.sort((a, b) => {
      let first = "";
      let second = "";

      switch (sortConfig.key) {
        case "name":
          first = getApplicantName(a);
          second = getApplicantName(b);
          break;
        case "applicationNo":
          first = a.applicationNo || "";
          second = b.applicationNo || "";
          break;
        case "email":
          first = getEmail(a);
          second = getEmail(b);
          break;
        case "mobile":
          first = getMobile(a);
          second = getMobile(b);
          break;
        case "status":
          first = getStatus(a);
          second = getStatus(b);
          break;
        default:
          first = getDate(a) || "";
          second = getDate(b) || "";
      }

      const comparison = String(first).localeCompare(
        String(second),
        undefined,
        { numeric: true, sensitivity: "base" }
      );

      return sortConfig.direction === "asc" ? comparison : -comparison;
    });

    return result;
  }, [applications, search, courseFilter, statusFilter, ownerFilter, sortConfig]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredApplications.length / rowsPerPage)
  );

  const paginatedApplications = filteredApplications.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const updateSort = (key) => {
    setSortConfig((previous) => ({
      key,
      direction:
        previous.key === key && previous.direction === "asc"
          ? "desc"
          : "asc"
    }));
  };



  const toggleRow = (id) => {
    const selectedId = String(id);

    setSelectedRows((previous) =>
      previous.includes(selectedId)
        ? previous.filter((item) => item !== selectedId)
        : [...previous, selectedId]
    );
  };

  const toggleAllRows = () => {
    const visibleIds = paginatedApplications.map(getApplicationId);

    const allSelected =
      visibleIds.length > 0 &&
      visibleIds.every((id) => selectedRows.includes(id));

    setSelectedRows((previous) =>
      allSelected
        ? previous.filter((id) => !visibleIds.includes(id))
        : [...new Set([...previous, ...visibleIds])]
    );
  };

  const exportCSV = () => {
    const headers = [
      "Registered Name",
      "Application Number",
      "Registered Email",
      "Registered Mobile",
      "Form Status",
      "Course Preference",
      "Registration Date"
    ];

    const rows = filteredApplications.map((app) => [
      getApplicantName(app),
      app.applicationNo || "",
      getEmail(app),
      getMobile(app),
      getStatus(app),
      getCourse(app),
      formatDate(getDate(app))
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((value) =>
          `"${String(value).replace(/"/g, '""')}"`
        ).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "application-records.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const renderSort = (label, key) => (
    <button
      type="button"
      className="am-sort-button"
      onClick={() => updateSort(key)}
    >
      {label}
      <span>
        {sortConfig.key === key
          ? sortConfig.direction === "asc" ? "↑" : "↓"
          : "↕"}
      </span>
    </button>
  );

  const renderStatus = (app) => (
    <span
      className={`am-status ${getStatus(app) === "Complete"
        ? "is-complete"
        : "is-incomplete"
        }`}
    >
      {getStatus(app)}
    </span>
  );

  return (
    <main className="application-manager">

      <div className="am-heading">
        <div>
          <div className="am-title-wrapper">
            <h1>Application Manager</h1>

            <div className="am-info-container">
              <button
                type="button"
                className="am-info"
                title="About Application Manager"
                aria-label="About Application Manager"
                onClick={() => setShowInfo((previous) => !previous)}
              >
                !
              </button>

              {showInfo && (
                <>
                  <div
                    className="am-info-backdrop"
                    onClick={() => setShowInfo(false)}
                  />

                  <div className="am-info-popover">
                    <div className="am-info-popover-header">
                      <h3>About Application Manager</h3>
                      <button
                        type="button"
                        onClick={() => setShowInfo(false)}
                        aria-label="Close information"
                      >
                        ×
                      </button>
                    </div>

                    <p>
                      Application Manager helps administrators monitor,
                      review and manage student applications.
                    </p>

                    <div className="am-info-item">
                      <span className="am-info-dot complete-dot" />
                      <div>
                        <strong>Complete</strong>
                        <p>The application has been submitted or completed.</p>
                      </div>
                    </div>

                    <div className="am-info-item">
                      <span className="am-info-dot incomplete-dot" />
                      <div>
                        <strong>Incomplete</strong>
                        <p>The application is not yet fully completed.</p>
                      </div>
                    </div>

                    <div className="am-info-item">
                      <span className="am-info-dot details-dot" />
                      <div>
                        <strong>View Details</strong>
                        <p>
                          Click the three-dot action beside an applicant
                          to view their application information.
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
          <p className="am-subtitle">
            Manage and review student applications
          </p>
        </div>

        <button
          className="am-export-button"
          onClick={exportCSV}
          type="button"
        >
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 16V3" />
            <path d="m7 8 5-5 5 5" />
            <path d="M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
          </svg>
          Export
        </button>
      </div>

      {/* Search and additional filters */}
      <section className="am-filter-card">
        <div className="am-filter-controls">
          <div className="am-quick-search">
            <span className="am-search-icon">⌕</span>
            <input
              type="search"
              placeholder="Search name, application number, email or mobile..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <div className="am-filter-group">
            <label htmlFor="courseFilter">Course Preference</label>
            <select
              id="courseFilter"
              value={courseFilter}
              onChange={(e) => {
                setCourseFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="">All Courses</option>
              {courseOptions.map((course) => (
                <option key={course} value={course}>
                  {course}
                </option>
              ))}
            </select>
          </div>

          <div className="am-filter-group">
            <label htmlFor="statusFilter">Form Status</label>
            <select
              id="statusFilter"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="">All Statuses</option>
              <option value="Complete">Complete</option>
              <option value="Incomplete">Incomplete</option>
            </select>
          </div>

          <div className="am-filter-group">
            <label htmlFor="ownerFilter">Status Updated By</label>
            <select
              id="ownerFilter"
              value={ownerFilter}
              onChange={(e) => {
                setOwnerFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="">All Status Updaters</option>
              {ownerOptions.map((owner) => (
                <option key={owner} value={owner}>
                  {owner}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="am-clear-filters"
            onClick={() => {
              setSearch("");
              setCourseFilter("");
              setStatusFilter("");
              setOwnerFilter("");
              setCurrentPage(1);
            }}
          >
            Clear Filters
          </button>
        </div>
      </section>
      {selectedRows.length > 0 && (
        <div className="am-selection-toolbar">
          <div>
            <strong>{selectedRows.length}</strong>
            <span> application(s) selected</span>
          </div>

          <div className="am-selection-actions">
            <button
              type="button"
              className="am-selection-export"
              onClick={exportSelectedCSV}
            >
              Export Selected
            </button>

            <button
              type="button"
              onClick={() => setSelectedRows([])}
              className="am-selection-clear"
            >
              Clear Selection
            </button>
          </div>
        </div>
      )}

      <section className="am-table-card">

        {error && (
          <div className="am-error">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
            >
              Retry
            </button>
          </div>
        )}

        {/* Desktop table */}
        <div className="am-table-wrapper">
          <table className="am-table">
            <thead>
              <tr>
                <th className="am-checkbox-column">
                  <input
                    type="checkbox"
                    checked={
                      paginatedApplications.length > 0 &&
                      paginatedApplications.every((app) =>
                        selectedRows.includes(getApplicationId(app))
                      )
                    }
                    onChange={toggleAllRows}
                  />
                </th>
                <th>{renderSort("Registered Name", "name")}</th>
                <th>{renderSort("Application No", "applicationNo")}</th>
                <th>{renderSort("Registered Email", "email")}</th>
                <th>{renderSort("Registered Mobile", "mobile")}</th>
                <th>{renderSort("Form Status", "status")}</th>
                <th>Details</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="am-empty">
                    Loading applications...
                  </td>
                </tr>
              ) : paginatedApplications.length === 0 ? (
                <tr>
                  <td colSpan="7" className="am-empty">
                    No applications found.
                  </td>
                </tr>
              ) : (
                paginatedApplications.map((app) => {
                  const id = getApplicationId(app);

                  return (
                    <tr
                      key={id}
                      className={
                        selectedRows.includes(id)
                          ? "am-selected-row"
                          : ""
                      }
                    >
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedRows.includes(id)}
                          onChange={() => toggleRow(id)}
                        />
                      </td>

                      <td>
                        <button
                          className="am-applicant-name"
                          type="button"
                          onClick={() => setSelectedApplication(app)}
                        >
                          {getApplicantName(app)}
                        </button>
                      </td>

                      <td className="am-application-number">
                        {app.applicationNo || "-"}
                      </td>

                      <td>{getEmail(app)}</td>

                      <td className="am-mobile-cell">
                        <span className="am-phone">☎</span>
                        {getMobile(app)}
                      </td>

                      <td>{renderStatus(app)}</td>

                      <td>
                        <button
                          className="am-row-menu"
                          type="button"
                          aria-label={`View ${getApplicantName(app)} details`}
                          title="View application details"
                          onClick={() => setSelectedApplication(app)}
                        >
                          ⋯
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="am-mobile-list">
          {loading ? (
            <p className="am-empty">Loading applications...</p>
          ) : paginatedApplications.length === 0 ? (
            <p className="am-empty">No applications found.</p>
          ) : (
            paginatedApplications.map((app) => {
              const id = getApplicationId(app);

              return (
                <article className="am-mobile-card" key={id}>
                  <div className="am-mobile-card-top">
                    <label className="am-mobile-name">
                      <input
                        type="checkbox"
                        checked={selectedRows.includes(id)}
                        onChange={() => toggleRow(id)}
                      />
                      <strong>{getApplicantName(app)}</strong>
                    </label>

                    {renderStatus(app)}
                  </div>

                  <p className="am-mobile-appno">
                    {app.applicationNo || "-"}
                  </p>
                  <p>{getEmail(app)}</p>
                  <p>{getMobile(app)}</p>

                  <div className="am-mobile-card-footer">
                    <span>
                      Registered: {formatDate(getDate(app))}
                    </span>

                    <button
                      type="button"
                      onClick={() => setSelectedApplication(app)}
                    >
                      View Details
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Pagination */}
        <div className="am-pagination">
          <p>
            Showing{" "}
            {filteredApplications.length === 0
              ? 0
              : (currentPage - 1) * rowsPerPage + 1}
            {" – "}
            {Math.min(
              currentPage * rowsPerPage,
              filteredApplications.length
            )}
            {" of "}
            {filteredApplications.length} applications
          </p>

          <div className="am-pagination-actions">
            <span>Rows per page:</span>

            <select
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
            >
              <option value={8}>8</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>

            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() =>
                setCurrentPage((page) => Math.max(1, page - 1))
              }
            >
              ‹
            </button>

            <span className="am-current-page">{currentPage}</span>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1)
                )
              }
            >
              ›
            </button>
          </div>
        </div>
      </section>

      {/* Application details drawer */}
      {selectedApplication && (
        <ApplicationDetails
          application={selectedApplication}
          onClose={() => setSelectedApplication(null)}
        />
      )}

    </main>
  );
};

export default ApplicationManager;
