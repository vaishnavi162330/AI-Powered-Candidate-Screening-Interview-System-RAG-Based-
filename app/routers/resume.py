from __future__ import annotations

from fastapi import APIRouter, UploadFile, File, HTTPException
from app.config import settings
from app.services.resume_parser import extract_text_from_pdf, extract_skills
from app.services.session_manager import save_resume
from app.models.schemas import ResumeUploadResponse

router = APIRouter(prefix="/api/resume", tags=["resume"])


@router.post("/upload", response_model=ResumeUploadResponse)
async def upload_resume(file: UploadFile = File(...)):
    if not file.filename.lower().endswith((".pdf", ".txt")):
        raise HTTPException(status_code=400, detail="Only PDF or TXT files are supported.")

    content = await file.read()

    max_bytes = settings.max_resume_mb * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(status_code=400, detail=f"Resume file exceeds {settings.max_resume_mb}MB limit.")

    if file.filename.lower().endswith(".pdf"):
        text = extract_text_from_pdf(content)
    else:
        text = content.decode("utf-8", errors="ignore")

    if not text.strip():
        raise HTTPException(status_code=400, detail="Could not extract text from resume.")

    skills, domains = extract_skills(text)
    resume_id = await save_resume(text, skills, domains)

    return ResumeUploadResponse(
        resume_id=resume_id,
        extracted_skills=skills,
        extracted_domains=domains,
        text_preview=text[:300],
    )