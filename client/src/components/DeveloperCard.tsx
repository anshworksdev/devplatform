import { Heart, X } from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";
import { Link } from "react-router-dom";
import type { Collaboration } from "../context/AuthContext";
import CollaborationSummary from "./CollaborationSummary";

export interface Developer {
  _id: string;
  name: string;
  username: string;
  location?: string;
  bio?: string;
  skills: string[];
  collaboration: Collaboration;
}

export type Decision = "interested" | "pass";
const swipeThreshold = 90;

interface Props {
  developer: Developer;
  saving: boolean;
  onDecision: (decision: Decision) => void;
}

export default function DeveloperCard({ developer, saving, onDecision }: Props) {
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const [offset, setOffset] = useState(0);

  function finishSwipe(event: PointerEvent<HTMLElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    drag.current = null;
    setOffset(0);
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (
      event.type === "pointerup" &&
      Math.abs(dx) > swipeThreshold &&
      Math.abs(dx) > 1.5 * Math.abs(dy)
    ) {
      onDecision(dx > 0 ? "interested" : "pass");
    }
  }

  return (
    <article
      className="discover-panel discover-card"
      style={{ transform: "translateX(" + offset + "px) rotate(" + offset / 28 + "deg)" }}
      data-dragging={!!offset}
      onPointerDown={(event) => {
        if (
          saving ||
          !event.isPrimary ||
          event.button !== 0 ||
          (event.target as Element).closest("a, button")
        )
          return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
      }}
      onPointerMove={(event) => {
        if (drag.current?.id === event.pointerId) {
          setOffset(Math.max(-150, Math.min(150, event.clientX - drag.current.x)));
        }
      }}
      onPointerUp={finishSwipe}
      onPointerCancel={finishSwipe}
      onLostPointerCapture={finishSwipe}
    >
      {Math.abs(offset) > swipeThreshold && (
        <strong className={offset > 0 ? "swipe-like" : "swipe-pass"}>
          {offset > 0 ? "Interested" : "Pass"}
        </strong>
      )}
      <div className="discover-accent" />
      <div className="discover-body">
        <header className="discover-identity">
          <span className="discover-avatar">{developer.name.charAt(0).toUpperCase()}</span>
          <div className="discover-details">
            <h2 className="discover-name">{developer.name}</h2>
            <p className="discover-username">
              @{developer.username} {developer.location && " / " + developer.location}
            </p>
          </div>
        </header>
        {developer.bio && <p className="discover-bio">{developer.bio}</p>}
        {developer.skills.length > 0 && (
          <div className="discover-skills">
            {developer.skills.map((skill) => (
              <span key={skill} className="discover-skill">
                {skill}
              </span>
            ))}
          </div>
        )}
        <CollaborationSummary value={developer.collaboration} />
        <Link
          to={"/profile/" + encodeURIComponent(developer.username)}
          target="_blank"
          rel="noopener noreferrer"
          className="discover-profile-link"
        >
          View full profile &#8599;
        </Link>
        <div className="discover-actions">
          <button disabled={saving} onClick={() => onDecision("pass")} className="discover-pass">
            <X size={18} /> Pass
          </button>
          <button
            disabled={saving}
            onClick={() => onDecision("interested")}
            className="discover-interested"
          >
            <Heart size={18} /> Interested
          </button>
        </div>
      </div>
    </article>
  );
}
