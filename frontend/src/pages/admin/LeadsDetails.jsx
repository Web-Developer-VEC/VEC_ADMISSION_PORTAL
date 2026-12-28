import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, ChevronDown, Columns3, Upload, Flame, Inbox, Plus, Search, Users, X, Phone, Trash2, Megaphone, GraduationCap, UserRound, RotateCcw } from "lucide-react";
// import axios from "axios";

/* Brand palette (light theme). `muted` is a darker gray used for small text so it passes contrast. */
const colors = {
  primary: "#FFFFFF",
  secondary: "#FDCC03",
  accent: "#800000",
  text: "#000000",
  gray: "#808080",
  muted: "#666666",
};

/*
  Spacing lives in this scoped stylesheet on purpose. A global reset such as
  `* { margin: 0; padding: 0 }` in the project's CSS overrides Tailwind's spacing
  utilities (Tailwind v4 keeps them in a cascade layer), which flattened the page.
  Colours, typography, flex and grid still come from Tailwind.
*/
const SCOPED_CSS = `
.lm{width:100%;min-width:0;max-width:100%;box-sizing:border-box;padding:24px 16px 48px}
.lm-filters{padding:14px 14px 14px 28px;border-radius:14px;box-shadow:0 3px 12px rgba(35,25,25,.06);position:relative}
.lm-filter-layout{display:grid;grid-template-columns:minmax(220px,1.35fr) repeat(4,minmax(130px,1fr)) auto;align-items:end;gap:14px}
.lm-filter-accent{position:absolute;left:15px;top:20px;bottom:20px;width:6px;border-radius:8px;background:#FDCC03}
.lm-filter-search{min-width:0}
.lm-filter-searchbox{position:relative;display:block}
.lm-filter-searchbox input{height:42px;padding-left:44px;border-radius:12px;border:1.5px solid #800000;transition:background-color .18s ease,box-shadow .18s ease}
.lm-filter-searchbox>svg{position:absolute;left:15px;top:50%;transform:translateY(-50%);color:#800000}
.lm-filter-item{min-width:0;border-left:1px solid #E8E4E4;padding-left:14px}
.lm-filter-label{display:flex;align-items:center;gap:8px;margin:0 0 7px;color:#292323;font-size:13px;font-weight:650;white-space:nowrap}
.lm-filter-label svg{color:#800000;flex-shrink:0}
.lm-filter-item select{height:42px;border-radius:12px;border-color:#D8D5D5;padding-left:13px;transition:border-color .18s ease,background-color .18s ease,box-shadow .18s ease}
.lm-filter-searchbox input:hover{background:#EFEFEF}
.lm-filter-searchbox input:focus{background:#F7F7F7;box-shadow:0 0 0 2px rgba(128,0,0,.12)}
.lm-filter-item select:hover{border-color:#B98282;background:#FFFAFA}
.lm-filter-item select:focus{border-color:#800000;background:#FFFAFA;box-shadow:0 0 0 2px rgba(128,0,0,.09)}
.lm-clear-filter{height:42px;padding:0 16px;border:1px solid #800000;border-radius:12px;background:#fff;color:#800000;display:inline-flex;align-items:center;justify-content:center;gap:9px;font-size:14px;font-weight:650;white-space:nowrap;transition:background .18s ease,color .18s ease,border-color .18s ease}
.lm-clear-filter:hover{background:#F6E3E3;color:#800000;border-color:#800000}
.lm-clear-filter:focus-visible{outline:2px solid #800000;outline-offset:2px}
.lm-qv{display:inline-flex;align-items:center;gap:10px;margin-left:6px}
.lm-qv-label{font-size:14px;color:#666;white-space:nowrap}
.lm-qv-wrap{position:relative;display:inline-block;border-bottom:2px solid #800000}
.lm-qv-select{appearance:none;-webkit-appearance:none;border:0;background:transparent;color:#800000;font-size:14px;font-weight:700;letter-spacing:.02em;text-transform:uppercase;padding:6px 26px 6px 4px;cursor:pointer;border-radius:4px 4px 0 0;transition:background-color .18s ease}
.lm-qv-select:hover{background:#EFEFEF}
.lm-qv-select:focus-visible{outline:2px solid #800000;outline-offset:2px}
.lm-qv-wrap svg{position:absolute;right:4px;top:50%;transform:translateY(-50%);color:#800000;pointer-events:none}
@media(max-width:1100px){.lm-filter-layout{grid-template-columns:repeat(2,minmax(0,1fr))}.lm-filter-search{grid-column:1/-1}.lm-filter-item{border-left:0;padding-left:0}.lm-clear-filter{justify-self:start}}
@media(max-width:640px){.lm-filters{padding:16px 12px 14px 25px}.lm-filter-layout{grid-template-columns:1fr;gap:12px}.lm-filter-search{grid-column:auto}.lm-filter-item{padding-left:0}.lm-clear-filter{width:100%}.lm-filter-accent{left:10px;top:18px;bottom:18px;width:5px}.lm-qv{margin-left:0}}
@media(min-width:768px){.lm{padding:28px 32px 56px}}
.lm-card{padding:16px;border-radius:10px}
.lm-stat{padding:14px 16px;border-radius:12px}
.lm-cell{padding:12px 16px}
.lm-btn{padding:8px 16px}
.lm-btn-lg{padding:0 18px;min-height:44px;border-radius:8px}
.lm-field{padding:8px 12px}
.lm-field-icon{padding-left:36px}
.lm-pill{padding:2px 12px}
.lm-chip{padding:3px 10px}
.lm-count{padding:1px 9px}
.lm-tab{padding:0 14px;min-height:44px}
.lm-seg{padding:3px}
.lm-seg-btn{padding:0 16px;min-height:36px}
.lm-tile{width:36px;height:36px}
.lm-bcol{padding:12px;border-radius:12px}
.lm-bcard{padding:12px;border-radius:10px}
.lm-pop{padding:8px}
.lm-pop-item{padding:8px 12px}
.lm-mt{margin-top:16px}
.lm-mt-sm{margin-top:4px}
.lm-mt-md{margin-top:12px}
.lm-mt-lg{margin-top:20px}
.lm-overlay{padding:16px}
.lm-modal{padding:24px}
.lm-toast{padding:12px 16px}
.lm-stat{cursor:pointer;transition:background-color .18s ease,border-color .18s ease,box-shadow .18s ease,transform .18s ease}
.lm-stat:hover{background:#F1F1F1;transform:translateY(-1px)}
.lm-stat[aria-pressed="true"]{background:#ECE9E9;border-color:#800000;box-shadow:inset 0 0 0 1px #800000}
.lm-table th,.lm-table td{border-right:1px solid #E4E1E1;border-bottom:1px solid #E4E1E1}
.lm-table th:last-child,.lm-table td:last-child{border-right:0}
.lm-table tbody tr{animation:lm-row-in .28s ease both}
@keyframes lm-row-in{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:translateY(0)}}
.lm-dragging{opacity:.45}
.lm-drop-active{background:#F6E3E3!important;outline:2px dashed #800000;outline-offset:-4px}
.lm-trash{width:42px;height:42px;display:grid;place-items:center;border:1px solid #E7BDBD;border-radius:9px;color:#B42318;background:#FFF}
.lm-trash:hover{background:#FCE8E8}
@media(max-width:640px){.lm{padding:18px 12px 32px}.lm-stat{padding:12px}.lm-modal{max-width:100%}.lm-table-wrap{border-radius:10px}.lm-filters{padding:12px}.lm-mobile-actions{width:100%;justify-content:flex-end}}
`;

/* -------------------------------------------------------------------------- */
/*  Dummy data. Replace fetchLeads / saveStage with axios calls later.         */
/* -------------------------------------------------------------------------- */

const CURRENT_USER = "Jenefer M"; // drives the "My leads" tab; take it from your auth state

const STAGES = ["New", "Cold", "Warm", "Hot", "Submitted", "Closed", "Not Reachable"];

const NAMES = [
  "Vignesh R", "Hari Prasad", "Ganesan J", "Swetha K", "Kanmani S", "Inbaraj T",
  "Harshavardhan SS", "Divya GV", "Takshin K", "Nethra M", "Ashwanth N", "Devesh M",
  "Faariha Saraa", "Sarmila Renu P", "Revathi T", "Jashwanthi BU", "Sulekha M",
  "Arockia Ashish F", "Kirthikesh R", "Giridharan V",
];
const COURSES = [
  "B.E. Computer Science and Engineering", "B.Tech Artificial Intelligence and Data Science",
  "B.E. Electronics and Communication", "B.E. Mechanical Engineering", "MBA", "M.E. VLSI Design",
];
const CAMPAIGNS = ["Inbound Call", "Walk-in 2025", "Direct", "Referral", "School Data", "Organic"];
const REMARKS = [
  "Parent called, wants fee details only",
  "Asked to visit the campus this weekend",
  "Looking for ME - VLSI - ECE",
  "Suggested lateral entry, to come by 05/03",
  "Conference for students, asked for MBA HOD number",
  "VEC student, applying through management quota",
];
const CITIES = ["Chennai", "Madurai", "Perambur", "Kolathur", "Sirkazhi", "Trichy"];
const OWNERS = ["Jenefer M", "Sri Vidhya", "Muthulakshmi K"];
const SCHOOLS = ["Velammal Vidyalaya", "DAV Boys", "Don Bosco", "St. Johns", "PSBB"];

const buildDummyLeads = () =>
  Array.from({ length: 36 }, (_, i) => ({
    id: i + 1,
    name: NAMES[i % NAMES.length],
    stage: STAGES[(i * 3) % STAGES.length],
    mobile: `+91 ${9000000000 + i * 1234567}`.slice(0, 14),
    email: `${NAMES[i % NAMES.length].split(" ")[0].toLowerCase()}${i}@gmail.com`,
    campaign: CAMPAIGNS[i % CAMPAIGNS.length],
    date: new Date(2026, 2, 1 + (i % 28), 9 + (i % 9), (i * 7) % 60).toISOString(),
    remark: REMARKS[i % REMARKS.length],
    course: COURSES[i % COURSES.length],
    city: CITIES[i % CITIES.length],
    owner: OWNERS[i % OWNERS.length],
    score: 20 + ((i * 13) % 70),
    school: SCHOOLS[i % SCHOOLS.length],
    cutoff: (150 + ((i * 7) % 50)).toFixed(1),
    // Flags the backend should send for the tabs and the card chips.
    followUp: i % 9 === 0, // "Follow-up today" tab
    callPending: i % 2 === 0, // hot leads that still need a call
    registeredToday: i < 3, // "+N today" chip
  }));

const fetchLeads = () =>
  new Promise((resolve) => {
    // const { data } = await axios.get("/api/leads"); return data;
    setTimeout(() => resolve(buildDummyLeads()), 400);
  });

const saveStage = async (ids, stage, note) => {
  // await axios.patch("/api/leads/stage", { ids, stage, note });
  return { ids, stage, note };
};

/* -------------------------------------------------------------------------- */
/*  Columns. A column can be added only if the backend sends that field.       */
/* -------------------------------------------------------------------------- */

const ALL_COLUMNS = [
  { key: "name", label: "Registered Name" },
  { key: "stage", label: "Lead Stage" },
  { key: "mobile", label: "Registered Mobile" },
  { key: "email", label: "Email" },
  { key: "campaign", label: "Registration Campaign" },
  { key: "date", label: "Registration Date" },
  { key: "remark", label: "Lead Remark" },
  { key: "course", label: "Course" },
  { key: "city", label: "City" },
  { key: "owner", label: "Lead Owner" },
  { key: "score", label: "Lead Score" },
  { key: "school", label: "School Name" },
  { key: "cutoff", label: "Cut-off Mark" },
];
const DEFAULT_VISIBLE = ["name", "stage", "mobile", "campaign", "date", "remark"];

const TABS = [
  { key: "all", label: "All leads", match: () => true },
  { key: "mine", label: "My leads", match: (l) => l.owner === CURRENT_USER },
  { key: "hot", label: "Hot", match: (l) => l.stage === "Hot" },
  { key: "followup", label: "Follow-up today", match: (l) => l.followUp },
];

const CHIP_TONES = {
  gold: { background: "#FFF1B8", color: "#4A3B00" },
  maroon: { background: "#F6E3E3", color: "#800000" },
  gray: { background: "#ECE9E9", color: "#444444" },
};

const formatDate = (iso) =>
  new Date(iso).toLocaleString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const shortDate = (iso) => new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });

const unique = (arr) => [...new Set(arr)].sort();

const StageBadge = ({ stage }) => {
  const tone =
    stage === "Hot" || stage === "Submitted"
      ? "font-semibold text-[color:var(--accent)]"
      : stage === "Closed" || stage === "Not Reachable"
      ? "text-[color:var(--muted)]"
      : "text-[color:var(--text)]";
  return (
    <span
      className={`lm-pill inline-block whitespace-nowrap rounded-full border border-[color:var(--border)] bg-[color:var(--soft)] text-xs md:text-sm ${tone}`}
    >
      {stage}
    </span>
  );
};

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

const LeadsDetails = ({ onAddLead = () => {} }) => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visibleKeys, setVisibleKeys] = useState(DEFAULT_VISIBLE);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [view, setView] = useState("table");
  const [tab, setTab] = useState("all");
  const [year, setYear] = useState("all");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ stage: "", campaign: "", course: "", owner: "" });
  const [selected, setSelected] = useState(new Set());
  const [pageSize, setPageSize] = useState(10);
  const [shown, setShown] = useState(10);
  const [stageModal, setStageModal] = useState(false);
  const [newStage, setNewStage] = useState("");
  const [note, setNote] = useState("");
  const [justChanged, setJustChanged] = useState(new Set());
  const [toast, setToast] = useState(null);
  const [draggedColumn, setDraggedColumn] = useState(null);
  const [deleteColumnKey, setDeleteColumnKey] = useState(null);
  const [trashHover, setTrashHover] = useState(false);
  const pickerRef = useRef(null);

  useEffect(() => {
    fetchLeads().then((d) => {
      setLeads(d);
      const latest = Math.max(...d.map((l) => new Date(l.date).getFullYear()));
      if (Number.isFinite(latest)) setYear(String(latest));
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    const close = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) setPickerOpen(false);
    };
    const esc = (e) => e.key === "Escape" && (setPickerOpen(false), setStageModal(false));
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, []);

  const availableColumns = useMemo(
    () => ALL_COLUMNS.filter((c) => leads.some((l) => l[c.key] !== undefined && l[c.key] !== null)),
    [leads]
  );
  const visibleColumns = useMemo(
    () => visibleKeys.map((k) => availableColumns.find((c) => c.key === k)).filter(Boolean),
    [visibleKeys, availableColumns]
  );
  const hiddenColumns = useMemo(
    () => availableColumns.filter((c) => !visibleKeys.includes(c.key)),
    [availableColumns, visibleKeys]
  );

  /* Quick view: year wise. Years come from the lead dates, newest first. */
  const years = useMemo(
    () => [...new Set(leads.map((l) => new Date(l.date).getFullYear()))].sort((a, b) => b - a),
    [leads]
  );
  const yearLeads = useMemo(
    () => (year === "all" ? leads : leads.filter((l) => String(new Date(l.date).getFullYear()) === year)),
    [leads, year]
  );

  const filterDefs = [
    { key: "stage", label: "Lead Stage", options: STAGES },
    { key: "campaign", label: "Campaign Source", options: unique(leads.map((l) => l.campaign).filter(Boolean)) },
    { key: "course", label: "Course", options: unique(leads.map((l) => l.course).filter(Boolean)) },
    { key: "owner", label: "Lead Owner", options: unique(leads.map((l) => l.owner).filter(Boolean)) },
  ].filter((f) => f.options.length > 0);

  const stageCounts = useMemo(() => {
    const c = {};
    STAGES.forEach((s) => (c[s] = yearLeads.filter((l) => l.stage === s).length));
    return c;
  }, [yearLeads]);

  const tabCounts = useMemo(() => {
    const c = {};
    TABS.forEach((t) => (c[t.key] = yearLeads.filter(t.match).length));
    return c;
  }, [yearLeads]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const inTab = TABS.find((t) => t.key === tab).match;
    return yearLeads.filter(
      (l) =>
        justChanged.has(l.id) ||
        (inTab(l) &&
          Object.entries(filters).every(([k, v]) => !v || l[k] === v) &&
          (!q || [l.name, l.mobile, l.email, l.remark].some((v) => String(v ?? "").toLowerCase().includes(q))))
    );
  }, [yearLeads, tab, search, filters, justChanged]);

  const rows = filtered.slice(0, shown);
  const allSelected = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const hasFilters = search || Object.values(filters).some(Boolean);

  /* Summary cards. Plain numbers and short text, no graphs. */
  const total = yearLeads.length;
  const pct = (n) => (total ? Math.round((n / total) * 100) : 0);
  const newCount = stageCounts.New ?? 0;
  const hotCount = stageCounts.Hot ?? 0;
  const submittedCount = stageCounts.Submitted ?? 0;

  const resetPaging = () => setShown(pageSize);
  const setFilter = (k, v) => {
    setFilters((p) => ({ ...p, [k]: v }));
    setJustChanged(new Set());
    resetPaging();
  };
  const changeTab = (key) => {
    setTab(key);
    setJustChanged(new Set());
    resetPaging();
  };
  const clearAll = () => {
    setSearch("");
    setFilters({ stage: "", campaign: "", course: "", owner: "" });
    setJustChanged(new Set());
    resetPaging();
  };

  const toggleRow = (id) =>
    setSelected((p) => {
      const n = new Set(p);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  const toggleAll = () =>
    setSelected((p) => {
      const n = new Set(p);
      rows.forEach((r) => (allSelected ? n.delete(r.id) : n.add(r.id)));
      return n;
    });

  const openStageModal = () => {
    setNewStage("");
    setNote("");
    setStageModal(true);
  };

  const saveStageChange = async (e) => {
    e.preventDefault();
    if (!newStage) return;
    const ids = [...selected];
    const prev = new Map(leads.filter((l) => ids.includes(l.id)).map((l) => [l.id, l.stage]));
    setLeads((p) => p.map((l) => (ids.includes(l.id) ? { ...l, stage: newStage } : l)));
    // Changed leads stay visible (highlighted) even if they no longer match the active filter.
    setJustChanged(new Set(ids));
    setToast({ count: ids.length, stage: newStage, prev });
    setSelected(new Set());
    setStageModal(false);
    await saveStage(ids, newStage, note);
  };

  const dismissToast = () => {
    setToast(null);
    setJustChanged(new Set());
  };

  const undoStage = () => {
    if (!toast) return;
    setLeads((p) => p.map((l) => (toast.prev.has(l.id) ? { ...l, stage: toast.prev.get(l.id) } : l)));
    // Call the API here too to restore the previous stages.
    dismissToast();
  };

  /* Exports only the selected leads. With nothing selected it falls back to the leads that match the current tab, filters and search. Uses the visible columns. */
  const exportCsv = () => {
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const head = visibleColumns.map((c) => esc(c.label)).join(",");
    const source = selected.size > 0 ? leads.filter((l) => selected.has(l.id)) : filtered;
    const body = source
      .map((l) => visibleColumns.map((c) => esc(c.key === "date" ? formatDate(l.date) : l[c.key])).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([`${head}\n${body}`], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "leads.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const moveColumn = (fromKey, toKey) => {
    if (!fromKey || !toKey || fromKey === toKey) return;
    setVisibleKeys((current) => {
      const next = [...current];
      const from = next.indexOf(fromKey);
      const to = next.indexOf(toKey);
      if (from < 0 || to < 0) return current;
      next.splice(from, 1);
      next.splice(to, 0, fromKey);
      return next;
    });
  };

  const confirmRemoveColumn = () => {
    if (!deleteColumnKey) return;
    setVisibleKeys((current) => current.filter((key) => key !== deleteColumnKey));
    setDeleteColumnKey(null);
    setTrashHover(false);
  };

  const renderCell = (col, lead) => {
    switch (col.key) {
      case "name":
        return <span className="font-medium text-[color:var(--accent)]">{lead.name}</span>;
      case "stage":
        return <StageBadge stage={lead.stage} />;
      case "date":
        return <span className="whitespace-nowrap">{formatDate(lead.date)}</span>;
      case "mobile":
        return (
          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <a
              href={`tel:${String(lead.mobile ?? "").replace(/[^\d+]/g, "")}`}
              aria-label={`Call ${lead.name}`}
              title={`Call ${lead.name}`}
              className="inline-flex items-center text-[color:var(--accent)] transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ring)]"
            >
              <Phone size={16} strokeWidth={2.4} />
            </a>
            <span>{lead.mobile}</span>
          </span>
        );
      case "remark":
        return (
          <span className="block max-w-sm truncate" title={lead.remark}>
            {lead.remark}
          </span>
        );
      case "score":
        return (
          <span className="inline-flex items-center gap-2">
            <span className="block h-2 w-20 overflow-hidden rounded-full bg-[color:var(--soft)]">
              <span
                className="block h-full rounded-full bg-[color:var(--gold)]"
                style={{ width: `${Math.min(100, Number(lead.score) || 0)}%` }}
              />
            </span>
            <span className="text-xs md:text-sm">{lead.score}</span>
          </span>
        );
      default:
        return lead[col.key] ?? "-";
    }
  };

  const theme = {
    "--text": colors.text,
    "--gray": colors.gray,
    "--muted": colors.muted,
    "--accent": colors.accent,
    "--gold": colors.secondary,
    "--surface": colors.primary,
    "--soft": "#F5F5F5",
    "--border": "#80808040",
    "--ring": colors.accent,
    backgroundColor: "#F7F6F5",
  };

  const field =
    "lm-field w-full rounded-md border border-[color:var(--border)] bg-[color:var(--surface)] text-sm text-[color:var(--text)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ring)] md:text-base";
  const primaryBtn =
    "lm-btn rounded-md bg-[color:var(--accent)] text-sm font-medium text-white hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ring)] disabled:opacity-40 md:text-base";
  const outlineBtn =
    "lm-btn rounded-md border border-[color:var(--border)] bg-[color:var(--surface)] text-sm font-medium text-[color:var(--text)] hover:border-[color:var(--accent)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ring)] md:text-base";
  // Yellow by default, maroon on hover.
  const moreBtn =
    "lm-btn rounded-md border border-[color:var(--gold)] bg-[color:var(--gold)] text-sm font-semibold text-[color:var(--text)] transition-colors hover:border-[color:var(--accent)] hover:bg-[color:var(--accent)] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ring)] md:text-base";

  return (
    <div style={theme} className="lm text-[color:var(--text)]">
      <style>{SCOPED_CSS}</style>

      {/* Header */}
      <header className="flex flex-col gap-4">
        <div className="text-xs text-[color:var(--muted)] md:text-sm">Admissions &nbsp;/&nbsp; Leads</div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-[color:var(--accent)] md:text-[30px]">Lead Manager</h1>
              <span
                className="lm-chip rounded-full text-xs font-semibold md:text-sm"
                style={CHIP_TONES.gold}
              >
                {loading ? "-" : total} leads
              </span>

              {/* Quick view: year wise */}
              <div className="lm-qv">
                <label htmlFor="quick-view-year" className="lm-qv-label">Quick View :</label>
                <span className="lm-qv-wrap">
                  <select
                    id="quick-view-year"
                    className="lm-qv-select"
                    value={year}
                    onChange={(e) => {
                      setYear(e.target.value);
                      setJustChanged(new Set());
                      resetPaging();
                    }}
                  >
                    {years.map((y) => (
                      <option key={y} value={String(y)}>{y}</option>
                    ))}
                    <option value="all">All years</option>
                  </select>
                  <ChevronDown size={16} strokeWidth={2.4} aria-hidden="true" />
                </span>
              </div>
            </div>
            <div className="h-1 w-14 rounded-sm bg-[color:var(--gold)]" />
            
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={exportCsv} className={`${outlineBtn} lm-btn-lg inline-flex items-center gap-2`}>
              <Upload size={18} />
              {selected.size > 0 ? `Export selected (${selected.size})` : "Export"}
            </button>
            <button
              type="button"
              onClick={onAddLead}
              className="lm-btn-lg inline-flex items-center gap-2 bg-[color:var(--accent)] text-sm font-semibold text-white hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ring)] md:text-base"
              style={{ paddingLeft: 20, paddingRight: 20 }}
            >
              <Plus size={18} />
              Add Lead
            </button>
          </div>
        </div>

        {/* View tabs and table / board switch */}
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[color:var(--border)]">
          <div className="flex items-end gap-2 overflow-x-auto" role="tablist" aria-label="Lead views">
            {TABS.map((t) => {
              const on = tab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => changeTab(t.key)}
                  className={`lm-tab -mb-px inline-flex items-center gap-2 whitespace-nowrap border-b-[3px] text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ring)] md:text-base ${
                    on
                      ? "border-[color:var(--accent)] font-semibold text-[color:var(--accent)]"
                      : "border-transparent font-medium text-[#444] hover:text-[color:var(--accent)]"
                  }`}
                >
                  {t.label}
                  <span
                    className="lm-count rounded-full text-xs font-semibold"
                    style={on ? { background: "#800000", color: "#fff" } : CHIP_TONES.gray}
                  >
                    {loading ? "-" : tabCounts[t.key]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="lm-seg mb-1.5 inline-flex rounded-lg bg-[#ECE9E9]">
            {["table", "board"].map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={`lm-seg-btn rounded-md text-sm capitalize focus:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ring)] ${
                  view === v ? "bg-[color:var(--accent)] font-semibold text-white" : "font-medium text-[#333]"
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </header>

      
      {/* Filters */}
      <section className="lm-filters lm-mt border border-[color:var(--border)] bg-[color:var(--surface)]" aria-label="Lead filters">
        <span className="lm-filter-accent" aria-hidden="true" />
        <div className="lm-filter-layout">
          <label className="lm-filter-search block min-w-0">
            <span className="sr-only">Search leads</span>
            <span className="lm-filter-searchbox">
              <Search size={18} aria-hidden="true" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setJustChanged(new Set());
                  resetPaging();
                }}
                placeholder="Name, mobile, email"
                className={`${field} w-full`}
              />
            </span>
          </label>

          {filterDefs.map((f) => {
            const Icon =
              f.key === "stage" ? Users :
              f.key === "campaign" ? Megaphone :
              f.key === "course" ? GraduationCap :
              UserRound;

            return (
              <label key={f.key} className="lm-filter-item block min-w-0">
                <span className="lm-filter-label">
                  <Icon size={19} strokeWidth={2.2} aria-hidden="true" />
                  {f.label}
                </span>
                <select
                  value={filters[f.key]}
                  onChange={(e) => setFilter(f.key, e.target.value)}
                  className={`${field} w-full`}
                >
                  <option value="">All</option>
                  {f.options.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </label>
            );
          })}

          <button
            type="button"
            onClick={clearAll}
            disabled={!hasFilters}
            className="lm-clear-filter disabled:cursor-default disabled:opacity-60"
          >
            <RotateCcw size={17} strokeWidth={2.2} aria-hidden="true" />
            Clear Filters
          </button>
        </div>
      </section>

      {/* Actions */}
      <div className="lm-mt flex min-h-[40px] flex-wrap items-center gap-3">
        {selected.size > 0 ? (
          <>
            <span className="text-sm font-medium md:text-base">{selected.size} selected</span>
            <button type="button" onClick={openStageModal} className={primaryBtn}>
              Change Stage
            </button>
            <button type="button" onClick={() => setSelected(new Set())} className={outlineBtn}>
              Clear
            </button>
          </>
        ) : (
          <span className="text-sm text-[color:var(--muted)] md:text-base">Lead stage actions are available when leads are selected in Board view</span>
        )}

        {view === "table" && (
          <div className="lm-mobile-actions relative ml-auto flex items-center gap-2" ref={pickerRef}>
            <button
              type="button"
              aria-label="Drop a column here to remove it"
              title="Drag a column here to remove it"
              onDragOver={(e) => { e.preventDefault(); setTrashHover(true); }}
              onDragLeave={() => setTrashHover(false)}
              onDrop={(e) => {
                e.preventDefault();
                const key = e.dataTransfer.getData("text/plain") || draggedColumn;
                setTrashHover(false);
                if (key) setDeleteColumnKey(key);
              }}
              className={`lm-trash ${trashHover ? "lm-drop-active" : ""}`}
            >
              <Trash2 size={19} />
            </button>
            <button
              type="button"
              onClick={() => setPickerOpen((o) => !o)}
              aria-haspopup="true"
              aria-expanded={pickerOpen}
              aria-label="Add columns"
              title="Add columns"
              className={`${outlineBtn} inline-flex items-center gap-2`}
            >
              <Columns3 size={18} />
              {hiddenColumns.length > 0 && (
                <span className="lm-pill rounded-full bg-[color:var(--accent)] text-xs font-semibold text-white">
                  {hiddenColumns.length}
                </span>
              )}
            </button>
            {pickerOpen && (
              <div
                className="lm-pop absolute right-0 z-20 w-72 rounded-md border border-[color:var(--border)] bg-[color:var(--surface)] shadow-lg"
                style={{ top: "calc(100% + 8px)" }}
              >
                <p className="lm-pop-item text-xs text-[color:var(--muted)] md:text-sm">Click a name to add its column</p>
                {hiddenColumns.length === 0 ? (
                  <p className="lm-pop-item text-sm">All columns are showing. Remove a column and it will appear here.</p>
                ) : (
                  <ul className="max-h-72 overflow-y-auto">
                    {hiddenColumns.map((c) => (
                      <li key={c.key}>
                        <button
                          type="button"
                          onClick={() => setVisibleKeys((p) => [...p, c.key])}
                          className="lm-pop-item flex w-full items-center justify-between rounded text-left text-sm hover:bg-[color:var(--soft)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ring)] md:text-base"
                        >
                          {c.label}
                          <Plus size={16} className="text-[color:var(--accent)]" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {view === "table" ? (
        <>
          {/* Table */}
          <div className="lm-table-wrap lm-mt-md overflow-x-auto rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)]">
            <table className="lm-table w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[color:var(--soft)]">
                  <th className="lm-cell w-10" aria-label="Select individual leads"></th>
                  {visibleColumns.map((c) => (
                    <th
                      key={c.key}
                      draggable
                      onDragStart={(e) => {
                        setDraggedColumn(c.key);
                        e.dataTransfer.effectAllowed = "move";
                        e.dataTransfer.setData("text/plain", c.key);
                      }}
                      onDragEnd={() => setDraggedColumn(null)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        const from = e.dataTransfer.getData("text/plain") || draggedColumn;
                        moveColumn(from, c.key);
                        setDraggedColumn(null);
                      }}
                      className={`lm-cell whitespace-nowrap font-semibold cursor-grab select-none ${draggedColumn === c.key ? "lm-dragging" : ""}`}
                      title="Drag to reorder; drag to the red bin to remove"
                    >
                      <span>{c.label}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan={visibleColumns.length + 1} className="lm-cell text-center text-[color:var(--muted)]">
                      Loading leads...
                    </td>
                  </tr>
                )}
                {!loading && rows.length === 0 && (
                  <tr>
                    <td colSpan={visibleColumns.length + 1} className="lm-cell text-center text-[color:var(--muted)]">
                      No leads match your filters.
                    </td>
                  </tr>
                )}
                {rows.map((lead) => (
                  <tr
                    key={lead.id}
                    style={{
                      ...(justChanged.has(lead.id) ? { backgroundColor: "#FDCC0333" } : {}),
                      animationDelay: `${Math.min(rows.indexOf(lead), 10) * 35}ms`,
                    }}
                    className={`border-t border-[color:var(--border)] hover:bg-[color:var(--soft)] ${
                      selected.has(lead.id) ? "bg-[color:var(--soft)]" : ""
                    }`}
                  >
                    <td className="lm-cell w-10">
                      <input
                        type="checkbox"
                        checked={selected.has(lead.id)}
                        onChange={() => toggleRow(lead.id)}
                        aria-label={`Select ${lead.name}`}
                        className="h-4 w-4 accent-[color:var(--accent)]"
                      />
                    </td>
                    {visibleColumns.map((c) => (
                      <td key={c.key} className="lm-cell align-middle">
                        {renderCell(c, lead)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          {!loading && (
            <div className="lm-mt flex flex-wrap items-center justify-between gap-3 text-sm text-[color:var(--muted)] md:text-base">
              <span>
                Showing {rows.length} of {filtered.length}
              </span>
              {filtered.length > shown && (
                <button type="button" onClick={() => setShown((n) => n + pageSize)} className={moreBtn}>
                  Show More Leads
                </button>
              )}
              <label className="flex items-center gap-2">
                Show Rows
                <select
                  value={pageSize}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    setPageSize(n);
                    setShown(n);
                  }}
                  className="lm-field rounded-md border border-[color:var(--border)] bg-[color:var(--surface)] text-[color:var(--text)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ring)]"
                >
                  {[10, 25, 50].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
        </>
      ) : (
        /* Board: one column per stage. Use "Change Stage" above to move the selected leads. */
        <div className="lm-mt-md overflow-x-auto">
          {loading ? (
            <p className="text-center text-[color:var(--muted)]">Loading leads...</p>
          ) : (
            <div className="flex items-start gap-4">
              {STAGES.map((s) => {
                const items = filtered.filter((l) => l.stage === s);
                return (
                  <section
                    key={s}
                    aria-label={`${s} leads`}
                    className="lm-bcol w-64 shrink-0 border border-[color:var(--border)] bg-[color:var(--soft)]"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-semibold md:text-base">{s}</h2>
                      <span className="lm-pill rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] text-xs md:text-sm">
                        {items.length}
                      </span>
                    </div>
                    <ul className="lm-mt-md flex flex-col gap-3">
                      {items.length === 0 && <li className="text-sm text-[color:var(--muted)]">No leads</li>}
                      {items.map((lead) => (
                        <li
                          key={lead.id}
                          className={`lm-bcard border bg-[color:var(--surface)] ${
                            selected.has(lead.id) ? "border-[color:var(--accent)]" : "border-[color:var(--border)]"
                          }`}
                          style={justChanged.has(lead.id) ? { backgroundColor: "#FDCC0333" } : undefined}
                        >
                          <label className="flex items-start gap-2">
                            <input
                              type="checkbox"
                              checked={selected.has(lead.id)}
                              onChange={() => toggleRow(lead.id)}
                              aria-label={`Select ${lead.name}`}
                              className="mt-1 h-4 w-4 shrink-0 accent-[color:var(--accent)]"
                            />
                            <span className="block min-w-0">
                              <span className="block truncate text-sm font-medium text-[color:var(--accent)] md:text-base">
                                {lead.name}
                              </span>
                              <span className="block truncate text-xs text-[color:var(--muted)] md:text-sm">
                                {lead.course}
                              </span>
                              <span className="lm-mt-sm block text-xs text-[color:var(--muted)] md:text-sm">
                                {lead.campaign}, {shortDate(lead.date)}
                              </span>
                            </span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Stage change confirmation with undo */}
      {toast && (
        <div
          role="status"
          className="lm-toast fixed left-1/2 z-40 flex max-w-[92vw] -translate-x-1/2 flex-wrap items-center gap-3 rounded-lg border-l-4 border-[color:var(--gold)] bg-[color:var(--text)] text-sm text-white shadow-xl md:text-base"
          style={{ bottom: 24 }}
        >
          <span>
            {toast.count} lead{toast.count > 1 ? "s" : ""} moved to <strong>{toast.stage}</strong>
          </span>
          <button
            type="button"
            onClick={undoStage}
            className="font-semibold text-[color:var(--gold)] underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--gold)]"
          >
            Undo
          </button>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss"
            className="rounded text-white/70 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--gold)]"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Remove-column confirmation */}
      {deleteColumnKey && (
        <div className="lm-overlay fixed inset-0 z-50 grid place-items-center bg-black/40" onMouseDown={() => setDeleteColumnKey(null)}>
          <div role="dialog" aria-modal="true" aria-labelledby="delete-column-title" onMouseDown={(e) => e.stopPropagation()} className="lm-modal w-full max-w-sm rounded-xl bg-white shadow-xl">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-red-50 text-red-600"><Trash2 size={20} /></span>
              <div>
                <h2 id="delete-column-title" className="text-lg font-semibold text-[#222]">Remove this column?</h2>
                <p className="lm-mt-sm text-sm text-[#666]">
                  The “{ALL_COLUMNS.find((c) => c.key === deleteColumnKey)?.label}” column will be hidden from the table. You can add it again using Add Columns.
                </p>
              </div>
            </div>
            <div className="lm-mt-lg flex justify-end gap-3">
              <button type="button" onClick={() => setDeleteColumnKey(null)} className={outlineBtn}>Cancel</button>
              <button type="button" onClick={confirmRemoveColumn} className="lm-btn rounded-md bg-[#B42318] text-sm font-semibold text-white hover:bg-[#921B13]">Remove Column</button>
            </div>
          </div>
        </div>
      )}

      {/* Change Stage dialog */}
      {stageModal && (
        <div className="lm-overlay fixed inset-0 z-50 grid place-items-center bg-black/40" onMouseDown={() => setStageModal(false)}>
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="stage-title"
            onMouseDown={(e) => e.stopPropagation()}
            onSubmit={saveStageChange}
            className="lm-modal w-full max-w-md rounded-lg bg-[color:var(--surface)] text-[color:var(--text)] shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="stage-title" className="text-xl font-semibold">
                  Change Stage
                </h2>
                <p className="lm-mt-sm text-sm text-[color:var(--muted)] md:text-base">
                  {selected.size} lead{selected.size > 1 ? "s" : ""} selected
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStageModal(false)}
                aria-label="Close"
                className="rounded text-[color:var(--muted)] hover:text-[color:var(--accent)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ring)]"
              >
                <X size={20} />
              </button>
            </div>

            <label className="lm-mt-lg block">
              <span className="block text-sm font-medium md:text-base">Lead Stage</span>
              <select value={newStage} onChange={(e) => setNewStage(e.target.value)} className={`${field} lm-mt-sm`} autoFocus>
                <option value="">Select stage</option>
                {STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <label className="lm-mt block">
              <span className="block text-sm font-medium md:text-base">Note (optional)</span>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value.slice(0, 1024))}
                rows={3}
                className={`${field} lm-mt-sm`}
              />
              <span className="lm-mt-sm block text-xs text-[color:var(--muted)] md:text-sm">{note.length}/1024</span>
            </label>

            <div className="lm-mt-lg flex justify-end gap-3">
              <button type="button" onClick={() => setStageModal(false)} className={outlineBtn}>
                Cancel
              </button>
              <button type="submit" disabled={!newStage} className={primaryBtn}>
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default LeadsDetails;