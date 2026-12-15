
import React, { useState, useEffect, useMemo } from "react";
import {
  Mail,
  MessageSquareText,
  PhoneCall,
  Search,
} from "lucide-react";

import { DEMO_COMMUNICATIONS } from "../../data/mockCommunications";
import CommunicationModal from "../../components/CommunicationModal";
import "./Communication.css";

export default function Communication() {
  const [communications, setCommunications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter states
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");

  const [appliedFilters, setAppliedFilters] = useState({
    year: "",
    month: "",
  });

  // Selected communication for modal
  const [selectedComm, setSelectedComm] = useState(null);

  // Demo data (replace with backend API later)
  useEffect(() => {
    setLoading(true);

    const timer = setTimeout(() => {
      setCommunications(DEMO_COMMUNICATIONS);
      setLoading(false);
    }, 200);

    return () => clearTimeout(timer);
  }, []);

  // Apply filters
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

  // Group communications by month and year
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

  // Communication type icons
  const renderTypeIcon = (type) => {
    if (type === "SMS") {
      return <MessageSquareText size={18} />;
    }

    if (type === "CALL") {
      return <PhoneCall size={18} />;
    }

    return <Mail size={18} />;
  };

  return (
    <div className="comm-page-wrapper font-sans">
      <div className="comm-centered-container">

        {/* Page Header */}
        <header className="top-header">
          <h1 className="page-title">
            My Communications
          </h1>

          <p className="welcome-text">
            Welcome{" "}
            <span className="user-name-underline">
              Unknown
            </span>
          </p>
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

          <button
            type="submit"
            className="btn-search"
          >
            <Search size={16} />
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
                      <div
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

                        {/* Communication Details */}
                        <div className="comm-details-col">

                          <div className="comm-type-icon">
                            {renderTypeIcon(comm.type)}
                          </div>

                          <div className="comm-label">
                            {comm.label}
                          </div>

                          <button
                            type="button"
                            className="comm-subject-link"
                            onClick={() => setSelectedComm(comm)}
                          >
                            {comm.subject}
                          </button>

                        </div>
                      </div>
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
        onSendReply={handleSendReply}
      />

    </div>
  );
}
