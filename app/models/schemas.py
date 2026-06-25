from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class ResumeUploadResponse(BaseModel):
    resume_id: str
    extracted_skills: list[str]
    extracted_domains: list[str]
    text_preview: str


class StartInterviewRequest(BaseModel):
    resume_id: str
    role: str


class AnswerRequest(BaseModel):
    session_id: str
    answer: str


class QuestionResponse(BaseModel):
    session_id: str
    question_number: int
    total_questions: int
    question: str
    is_complete: bool = False


class QnAItem(BaseModel):
    question_number: int
    question: str
    answer: str
    score: Optional[float] = None
    feedback: Optional[str] = None
    source_chunks: list[str] = []


class ReportResponse(BaseModel):
    session_id: str
    role: str
    resume_id: str
    qna: list[QnAItem]
    average_score: Optional[float] = None
    summary: Optional[str] = None
    created_at: datetime
