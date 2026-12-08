import { useState } from "react";
import { formatTimestamp, sourceTypeLabel } from "../lib/format.js";

const PREVIEW_COUNT = 5;

export default function SourcesList({ sources }) {
  const [showAll, setShowAll] = useState(false);
  if (!sources?.length) return null;
  const visible = showAll ? sources : sources.slice(0, PREVIEW_COUNT);

  return (
    <section className="card" aria-label="Verified sources">
      <h4>Verified sources <span className="muted">({sources.length})</span></h4>
      <ul className="sources">
        {visible.map((s) => (
          <li key={s.ref}>
            <span className={`badge badge-${s.type}`}>{sourceTypeLabel(s.type)}</span>
            <strong className="ref">{s.ref}</strong>
            <span className="source-summary">{s.summary}</span>
            <span className="muted small">
              {[s.service, formatTimestamp(s.started_at || s.deployed_at || s.logged_at)].filter(Boolean).join(" · ")}
            </span>
          </li>
        ))}
      </ul>
      {sources.length > PREVIEW_COUNT && (
        <button className="link-button" onClick={() => setShowAll(!showAll)}>
          {showAll ? "Show fewer" : `Show all ${sources.length}`}
        </button>
      )}
    </section>
  );
}
