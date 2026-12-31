import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, Clock, MessagesSquare } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api"; // same path as in QueryCard
import { useAuth } from "../../context/AuthContext";

/*
  NOTE: padding / margin classes start with "!" (important) because the
  project's global reset (* { margin:0; padding:0 }) overrides Tailwind's
  spacing classes otherwise. This also applies to "!mx-auto".

  The same applies to text alignment / color on headings: a global h2 style
  was centering "My Queries", so the heading uses "!text-left" and "!text-[...]".
*/

const QUERIES_URL = "/api/query";

/* Converts one backend document into the shape this page displays. */
const toQuery = (q) => {
  /* Latest reply that was not written by the student */
  const reply = [...(q.replies || [])]
    .reverse()
    .find((r) => r.senderRole !== "lead");

  return {
    id: q.queryId,
    type: q.queryType,
    category: q.queryCategory || q.category,
    description: q.message,
    date: q.createdAt,
    status: q.status || "Open",
    answer: reply
      ? { by: reply.senderName || "Admission Office", text: reply.message }
      : null,
  };
};

const fetchMyQueries = async (email) => {
  /* Never call without an email: the API would return everyone's queries. */
  if (!email) throw new Error("no-email");
  const res = await api.get(QUERIES_URL, {
    params: { email },
    timeout: 10000,
  });
  return Array.isArray(res.data) ? res.data.map(toQuery) : [];
};

/* Route of the student dashboard. Change this if your route is different. */
const DASHBOARD_PATH = "/student";

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const STATUS_STYLES = {
  Open: "bg-[#fde8ea] text-[#7a1c27]",
  Answered: "bg-[#fdf0c8] text-[#6b4e00]",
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
          className={`!mt-1 !p-0 border-0 bg-transparent text-[clamp(12px,0.82vw,18px)] font-semibold text-[#7a1c27] underline cursor-pointer ${focusRing}`}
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
        <p className="text-[clamp(12px,0.82vw,18px)] text-[#7d6b6e]">
          <span className="font-mono text-[#3b1a1f]">{query.id}</span>
          <span className="!mx-1.5">·</span>
          <span>{query.type}</span>
          <span className="!mx-1.5">·</span>
          <span>{query.category}</span>
        </p>

        <div className="flex items-center gap-3">
          <span className="text-[clamp(12px,0.82vw,18px)] text-[#7d6b6e]">
            {formatDate(query.date)}
          </span>
          <span
            className={`rounded-full !px-[clamp(8px,0.8vw,16px)] !py-[clamp(2px,0.25vw,5px)] text-[clamp(11px,0.74vw,16px)] font-semibold ${STATUS_STYLES[query.status]}`}
          >
            {query.status}
          </span>
        </div>
      </div>

      {/* Query text: 3 lines, then View more */}
      <div className="!mt-3">
        <ClampedText
          lines={3}
          className="text-[clamp(14px,0.95vw,21px)] leading-[1.6] text-[#4a3a3d]"
        >
          {query.description}
        </ClampedText>
      </div>

      {/* Bottom line: chat icon if answered, clock icon if not */}
      <div className="flex items-start gap-2.5 border-t border-[#ece6e7] !mt-4 !pt-4 text-[clamp(12px,0.82vw,18px)] leading-[1.5] text-[#4a3a3d]">
        {answered ? (
          <>
            <MessagesSquare
              size={18}
              className="mt-px shrink-0 text-[#7a1c27]"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              {/* Reply: 2 lines, then View more */}
              <ClampedText
                lines={2}
                className="text-[clamp(13px,0.86vw,19px)] leading-[1.5]"
              >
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
              size={18}
              className="mt-px shrink-0 text-[#7d6b6e]"
              aria-hidden="true"
            />
            <p className="text-[clamp(13px,0.86vw,19px)] text-[#7d6b6e]">
              Awaiting response from the support team.
            </p>
          </>
        )}
      </div>
    </article>
  );
}

const MyQueries = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const email = user?.email;
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    fetchMyQueries(email)
      .then((list) => {
        if (!cancelled) setQueries(list);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err?.message === "no-email"
            ? "Please log in to see your queries."
            : err?.code === "ECONNABORTED"
              ? "This is taking longer than expected. Please try again."
              : "Could not load your queries. Please try again."
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [email, reloadKey]);

  return (
    <div
      className="min-h-screen bg-[#f7f5f5] !px-4 min-[521px]:!px-[5vw] min-[1000px]:!px-[11.5vw] !pb-14 font-[Inter,'Segoe_UI',system-ui,sans-serif] text-[#3b1a1f]"
      style={{ paddingTop: "calc(var(--header-height, 8rem) + clamp(24px, 3.5vw, 72px))" }}
    >
      <div className="max-w-[1600px] !mx-auto">
        {/* Page heading (left aligned) */}
        <header
          className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 !mb-[clamp(20px,2vw,40px)] text-left"
          style={{ textAlign: "left" }}
        >
          <div className="min-w-0">
            <p
              className="!mb-[clamp(6px,0.5vw,12px)] !text-left text-[clamp(12px,0.72vw,16px)] leading-none font-semibold tracking-[1.8px] text-[#7a1c27]"
              style={{ textAlign: "left" }}
            >
              STUDENT SUPPORT
            </p>
            <h2
              className="!text-left !text-[#7a1c27] text-[clamp(28px,1.95vw,48px)] leading-[1.15] font-semibold tracking-[-0.8px]"
              style={{ textAlign: "left" }}
            >
              My Queries
            </h2>
            <p
              className="!mt-[clamp(6px,0.5vw,12px)] !text-left text-[clamp(14px,0.95vw,21px)] leading-[1.5] text-[#7d6b6e]"
              style={{ textAlign: "left" }}
            >
              Track the status and support responses for queries you have
              already sent.
            </p>
          </div>

          {/* Back to Dashboard button (top right, level with the heading) */}
          <button
            type="button"
            onClick={() => navigate(DASHBOARD_PATH)}
            className={`inline-flex items-center gap-2 shrink-0 bg-white border border-[#e6e0e1] rounded-lg shadow-[0_1px_2px_rgba(30,5,10,0.04)] !px-[clamp(14px,1.1vw,24px)] !py-[clamp(8px,0.6vw,13px)] !mt-[clamp(8px,0.9vw,18px)] text-[clamp(12px,0.82vw,18px)] font-semibold text-[#7a1c27] cursor-pointer hover:bg-[#7a1c27] hover:text-white transition-colors ${focusRing}`}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to Dashboard
          </button>
        </header>

        {loading && (
          <p className="text-[15px] text-[#7d6b6e]" role="status">
            Fetching your queries, please wait...
          </p>
        )}

        {error && (
          <div
            className="flex flex-wrap items-center gap-3 rounded-md bg-[#f8e4e6] !px-3 !py-2.5 text-[15px] text-[#5c121b]"
            role="alert"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className={`border-0 bg-transparent !p-0 font-semibold text-[#7a1c27] underline cursor-pointer ${focusRing}`}
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && queries.length === 0 && (
          <div className="flex flex-col items-center text-center bg-white border border-[#e6e0e1] rounded-xl shadow-[0_1px_2px_rgba(30,5,10,0.04)] !px-6 !py-[clamp(32px,4vw,72px)]">
            <div className="flex items-center justify-center rounded-full bg-[#fde8ea] w-14 h-14 !mb-4">
              <MessagesSquare
                size={26}
                className="text-[#7a1c27]"
                aria-hidden="true"
              />
            </div>
            <h3
              className="!text-center !text-[#7a1c27] text-[clamp(17px,1.2vw,26px)] font-semibold"
              style={{ textAlign: "center" }}
            >
              No queries yet
            </h3>
            <p
              className="!mt-2 max-w-[480px] !text-center text-[clamp(13px,0.9vw,19px)] leading-[1.6] text-[#7d6b6e]"
              style={{ textAlign: "center" }}
            >
              You haven't raised any queries so far. Use the "?" help button at
              the top right to send your question to the support team, and
              their replies will show up here.
            </p>
          </div>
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