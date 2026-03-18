const mongoose = require("mongoose");

const JobSchema = new mongoose.Schema(
  {
    role: String,
    description: String,
    skills: [String],
    experience: Number,
    salary: String,
    summary: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Job", JobSchema);
