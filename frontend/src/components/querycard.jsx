import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import api from "../api/api"; 
import { useAuth } from "../context/AuthContext";

// If VITE_API_BASE_URL already ends with /api, change this to "/query/create"
const CREATE_QUERY_URL = "/api/query/create";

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
const MAX_SIZE = 5 * 1024 * 1024;
const MAX_CHARS = 500;

/*
  NOTE: every padding / margin class below starts with "!" (important).
  Your global CSS has an unlayered reset (* { margin:0; padding:0 }) that
  otherwise overrides Tailwind's p-* and m-* classes.
*/

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7a1c27]";

const inputCls =
  "w-full !px-4 !py-[14px] border border-[#d9d0d1] rounded-lg bg-white text-[#3b1a1f] " +
  "text-[15px] font-normal placeholder:text-[#b8adaf] placeholder:opacity-100 " +
  "hover:border-[#b9a9ab] focus:outline-none focus:border-[#7a1c27] " +
  "[&_option]:text-[#3b1a1f]";

const selectCls = `${inputCls} [&:required:invalid]:text-[#b8adaf]`;

const fieldCls =
  "flex flex-col gap-[9px] text-[14px] font-semibold text-[#1f0a0d]";

const btnCls = `!px-6 !py-3 rounded-lg text-[14px] font-semibold cursor-pointer max-[520px]:w-full ${focusRing}`;

export default function QueryCard({ open, onClose, onSubmit, onMyQueries }) {
  return open ? (
    <QueryPopup
      onClose={onClose}
      onSubmit={onSubmit}
      onMyQueries={onMyQueries}
    />
  ) : null;
}

function QueryPopup({ onClose, onSubmit, onMyQueries }) {
  const [file, setFile] = useState(null);
  const fileInput = useRef(null);
  const { user } = useAuth();
   console.log("Logged-in User:", user?.email);
  const [description, setDescription] = useState("");
  const [note, setNote] = useState({ text: "", error: false });
  const [queryType, setQueryType] = useState("");
  const [category, setCategory] = useState("");
  const nameInput = useRef(null);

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

  const submit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    const payload = {
      email: user?.email,
      queryCategory: data.category,
      queryType: data.type,
      message: data.description,
    };

    try {
      let body = payload;
      let config;
      if (file) {
        body = new FormData();
        Object.entries(payload).forEach(([key, value]) =>
          body.append(key, value ?? ""),
        );
        body.append("attachment", file);
        // overrides the JSON default in the axios instance
        config = { headers: { "Content-Type": "multipart/form-data" } };
      }
      const res = await api.post(CREATE_QUERY_URL, body, config);

      form.reset();
      setQueryType("");
      setCategory("");
      setDescription("");
      removeFile();
      setNote({ text: "Your query has been submitted.", error: false });
      onSubmit?.(res.data);
    } catch (err) {
      setNote({
        text: err.response?.data?.message || "Could not submit your query.",
        error: true,
      });
    }
  };

  const categories =
    queryType === "Admission Query"
      ? ADMISSION_CATEGORIES
      : queryType === "General Query"
        ? GENERAL_CATEGORIES
        : [];

  return (
    <div
      className="fixed inset-0 z-[2000] flex items-center justify-center !p-6 bg-[rgba(40,12,16,0.55)]"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <section
        className="w-full max-w-[640px] max-h-[calc(100vh-48px)] overflow-y-auto bg-white rounded-[14px] shadow-[0_20px_70px_rgba(30,5,10,0.35)] text-[#3b1a1f] font-[Inter,'Segoe_UI',system-ui,sans-serif]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sp-title"
      >
        {/* Header */}
        <header className="!px-5 min-[521px]:!px-8 !pt-7 !pb-6 border-b border-[#ece6e7]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="!mb-2 text-[11px] font-semibold tracking-[1.6px] text-[#7a1c27]">
                STUDENT SUPPORT
              </p>
              <h3
                id="sp-title"
                className="text-[28px] font-semibold tracking-[-0.7px] text-[#7a1c27]"
              >
                <span className="relative top-[4px]">Submit a</span>{" "}
                <span className="whitespace-nowrap">
                  <span className="relative top-[4px]">query</span>
                  <Send
                    size={26}
                    className="inline-block align-middle !ml-3"
                    aria-hidden="true"
                  />
                </span>
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close query form"
              className="!px-[2px] border-0 bg-transparent text-[#7a1c27] text-[26px] leading-none cursor-pointer hover:text-[#5c121b] focus:outline-none focus-visible:outline-none"
            >
              ×
            </button>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-3 !mt-[10px]">
            <p className="text-[15px] text-[#7d6b6e]">
              Have a question or something to report? Let us know.
            </p>
            <button
              type="button"
              onClick={onMyQueries}
              className={`inline-flex items-center gap-2 whitespace-nowrap !px-[16px] !py-[8px] rounded-lg border border-[#f4b920] bg-[#f4b920] text-black text-[13px] font-semibold cursor-pointer transition-[background-color,color,border-color] duration-200 ease-in-out hover:bg-[#7a1c27] hover:border-[#7a1c27] hover:text-white ${focusRing}`}
            >
              <MessageCircle size={16} aria-hidden="true" />
              My Queries
            </button>
          </div>
        </header>

        {/* Form */}
        <form
          className="flex flex-col gap-[22px] !px-5 min-[521px]:!px-8 !pt-7 !pb-8"
          onSubmit={submit}
        >
          <label className={fieldCls}>
            <span>
              Name <span className="text-[#d32f2f]">*</span>
            </span>
            <input
              ref={nameInput}
              name="name"
              className={inputCls}
              autoComplete="name"
              placeholder="Enter your full name"
              required
            />
          </label>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-[18px]">
            <label className={fieldCls}>
              <span>
                Query type <span className="text-[#d32f2f]">*</span>
              </span>
              <select
                name="type"
                required
                className={selectCls}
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

            <label className={fieldCls}>
              <span>
                Query category <span className="text-[#d32f2f]">*</span>
              </span>
              <select
                name="category"
                required
                className={selectCls}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={!queryType}
              >
                <option value="" disabled>
                  {queryType ? "Select a category" : "Select query type first"}
                </option>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className={fieldCls}>
            <label htmlFor="sp-desc">
              Query description <span className="text-[#d32f2f]">*</span>
            </label>
            <textarea
              id="sp-desc"
              name="description"
              className={`${inputCls} min-h-[120px] resize-y leading-[1.55]`}
              rows={4}
              required
              maxLength={MAX_CHARS}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your query. Include any details that will help us understand."
            />
            <p
              className="!-mt-1 text-[13px] font-normal text-[#7d6b6e]"
              aria-live="polite"
            >
              Total character count: {description.length}/{MAX_CHARS}
            </p>
          </div>

          <div className={fieldCls}>
            <span>
              Attachment{" "}
              <span className="font-normal text-[#7d6b6e]">(optional)</span>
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
              onClick={() => fileInput.current?.click()}
              className={`!px-[14px] !py-5 border border-dashed border-[#c4b6b8] rounded-lg bg-[#fbf9f9] text-[#3b1a1f] text-[14px] font-medium text-center cursor-pointer [overflow-wrap:anywhere] hover:border-[#7a1c27] hover:bg-white ${focusRing}`}
            >
              {file ? file.name : "Choose a file"}
              <small className="block !mt-[6px] text-[12px] font-normal text-[#7d6b6e]">
                {file
                  ? "Click to replace attachment"
                  : "PDF, JPG or PNG · Up to 5 MB"}
              </small>
            </button>
            {file && (
              <button
                type="button"
                onClick={removeFile}
                className={`self-start !p-0 border-0 bg-transparent text-[#7a1c27] text-[13px] font-normal underline cursor-pointer ${focusRing}`}
              >
                Remove attachment
              </button>
            )}
          </div>

          {note.text && (
            <p
              className={`!px-[14px] !py-3 rounded-md text-[13px] leading-[1.55] ${
                note.error ? "bg-[#f8e4e6] text-[#5c121b]" : "bg-[#fdf0c8]"
              }`}
              role={note.error ? "alert" : "status"}
            >
              {note.text}
            </p>
          )}

          <div className="flex justify-end gap-[10px] max-[520px]:flex-col-reverse">
            <button
              type="button"
              onClick={onClose}
              className={`${btnCls} bg-white border border-[#d9d0d1] text-[#7a1c27] hover:border-[#7a1c27]`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`${btnCls} bg-[#f4b920] border border-[#f4b920] text-black transition-[background-color,color,border-color] duration-200 ease-in-out hover:bg-[#7a1c27] hover:border-[#7a1c27] hover:text-white`}
            >
              Submit query
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}