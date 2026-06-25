from fastapi import APIRouter
from app.database.chroma import list_collections

router = APIRouter(prefix="/api/roles", tags=["roles"])


@router.get("/")
async def get_roles():
    """Lists role collections currently available in the knowledge base (post-ingestion)."""
    return {"roles": list_collections()}
