import ReactMarkdown from "react-markdown";
import { stripSections } from "../lib/format.js";
import SourcesList from "./SourcesList.jsx";
import Timeline from "./Timeline.jsx";
import ToolTrace from "./ToolTrace.jsx";

export default function Message({ message, onRetry }) {
  if (message.role === "user") {
    return <div className="row user"><div className="bubble user-bubble">{message.text}</div></div>;
  }

  if (message.error) {
    return (
      <div className="row">
        <div className="bubble error-bubble" role="alert">
          <strong>Couldn't get an answer.</strong>
          <p>{message.error}</p>
          {onRetry && <button className="secondary" onClick={onRetry}>Try again</button>}
        </div>
      </div>
    );
  }

  const data = message.data;
  const text = stripSections(data.answer, {
    hasTimeline: !!data.timeline?.length,
    hasSources: !!data.sources?.length,
  });

  return (
    <div className="row">
      <div className="bubble assistant-bubble">
        {data.insufficient_evidence && (
          <div className="banner amber">
            Not enough evidence in the data to answer this confidently, so OpsPilot is not guessing.
          </div>
        )}
        <div className="markdown"><ReactMarkdown>{text}</ReactMarkdown></div>

        <Timeline items={data.timeline} />
        <SourcesList sources={data.sources} />

        {data.unverified_citations?.length > 0 && (
          <div className="banner red">
            Warning: the answer mentions IDs that no tool returned ({data.unverified_citations.join(", ")}).
            Treat those references as unreliable.
          </div>
        )}

        <div className="meta">
          {data.grounded && <span className="pill good">Grounded in {data.sources.length} verified source{data.sources.length === 1 ? "" : "s"}</span>}
          <span className="muted small">request {data.request_id}</span>
        </div>
        <ToolTrace calls={data.tool_calls} />
      </div>
    </div>
  );
}
