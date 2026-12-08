export default function ToolTrace({ calls }) {
  if (!calls?.length) return null;
  return (
    <details className="card trace">
      <summary>How I found this ({calls.length} tool {calls.length === 1 ? "call" : "calls"})</summary>
      <ol>
        {calls.map((c, i) => (
          <li key={i}>
            <code>{c.tool}</code> <span className={c.ok ? "ok" : "bad"}>{c.ok ? "ok" : "error"}</span>
            <pre>{JSON.stringify(c.args, null, 2)}</pre>
            {c.error && <div className="bad small">{c.error}</div>}
          </li>
        ))}
      </ol>
    </details>
  );
}
