const { parseJD } = require("../services/parseJD");
const { matchResumeToJobs } = require("../services/matchService");
const Job = require("../models/Job");

// ── POST /api/add-job ───────────────────────────────────────────────────
async function handleAddJob(req, res) {
  try {
    const { role, description, overwrite, replaceId } = req.body;
    
    // Default to "Untitled Role" if role is empty
    const finalRole = (role && role.trim() !== "") ? role.trim() : "Untitled Role";

    if (!description) {
      return res.status(400).json({ error: "Job description text is required." });
    }

    if (!overwrite) {
      const escapedRole = finalRole.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const existing = await Job.findOne({ role: new RegExp('^' + escapedRole + '$', 'i') });
      if (existing) {
        return res.status(409).json({ 
          error: "A job with this title already exists.", 
          duplicateWarning: true, 
          existingId: existing._id 
        });
      }
    }

    if (overwrite && replaceId) {
      await Job.findByIdAndDelete(replaceId);
    }

    const parsed = parseJD(description);

    const job = await Job.create({
      role: finalRole,
      description,
      skills: parsed.skills,
      experience: parsed.experience,
      salary: parsed.salary,
      summary: parsed.summary,
    });

    return res.json({ success: true, data: job });
  } catch (err) {
    console.error("Add job error:", err);
    return res.status(500).json({ error: "Failed to save the job description." });
  }
}

// ── GET /api/match/:resumeId ────────────────────────────────────────────
async function handleMatch(req, res) {
  try {
    const { resumeId } = req.params;
    const result = await matchResumeToJobs(resumeId);
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("Match error:", err);
    const status = err.message === "Resume not found" ? 404 : 500;
    return res.status(status).json({ error: err.message });
  }
}

// ── DELETE /api/clear-jobs ──────────────────────────────────────────────
async function handleClearJobs(req, res) {
  try {
    await Job.deleteMany({});
    return res.json({ success: true, message: "All jobs cleared successfully." });
  } catch (err) {
    console.error("Clear jobs error:", err);
    return res.status(500).json({ error: "Failed to clear jobs." });
  }
}

module.exports = { handleAddJob, handleMatch, handleClearJobs };
