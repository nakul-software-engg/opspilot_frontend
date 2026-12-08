import { useEffect, useRef, useState } from "react";
import { ApiError, askQuestion, getStoredKey, storeKey, usingMock } from "./api.js";
import ApiKeyBar from "./components/ApiKeyBar.jsx";
import Message from "./components/Message.jsx";

const EXAMPLES = [
  "What caused the payment-service outage after the database connection pool change?",
  "Were there any critical incidents on auth-service?",
  "Did an auth-service deployment affect payment-service checkout?",
  "Show 500 errors on payment-service in the last week",
  "Have we seen scraper or bot traffic spikes before?",
  "What happened with the Kubernetes GPU autoscaler?",
];

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [apiKey, setApiKey] = useState(getStoredKey());
  const abortRef = useRef(null);
  const endRef = useRef(null);
  const nextId = useRef(1);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  useEffect(() => {
    if (!loading) return undefined;
    setElapsed(0);
    const timer = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [loading]);

  const addMessage = (m) => setMessages((prev) => [...prev, { id: nextId.current++, ...m }]);

  async function send(question) {
    const q = question.trim();
    if (!q || loading) return;
    setInput("");
    addMessage({ role: "user", text: q });
    setLoading(true);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const data = await askQuestion(q, apiKey, controller.signal);
      addMessage({ role: "assistant", data });
    } catch (e) {
      if (e.name === "AbortError") {
        addMessage({ role: "assistant", error: "Request cancelled.", retryQuestion: q });
      } else {
        const message = e instanceof ApiError ? e.message : "Unexpected error. Please try again.";
        addMessage({ role: "assistant", error: message, retryQuestion: q });
      }
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  }

  const canSend = input.trim().length > 0 && !loading && (usingMock || !!apiKey);

  return (
    <div className="app">
      <header>
        <div>
          <h1>OpsPilot</h1>
          <p className="muted">AI incident &amp; operations copilot for payment-service and auth-service</p>
        </div>
        {messages.length > 0 && !loading && (
          <button className="secondary" onClick={() => setMessages([])}>New chat</button>
        )}
      </header>

      <ApiKeyBar apiKey={apiKey} onSave={(k) => { storeKey(k); setApiKey(k); }} />

      <main className="thread" aria-live="polite">
        {messages.length === 0 && (
          <div className="empty">
            <h2>Ask about an incident</h2>
            <p className="muted">
              Answers are grounded in logs, incidents and deployments, with verified sources.
              If the evidence isn't there, OpsPilot says so instead of guessing.
            </p>
            <div className="examples">
              {EXAMPLES.map((q) => (
                <button key={q} className="chip" disabled={!usingMock && !apiKey} onClick={() => send(q)}>{q}</button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => (
          <Message key={m.id} message={m}
                   onRetry={m.retryQuestion && !loading ? () => send(m.retryQuestion) : undefined} />
        ))}

        {loading && (
          <div className="row">
            <div className="bubble assistant-bubble loading" role="status">
              <span className="spinner" aria-hidden="true" />
              Investigating… {elapsed}s
              <span className="muted small"> (it may search logs, incidents and deployments; this can take 10-30s)</span>
              <button className="link-button" onClick={() => abortRef.current?.abort()}>Cancel</button>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </main>

      <form className="composer" onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <textarea
          value={input}
          rows={2}
          maxLength={2000}
          placeholder={apiKey || usingMock ? "Ask e.g. “Why did payment-service fail after the last deploy?”" : "Enter your API key above to start"}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); }
          }}
          disabled={loading}
          aria-label="Your question"
        />
        <button type="submit" disabled={!canSend}>Send</button>
      </form>
    </div>
  );
}
