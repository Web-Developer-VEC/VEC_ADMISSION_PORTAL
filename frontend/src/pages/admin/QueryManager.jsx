import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import styles from "./QueryManager.module.css";

// Replace these sample records with your backend data.
const SAMPLE_STAFF = [
  { id: "s1", name: "Priya Sharma" },
  { id: "s2", name: "Kavitha Devi" },
  { id: "s3", name: "Suresh Kumar" },
];

const student = (text, time) => ({ from: "student", text, time });
const admin = (text, time) => ({ from: "admin", text, time });

const SAMPLE_QUERIES = [
  {
    id: 1051, name: "Arun Prakash", email: "arun.p@example.com", phone: "+91 90000 00001",
    city: "Madurai", course: "B.E. Computer Science and Engineering",
    applicationNo: "APP-0001", assignedTo: "s1", category: "Fees Details", status: "Open",
    messages: [student("Could you share the fee structure for first year?", "28 Dec, 9:31 PM")],
  },
  {
    id: 1050, name: "Divya Lakshmi", email: "divya.l@example.com", phone: "+91 90000 00002",
    city: "Salem", course: "B.Tech Artificial Intelligence and Data Science",
    applicationNo: "APP-0002", assignedTo: "s2", category: "Form Correction", status: "In Progress",
    messages: [
      student("I entered my date of birth wrongly. How can I change it?", "27 Dec, 11:05 AM"),
      admin("We are checking your application and will update you shortly.", "27 Dec, 2:40 PM"),
    ],
  },
  {
    id: 1049, name: "Mohamed Irfan", email: "irfan.m@example.com", phone: "+91 90000 00003",
    city: "Chennai", course: "B.E. Electronics and Communication Engineering",
    applicationNo: "APP-0003", assignedTo: "s3", category: "Cutoff Details", status: "Closed",
    messages: [
      student("What was last year's cutoff for ECE?", "24 Dec, 4:12 PM"),
      admin("Please visit the admission office for the official cutoff list.", "26 Dec, 10:00 AM"),
    ],
  },
  {
    id: 1048, name: "Sneha Raman", email: "sneha.r@example.com", phone: "+91 90000 00004",
    city: "Trichy", course: "B.E. Mechanical Engineering",
    applicationNo: "APP-0004", assignedTo: "", category: "General Query", status: "Open",
    messages: [student("Is hostel accommodation available for first years?", "23 Dec, 8:50 AM")],
  },
];


const EXTRA = {
  1051: { leadStage: "New", applicationStage: "Submitted" },
  1050: { leadStage: "Follow up", applicationStage: "Under review", lastRepliedBy: "Kavitha Devi" },
  1049: { leadStage: "Not Reachable", applicationStage: "Submitted", lastRepliedBy: "Suresh Kumar", firstClosure: "26/12/2026" },
};
SAMPLE_QUERIES.forEach((q) => Object.assign(q,
  { state: "Tamil Nadu", program: "UG", applicationName: "Application form" }, EXTRA[q.id]));

const STATUSES = ["Open", "In Progress", "Closed"];
const QUICK_REPLIES = [
  "Thanks for contacting VEC. We are checking this for you.",
  "Please visit the college campus for further details.",
  "Your request has been updated. Kindly verify it.",
];

const cx = (...names) => names.filter(Boolean).map((name) => styles[name] || name).join(" ");
const tone = (status = "") => status.toLowerCase().replace(/\s+/g, "-");
const now = () => new Date().toLocaleString("en-IN", {
  day: "numeric", month: "short", hour: "numeric", minute: "2-digit",
});

export default function QueryManager({ initialQueries = SAMPLE_QUERIES, staffList = SAMPLE_STAFF }) {
  const [queries, setQueries] = useState(initialQueries);
  const [filter, setFilter] = useState("All");
  const [staffFilter, setStaffFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [drafts, setDrafts] = useState({});
  const [newestFirst, setNewestFirst] = useState(true);
  const [category, setCategory] = useState("All");
  const [course, setCourse] = useState("All");
  const chat = useRef(null);

  const term = search.trim().toLowerCase();
  const byStaff = useMemo(
    () => queries.filter((q) => staffFilter === "all" || (q.assignedTo || "") === staffFilter),
    [queries, staffFilter]
  );
  const visible = useMemo(() => byStaff.filter((q) => {
    const haystack = `${q.id} ${q.name} ${q.category} ${q.applicationNo} ${q.course}`.toLowerCase();
    return (filter === "All" || q.status === filter) && haystack.includes(term);
  }), [byStaff, filter, term]);

  const selected = queries.find((q) => q.id === selectedId) || null;
  const draft = selected ? (drafts[selected.id] || "") : "";
  const people = [{ id: "all", name: "All staff" }, ...staffList, { id: "", name: "Unassigned" }];
  const count = (status) => status === "All"
    ? byStaff.length
    : byStaff.filter((q) => q.status === status).length;

  useEffect(() => {
    if (chat.current) chat.current.scrollTop = chat.current.scrollHeight;
  }, [selected?.id, selected?.messages?.length]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setSelectedId(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const updateSelected = (change) => {
    if (!selected) return;
    const id = selected.id;
    setSelectedId(id);
    setQueries((list) => list.map((q) => q.id === id ? change(q) : q));
  };

  const setDraft = (value) => {
    if (!selected) return;
    setDrafts((current) => ({ ...current, [selected.id]: value }));
  };

  const sendReply = (event) => {
    event.preventDefault();
    const message = draft.trim();
    if (!message || !selected || selected.status === "Closed") return;
    updateSelected((q) => ({
      ...q,
      status: q.status === "Open" ? "In Progress" : q.status,
      messages: [...q.messages, admin(message, now())],
      lastRepliedBy: staffList.find((p) => p.id === q.assignedTo)?.name || "Admissions Office",
    }));
    setDraft("");
  };

  const selectStaff = (id) => {
    setStaffFilter(id);
    setSelectedId(null);
  };

  const officer = (id) => staffList.find((p) => p.id === id)?.name || "Unassigned";
  const rows = visible
    .filter((q) => (category === "All" || q.category === category) && (course === "All" || q.course === course))
    .sort((a, b) => (newestFirst ? b.id - a.id : a.id - b.id));
  const changeStatus = (status) => updateSelected((q) => ({
    ...q, status,
    firstClosure: q.firstClosure || (status === "Closed" ? new Date().toLocaleDateString("en-GB") : undefined),
  }));
  const unique = (key) => ["All", ...new Set(queries.map((q) => q[key]))];
  const clearFilters = () => {
    setSearch(""); setCategory("All"); setCourse("All"); setFilter("All"); selectStaff("all");
  };
  const exportCsv = () => {
    const cell = (v) => `"${String(v || "").replace(/^([=@])/, "'$1").replace(/"/g, '""')}"`;
    const lines = [["Ticket ID", "Name", "Category", "Assigned To", "Status"],
      ...rows.map((q) => [q.id, q.name, q.category, officer(q.assignedTo), q.status])];
    const url = URL.createObjectURL(new Blob([lines.map((l) => l.map(cell).join(",")).join("\n")], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "student-queries.csv";
    link.click();
    URL.revokeObjectURL(url);
  };
  const initials = (name) => name.split(" ").map((w) => w[0]).slice(0, 2).join("");

  return (
    <section className={cx("qm")}>
      <p className={cx("crumbs")}>Admissions / Queries</p>
      <header className={cx("head")}>
        <h1>Query Manager</h1>
        <span className={cx("total")}>{queries.length} tickets</span>
        <button type="button" className={cx("outline")} onClick={exportCsv}>Export</button>
      </header>

      <nav className={cx("tabs")} aria-label="Filter by status">
        {["All", ...STATUSES].map((status) => (
          <button type="button" key={status} aria-pressed={filter === status}
            className={cx(filter === status && "on")} onClick={() => setFilter(status)}>
            {status === "All" ? "All tickets" : status}<b>{count(status)}</b>
          </button>
        ))}
      </nav>

      <div className={cx("filters")}>
        <label>Search
          <input type="search" placeholder="Name, ticket, application no" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <label>Category
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {unique("category").map((v) => <option key={v}>{v}</option>)}
          </select>
        </label>
        <label>Course
          <select value={course} onChange={(e) => setCourse(e.target.value)}>
            {unique("course").map((v) => <option key={v}>{v}</option>)}
          </select>
        </label>
        <label>Assigned To
          <select value={staffFilter} onChange={(e) => selectStaff(e.target.value)}>
            {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
        <button type="button" className={cx("outline")} onClick={clearFilters}>Clear Filters</button>
      </div>

      <div className={cx("scroller")}>
        <table>
          <thead>
            <tr>
              <th><button type="button" onClick={() => setNewestFirst(!newestFirst)}>Ticket ID {newestFirst ? "↓" : "↑"}</button></th>
              <th>Name</th><th>Category</th><th>Assigned To</th><th>Status</th><th>Last Replied By</th><th>First Closure</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((q) => {
              const open = selected?.id === q.id;
              const toggle = () => setSelectedId(open ? null : q.id);
              return (
                <Fragment key={q.id}>
                  <tr className={cx("record", open && "on")} onClick={toggle}>
                    <td>{q.id}</td>
                    <td><button type="button" className={cx("link")} aria-expanded={open}
                      onClick={(e) => { e.stopPropagation(); toggle(); }}>{q.name}</button></td>
                    <td>{q.category}</td>
                    <td>{officer(q.assignedTo)}</td>
                    <td><span className={cx("badge", tone(q.status))}>{q.status}</span></td>
                    <td>{q.lastRepliedBy || "—"}</td>
                    <td>{q.firstClosure || "—"}</td>
                  </tr>
                  {open && (
                    <tr>
                      <td colSpan="7" className={cx("expand")}>
                        <div className={cx("detail")}>
                          <aside className={cx("card")}>
                            <div className={cx("who")}>
                              <span>{initials(q.name)}</span>
                              <div><h2>{q.name}</h2><p>Ticket ID: {q.id}</p></div>
                            </div>
                            <dl>
                              {[["Email Address", q.email], ["Mobile Number", q.phone], ["City", q.city], ["State", q.state],
                                ["Program", q.program], ["Course", q.course], ["Application No", q.applicationNo],
                                ["Application Name", q.applicationName]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v || "—"}</dd></div>)}
                            </dl>
                          </aside>

                          <div className={cx("main")}>
                            <div className={cx("card")}>
                              <h3>Ticket Status</h3>
                              <div className={cx("steps")}>
                                {STATUSES.map((st, i) => (
                                  <button type="button" key={st} aria-pressed={q.status === st}
                                    className={cx(i <= STATUSES.indexOf(q.status) && "done")}
                                    onClick={() => changeStatus(st)}>{st}</button>
                                ))}
                              </div>
                            </div>

                            <div className={cx("facts")}>
                              <div className={cx("card")}><small>Lead Stage</small><strong>{q.leadStage || "—"}</strong></div>
                              <div className={cx("card")}><small>Application Stage</small><strong>{q.applicationStage || "—"}</strong></div>
                              <div className={cx("card")}><small>Category</small><strong>{q.category}</strong></div>
                              <label className={cx("card")}><small>Assigned Owner</small>
                                <select value={q.assignedTo || ""} onChange={(e) => updateSelected((x) => ({ ...x, assignedTo: e.target.value }))}>
                                  <option value="">Unassigned</option>
                                  {staffList.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                              </label>
                            </div>

                            <div className={cx("card")}>
                              <h3>Ticket Conversation <b>{q.messages.length}</b></h3>
                              <div className={cx("timeline")} ref={chat}>
                                {q.messages.map((m, i) => (
                                  <article key={i} className={cx(m.from === "admin" && "admin")}>
                                    <time>{m.time}</time>
                                    <p><strong>{m.from === "admin" ? "Admissions Office" : q.name}</strong>{m.text}</p>
                                  </article>
                                ))}
                              </div>
                              {q.status === "Closed" ? (
                                <p className={cx("closedLine")}>Ticket has been Closed</p>
                              ) : (
                                <form onSubmit={sendReply}>
                                  <textarea rows="2" aria-label="Write a reply" placeholder="Write a reply"
                                    value={draft} onChange={(e) => setDraft(e.target.value)} />
                                  <div className={cx("quick")}>
                                    {QUICK_REPLIES.map((reply, i) => (
                                      <button type="button" key={reply} onClick={() => setDraft(reply)}>
                                        {["Checking", "Visit campus", "Updated"][i]}
                                      </button>
                                    ))}
                                    <button type="submit" className={cx("send")} disabled={!draft.trim()}>Send reply</button>
                                  </div>
                                </form>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
            {rows.length === 0 && <tr><td colSpan="7">No tickets found. Clear the filters to see all.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}