const mongoose = require("mongoose");
const Resume = require("../models/Resume");
const Job = require("../models/Job");

// ── Parse Salary to numerical representation (LPA) ──────────────────────
function parseLPA(salaryString) {
  if (!salaryString) return null;
  let numStr = salaryString.replace(/[^\d.]/g, ''); 
  let num = parseFloat(numStr);
  if (isNaN(num)) return null;
  if (num > 1000) num = num / 100000;
  return num;
}

// ── Skill-by-skill comparison ───────────────────────────────────────────
function matchSkills(resumeSkills, jdSkills) {
  return jdSkills.map((skill) => ({
    skill,
    presentInResume: resumeSkills
      .map((s) => s.toLowerCase())
      .includes(skill.toLowerCase()),
  }));
}

// ── Percentage score ────────────────────────────────────────────────────
function calculateScore(matchedSkills) {
  if (matchedSkills.length === 0) return 0;
  const matched = matchedSkills.filter((s) => s.presentInResume).length;
  return Math.round((matched / matchedSkills.length) * 100);
}

// ── Match a resume against all jobs ─────────────────────────────────────
async function matchResumeToJobs(resumeId) {
  if (!mongoose.Types.ObjectId.isValid(resumeId)) {
    throw new Error("Resume not found");
  }

  const resume = await Resume.findById(resumeId);
  if (!resume) throw new Error("Resume not found");

  const jobs = await Job.find();
  if (jobs.length === 0) {
    return {
      name: resume.name || null,
      salary: resume.salary || null,
      yearOfExperience: resume.experience ?? null,
      resumeSkills: resume.skills || [],
      matchingJobs: [],
    };
  }

  const matches = jobs
    .map((job) => {
      const skillBreakdown = matchSkills(resume.skills, job.skills);
      let score = calculateScore(skillBreakdown);
      let experiencePenalty = false;

      // Apply experience penalty if job requires experience
      if (job.experience > 0) {
        if (resume.experience === null || resume.experience < job.experience) {
          score = score - 15;
          experiencePenalty = true;
        }
      }

      // Apply salary logic
      const resSalary = parseLPA(resume.salary);
      const jobSalary = parseLPA(job.salary);
      let salaryStatus = "none";
      
      if (resSalary !== null && jobSalary !== null) {
        if (resSalary < jobSalary) { score += 5; salaryStatus = "less"; }
        else if (resSalary > jobSalary) { score -= 10; salaryStatus = "more"; }
        else { score += 2; salaryStatus = "equal"; }
      }

      // Constrain final score bounds
      score = Math.max(0, Math.min(100, Math.round(score)));

      return {
        jobId: job._id,
        role: job.role,
        summary: job.summary,
        score,
        skillBreakdown,
        jobExperience: job.experience,
        resumeExperience: resume.experience,
        experiencePenalty,
        jobSalary: job.salary,
        resumeSalary: resume.salary,
        salaryStatus
      };
    })
    .sort((a, b) => b.score - a.score); // highest score first

  return {
    name: resume.name || null,
    salary: resume.salary || null,
    yearOfExperience: resume.experience ?? null,
    resumeSkills: resume.skills || [],
    matchingJobs: matches,
  };
}

module.exports = { matchSkills, calculateScore, matchResumeToJobs };
