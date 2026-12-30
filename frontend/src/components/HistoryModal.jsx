
import React, { useEffect, useState } from "react";
import {
  X,
  Mail,
  PhoneCall,
  MessageSquareText,
} from "lucide-react";

// Use the correct relative path to your existing QueryCard component.
import QueryCard from "./querycard";

export default function HistoryModal({
  item,
  onClose,
  navigate,
}) {
  const [queryOpen, setQueryOpen] = useState(false);

  useEffect(() => {
    setQueryOpen(false);
  }, [item?.id]);

  if (!item) return null;

  const getCommunicationIcon = (type) => {
    switch (type?.toUpperCase()) {
      case "CALL":
        return <PhoneCall size={20} />;

      case "SMS":
        return <MessageSquareText size={20} />;

      case "EMAIL":
      default:
        return <Mail size={20} />;
    }
  };

  const handleMyQueries = () => {
    setQueryOpen(false);
    onClose();
    navigate("/student/myqueries");
  };

  return (
    <>
      {/* HISTORY MODAL */}
      <div
        className="modal-backdrop font-sans"
        onClick={onClose}
      >
        <div
          className="modal-box"
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-label="Communication details"
        >
          {/* Modal Header */}
          <div className="modal-header">
            <div className="modal-type-indicator">
              <span className="modal-type-icon">
                {getCommunicationIcon(item.type)}
              </span>

              <span className="modal-type">
                {item.type}
              </span>
            </div>

            <button
              type="button"
              className="modal-close-btn"
              onClick={onClose}
              aria-label="Close"
            >
              <X size={21} />
            </button>
          </div>

          {/* Subject */}
          <div className="modal-subject-bar">
            <strong>Subject:</strong> {item.subject}
          </div>

          {/* Message Body */}
          <div className="modal-body-scroll">
            <div className="email-template-container">
              <div className="email-content">

                <p className="greeting">
                  Hi {item.recipientName},
                </p>

                <p className="intro-text">
                  {item.introText.split("\n").map((line, idx) => (
                    <React.Fragment key={idx}>
                      {line}
                      <br />
                    </React.Fragment>
                  ))}
                </p>

                {/* Details Table */}
                {item.details?.length > 0 && (
                  <table className="details-table">
                    <tbody>
                      {item.details.map((row, index) => (
                        <tr key={index}>
                          <td className="detail-key">
                            {row.key}
                          </td>

                          <td className="detail-value">
                            {row.value}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {/* Closing Note */}
                {item.closingNote && (
                  <p className="closing-note">
                    {item.closingNote}
                  </p>
                )}

                {/* ASK QUERY BUTTON */}
                {item.showReplyButton && (
                  <div className="reply-section">
                    <button
                      type="button"
                      className="btn-reply-query"
                      onClick={() => setQueryOpen(true)}
                    >
                      Any doubt? Ask your query here
                    </button>
                  </div>
                )}

                {/* Email Footer */}
                <div className="email-footer-wrapper">
                  <div className="warning-message">
                    Please DO NOT reply on this mail.
                    Replies on this email will not be entertained.
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>

      {/* QUERY CARD MODAL */}
      <QueryCard
        open={queryOpen}
        onClose={() => setQueryOpen(false)}
        onMyQueries={handleMyQueries}
      />
    </>
  );
}
