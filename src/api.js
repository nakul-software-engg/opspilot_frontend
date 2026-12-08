import { mockAsk } from "./mock.js";

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";
const KEY_STORAGE = "opspilot_api_key";

export const apiUrl = API_URL;
export const usingMock = USE_MOCK;

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export function getStoredKey() {
  try {
    return import.meta.env.VITE_API_KEY || sessionStorage.getItem(KEY_STORAGE) || "";
  } catch {
    return import.meta.env.VITE_API_KEY || "";
  }
}

export function storeKey(key) {
  try {
    sessionStorage.setItem(KEY_STORAGE, key);
  } catch {
    /* storage can be blocked; the key then lives only in memory */
  }
}

function friendlyMessage(status) {
  switch (status) {
    case 400: return "The server rejected that question. Try rephrasing it.";
    case 401: return "The API key is missing or incorrect. Check the key at the top of the page.";
    case 422: return "That question isn't valid. It must be between 1 and 2000 characters.";
    case 502: return "The AI model is unavailable right now. Please try again in a moment.";
    case 503: return "The AI service is temporarily unavailable (its usage quota may be used up). Please try again later.";
    default: return `Something went wrong on the server (error ${status}).`;
  }
}

export async function askQuestion(question, apiKey, signal) {
  if (USE_MOCK) return mockAsk(question, signal);
  if (!apiKey) throw new ApiError(friendlyMessage(401), 401);

  let response;
  try {
    response = await fetch(`${API_URL}/api/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-API-Key": apiKey },
      body: JSON.stringify({ question }),
      signal,
    });
  } catch (e) {
    if (e.name === "AbortError") throw e;
    throw new ApiError(`Can't reach the OpsPilot server at ${API_URL}. Is it running?`, 0);
  }
  if (!response.ok) throw new ApiError(friendlyMessage(response.status), response.status);
  return response.json();
}
