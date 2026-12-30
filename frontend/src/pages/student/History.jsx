
import React, { useState, useEffect, useMemo } from "react";
import {
  Mail,
  MessageSquareText,
  PhoneCall,
  Search,
  Eye,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { DEMO_COMMUNICATIONS } from "../../data/mockHistory";
import CommunicationModal from "../../components/HistoryModal";
import "./History.css";

export default function History() {
  const [communications, setCommunications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedYear, setSelectedYear] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");

  const [appliedFilters, setAppliedFilters] = useState({
    year: "",
    month: "",
  });

  const [selectedComm, setSelectedComm] = useState(null);

  // Load demo communications
  useEffect(() => {
    const timer = setTimeout(() => {
      setCommunications(DEMO_COMMUNICATIONS);
      setLoading(false);
    }, 200);

    return () => clearTimeout(timer);
  }, []);
  const navigate = useNavigate();

  // Search filters
  const handleSearch = (e) => {
    e.preventDefault();

    setAppliedFilters({
      year: selectedYear,
      month: selectedMonth,
    });
  };

  // Filter communications
  const filteredCommunications = useMemo(() => {
    return communications.filter((item) => {
      const matchYear = appliedFilters.year
        ? String(item.year) === appliedFilters.year
        : true;

      const matchMonth = appliedFilters.month
        ? item.month === appliedFilters.month
        : true;

      return matchYear && matchMonth;
    });
  }, [communications, appliedFilters]);

  // Group by month and year
  const groupedCommunications = useMemo(() => {
    const groups = {};

    filteredCommunications.forEach((item) => {
      const groupKey = `${item.month} ${item.year}`;

      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }

      groups[groupKey].push(item);
    });

    return groups;
  }, [filteredCommunications]);

  // Backend reply integration
  const handleSendReply = (commId, messageText) => {
    console.log("Send to backend API:", {
      commId,
      messageText,
    });
  };

  // Communication icons
  const renderTypeIcon = (type) => {
    if (type === "SMS") {
      return <MessageSquareText size={19} />;
    }

    if (type === "CALL") {
      return <PhoneCall size={19} />;
    }

    return <Mail size={19} />;
  };

  return (
    <div className="comm-page-wrapper font-sans">
      <div className="comm-centered-container">

        {/* Page Header */}
        {/* Page Header */}
        <header className="top-header">
          <div>
            <h1 className="page-title">
              Communication History
            </h1>

            <p className="welcome-text">
              Welcome{" "}
              <span className="user-name-underline">
                Unknown
              </span>
            </p>
          </div>

          <button
            type="button"
            className="back-dashboard-btn"
            onClick={() => navigate("/student")}
          >
            <span className="back-arrow">←</span>
            <span>Back to Dashboard</span>
          </button>
        </header>

        {/* Filter Bar */}
        <form
          className="filter-bar"
          onSubmit={handleSearch}
        >
          <select
            className="filter-select"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
          >
            <option value="">Select Year</option>
            <option value="2026">2026</option>
            <option value="2025">2025</option>
          </select>

          <select
            className="filter-select"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          >
            <option value="">Select Month</option>
            <option value="December">December</option>
            <option value="November">November</option>
            <option value="May">May</option>
            <option value="March">March</option>
          </select>

          <button type="submit" className="btn-search">
            <Search size={17} />
            <span>Search</span>
          </button>
        </form>

        {/* Communication Feed */}
        <section className="communications-feed">

          {loading ? (
            <div className="empty-state">
              Loading communications...
            </div>
          ) : Object.keys(groupedCommunications).length === 0 ? (
            <div className="empty-state">
              No communication records found for the selected period.
            </div>
          ) : (
            Object.entries(groupedCommunications).map(
              ([monthYear, items]) => (
                <div key={monthYear} className="month-group">

                  <h2 className="month-heading">
                    {monthYear}
                  </h2>

                  <div className="cards-list">

                    {items.map((comm) => (
                      <article
                        key={comm.id}
                        className="comm-card"
                      >

                        {/* Date and Time */}
                        <div className="comm-datetime-col">

                          <span className="dt-label">
                            {comm.type === "CALL"
                              ? "Call Time"
                              : "Date & Time"}
                          </span>

                          <span className="dt-value">
                            {comm.dateTime}
                          </span>

                          {comm.type === "CALL" &&
                            comm.callDuration && (
                              <span className="call-period-tag">
                                Period: {comm.callDuration}
                              </span>
                            )}

                        </div>

                        {/* View Button */}
                        <div className="comm-view-col">
                          <button
                            type="button"
                            className="comm-view-btn"
                            onClick={() => setSelectedComm(comm)}
                            aria-label={`View ${comm.subject}`}
                          >
                            <Eye size={17} />
                            <span>View</span>
                          </button>
                        </div>

                        {/* Communication Details */}
                        <div className="comm-details-col">

                          <div className="comm-type-icon">
                            {renderTypeIcon(comm.type)}
                          </div>

                          <div className="comm-label">
                            {comm.label}
                          </div>

                          <p className="comm-subject-link">
                            {comm.subject}
                          </p>

                        </div>

                      </article>
                    ))}

                  </div>
                </div>
              )
            )
          )}

        </section>
      </div>

      {/* Communication Detail Modal */}
      <CommunicationModal
        item={selectedComm}
        onClose={() => setSelectedComm(null)}
        navigate={navigate}
      />

    </div>
  );
}
