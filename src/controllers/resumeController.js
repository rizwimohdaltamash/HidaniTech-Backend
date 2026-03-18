const { parseResume } = require("../services/parseResume");
const Resume = require("../models/Resume");

// ── POST /api/parse  (quick parse, no DB save) ─────────────────────────
async function handleParse(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded. Please upload a PDF resume." });
    }

    if (req.file.mimetype !== "application/pdf") {
      return res.status(400).json({ error: "Only PDF files are supported." });
    }

    const result = await parseResume(req.file.buffer);
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("Parse error:", err);
    return res.status(500).json({ error: "Failed to parse the resume. Please try again." });
  }
}

// ── POST /api/upload-resume  (parse + save to MongoDB) ──────────────────
async function handleUploadResume(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded. Please upload a PDF resume." });
    }

    if (req.file.mimetype !== "application/pdf") {
      return res.status(400).json({ error: "Only PDF files are supported." });
    }

    const parsed = await parseResume(req.file.buffer);

    const resume = await Resume.create({
      name: parsed.name,
      email: parsed.email,
      phone: parsed.phone,
      skills: parsed.skills,
      experience: parsed.experience,
      salary: parsed.salary,
      education: parsed.education,
    });

    return res.json({
      success: true,
      data: { ...parsed, resumeId: resume._id },
    });
  } catch (err) {
    console.error("Upload resume error:", err);
    return res.status(500).json({ error: "Failed to upload and parse the resume." });
  }
}

module.exports = { handleParse, handleUploadResume };
