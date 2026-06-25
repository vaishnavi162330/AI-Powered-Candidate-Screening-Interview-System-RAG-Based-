import chromadb
from app.config import settings

_client = None


def slugify_role(role: str) -> str:
    return role.lower().strip().replace(" ", "_").replace("/", "_")


def get_chroma_client():
    global _client
    if _client is None:
        _client = chromadb.PersistentClient(path=settings.chroma_persist_dir)
    return _client


def get_collection(role: str):
    """Each role has its own Chroma collection, e.g. 'ai_ml_engineer'."""
    client = get_chroma_client()
    return client.get_or_create_collection(name=slugify_role(role))


def list_collections() -> list[str]:
    client = get_chroma_client()
    return [c.name for c in client.list_collections()]
