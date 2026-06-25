import re
import fitz  # PyMuPDF

# keyword -> domain category. Extend freely as needed.
SKILL_KEYWORDS = {
    "Python": "Programming", "Java": "Programming", "C++": "Programming",
    "JavaScript": "Programming", "TypeScript": "Programming", "SQL": "Data",
    "FastAPI": "Backend", "Flask": "Backend", "Django": "Backend",
    "Node.js": "Backend", "Express": "Backend", "REST API": "Backend",
    "React": "Frontend", "Next.js": "Frontend", "Angular": "Frontend", "Vue": "Frontend",
    "MongoDB": "Database", "PostgreSQL": "Database", "MySQL": "Database", "Redis": "Database",
    "Docker": "DevOps", "Kubernetes": "DevOps", "AWS": "DevOps", "CI/CD": "DevOps",
    "Machine Learning": "AI/ML", "Deep Learning": "AI/ML", "TensorFlow": "AI/ML",
    "PyTorch": "AI/ML", "Scikit-learn": "AI/ML", "NLP": "AI/ML", "Computer Vision": "AI/ML",
    "LLM": "AI/ML", "RAG": "AI/ML", "Pandas": "Data", "NumPy": "Data",
    "Git": "Tools", "Linux": "Tools",
}


def extract_text_from_pdf(file_bytes: bytes) -> str:
    text_parts = []
    with fitz.open(stream=file_bytes, filetype="pdf") as doc:
        for page in doc:
            text_parts.append(page.get_text())
    return "\n".join(text_parts)


def extract_skills(text: str) -> tuple[list[str], list[str]]:
    """Returns (matched_skills, matched_domains) found in resume text."""
    found_skills = []
    found_domains = set()
    lowered = text.lower()
    for skill, domain in SKILL_KEYWORDS.items():
        pattern = r"\b" + re.escape(skill.lower()) + r"\b"
        if re.search(pattern, lowered):
            found_skills.append(skill)
            found_domains.add(domain)
    return found_skills, sorted(found_domains)
