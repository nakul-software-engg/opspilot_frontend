// Fake backend for UI development (VITE_USE_MOCK=true). Uses no network and no Gemini quota.

const GROUNDED = {
  request_id: "mock0001",
  answer:
    "The payment-service outage followed a database connection-pool change. " +
    "Deployment [DEP-PAY-015] reduced the pool size, and about 12 minutes later incident [INC-0001] began with " +
    "**connection timeouts and HTTP 500s** on `/charge`. A rollback [DEP-PAY-016] restored normal service. " +
    "This is strong correlation in time; the incident record also names the pool configuration as the root cause.\n\n" +
    "Timeline\n- 12:01 UTC: pool-size change deployed [DEP-PAY-015]\n- 12:20 UTC: pool timeouts logged [LOG-77]\n" +
    "- 14:00 UTC: rollback deployed [DEP-PAY-016]\n\nSources\n- INC-0001, DEP-PAY-015, DEP-PAY-016, LOG-77",
  sources: [
    { ref: "INC-0001", type: "incident", summary: "HikariCP pool exhaustion on payment-service causing 500s", service: "payment-service", started_at: "2026-07-18T12:13:00+00:00" },
    { ref: "DEP-PAY-015", type: "deployment", summary: "Reduced DB connection pool size as a cost optimization", service: "payment-service", deployed_at: "2026-07-18T12:01:00+00:00" },
    { ref: "DEP-PAY-016", type: "deployment", summary: "Emergency rollback of the pool change", service: "payment-service", deployed_at: "2026-07-18T14:00:00+00:00" },
    { ref: "LOG-77", type: "log", summary: "Timeout waiting for connection from pool", level: "ERROR", logged_at: "2026-07-18T12:20:00+00:00" },
  ],
  timeline: [
    "12:01 UTC: pool-size change deployed [DEP-PAY-015]",
    "12:20 UTC: pool timeouts logged [LOG-77]",
    "14:00 UTC: rollback deployed [DEP-PAY-016]",
  ],
  grounded: true,
  insufficient_evidence: false,
  unverified_citations: [],
  tool_calls: [
    { step: 1, tool: "semantic_search_incidents", args: { query_text: "payment-service connection pool timeouts" }, ok: true, error: null, summary: { count: 5 } },
    { step: 2, tool: "get_deployment_context", args: { deployment: "DEP-PAY-015" }, ok: true, error: null, summary: { found: true } },
  ],
};

const INSUFFICIENT = {
  request_id: "mock0002",
  answer:
    "Insufficient evidence. I searched incidents semantically and filtered logs for this topic, but nothing " +
    "relevant to it exists in the operational data for payment-service or auth-service, so I won't guess.",
  sources: [],
  timeline: null,
  grounded: false,
  insufficient_evidence: true,
  unverified_citations: [],
  tool_calls: [{ step: 1, tool: "semantic_search_incidents", args: { query_text: "GPU kubernetes autoscaler" }, ok: true, error: null, summary: { count: 3 } }],
};

const GREETING = {
  request_id: "mock0003",
  answer: "Hello! I'm OpsPilot. Ask me about incidents, logs or deployments for payment-service and auth-service.",
  sources: [], timeline: null, grounded: false, insufficient_evidence: false, unverified_citations: [], tool_calls: [],
};

function pick(question) {
  const q = question.toLowerCase();
  if (q.length < 12) return GREETING;
  if (/(gpu|kubernetes|autoscal|mongo|redis)/.test(q)) return INSUFFICIENT;
  return GROUNDED;
}

export function mockAsk(question, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve(structuredClone(pick(question))), 1400);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });
}
