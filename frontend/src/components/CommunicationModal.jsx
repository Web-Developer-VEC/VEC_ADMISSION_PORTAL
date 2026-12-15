import React, { useState } from "react";
import { X } from "lucide-react";

export default function CommunicationModal({ item, onClose, onSendReply }) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [replySent, setReplySent] = useState(false);

  if (!item) return null;

  const handleReplySubmit = (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    if (onSendReply) {
      onSendReply(item.id, replyText);
    }
    setReplySent(true);
    setReplyText("");
    setReplyOpen(false);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        {/* Top Header */}
        <div className="modal-header">
          <span className="modal-type">{item.type}</span>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* Subject Bar */}
        <div className="modal-subject-bar">
          <strong>Subject:</strong> {item.subject}
        </div>

        {/* Inner Email/SMS Card */}
        <div className="modal-body-scroll">
          <div className="email-template-container">

            {/* Message Content */}
            <div className="email-content">
              <p className="greeting">Hi {item.recipientName},</p>

              <p className="intro-text">
                {item.introText.split("\n").map((line, idx) => (
                  <React.Fragment key={idx}>
                    {line}
                    <br />
                  </React.Fragment>
                ))}
              </p>

              {/* Key-Value Details Table */}
              {item.details && item.details.length > 0 && (
                <table className="details-table">
                  <tbody>
                    {item.details.map((row, index) => (
                      <tr key={index}>
                        <td className="detail-key">{row.key}</td>
                        <td className="detail-value">{row.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {item.closingNote && <p className="closing-note">{item.closingNote}</p>}

              {/* Reply Query Button & Inline Form */}
              {item.showReplyButton && (
                <div className="reply-section">
                  {!replyOpen && !replySent && (
                    <button
                      type="button"
                      className="btn-reply-query"
                      onClick={() => setReplyOpen(true)}
                    >
                      Reply Query
                    </button>
                  )}

                  {replyOpen && (
                    <form className="reply-form" onSubmit={handleReplySubmit}>
                      <textarea
                        rows="3"
                        placeholder="Write your message to staff/student..."
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        required
                      />
                      <div className="reply-form-actions">
                        <button type="submit" className="btn-reply-query">
                          Send Reply
                        </button>
                        <button
                          type="button"
                          className="btn-cancel-reply"
                          onClick={() => setReplyOpen(false)}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  {replySent && (
                    <div className="reply-success-msg">
                      Reply recorded. (Ready to sync with backend API)
                    </div>
                  )}
                </div>
              )}

              {/* Yellow Notice Strip & Blue College Footer */}
              <div className="email-footer-wrapper">
                <div className="yellow-warning-strip">
                  # Please DO NOT reply on this mail. Replies on this email will not be entertained.
                </div>
                <div className="blue-footer-box">
                  <div>Best Wishes</div>
                  <div>{item.department || "Admissions Office"}</div>
                  <div>Velammal Engineering College</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
