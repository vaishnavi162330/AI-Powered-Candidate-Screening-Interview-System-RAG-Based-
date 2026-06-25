from __future__ import annotations

from fastapi import APIRouter, HTTPException
from app.config import settings
from app.models.schemas import StartInterviewRequest, QuestionResponse, AnswerRequest
from app.services import session_manager
from app.services.rag_pipeline import build_query, retrieve_context
from app.services.question_generator import generate_question
from app.services.scoring import score_answer, generate_session_summary

router = APIRouter(prefix="/api/interview", tags=["interview"])


@router.post("/start", response_model=QuestionResponse)
async def start_interview(payload: StartInterviewRequest):
    resume = await session_manager.get_resume(payload.resume_id)
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found.")

    session_id = await session_manager.create_session(
        payload.resume_id, payload.role, settings.max_questions
    )

    query = build_query(payload.role, resume["skills"], 1)
    context_chunks = retrieve_context(payload.role, query)
    question = await generate_question(payload.role, resume["skills"], context_chunks, [], 1)

    await session_manager.set_current_question(session_id, question, context_chunks, 1)
    await session_manager.add_used_chunks(session_id, [c["id"] for c in context_chunks])

    return QuestionResponse(
        session_id=session_id,
        question_number=1,
        total_questions=settings.max_questions,
        question=question,
    )


@router.post("/answer", response_model=QuestionResponse)
async def submit_answer(payload: AnswerRequest):
    if len(payload.answer) > settings.max_answer_chars:
        raise HTTPException(
            status_code=400, detail=f"Answer exceeds {settings.max_answer_chars} character limit."
        )

    session = await session_manager.get_session(payload.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found.")
    if session.get("is_complete"):
        raise HTTPException(status_code=400, detail="Interview already completed.")

    current_q_num = session["current_question_number"]
    current_question = session["current_question"]
    current_context = session.get("current_context", [])

    score, feedback = await score_answer(current_question, payload.answer, current_context)

    qna_item = {
        "question_number": current_q_num,
        "question": current_question,
        "answer": payload.answer,
        "score": score,
        "feedback": feedback,
        "source_chunks": [f"{c['source']} (p.{c['page']})" for c in current_context],
    }
    await session_manager.append_qna(payload.session_id, qna_item)
    history = session.get("qna", []) + [qna_item]

    if current_q_num >= session["max_questions"]:
        avg_score = sum(item["score"] for item in history) / len(history)
        summary = await generate_session_summary(session["role"], history)
        await session_manager.mark_complete(payload.session_id, summary, avg_score)
        return QuestionResponse(
            session_id=payload.session_id,
            question_number=current_q_num,
            total_questions=session["max_questions"],
            question="",
            is_complete=True,
        )

    resume = await session_manager.get_resume(session["resume_id"])
    next_q_num = current_q_num + 1
    query = build_query(session["role"], resume["skills"], next_q_num)
    exclude_ids = session.get("used_chunk_ids", [])
    context_chunks = retrieve_context(session["role"], query, exclude_ids=exclude_ids)
    next_question = await generate_question(session["role"], resume["skills"], context_chunks, history, next_q_num)

    await session_manager.set_current_question(payload.session_id, next_question, context_chunks, next_q_num)
    await session_manager.add_used_chunks(payload.session_id, [c["id"] for c in context_chunks])

    return QuestionResponse(
        session_id=payload.session_id,
        question_number=next_q_num,
        total_questions=session["max_questions"],
        question=next_question,
    )