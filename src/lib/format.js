// Pure helper functions (no React), so they are easy to unit test.

const SECTION_HEADING = /^\s*(?:#{1,6}\s*)?\**\s*(timeline|sources?)\s*\**\s*:?\s*\**\s*$/i;
const MD_HEADING = /^\s*#{1,6}\s+\S/;
const BOLD_HEADING = /^\s*\*\*[^*]+\*\*\s*:?\s*$/;

/**
 * The model writes "Timeline" and "Sources" sections inside its answer text. Our API ALSO returns
 * them as structured, verified data which the UI shows as cards. To avoid showing everything twice,
 * remove those text sections, but only when the structured version actually exists.
 */
export function stripSections(answer, { hasTimeline = false, hasSources = false } = {}) {
  const out = [];
  let skipping = false;
  for (const line of (answer || "").split("\n")) {
    const match = line.match(SECTION_HEADING);
    if (match) {
      const name = match[1].toLowerCase();
      const remove = (name === "timeline" && hasTimeline) || (name.startsWith("source") && hasSources);
      skipping = remove;
      if (!remove) out.push(line);
      continue;
    }
    if (skipping && (MD_HEADING.test(line) || BOLD_HEADING.test(line))) skipping = false;
    if (!skipping) out.push(line);
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

export function sourceTypeLabel(type) {
  return { incident: "Incident", deployment: "Deployment", log: "Log" }[type] || "Source";
}

export function formatTimestamp(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toISOString().replace("T", " ").slice(0, 16) + " UTC";
}
