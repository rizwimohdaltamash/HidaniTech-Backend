const {
  extractSkills,
  extractSalary,
  extractExperience,
} = require("./parseResume");

// ── Extract a short summary (first 200 chars) ──────────────────────────
function extractSummary(text) {
  return text.slice(0, 200).trim();
}

// ── Orchestrator ────────────────────────────────────────────────────────
function parseJD(jdText) {
  return {
    skills: extractSkills(jdText),
    experience: extractExperience(jdText),
    salary: extractSalary(jdText),
    summary: extractSummary(jdText),
  };
}

module.exports = { parseJD };
