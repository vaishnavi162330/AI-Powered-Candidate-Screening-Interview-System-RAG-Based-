from __future__ import annotations

import httpx
from app.config import settings


async def ollama_generate(prompt: str, system: str | None = None, temperature: float = 0.4) -> str:
    """Call local Ollama /api/generate and return the response text."""
    payload = {
        "model": settings.ollama_model,
        "prompt": prompt,
        "stream": False,
        "options": {"temperature": temperature},
    }
    if system:
        payload["system"] = system

    async with httpx.AsyncClient(timeout=120) as client:
        resp = await client.post(f"{settings.ollama_base_url}/api/generate", json=payload)
        resp.raise_for_status()
        data = resp.json()
        return data.get("response", "").strip()