import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import api from "../lib/api";
import "./Matches.css";

interface Match {
  id: string;
  developer: {
    name: string;
    username: string;
    location?: string;
    bio?: string;
    skills: string[];
    socialLinks?: Record<string, string>;
  };
}

export default function Matches() {
  const [matches, setMatches] = useState<Match[] | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [removing, setRemoving] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    api.get("/api/matches", { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setMatches(data.matches);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Could not load your matches.");
      });
    return () => controller.abort();
  }, [attempt]);

  async function unmatch(match: Match) {
    if (!window.confirm("Unmatch @" + match.developer.username +
      "? This removes the match for both of you and cannot be undone.")) return;
    setRemoving(match.id);
    setError("");
    try {
      await api.delete("/api/matches/" + match.id);
    } catch (err) {
      if (!axios.isAxiosError(err) || err.response?.status !== 404) {
        setError("Could not unmatch. Please try again.");
        return;
      }
    } finally {
      setRemoving("");
    }
    setMatches(current => current?.filter(item => item.id !== match.id) ?? []);
  }

  return (
    <main className="matches">
      <div className="matches-layout">
        <h1>Your matches</h1>
        <p>Connect through a shared link and start planning your first session.</p>
        {error && <p role="alert">{error}</p>}
        {!matches ? (
          error ? <button onClick={() => { setError(""); setAttempt(attempt + 1); }}>Retry</button>
            : <p role="status">Loading matches...</p>
        ) : matches.length === 0 ? (
          <section className="matches-empty">
            <h2>No matches yet</h2>
            <p>When you and another developer both choose Interested, you'll see each other here.</p>
            <Link to="/discover">Discover developers</Link>
          </section>
        ) : (
          <div className="matches-grid">
            {matches.map(match => {
              const dev = match.developer;
              const links = Object.entries(dev.socialLinks ?? {}).filter(([key, url]) =>
                ["github", "linkedin", "twitter", "instagram", "website", "portfolio"].includes(key)
                && /^https?:\/\//i.test(url));
              return (
                <article key={match.id}>
                  <header>
                    <span aria-hidden="true">{dev.name.charAt(0).toUpperCase()}</span>
                    <div>
                      <h2>{dev.name}</h2>
                      <p>@{dev.username} {dev.location && " / " + dev.location}</p>
                    </div>
                  </header>
                  {dev.bio && <p>{dev.bio}</p>}
                  <div className="match-tags">
                    {dev.skills.map(skill => <span key={skill}>{skill}</span>)}
                  </div>
                  <div className="match-links">
                    {links.map(([key, url]) => (
                      <a key={key} href={url} target="_blank" rel="noopener noreferrer">
                        {key === "github" ? "GitHub" : key === "linkedin" ? "LinkedIn" : key} &#8599;
                      </a>
                    ))}
                    {!links.length && <p>No contact links shared yet.</p>}
                  </div>
                  <footer>
                    <Link to={"/profile/" + encodeURIComponent(dev.username)}>View profile</Link>
                    <button disabled={!!removing} onClick={() => unmatch(match)}>
                      {removing === match.id ? "Removing..." : "Unmatch"}
                    </button>
                  </footer>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
