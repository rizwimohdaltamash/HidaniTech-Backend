const mongoose = require("mongoose");

const ResumeSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    phone: String,
    skills: [String],
    experience: Number,
    salary: String,
    education: [String],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Resume", ResumeSchema);
