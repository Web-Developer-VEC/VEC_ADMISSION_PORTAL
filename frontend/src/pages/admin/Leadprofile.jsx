import { useEffect, useRef, useState } from "react";
import {
  Pencil,
  ChevronDown,
  Clock,
  CalendarDays,
  StickyNote,
  Mail,
  Ticket,
  ChevronRight,
  Check,
  X,
} from "lucide-react";
import Timeline, { DEFAULT_TIMELINE_EVENTS } from "../../components/leaddetails/LeadTimeline";

/*
  VEC colour palette (Tailwind arbitrary values used below)
  Maroon     #7A1016   -> primary
  Deep maroon #5E0C11  -> hover / dark surfaces
  Gold       #F2B705   -> accent / active
  Soft gold  #FFF6D6   -> accent background
  Cream      #FBF7F2   -> page background
  Ink        #2B1B1B   -> text
*/

// ---- Replace this with the backend response later ----
const DEFAULT_LEAD = {
  name: "SS HARSHAVARDHAN",
  admissionNo: "275837",
  email: "ss76suresh@gmail.com",
  emailVerified: false, // true -> tick, false -> cross
  mobile: "+91- 9940660909",
  mobileVerified: false, // true -> tick, false -> cross
  alternateMobile: "NA",
  program: "UG",
  course: "B.E. Computer Science and Engineering",
  formsApplied: [{ label: "Application form", href: "#" }],
  leadSource: "Direct", // Direct, Referral, ...
  leadStage: "Untouched",
  applicationStage: "Untouched",
  owner: "JENEFER M",
  stages: [
    { label: "Unverified", reached: true },
    { label: "Verified", reached: false },
    { label: "Application Started", reached: true, count: 1 },
    { label: "Application In Progress", reached: true, count: 1 },
    { label: "Application Submitted", reached: true, count: 1 },
    { label: "Enrolments", reached: false },
  ],
  timeline: DEFAULT_TIMELINE_EVENTS, // see Timeline.jsx for the event format
};

// ---- Dropdown options: replace with backend data later ----
const OWNER_OPTIONS = [
  "JENEFER M",
  "ARUN KUMAR S",
  "PRIYA R",
  "KARTHIK V",
  "DIVYA S",
];
const SOURCE_OPTIONS = [
  "Direct",
  "Referral",
  "Walk-in",
  "Website",
  "Social Media",
  "Education Fair",
  "Agent",
];

const NAV_ITEMS = [
  { key: "timeline", label: "Timeline", icon: Clock },
  { key: "calendar", label: "Calendar Pro", icon: CalendarDays },
  { key: "notes", label: "Notes", icon: StickyNote },
  { key: "communication", label: "Communication Logs", icon: Mail },
  { key: "tickets", label: "Tickets", icon: Ticket },
];

const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

/* Tick / cross badge shown next to email and mobile */
function StatusIcon({ ok }) {
  return ok ? (
    <span
      title="Verified"
      className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"
    >
      <Check size={13} strokeWidth={3} />
    </span>
  ) : (
    <span
      title="Not verified"
      className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600"
    >
      <X size={13} strokeWidth={3} />
    </span>
  );
}

function DetailRow({ label, children }) {
  return (
    <div className="grid grid-cols-[116px_1fr] items-start gap-3 border-b border-[#EFE6DC] !py-3 text-[13px] last:border-b-0 last:!pb-0">
      <span className="text-[#7A6A6A]">{label}</span>
      <div className="min-w-0 break-words font-medium text-[#2B1B1B]">
        {children}
      </div>
    </div>
  );
}

function StatCard({ label, value, onEdit }) {
  return (
    <div className="flex items-start justify-between gap-2 rounded-xl border border-[#E8DCCF] bg-white !px-4 !py-3">
      <div className="min-w-0">
        <p className="text-xs text-[#7A6A6A]">{label}</p>
        <p className="!mt-1 truncate text-base font-semibold text-[#7A1016]">
          {value}
        </p>
      </div>
      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Edit ${label}`}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#E8DCCF] text-[#7A1016] transition-colors hover:bg-[#FFF6D6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7A1016]"
        >
          <Pencil size={14} />
        </button>
      )}
    </div>
  );
}

/* Card with a dropdown (Lead Source, Assigned Owner) */
function SelectCard({ label, value, options, onChange }) {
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

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex w-full items-start justify-between gap-2 rounded-xl border border-[#E8DCCF] bg-white !px-4 !py-3 text-left transition-colors hover:border-[#7A1016] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7A1016]"
      >
        <span className="min-w-0">
          <span className="block text-xs text-[#7A6A6A]">{label}</span>
          <span className="!mt-1 block truncate text-base font-semibold text-[#2B1B1B]">
            {value}
          </span>
        </span>
        <ChevronDown
          size={18}
          className={`!mt-1 shrink-0 text-[#7A1016] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 top-full z-20 !mt-1 max-h-60 overflow-y-auto rounded-xl border border-[#E8DCCF] bg-white !p-1 shadow-lg"
        >
          {options.map((opt) => {
            const selected = opt === value;
            return (
              <li key={opt} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange?.(opt);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg !px-3 !py-2 text-left text-sm transition-colors ${
                    selected
                      ? "bg-[#FFF6D6] font-semibold text-[#7A1016]"
                      : "text-[#2B1B1B] hover:bg-[#FBF7F2]"
                  }`}
                >
                  <span className="truncate">{opt}</span>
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

/* Chevron-shaped stage */
function Stage({ stage, first }) {
  const arrow = 14;
  const clip = first
    ? `polygon(0 0, calc(100% - ${arrow}px) 0, 100% 50%, calc(100% - ${arrow}px) 100%, 0 100%)`
    : `polygon(0 0, calc(100% - ${arrow}px) 0, 100% 50%, calc(100% - ${arrow}px) 100%, 0 100%, ${arrow}px 50%)`;

  return (
    <div
      style={{ clipPath: clip }}
      className={`relative flex h-10 min-h-12 min-w-0 flex-1 items-center justify-center gap-1.5 !py-1.5 !pr-5 text-center text-xs font-semibold leading-tight ${
        first ? "!pl-4" : "!-ml-2.5 !pl-6"
      } ${
        stage.reached
          ? "bg-[#F2B705] text-[#3A0A0D]"
          : "bg-[#EFE9E2] text-[#8C7C7C]"
      }`}
    >
      <span>{stage.label}</span>
      {stage.count ? (
        <span className="flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-[#7A1016] !px-1 text-[10px] font-bold text-white">
          {stage.count}
        </span>
      ) : null}
    </div>
  );
}

function EmptyPanel({ title }) {
  return (
    <div>
      <h2 className="!text-left text-base font-semibold !text-[#2B1B1B]">{title}</h2>
      <p className="!mt-3 text-sm text-[#8C7C7C]">Nothing to show yet.</p>
    </div>
  );
}

export default function LeadDetails({
  lead = DEFAULT_LEAD,
  ownerOptions = OWNER_OPTIONS,
  sourceOptions = SOURCE_OPTIONS,
  onOwnerChange,
  onSourceChange,
  onEditLeadStage,
  onEditApplicationStage,
  scale = 1.12, // page size: 1 = original, 1.2 = big. Lower it a little more if you still see a scrollbar
}) {
  const [activeTab, setActiveTab] = useState("timeline");
  const [owner, setOwner] = useState(lead.owner);
  const [source, setSource] = useState(lead.leadSource);

  const reachedCount = lead.stages.filter((s) => s.reached).length;
  const activeLabel = NAV_ITEMS.find((n) => n.key === activeTab)?.label;

  return (
    <div className="bg-[#FBF7F2] [clip-path:inset(0_-100vmax_-100vmax_-100vmax)] [box-shadow:0_0_0_100vmax_#FBF7F2] font-sans text-[#2B1B1B] !px-4 !pb-1 !pt-4 md:!px-6 md:!pt-5">
      <div className="!mx-auto max-w-[1400px]" style={{ zoom: scale }}>
        <header className="!mb-4">
          <h1 className="!text-left text-2xl font-bold leading-tight !text-[#7A1016]">
            Lead Profile
          </h1>
          <span className="block h-1 w-12 rounded-full bg-[#F2B705] !mt-2" />
        </header>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[360px_1fr]">
        {/* ---------------- Left column ---------------- */}
        <aside className="flex flex-col gap-5">
          {/* Profile card */}
          <section className="rounded-2xl border border-[#E8DCCF] bg-white !p-5">
            <div className="flex items-start gap-3 border-b border-[#EFE6DC] !pb-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#7A1016] text-sm font-bold text-[#F2B705]">
                {initials(lead.name)}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="truncate !text-left text-base font-semibold leading-tight !text-[#2B1B1B]">
                  {lead.name}
                </h2>
                <p className="!mt-0.5 text-xs text-[#7A6A6A]">
                  Admission No: {lead.admissionNo}
                </p>
              </div>
            </div>

            <div>
              <DetailRow label="Email Address">
                <span className="flex items-center justify-between gap-2">
                  <span className="min-w-0 break-all">{lead.email}</span>
                  <StatusIcon ok={lead.emailVerified} />
                </span>
              </DetailRow>
              <DetailRow label="Mobile Number">
                <span className="flex items-center justify-between gap-2">
                  <span>{lead.mobile}</span>
                  <StatusIcon ok={lead.mobileVerified} />
                </span>
              </DetailRow>
              {/* <DetailRow label="Alternate Mobile">{lead.alternateMobile}</DetailRow> */}
              <DetailRow label="Program">{lead.program}</DetailRow>
              <DetailRow label="Course">{lead.course}</DetailRow>
              <DetailRow label="Forms Applied">
                <div className="flex flex-col gap-1">
                  {lead.formsApplied.map((f) => (
                    <a
                      key={f.label}
                      href={f.href}
                      className="font-semibold text-[#7A1016] underline underline-offset-2 hover:text-[#5E0C11]"
                    >
                      {f.label}
                    </a>
                  ))}
                </div>
              </DetailRow>
            </div>
          </section>

          {/* Side navigation */}
          <nav className="rounded-2xl border border-[#E8DCCF] bg-white !p-3">
            <p className="!px-2 !pb-2 !pt-1 text-xs font-medium text-[#7A6A6A]">
              More about this lead
            </p>
            <ul className="flex flex-col gap-1">
              {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
                const active = key === activeTab;
                return (
                  <li key={key}>
                    <button
                      type="button"
                      onClick={() => setActiveTab(key)}
                      aria-current={active ? "page" : undefined}
                      className={`flex w-full items-center gap-3 rounded-lg !px-3 !py-2.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7A1016] ${
                        active
                          ? "bg-[#F2B705] text-[#3A0A0D]"
                          : "text-[#2B1B1B] hover:bg-[#FFF6D6]"
                      }`}
                    >
                      <Icon size={17} />
                      <span className="flex-1 text-left">{label}</span>
                      <ChevronRight size={16} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        {/* ---------------- Right column ---------------- */}
        <main className="flex min-w-0 flex-col gap-5">
          {/* Application status */}
          <section className="rounded-2xl border border-[#E8DCCF] bg-white !p-4">
            <div className="!mb-3 flex items-center justify-between">
              <h2 className="!text-left text-sm font-semibold !text-[#2B1B1B]">Application Status</h2>
              <span className="text-xs text-[#7A6A6A]">
                {reachedCount} of {lead.stages.length} stages reached
              </span>
            </div>
            <div className="flex overflow-x-auto !pb-1">
              {lead.stages.map((s, i) => (
                <Stage key={s.label} stage={s} first={i === 0} />
              ))}
            </div>
          </section>

          {/* Stats row */}
          <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <StatCard
              label="Lead Stage"
              value={lead.leadStage}
              onEdit={onEditLeadStage ?? (() => {})}
            />
            <StatCard
              label="Application Stage"
              value={lead.applicationStage}
              onEdit={onEditApplicationStage ?? (() => {})}
            />
            <SelectCard
              label="Lead Source"
              value={source}
              options={sourceOptions}
              onChange={(v) => {
                setSource(v);
                onSourceChange?.(v);
              }}
            />
            <SelectCard
              label="Assigned Owner"
              value={owner}
              options={ownerOptions}
              onChange={(v) => {
                setOwner(v);
                onOwnerChange?.(v);
              }}
            />
          </section>

          {/* Active panel */}
          <section className="flex min-h-[220px] min-w-0 flex-[1_1_0%] flex-col rounded-2xl border border-[#E8DCCF] bg-white !p-5">
            {activeTab === "timeline" ? (
              <Timeline events={lead.timeline} />
            ) : (
              <EmptyPanel title={activeLabel} />
            )}
          </section>
        </main>
        </div>
      </div>
    </div>
  );
}