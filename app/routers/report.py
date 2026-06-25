from fastapi import APIRouter, HTTPException
from app.models.schemas import ReportResponse, QnAItem
from app.services.session_manager import get_session

router = APIRouter(prefix="/api/report", tags=["report"])


@router.get("/{session_id}", response_model=ReportResponse)
async def get_report(session_id: str):
    session = await get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found.")

    qna_items = [QnAItem(**item) for item in session.get("qna", [])]

    return ReportResponse(
        session_id=session_id,
        role=session["role"],
        resume_id=session["resume_id"],
        qna=qna_items,
        average_score=session.get("average_score"),
        summary=session.get("summary"),
        created_at=session["created_at"],
    )
