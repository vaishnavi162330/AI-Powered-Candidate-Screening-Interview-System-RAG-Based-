from __future__ import annotations

from sentence_transformers import SentenceTransformer
from app.config import settings
from app.database.chroma import get_collection

_embedder: SentenceTransformer | None = None


def get_embedder() -> SentenceTransformer:
    global _embedder
    if _embedder is None:
        _embedder = SentenceTransformer(settings.embedding_model)
    return _embedder


def embed_texts(texts: list[str]) -> list[list[float]]:
    model = get_embedder()
    return model.encode(texts, show_progress_bar=False).tolist()


def build_query(role: str, skills: list[str], question_number: int) -> str:
    """Rotate through the candidate's skills per question so retrieval naturally
    diversifies topic-to-topic, instead of relying on embedding-level 'avoid X' text
    (small embedding models don't act reliably on negative instructions)."""
    if skills:
        topic = skills[(question_number - 1) % len(skills)]
        return f"{role} technical interview question about {topic}"
    return f"{role} technical interview question, core foundational concept"


def retrieve_context(role: str, query: str, top_k: int | None = None, exclude_ids: list[str] | None = None) -> list[dict]:
    """Retrieves top_k chunks, skipping any chunk id already used earlier in this
    session so consecutive questions don't draw on the same source material."""
    top_k = top_k or settings.top_k
    exclude_set = set(exclude_ids or [])
    collection = get_collection(role)
    query_embedding = embed_texts([query])[0]

    fetch_n = min(max(top_k * 4, top_k), 40)
    results = collection.query(query_embeddings=[query_embedding], n_results=fetch_n)

    ids = results.get("ids", [[]])[0]
    docs = results.get("documents", [[]])[0]
    metas = results.get("metadatas", [[]])[0]

    chunks = []
    for cid, doc, meta in zip(ids, docs, metas):
        if cid in exclude_set:
            continue
        chunks.append({
            "id": cid,
            "text": doc,
            "source": (meta or {}).get("source", "unknown"),
            "page": (meta or {}).get("page", -1),
        })
        if len(chunks) >= top_k:
            break

    # knowledge base exhausted (all candidates already used) -> fall back to allowing repeats
    if not chunks and ids:
        for cid, doc, meta in zip(ids[:top_k], docs[:top_k], metas[:top_k]):
            chunks.append({
                "id": cid,
                "text": doc,
                "source": (meta or {}).get("source", "unknown"),
                "page": (meta or {}).get("page", -1),
            })

    return chunks