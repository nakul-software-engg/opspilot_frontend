import { useState } from "react";
import { apiUrl, usingMock } from "../api.js";

export default function ApiKeyBar({ apiKey, onSave }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  if (usingMock) {
    return <div className="keybar mock">Demo mode: showing sample answers (no server needed).</div>;
  }

  if (apiKey && !editing) {
    return (
      <div className="keybar">
        <span className="muted small">Server: {apiUrl}</span>
        <button className="link-button" onClick={() => { setDraft(""); setEditing(true); }}>Change API key</button>
      </div>
    );
  }

  return (
    <form
      className="keybar"
      onSubmit={(e) => {
        e.preventDefault();
        if (draft.trim()) { onSave(draft.trim()); setEditing(false); }
      }}
    >
      <label htmlFor="apikey">API key</label>
      <input id="apikey" type="password" autoComplete="off" value={draft}
             onChange={(e) => setDraft(e.target.value)} placeholder="Paste the OPSPILOT_API_KEY value" />
      <button type="submit" disabled={!draft.trim()}>Save</button>
    </form>
  );
}
