import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Clock, MessagesSquare } from "lucide-react";

/*
  NOTE: padding / margin classes start with "!" (important) because the
  project's global reset (* { margin:0; padding:0 }) overrides Tailwind's
  spacing classes otherwise. This also applies to "!mx-auto".
*/

/* ------------------------------------------------------------------ */
/* Dummy data. Replace with the backend response later.                */
/*                                                                     */
/* Shape of one query:                                                 */
/*   id          : string  (query status code shown at the top)         */
/*   type        : "Admission Query" | "General Query"                  */
/*   category    : string                                               */
/*   description : string  (what the student typed in the popup)        */
/*   date        : ISO date string                                      */
/*   status      : "Open" | "Closed"                                    */
/*   answer      : null  (not answered yet)                             */
/*                 or { by: string, text: string }                      */
/* ------------------------------------------------------------------ */
const DUMMY_QUERIES = [
  {
    id: "QRY-2026-1042",
    type: "Admission Query",
    category: "Fees Details",
    description:
      "I would like to know the complete fee structure for the B.Tech AI & DS program for the 2026-27 academic year, including tuition, hostel, transport and examination fees. I also want to know if the fees can be paid in two installments and whether there is any scholarship or fee concession available for students who scored above 95% in the 12th standard. Please share the last date for the first installment as well.",
    date: "2026-12-14",
    status: "Open",
    answer: {
      by: "Admission Office",
      text: "The complete fee structure for the 2026-27 academic year has been shared to your registered email. Fees can be paid in two installments, and the details of the installment dates and the merit-based concession for students above 95% will follow shortly from the accounts section. Please keep your 12th mark sheet ready for verification.",
    },
  },
  {
    id: "QRY-2026-1038",
    type: "Admission Query",
    category: "Form Correction",
    description:
      "My generated application form lists my department preference as IT instead of CSE. Please correct it before the counselling date.",
    date: "2026-12-12",
    status: "Open",
    answer: null,
  },
  {
    id: "QRY-2026-1019",
    type: "General Query",
    category: "Hostel",
    description:
      "Is there a hostel vacancy available for first-year female students in Block B? Please also tell me the room types available and the monthly charges for each.",
    date: "2026-12-05",
    status: "Closed",
    answer: {
      by: "Hostel Warden",
      text: "Rooms are available in Block B. Details of room types and monthly charges have been sent to your email.",
    },
  },
  {
    id: "QRY-2026-0994",
    type: "Admission Query",
    category: "Eligibility Criteria",
    description:
      "I have completed my diploma in Electronics. Am I eligible for lateral entry into the second year of B.Tech AI & DS?",
    date: "2026-11-28",
    status: "Closed",
    answer: {
      by: "Admission Office",
      text: "Yes, diploma holders in related branches are eligible for lateral entry. Please upload your diploma mark sheets.",
    },
  },
  {
    id: "QRY-2026-0981",
    type: "General Query",
    category: "Infrastructure",
    description:
      "Is the central library open on Sundays during the admission period? I want to visit the campus with my parents.",
    date: "2026-11-22",
    status: "Open",
    answer: null,
  },
];

/* Replace the body of this function with the real API call later, e.g.:

   const res = await fetch("/api/student/queries", { credentials: "include" });
   if (!res.ok) throw new Error("Failed to load queries");
   return res.json();
*/
const fetchMyQueries = () =>
  new Promise((resolve) => setTimeout(() => resolve(DUMMY_QUERIES), 400));

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const STATUS_STYLES = {
  Open: "bg-[#fde8ea] text-[#7a1c27]",
  Closed: "bg-[#e1f3e8] text-[#1e6b3a]",
};

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7a1c27]";

/*
  Text that shows only `lines` lines, then a "View more" / "View less" link.
  The link only appears when the text is really longer than `lines` lines.
*/
function ClampedText({ lines, className = "", children }) {
  const [expanded, setExpanded] = useState(false);
  const [canExpand, setCanExpand] = useState(false);
  const textRef = useRef(null);

  useLayoutEffect(() => {
    const el = textRef.current;
    if (!el || expanded) return;

    const check = () => setCanExpand(el.scrollHeight > el.clientHeight + 1);
    check();

    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, [children, expanded, lines]);

  const clampStyle = expanded
    ? undefined
    : {
        display: "-webkit-box",
        WebkitLineClamp: lines,
        WebkitBoxOrient: "vertical",
        overflow: "hidden",
      };

  return (
    <>
      <p
        ref={textRef}
        style={clampStyle}
        className={`[overflow-wrap:anywhere] ${className}`}
      >
        {children}
      </p>
      {(canExpand || expanded) && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className={`!mt-1 !p-0 border-0 bg-transparent text-[clamp(11px,0.72vw,16px)] font-semibold text-[#7a1c27] underline cursor-pointer ${focusRing}`}
        >
          {expanded ? "View less" : "View more"}
        </button>
      )}
    </>
  );
}

function QueryItem({ query }) {
  const answered = Boolean(query.answer);

  return (
    <article className="bg-white border border-[#e6e0e1] rounded-xl shadow-[0_1px_2px_rgba(30,5,10,0.04)] !px-[clamp(16px,1.8vw,36px)] !py-[clamp(12px,1.4vw,28px)]">
      {/* Top row: code, type, category | date, status */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="text-[clamp(11px,0.72vw,16px)] text-[#7d6b6e]">
          <span className="font-mono text-[#3b1a1f]">{query.id}</span>
          <span className="!mx-1.5">·</span>
          <span>{query.type}</span>
          <span className="!mx-1.5">·</span>
          <span>{query.category}</span>
        </p>

        <div className="flex items-center gap-3">
          <span className="text-[clamp(11px,0.72vw,16px)] text-[#7d6b6e]">
            {formatDate(query.date)}
          </span>
          <span
            className={`rounded-full !px-[clamp(8px,0.8vw,16px)] !py-[clamp(2px,0.25vw,5px)] text-[clamp(10px,0.66vw,14px)] font-semibold ${STATUS_STYLES[query.status]}`}
          >
            {query.status}
          </span>
        </div>
      </div>

      {/* Query text: 3 lines, then View more */}
      <div className="!mt-3">
        <ClampedText
          lines={3}
          className="text-[clamp(12px,0.81vw,19px)] leading-[1.6] text-[#4a3a3d]"
        >
          {query.description}
        </ClampedText>
      </div>

      {/* Bottom line: chat icon if answered, clock icon if not */}
      <div className="flex items-start gap-2.5 border-t border-[#ece6e7] !mt-4 !pt-4 text-[clamp(11px,0.72vw,16px)] leading-[1.5] text-[#4a3a3d]">
        {answered ? (
          <>
            <MessagesSquare
              size={16}
              className="mt-px shrink-0 text-[#7a1c27]"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              {/* Reply: 2 lines, then View more */}
              <ClampedText lines={2} className="text-[clamp(11px,0.72vw,16px)] leading-[1.5]">
                <strong className="font-semibold text-[#1f0a0d]">
                  {query.answer.by}:
                </strong>{" "}
                {query.answer.text}
              </ClampedText>
            </div>
          </>
        ) : (
          <>
            <Clock
              size={16}
              className="mt-px shrink-0 text-[#7d6b6e]"
              aria-hidden="true"
            />
            <p className="text-[#7d6b6e]">
              Awaiting response from the support team.
            </p>
          </>
        )}
      </div>
    </article>
  );
}

const MyQueries = () => {
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    fetchMyQueries()
      .then((data) => {
        if (!cancelled) setQueries(data);
      })
      .catch(() => {
        if (!cancelled) setError("Could not load your queries. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div
      className="min-h-screen bg-[#f7f5f5] !px-4 min-[521px]:!px-[5vw] min-[1000px]:!px-[11.5vw] !pb-14 font-[Inter,'Segoe_UI',system-ui,sans-serif] text-[#3b1a1f]"
      style={{ paddingTop: "calc(var(--header-height, 8rem) + clamp(24px, 3.5vw, 72px))" }}
    >
      <div className="max-w-[1600px] !mx-auto">
        {/* Page heading */}
        <header className="!mb-[clamp(20px,2vw,40px)]">
          <p className="!mb-[clamp(6px,0.5vw,12px)] text-[clamp(11px,0.65vw,15px)] leading-none font-semibold tracking-[1.8px] text-[#7a1c27]">
            STUDENT SUPPORT
          </p>
          <h2 className="text-[clamp(26px,1.75vw,44px)] leading-[1.15] font-semibold tracking-[-0.8px] text-[#7a1c27]">
            My Queries
          </h2>
          <p className="!mt-[clamp(6px,0.5vw,12px)] text-[clamp(13px,0.85vw,19px)] leading-[1.5] text-[#7d6b6e]">
            Track the status and support responses for queries you have already
            sent.
          </p>
        </header>

        {loading && (
          <p className="text-[14px] text-[#7d6b6e]" role="status">
            Loading your queries...
          </p>
        )}

        {error && (
          <p
            className="rounded-md bg-[#f8e4e6] !px-3 !py-2.5 text-[14px] text-[#5c121b]"
            role="alert"
          >
            {error}
          </p>
        )}

        {!loading && !error && queries.length === 0 && (
          <p className="text-[14px] text-[#7d6b6e]">
            You have not submitted any queries yet.
          </p>
        )}

        {!loading && !error && queries.length > 0 && (
          <div className="flex flex-col gap-[clamp(12px,1.35vw,28px)]">
            {queries.map((query) => (
              <QueryItem key={query.id} query={query} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyQueries;