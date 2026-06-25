from __future__ import annotations

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    mongo_uri: str = "mongodb://localhost:27017"
    mongo_db_name: str = "interview_system"

    chroma_persist_dir: str = "./chroma_store"

    ollama_base_url: str = "http://localhost:11434"
    ollama_model: str = "qwen2.5:3b"

    embedding_model: str = "all-MiniLM-L6-v2"

    max_questions: int = 5
    chunk_size: int = 800
    chunk_overlap: int = 100
    top_k: int = 4

    max_resume_mb: int = 10
    max_answer_chars: int = 6000
    allowed_origins: str = "*"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")


settings = Settings()