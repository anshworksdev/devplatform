import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "./Discover.css";
import api from "../lib/api";
import { goals, levels } from "../lib/collaboration";
import DeveloperCard, { type Developer, type Decision } from "../components/DeveloperCard";

export default function Discover() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [matchedName, setMatchedName] = useState("");
  const [query, setQuery] = useState("");
  const [requestId, setRequestId] = useState(0);
  const [developer, setDeveloper] = useState<Developer | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function refresh(filters: string, message = "") {
    setLoading(true);
    setDeveloper(null);
    setError("");
    setNotice(message);
    setQuery(filters);
    setRequestId((previous) => previous + 1);
  }

  useEffect(() => {
    const controller = new AbortController();
    api
      .get("/api/discover" + query, { signal: controller.signal })
      .then((response) => {
        if (!controller.signal.aborted) setDeveloper(response.data.developer);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Could not load developers. Please try again.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [query, requestId]);

  async function decide(decision: Decision) {
    if (!developer || saving) return;
    setSaving(true);
    setNotice("");
    setError("");
    try {
      const { data } = await api.post("/api/discover/" + developer._id, { decision });
      if (data.matched) {
        setMatchedName(developer.name);
        dialog.current?.showModal();
      }
      refresh(query, decision === "pass" ? "Passed." : "Interest saved.");
    } catch (err) {
      const status = axios.isAxiosError(err) && err.response?.status;
      if (status === 404 || status === 409) {
        refresh(query, status === 404 ? "Developer no longer available." : "Already reviewed.");
      } else {
        setError("Could not confirm your decision. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="discover">
      <dialog ref={dialog} className="match-dialog" aria-labelledby="match-title">
        <h2 id="match-title">It's a match!</h2>
        <p>You and {matchedName} are both interested in collaborating.</p>
        <Link to="/matches">View matches</Link>
        <button onClick={() => dialog.current?.close()}>Keep discovering</button>
      </dialog>
      <div className="discover-layout">
        <h1 className="discover-title">Discover developers</h1>
        <p className="discover-intro">
          Find someone to build or learn with. Swipe right for Interested or left to pass. Both
          choices remove the card.
        </p>
        <form
          className="discover-panel discover-filters"
          onReset={() => refresh("")}
          onSubmit={(event) => {
            event.preventDefault();
            const params = new URLSearchParams();
            new FormData(event.currentTarget).forEach((value, key) => {
              const text = String(value).trim();
              if (text) params.set(key, text);
            });
            refresh(params.size ? "?" + params.toString() : "");
          }}
        >
          <fieldset disabled={saving} className="discover-fields">
            <label>
              Skill
              <input name="skill" maxLength={50} placeholder="e.g. React" />
            </label>
            <label>
              Experience
              <select name="experience">
                {levels.map((level) => (
                  <option key={level} value={level}>
                    {level || "Any level"}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Goal
              <select name="goal">
                <option value="">Any goal</option>
                {goals.map((goal) => (
                  <option key={goal}>{goal}</option>
                ))}
              </select>
            </label>
            <div className="discover-filter-actions">
              <button className="discover-apply">Apply filters</button>
              <button type="reset" className="discover-clear">
                Clear filters
              </button>
            </div>
          </fieldset>
        </form>

        <div className="discover-results" aria-live="polite">
          {notice && <p className="discover-notice">{notice}</p>}
          {error && (
            <p role="alert" className="discover-error">
              {error}
            </p>
          )}
          {loading ? (
            <p role="status">Finding developers...</p>
          ) : developer ? (
            <DeveloperCard developer={developer} saving={saving} onDecision={decide} />
          ) : (
            <section className="discover-panel discover-empty">
              <svg
                aria-hidden="true"
                viewBox="0 0 96 80"
                className="discover-illustration"
                fill="none"
              >
                <rect
                  x="14"
                  y="12"
                  width="50"
                  height="59"
                  rx="9"
                  fill="#c7d2fe"
                  transform="rotate(-14 39 42)"
                />
                <rect
                  x="33"
                  y="8"
                  width="49"
                  height="60"
                  rx="9"
                  fill="#eef2ff"
                  stroke="#6366f1"
                  strokeWidth="2"
                  transform="rotate(10 57 38)"
                />
                <path
                  d="m46 37 7 8 17-15"
                  stroke="#4f46e5"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <h2 className="discover-empty-title">
                {error
                  ? "Discovery unavailable"
                  : query
                    ? "No developers match these filters"
                    : "You're all caught up"}
              </h2>
              {!error && (
                <p className="discover-hint">
                  {query
                    ? "Try a different skill or clear your filters to see more developers."
                    : "You've seen everyone currently available for collaboration. Check back when more developers opt in."}
                </p>
              )}
              <button className="discover-retry" onClick={() => refresh(query)}>
                {error ? "Retry" : "Check again"}
              </button>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
