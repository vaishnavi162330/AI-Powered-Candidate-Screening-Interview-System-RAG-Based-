# AI-Powered Candidate Screening & Interview System (RAG-Based)

An AI-powered candidate screening platform that conducts role-based technical interviews using Retrieval-Augmented Generation (RAG).

The system analyzes a candidate's resume, retrieves relevant knowledge from role-specific books, generates personalized interview questions, evaluates responses, and produces a detailed interview report.

Built as part of the PGAGI AI/ML & Backend Engineering Internship Assessment.

---

## Features

### Resume Analysis

* Upload resume in PDF or TXT format
* Automatic skill extraction
* Domain identification
* Resume-based interview customization

### Role-Based Interview Generation

* Dynamic role selection
* Personalized interview flow
* Resume-aware question generation

### Retrieval-Augmented Generation (RAG)

* Knowledge ingestion from technical books
* Text chunking and embedding generation
* Semantic retrieval using ChromaDB
* Context-grounded question generation

### Interactive Interview

* Question-by-question interview experience
* Session continuity
* Adaptive difficulty based on previous responses

### Answer Evaluation

* Automated answer scoring
* Detailed feedback generation
* Performance analysis

### Final Report

* Question-wise evaluation
* Average score calculation
* Strength and weakness analysis
* Interview summary generation
* Source traceability

---

## System Architecture

```text
Candidate
    │
    ▼
React Frontend
    │
    ▼
FastAPI Backend
    │
    ├── Resume Parser
    ├── RAG Pipeline
    ├── Question Generator
    ├── Answer Scoring
    └── Session Manager
    │
    ▼
─────────────────────────────────
│                               │
▼                               ▼

ChromaDB                    MongoDB
(Vector Store)             (Persistence)

│
▼

Ollama (Qwen 2.5)
(Local LLM)
```

---

## Technology Stack

### Frontend

* React.js
* Tailwind CSS
* Axios
* Vite

### Backend

* FastAPI
* Python

### Database

* MongoDB

### Vector Database

* ChromaDB

### Embedding Model

* Sentence Transformers
* all-MiniLM-L6-v2

### Local LLM

* Ollama
* Qwen 2.5 3B

### Resume Processing

* PyMuPDF

---

## Project Structure

```text
AI Interview Assistant
│
├── app/
│   ├── config.py
│   ├── database/
│   │   ├── mongo.py
│   │   └── chroma.py
│   ├── models/
│   ├── routers/
│   ├── services/
│   └── utils/
│
├── ingestion/
│   └── ingest_books.py
│
├── interview-system-frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── screens/
│   │   └── lib/
│   └── public/
│
├── requirements.txt
├── README.md
└── .env.example
```

---

## Workflow

### Step 1: Resume Upload

Candidate uploads a resume.

The system extracts:

* Skills
* Technologies
* Domain knowledge
* Experience indicators

### Step 2: Role Selection

Candidate selects a target role.

Examples:

* AI/ML Engineer
* Data Scientist
* Backend Engineer

### Step 3: Context Construction

The system combines:

* Resume skills
* Selected role
* Interview history

to construct retrieval queries.

### Step 4: Knowledge Retrieval

Relevant content is retrieved from the role-specific knowledge base using ChromaDB.

### Step 5: Question Generation

Ollama generates interview questions using:

* Resume information
* Retrieved context
* Candidate performance history

### Step 6: Answer Evaluation

Candidate answers are evaluated against retrieved knowledge.

The system generates:

* Score
* Feedback
* Performance insights

### Step 7: Final Report

The interview report contains:

* Questions asked
* Answers submitted
* Scores
* Feedback
* Average score
* Interview summary

---

## Knowledge Base Pipeline

```text
PDF Books
    │
    ▼
Text Extraction
    │
    ▼
Chunking
    │
    ▼
Embedding Generation
    │
    ▼
ChromaDB Storage
    │
    ▼
Semantic Retrieval
```

---

## API Endpoints

### Resume Upload

```http
POST /api/resume/upload
```

Upload candidate resume.

---

### Start Interview

```http
POST /api/interview/start
```

Creates interview session and generates the first question.

---

### Submit Answer

```http
POST /api/interview/answer
```

Evaluates answer and generates the next question.

---

### Interview Report

```http
GET /api/report/{session_id}
```

Returns complete interview analysis.

---

### Available Roles

```http
GET /api/roles
```

Returns all ingested role collections.

---

## Assignment Requirement Mapping

| Requirement                    | Status |
| ------------------------------ | ------ |
| Resume Upload                  | ✓      |
| Resume Parsing                 | ✓      |
| Role Selection                 | ✓      |
| Knowledge Base Ingestion       | ✓      |
| Embedding Generation           | ✓      |
| Vector Database                | ✓      |
| Retrieval-Augmented Generation | ✓      |
| Dynamic Question Generation    | ✓      |
| Interactive Interview          | ✓      |
| Session Management             | ✓      |
| Question & Answer Storage      | ✓      |
| Answer Evaluation              | ✓      |
| Report Generation              | ✓      |
| MongoDB Persistence            | ✓      |
| React Frontend                 | ✓      |
| FastAPI Backend                | ✓      |

---

## Setup

### Backend

```bash
pip install -r requirements.txt
```

Start MongoDB.

Start Ollama:

```bash
ollama serve
```

Pull model:

```bash
ollama pull qwen2.5:3b
```

Run backend:

```bash
uvicorn app.main:app --reload
```

---

### Frontend

```bash
cd interview-system-frontend

npm install

npm run dev
```

---

## Knowledge Base Ingestion

Place role-specific PDFs inside the knowledge base directory and run:

```bash
python ingestion/ingest_books.py \
--role ai_ml_engineer \
--path data/knowledge_base/ai_ml_engineer
```

---

## Demo Flow

1. Upload Resume
2. Select Role
3. Start Interview
4. Answer Questions
5. Receive Scores and Feedback
6. View Final Report

---

## Future Improvements

* Voice-based interviews
* Real-time speech recognition
* Authentication and user profiles
* Multi-role evaluation
* Interview analytics dashboard
* Cloud deployment support

---

## Conclusion

This project demonstrates the integration of Retrieval-Augmented Generation (RAG), Vector Databases, Resume Analysis, Large Language Models, and Full-Stack Development to create an intelligent candidate screening platform.

The system generates context-aware interview questions, evaluates candidate responses, and provides detailed performance reports while maintaining complete traceability between retrieved knowledge and generated outputs.
