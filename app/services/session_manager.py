from __future__ import annotations

from datetime import datetime
from bson import ObjectId
from app.database.mongo import get_database


async def save_resume(text: str, skills: list[str], domains: list[str]) -> str:
    db = get_database()
    doc = {
        "text": text,
        "skills": skills,
        "domains": domains,
        "created_at": datetime.utcnow(),
    }
    result = await db.resumes.insert_one(doc)
    return str(result.inserted_id)


async def get_resume(resume_id: str) -> dict | None:
    db = get_database()
    return await db.resumes.find_one({"_id": ObjectId(resume_id)})


async def create_session(resume_id: str, role: str, max_questions: int) -> str:
    db = get_database()
    doc = {
        "resume_id": resume_id,
        "role": role,
        "max_questions": max_questions,
        "current_question": None,
        "current_context": [],
        "current_question_number": 0,
        "used_chunk_ids": [],
        "qna": [],
        "is_complete": False,
        "created_at": datetime.utcnow(),
    }
    result = await db.sessions.insert_one(doc)
    return str(result.inserted_id)


async def get_session(session_id: str) -> dict | None:
    db = get_database()
    return await db.sessions.find_one({"_id": ObjectId(session_id)})


async def set_current_question(session_id: str, question: str, context_chunks: list[dict], question_number: int):
    db = get_database()
    await db.sessions.update_one(
        {"_id": ObjectId(session_id)},
        {"$set": {
            "current_question": question,
            "current_context": context_chunks,
            "current_question_number": question_number,
        }},
    )


async def add_used_chunks(session_id: str, chunk_ids: list[str]):
    """Tracks which knowledge-base chunks have already been surfaced in this session
    so future retrievals can exclude them and keep questions topically distinct."""
    if not chunk_ids:
        return
    db = get_database()
    await db.sessions.update_one(
        {"_id": ObjectId(session_id)},
        {"$addToSet": {"used_chunk_ids": {"$each": chunk_ids}}},
    )


async def append_qna(session_id: str, qna_item: dict):
    db = get_database()
    await db.sessions.update_one(
        {"_id": ObjectId(session_id)},
        {"$push": {"qna": qna_item}},
    )


async def mark_complete(session_id: str, summary: str, average_score: float):
    db = get_database()
    await db.sessions.update_one(
        {"_id": ObjectId(session_id)},
        {"$set": {"is_complete": True, "summary": summary, "average_score": average_score}},
    )