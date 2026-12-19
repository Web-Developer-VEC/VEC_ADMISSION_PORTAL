import { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarDays,
  Check,
  ChevronDown,
  Inbox,
  Mail,
  MessageSquare,
  Printer,
  ThumbsUp,
  X,
} from "lucide-react";

/*
  Activity Timeline (used inside LeadDetails -> "Timeline" tab)

  Each event:
  {
    id: 1,
    date: "2026-03-02",            // YYYY-MM-DD
    time: "10:55 AM",
    type: "email_received",        // see TYPE_META below
    score: 0,                      // shown as the badge on the right (0 or +5, ...)
    message: [                     // text broken into parts so values can be highlighted
      "SS HARSHAVARDHAN received email on ",
      { kind: "code", text: "ss76suresh@gmail.com" },
      " with subject line: ",
      { kind: "link", text: "Application Submitted Online", href: "#" },
      ".",
    ],
  }
  Plain strings are shown as normal text. kind "code" = monospace, kind "link" = coloured link.
*/

// ---- Sample data: replace with the backend response later ----
export const DEFAULT_TIMELINE_EVENTS = [
  {
    id: 1,
    date: "2026-03-02",
    time: "10:55 AM",
    type: "email_received",
    score: 0,
    message: [
      "SS HARSHAVARDHAN received email on ",
      { kind: "code", text: "ss76suresh@gmail.com" },
      " with subject line: ",
      { kind: "link", text: "Application Submitted Online", href: "#" },
      ".",
    ],
  },
  {
    id: 2,
    date: "2026-03-02",
    time: "10:51 AM",
    type: "form_printed",
    score: 5,
    message: [
      "SS HARSHAVARDHAN printed Application Form: Application form with Application No: ",
      { kind: "code", text: "VEC/2026-2027/5294" },
      ".",
    ],
  },
  {
    id: 3,
    date: "2026-03-02",
    time: "10:50 AM",
    type: "sms_sent",
    score: 0,
    message: [
      "Application Submitted SMS sent to SS HARSHAVARDHAN on ",
      { kind: "code", text: "9940660909" },
      ".",
    ],
  },
  {
    id: 4,
    date: "2026-03-02",
    time: "10:50 AM",
    type: "form_completed",
    score: 5,
    message: ["SS HARSHAVARDHAN completed the Form: Application form."],
  },
  {
    id: 5,
    date: "2026-03-02",
    time: "10:50 AM",
    type: "email_sent",
    score: 0,
    message: [
      "Application Submitted mail sent to SS HARSHAVARDHAN on ",
      { kind: "code", text: "ss76suresh@gmail.com" },
      ".",
    ],
  },
  {
    id: 6,
    date: "2026-03-02",
    time: "10:49 AM",
    type: "stage_completed",
    score: 5,
    message: [
      "SS HARSHAVARDHAN completed Stage Number: 6, Stage Name: Declaration Details for the Application form.",
    ],
  },
];

const TONES = {
  maroon: "bg-[#F7E3E4] text-[#7A1016]",
  green: "bg-emerald-50 text-emerald-600",
  grey: "bg-[#F1EEEA] text-[#7A6A6A]",
};

// type -> label (for the Action filter), icon and colour
const TYPE_META = {
  email_received: { label: "Email received", icon: Mail, tone: "maroon" },
  email_sent: { label: "Email sent", icon: Mail, tone: "grey" },
  sms_sent: { label: "SMS sent", icon: MessageSquare, tone: "grey" },
  form_printed: { label: "Form printed", icon: Printer, tone: "maroon" },
  form_completed: { label: "Form completed", icon: ThumbsUp, tone: "green" },
  stage_completed: { label: "Stage completed", icon: ThumbsUp, tone: "green" },
};
const FALLBACK_META = { label: "Activity", icon: Mail, tone: "grey" };

const formatDateHeading = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d)
    .toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
    .toUpperCase();
};

/* Renders the message parts, highlighting links and values */
function Message({ parts }) {
  return (
    <p className="text-sm leading-relaxed text-[#2B1B1B]">
      {parts.map((part, i) => {
        if (typeof part === "string") return <span key={i}>{part}</span>;
        if (part.kind === "link")
          return (
            <a
              key={i}
              href={part.href ?? "#"}
              className="text-[#7A1016] underline-offset-2 hover:underline"
            >
              {part.text}
            </a>
          );
        if (part.kind === "code")
          return (
            <span key={i} className="font-mono text-[13px]">
              {part.text}
            </span>
          );
        return <span key={i}>{part.text}</span>;
      })}
    </p>
  );
}

/* "Action: All" dropdown */
function ActionFilter({ value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = options.find((o) => o.key === value) ?? options[0];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex h-9 min-w-[130px] items-center justify-between gap-3 rounded-lg border border-[#E8DCCF] bg-white !px-3 text-sm text-[#2B1B1B] transition-colors hover:border-[#7A1016] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7A1016]"
      >
        <span className="truncate">Action: {current.label}</span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-[#7A6A6A] transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute right-0 top-full z-20 !mt-1 min-w-full max-h-64 overflow-y-auto rounded-xl border border-[#E8DCCF] bg-white !p-1 shadow-lg"
        >
          {options.map((opt) => {
            const selected = opt.key === value;
            return (
              <li key={opt.key} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.key);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-3 whitespace-nowrap rounded-lg !px-3 !py-2 text-left text-sm transition-colors ${
                    selected
                      ? "bg-[#FFF6D6] font-semibold text-[#7A1016]"
                      : "text-[#2B1B1B] hover:bg-[#FBF7F2]"
                  }`}
                >
                  {opt.label}
                  {selected && <Check size={15} className="shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function Timeline({
  events = DEFAULT_TIMELINE_EVENTS,
  title = "Activity Timeline",
}) {
  const [action, setAction] = useState("all");
  const [date, setDate] = useState(""); // "" = all dates

  // "All" + one option for each event type that exists in the data
  const actionOptions = useMemo(() => {
    const types = [...new Set(events.map((e) => e.type))];
    return [
      { key: "all", label: "All" },
      ...types.map((t) => ({ key: t, label: (TYPE_META[t] ?? FALLBACK_META).label })),
    ];
  }, [events]);

  const filtered = useMemo(
    () =>
      events.filter(
        (e) => (action === "all" || e.type === action) && (!date || e.date === date)
      ),
    [events, action, date]
  );

  // group by date, keeping the order the events arrive in
  const groups = useMemo(() => {
    const map = new Map();
    filtered.forEach((e) => {
      if (!map.has(e.date)) map.set(e.date, []);
      map.get(e.date).push(e);
    });
    return [...map.entries()];
  }, [filtered]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Header */}
      <div className="!mb-3 flex shrink-0 flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="!text-left text-lg font-semibold !text-[#2B1B1B]">{title}</h2>
          <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#F1EEEA] !px-2 text-xs font-semibold text-[#7A6A6A]">
            {filtered.length}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <ActionFilter value={action} options={actionOptions} onChange={setAction} />

          {/* Date filter */}
          <div className="relative">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              aria-label="Filter by date"
              className="h-9 w-[170px] rounded-lg border border-[#E8DCCF] bg-white !pl-3 !pr-9 text-sm text-[#2B1B1B] transition-colors hover:border-[#7A1016] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7A1016] [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
            />
            <CalendarDays
              size={16}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#7A6A6A]"
            />
          </div>

          {date && (
            <button
              type="button"
              onClick={() => setDate("")}
              aria-label="Clear date filter"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E8DCCF] text-[#7A6A6A] transition-colors hover:bg-[#FFF6D6] hover:text-[#7A1016]"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Events */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {groups.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 !py-14 text-[#8C7C7C]">
            <Inbox size={28} />
            <p className="text-sm">No activity found for this filter.</p>
          </div>
        ) : (
          groups.map(([day, items]) => (
            <section key={day}>
              <div className="flex items-center gap-4 !py-3">
                <span className="font-mono text-xs tracking-wider text-[#7A6A6A]">
                  {formatDateHeading(day)}
                </span>
                <span className="h-px flex-1 bg-[#E8DCCF]" />
              </div>

              <ul>
                {items.map((e) => {
                  const meta = TYPE_META[e.type] ?? FALLBACK_META;
                  const Icon = meta.icon;
                  const positive = e.score > 0;
                  return (
                    <li
                      key={e.id}
                      className="grid grid-cols-[80px_36px_1fr_auto] items-center gap-x-4 border-b border-[#EFE6DC] !px-2 !py-3.5 transition-colors last:border-b-0 hover:bg-[#FBF7F2]"
                    >
                      <span className="font-mono text-xs text-[#7A6A6A]">{e.time}</span>
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-full ${TONES[meta.tone]}`}
                      >
                        <Icon size={16} />
                      </span>
                      <Message parts={e.message} />
                      <span
                        className={`flex min-w-9 items-center justify-center rounded-md !px-2.5 !py-1 font-mono text-xs font-medium ${
                          positive ? TONES.green : TONES.grey
                        }`}
                      >
                        {positive ? `+${e.score}` : e.score}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </div>
    </div>
  );
}