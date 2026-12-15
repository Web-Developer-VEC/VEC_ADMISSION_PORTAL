import { useEffect, useRef, useState } from "react";

const TYPES = ["Admission Query", "General Query"];
const ADMISSION_CATEGORIES = [
  "Course Details",
  "Eligibility Criteria",
  "Fees Details",
  "Form Correction",
];

const GENERAL_CATEGORIES = [
  "Hostel",
  "Infrastructure",
  "Other General Queries",
];
const MAX_SIZE = 5 * 1024 * 1024
const MAX_CHARS = 500;

const css = `
.sp {
    --maroon: #7a1c27;
    --maroon-dark: #5c121b;
    --yellow: #f4b920;
    --yellow-soft: #fdf0c8;
    --ink: #3b1a1f;
    --muted: #7d6b6e;
    --line: #d9d0d1;
    --red: #d32f2f;
    --page: #f7f5f5;
    min-height: 100vh;
    background: var(--page);
    color: var(--ink);
    font-family: Inter, "Segoe UI", system-ui, sans-serif;
}
.sp *, .sp *::before, .sp *::after { box-sizing: border-box; }

/* page */
.sp-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 28px max(24px, 9vw);
    background: #fff;
    border-bottom: 1px solid #e6e0e1;
}
.sp-logo { margin: 0; font-size: 28px; font-weight: 600; letter-spacing: -0.5px; color: var(--maroon); }
.sp-help {
    width: 60px;
    height: 60px;
    border: 1px solid var(--line);
    border-radius: 50%;
    background: #fff;
    color: var(--maroon);
    font: inherit;
    font-size: 26px;
    font-weight: 700;
    cursor: pointer;
    transition: background 0.15s, border-color 0.15s;
}
.sp-help:hover { background: var(--yellow); border-color: var(--yellow); }
.sp-main { padding: 64px max(24px, 9vw); }
.sp-main h2 { margin: 0 0 14px; font-size: 40px; font-weight: 600; letter-spacing: -1px; color: var(--maroon); }
.sp-main p { margin: 0; font-size: 18px; color: var(--muted); }

/* popup */
.sp-back {
    position: fixed;
    inset: 0;
    z-index: 50;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: rgba(40, 12, 16, 0.55);
}
.sp-card {
    width: 100%;
    max-width: 640px;
    max-height: calc(100vh - 48px);
    overflow-y: auto;
    background: #fff;
    border-radius: 14px;
    box-shadow: 0 20px 70px rgba(30, 5, 10, 0.35);
}
.sp-head {
    display: flex;
    align-items: flex-start;
    gap: 16px;
    padding: 28px 32px 24px;
    border-bottom: 1px solid #ece6e7;
}
.sp-head > div { flex: 1; }
.sp-eyebrow { margin: 0 0 8px; font-size: 11px; font-weight: 600; letter-spacing: 1.6px; color: var(--maroon); }
.sp-head h3 { margin: 0; font-size: 28px; font-weight: 600; letter-spacing: -0.7px; color: var(--maroon); }
.sp-head p { margin: 10px 0 0; font-size: 15px; color: var(--muted); }
.sp-x {
    padding: 0 2px;
    border: 0;
    background: none;
    color: var(--maroon);
    font: inherit;
    font-size: 26px;
    line-height: 1;
    cursor: pointer;
}
.sp-x:hover { color: var(--maroon-dark); }
.sp-x:focus, .sp-x:focus-visible { outline: none; }

.sp-form { display: flex; flex-direction: column; gap: 22px; padding: 28px 32px 32px; }
.sp-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 18px; }
.sp-field { display: flex; flex-direction: column; gap: 9px; font-size: 14px; font-weight: 600; color: #1f0a0d; }
.sp-req { color: var(--red); }
.sp-opt { color: var(--muted); font-weight: 400; }
.sp-input {
    width: 100%;
    padding: 14px 16px;
    border: 1px solid var(--line);
    border-radius: 8px;
    background: #fff;
    color: var(--ink);
    font: inherit;
    font-size: 15px;
    font-weight: 400;
}
.sp-input::placeholder { color: #b8adaf; font-weight: 400; opacity: 1; }
select.sp-input:required:invalid { color: #b8adaf; }
select.sp-input option { color: var(--ink); }
textarea.sp-input { min-height: 120px; resize: vertical; line-height: 1.55; }
.sp-input:hover { border-color: #b9a9ab; }
.sp-input:focus { outline: none; border-color: var(--maroon); }
.sp :is(.sp-help, .sp-file, .sp-link, .sp-btn):focus-visible {
    outline: 2px solid var(--maroon);
    outline-offset: 2px;
}
.sp-file {
    padding: 20px 14px;
    border: 1px dashed #c4b6b8;
    border-radius: 8px;
    background: #fbf9f9;
    color: var(--ink);
    font: inherit;
    font-size: 14px;
    font-weight: 500;
    text-align: center;
    cursor: pointer;
    overflow-wrap: anywhere;
}
.sp-file:hover {
    border-color: var(--maroon);
    background: #fff;
}
.sp-file small { display: block; margin-top: 6px; font-size: 12px; font-weight: 400; color: var(--muted); }
.sp-link {
    align-self: flex-start;
    padding: 0;
    border: 0;
    background: none;
    color: var(--maroon);
    font: inherit;
    font-size: 13px;
    font-weight: 400;
    text-decoration: underline;
    cursor: pointer;
}
.sp-count { margin-top: -4px; font-size: 13px; font-weight: 400; color: var(--muted); }
.sp-note { margin: 0; padding: 12px 14px; border-radius: 6px; font-size: 13px; line-height: 1.55; background: var(--yellow-soft); }
.sp-note.err { background: #f8e4e6; color: var(--maroon-dark); }
.sp-actions { display: flex; justify-content: flex-end; gap: 10px; }
.sp-btn { padding: 12px 24px; border-radius: 8px; font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
.sp-btn.ghost { background: #fff; border: 1px solid var(--line); color: var(--maroon); }
.sp-btn.ghost:hover {
    background: #fff;
    border-color: var(--maroon);
    color: var(--maroon);
}
.sp-btn.solid {
    background: var(--yellow);
    border: 1px solid var(--yellow);
    color: #000;
    transition: background 0.2s ease, color 0.2s ease;
}

.sp-btn.solid:hover {
    background: var(--maroon);
    border-color: var(--maroon);
    color: #fff;
}
.sp-popup-actions {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-left: auto;
}

.sp-my-queries {
    padding: 10px 18px;
    border: 1px solid var(--yellow);
    border-radius: 8px;
    background: var(--yellow);
    color: #000;
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: 0.2s ease;
}

.sp-my-queries:hover {
    background: var(--maroon);
    border-color: var(--maroon);
    color: #fff;
}

@media (max-width: 520px) {
    .sp-head, .sp-form { padding-left: 20px; padding-right: 20px; }
    .sp-actions { flex-direction: column-reverse; }
    .sp-btn { width: 100%; }
}
`;

function QueryPopup({ onClose, onSubmit }) {
  const [file, setFile] = useState(null);
  const [description, setDescription] = useState("");
  const [note, setNote] = useState({ text: "", error: false });
  const fileInput = useRef(null);
  const nameInput = useRef(null);
  const [queryType, setQueryType] = useState("");
  const [category, setCategory] = useState("");
  

  useEffect(() => {
    nameInput.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const pickFile = (e) => {
    const picked = e.target.files?.[0];
    if (picked && picked.size > MAX_SIZE) {
      setNote({
        text: "That file is larger than 5 MB. Choose a smaller one.",
        error: true,
      });
      e.target.value = "";
      return;
    }
    setFile(picked || null);
    setNote({ text: "", error: false });
  };

  const removeFile = () => {
    setFile(null);
    if (fileInput.current) fileInput.current.value = "";
  };

  const submit = (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    delete data.attachment;
    if (onSubmit) {
      onSubmit({ ...data, attachment: file });
      return;
    }
    setNote({
      text: "Submissions are not connected yet, so this query was not sent.",
      error: false,
    });
  };

  

  return (
    <div
      className="sp-back"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <section
        className="sp-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sp-title"
      >
        <header className="sp-head">
          <div>
            <p className="sp-eyebrow">STUDENT SUPPORT</p>
            <h3 id="sp-title">Submit a query</h3>
            <p>Have a question or something to report? Let us know.</p>
          </div>
          <button
            type="button"
            className="sp-x"
            onClick={onClose}
            aria-label="Close query form"
          >
            ×
          </button>
        </header>

        <form className="sp-form" onSubmit={submit}>
          <label className="sp-field">
            <span>
              Name <span className="sp-req">*</span>
            </span>
            <input
              ref={nameInput}
              name="name"
              className="sp-input"
              autoComplete="name"
              placeholder="Enter your full name"
              required
            />
          </label>
 
          <div className="sp-row">
            <label className="sp-field">
              <span>
                Query type <span className="sp-req">*</span>
              </span>

              <select
                name="type"
                required
                className="sp-input"
                value={queryType}
                onChange={(e) => {
                  setQueryType(e.target.value);
                  setCategory("");
                }}
              >
                <option value="" disabled>
                  Select a type
                </option>

                {TYPES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label className="sp-field">
              <span>
                Query category <span className="sp-req">*</span>
              </span>

              <select
                name="category"
                required
                className="sp-input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={!queryType}
              >
                <option value="" disabled>
                  {queryType ? "Select a category" : "Select query type first"}
                </option>

                {(queryType === "Admission Query"
                  ? ADMISSION_CATEGORIES
                  : queryType === "General Query"
                    ? GENERAL_CATEGORIES
                    : []
                ).map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="sp-field">
            <label htmlFor="sp-desc">
              Query description <span className="sp-req">*</span>
            </label>
            <textarea
              id="sp-desc"
              name="description"
              className="sp-input"
              rows={4}
              required
              maxLength={MAX_CHARS}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your query. Include any details that will help us understand."
            />
            <p className="sp-count" aria-live="polite">
              Total character count: {description.length}/{MAX_CHARS}
            </p>
          </div>

          <div className="sp-field">
            <span>
              Attachment <span className="sp-opt">(optional)</span>
            </span>
            <input
              ref={fileInput}
              name="attachment"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={pickFile}
              hidden
            />
            <button
              type="button"
              className="sp-file"
              onClick={() => fileInput.current?.click()}
            >
              {file ? file.name : "Choose a file"}
              <small>
                {file
                  ? "Click to replace attachment"
                  : "PDF, JPG or PNG · Up to 5 MB"}
              </small>
            </button>
            {file && (
              <button type="button" className="sp-link" onClick={removeFile}>
                Remove attachment
              </button>
            )}
          </div>

          {note.text && (
            <p
              className={`sp-note${note.error ? " err" : ""}`}
              role={note.error ? "alert" : "status"}
            >
              {note.text}
            </p>
          )}

          <div className="sp-actions">
            <button type="button" className="sp-btn ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="sp-btn solid">
              Submit query
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default function StudentPortal({ onSubmit }) {
  const [open, setOpen] = useState(false);
  const helpButton = useRef(null);

  const close = () => {
    setOpen(false);
    helpButton.current?.focus();
  };

  return (
    <div className="sp">
      <style>{css}</style>

      <header className="sp-top">
        <h1 className="sp-logo">campus / candid</h1>
        <button
          ref={helpButton}
          type="button"
          className="sp-help"
          onClick={() => setOpen(true)}
          aria-label="Submit a query"
          aria-haspopup="dialog"
        >
          ?
        </button>
      </header>

      <main className="sp-main">
        <h2>Student portal</h2>
        <p>
          Need a hand? Use the question mark in the header to send us a query.
        </p>
      </main>

      {open && <QueryPopup onClose={close} onSubmit={onSubmit} />}
    </div>
  );
}
