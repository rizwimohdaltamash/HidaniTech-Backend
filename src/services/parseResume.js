const pdfParse = require("pdf-parse");
const path = require("path");
const skillsList = require(path.join(__dirname, "../skills.json"));

// ── Extract raw text from a PDF buffer ──────────────────────────────────
async function extractText(fileBuffer) {
  const data = await pdfParse(fileBuffer);
  return data.text;
}

// ── Extract candidate name (first non-empty line heuristic) ─────────────
function extractName(text) {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  return lines[0] || null;
}

// ── Extract email ───────────────────────────────────────────────────────
function extractEmail(text) {
  const regex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
  return text.match(regex)?.[0] || null;
}

// ── Extract phone number ────────────────────────────────────────────────
function extractPhone(text) {
  const regex = /(\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}/;
  return text.match(regex)?.[0] || null;
}

// ── Extract salary expectation ──────────────────────────────────────────
function extractSalary(text) {
  const regex =
    /(₹?\s?\d{1,2}(,\d{3})*(\.\d+)?\s?(LPA|lpa|per annum|CTC|ctc|lakhs?|lacs?))/i;
  return text.match(regex)?.[0] || null;
}

// ── Extract years of experience ─────────────────────────────────────────
function extractExperience(text) {
  const regex = /(\d+(\.\d+)?)\s*\+?\s*years?/i;
  const match = text.match(regex);
  if (match) return parseFloat(match[1]);

  if (/fresher|entry[\s-]?level|no experience/i.test(text)) return 0;
  return null;
}

// ── Extract education ───────────────────────────────────────────────────
function extractEducation(text) {
  const degrees = [
    "Ph\\.?D",
    "M\\.?Tech",
    "B\\.?Tech",
    "M\\.?E",
    "B\\.?E",
    "M\\.?S",
    "B\\.?S",
    "M\\.?Sc",
    "B\\.?Sc",
    "MBA",
    "BBA",
    "BCA",
    "MCA",
    "B\\.?Com",
    "M\\.?Com",
    "Bachelor",
    "Master",
    "Diploma",
  ];
  const pattern = new RegExp(`(${degrees.join("|")})[^\\n]{0,80}`, "gi");
  const matches = text.match(pattern);
  return matches ? [...new Set(matches.map((m) => m.trim()))] : [];
}

// ── Extract matched skills ──────────────────────────────────────────────
function extractSkills(text) {
  const lower = text.toLowerCase();
  return skillsList.filter((skill) => {
    // Use word-boundary-aware matching for short skill names
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`\\b${escaped}\\b`, "i");
    return re.test(lower);
  });
}

// ── Orchestrator ────────────────────────────────────────────────────────
async function parseResume(fileBuffer) {
  const text = await extractText(fileBuffer);

  return {
    name: extractName(text),
    email: extractEmail(text),
    phone: extractPhone(text),
    experience: extractExperience(text),
    salary: extractSalary(text),
    education: extractEducation(text),
    skills: extractSkills(text),
    rawTextPreview: text.substring(0, 500),
  };
}

module.exports = {
  parseResume,
  extractSkills,
  extractSalary,
  extractExperience,
};
