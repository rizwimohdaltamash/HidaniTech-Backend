const express = require("express");
const multer = require("multer");
const { handleParse, handleUploadResume } = require("../controllers/resumeController");
const { handleAddJob, handleMatch, handleClearJobs } = require("../controllers/jobController");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// Resume routes
router.post("/parse", upload.single("resume"), handleParse);
router.post("/upload-resume", upload.single("resume"), handleUploadResume);

// Job routes
router.post("/add-job", handleAddJob);
router.delete("/clear-jobs", handleClearJobs);

// Matching
router.get("/match/:resumeId", handleMatch);

module.exports = router;
