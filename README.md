# 📄 Hidani Tech — Resume Parser

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express.js" />
  <img src="https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
</p>

A full-stack resume parser that extracts key information from PDF resumes, parses job descriptions, and matches them with a skill-based scoring algorithm.

## 🏗 Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Frontend   | React 19 + Vite + Tailwind CSS 3.4 |
| Backend    | Node.js + Express 5               |
| Database   | MongoDB (Mongoose ODM)             |
| PDF Parser | pdf-parse                          |

## 📁 Project Structure

```
resume-parser/
├── client/                 # React + Tailwind frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── FileUploader.jsx    # Drag-and-drop PDF upload
│   │   │   ├── ParsedResult.jsx    # Parsed resume display
│   │   │   ├── JobForm.jsx         # Add job description form
│   │   │   └── MatchResults.jsx    # Match scores & skill breakdown
│   │   ├── App.jsx                 # 3-tab layout (Parse / Add JD / Match)
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/                 # Node.js + Express backend
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── resumeController.js     # Parse & upload resume
│   │   │   └── jobController.js        # Add JD & match
│   │   ├── services/
│   │   │   ├── parseResume.js          # PDF → structured data (regex)
│   │   │   ├── parseJD.js              # JD text → skills/experience
│   │   │   └── matchService.js         # Skill matching + scoring
│   │   ├── models/
│   │   │   ├── Resume.js               # Mongoose Resume schema
│   │   │   └── Job.js                  # Mongoose Job schema
│   │   ├── routes/
│   │   │   └── index.js                # All API routes
│   │   ├── app.js                      # Express entry + MongoDB connection
│   │   └── skills.json                 # 100+ tech skills dictionary
│
└── README.md
```

## 🚀 Setup & Run

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

### 1. Clone & Install

```bash
git clone <repo-url>
cd resume-parser

# Server
cd server
npm install

# Client
cd ../client
npm install
```

### 2. Configure MongoDB

Edit `server/app.js` and set your MongoDB URI, or set the `MONGO_URI` environment variable:

```bash
export MONGO_URI="mongodb+srv://user:pass@cluster.mongodb.net/resumeparser"
```

### 3. Run

```bash
# Terminal 1 — Server (port 5000)
cd server && npm run dev

# Terminal 2 — Client (port 5173)
cd client && npm run dev
```

Open **http://localhost:5173**

---

## 🔌 API Endpoints

| Method | Endpoint               | Description                        |
|--------|------------------------|------------------------------------|
| POST   | `/api/parse`           | Quick parse PDF (no DB save)       |
| POST   | `/api/upload-resume`   | Parse PDF + save to MongoDB        |
| POST   | `/api/add-job`         | Parse JD text + save to MongoDB    |
| GET    | `/api/match/:resumeId` | Match resume against all saved jobs|

### POST `/api/upload-resume`

**Request:** `multipart/form-data` with field `resume` (PDF file)

**Response:**
```json
{
  "success": true,
  "data": {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+91 9876543210",
    "experience": 4,
    "salary": "12 LPA",
    "education": ["B.Tech in Computer Science"],
    "skills": ["React", "Node.js", "MongoDB"],
    "resumeId": "664abc123def456..."
  }
}
```

### POST `/api/add-job`

**Request:**
```json
{
  "role": "Senior React Developer",
  "description": "We need a developer with 3+ years experience in React, Node.js, and Docker..."
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "role": "Senior React Developer",
    "skills": ["React", "Node.js", "Docker"],
    "experience": 3,
    "salary": null,
    "summary": "We need a developer with 3+ years experience in React, Node.js, and Docker..."
  }
}
```

### GET `/api/match/:resumeId`

**Response (Output JSON):**
```json
{
  "success": true,
  "data": {
    "name": "John Doe",
    "salary": "12 LPA",
    "yearOfExperience": 4,
    "resumeSkills": ["React", "Node.js", "MongoDB"],
    "matchingJobs": [
      {
        "jobId": "664def789...",
        "role": "Senior React Developer",
        "score": 67,
        "skillBreakdown": [
          { "skill": "React", "presentInResume": true },
          { "skill": "Node.js", "presentInResume": true },
          { "skill": "Docker", "presentInResume": false }
        ]
      }
    ]
  }
}
```

---

## ⚡ Flow

```
Upload Resume → Parse (pdf-parse + regex) → Store in MongoDB
Add JD        → Parse (regex + skills.json) → Store in MongoDB
Match         → Compare Skills → Calculate Score → Return Ranked JSON
```

---

## 💡 Key Design Decisions

- **Rule-based extraction** — regex for name, email, phone, salary, experience, education
- **Skills dictionary** — `data/skills.json` with 100+ entries; matched via word-boundary regex
- **Modular services** — `parseResume`, `parseJD`, `matchService` are independent, testable units
- **Edge-case handling** — empty skills array returns 0% score, "fresher" detected as 0 years, null-safe field extraction
