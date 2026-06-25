"""
Standalone knowledge-base ingestion script.
Run from the project root (so the `app` package is importable):

    python ingestion/ingest_books.py --role "ai_ml_engineer" --path "data/knowledge_base/ai_ml_engineer"

Each role gets its own Chroma collection. Re-running on the same folder will
add duplicate chunks if filenames repeat with different content -- delete
the chroma_store/ folder to do a clean re-ingest if needed.
"""
import argparse
import os
import sys

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import fitz  # PyMuPDF
from app.database.chroma import get_chroma_client, slugify_role
from app.services.rag_pipeline import embed_texts
from app.config import settings


def chunk_text(text: str, chunk_size: int, overlap: int) -> list[str]:
    chunks = []
    start = 0
    n = len(text)
    while start < n:
        end = start + chunk_size
        chunks.append(text[start:end])
        next_start = end - overlap
        start = next_start if next_start > start else end
        if end >= n:
            break
    return [c.strip() for c in chunks if c.strip()]


def process_pdf(path: str, chunk_size: int, overlap: int) -> list[dict]:
    chunks_with_meta = []
    with fitz.open(path) as doc:
        for page_num, page in enumerate(doc, start=1):
            page_text = page.get_text()
            if not page_text.strip():
                continue
            for chunk in chunk_text(page_text, chunk_size, overlap):
                chunks_with_meta.append({
                    "text": chunk,
                    "source": os.path.basename(path),
                    "page": page_num,
                })
    return chunks_with_meta


def ingest(role: str, folder_path: str):
    client = get_chroma_client()
    collection_name = slugify_role(role)
    collection = client.get_or_create_collection(name=collection_name)

    pdf_files = [f for f in os.listdir(folder_path) if f.lower().endswith(".pdf")]
    if not pdf_files:
        print(f"No PDF files found in {folder_path}")
        return

    total_chunks = 0
    for pdf_file in pdf_files:
        full_path = os.path.join(folder_path, pdf_file)
        print(f"Processing {pdf_file} ...")
        chunks = process_pdf(full_path, settings.chunk_size, settings.chunk_overlap)
        if not chunks:
            print("  -> no extractable text, skipped.")
            continue

        texts = [c["text"] for c in chunks]
        embeddings = embed_texts(texts)
        ids = [f"{collection_name}_{pdf_file}_{i}" for i in range(len(chunks))]
        metadatas = [{"source": c["source"], "page": c["page"]} for c in chunks]

        collection.add(ids=ids, embeddings=embeddings, documents=texts, metadatas=metadatas)
        total_chunks += len(chunks)
        print(f"  -> {len(chunks)} chunks added.")

    print(f"\nDone. {total_chunks} total chunks ingested into collection '{collection_name}'.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--role", required=True, help="Role name, e.g. ai_ml_engineer")
    parser.add_argument("--path", required=True, help="Folder containing role-specific PDFs")
    args = parser.parse_args()
    ingest(args.role, args.path)
