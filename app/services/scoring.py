from __future__ import annotations

import json
import re
from app.utils.ollama_client import ollama_generate

SCORE_SYSTEM_PROMPT = (
    "You are a strict, no-grade-inflation technical interview evaluator. "
    "Score honestly across the full 0-10 range — do not default to 7-8. "
    "A correct but shallow, generic, or textbook-recited answer scores 4-6. "
    "Reserve 9-10 for answers that are precise, complete, and show genuine independent reasoning. "
    "Reserve 0-3 for wrong, irrelevant, or extremely thin answers. "
    'Respond ONLY with valid JSON: {"score": <integer 0-10>, "feedback": "<one sentence citing something specific the candidate actually said>"}'
)


async def score_answer(question: str, answer: str, context_chunks: list[dict]) -> tuple[float, str]:
    context_text = "\n".join(c["text"] for c in context_chunks)
    prompt = f"""Question: {question}
Candidate's answer: {answer}

Reference context (ground truth to check correctness against):
{context_text}

Judge strictly on: correctness against the reference context, depth of reasoning, relevance to
the exact question asked, and clarity. Length and formatting do NOT earn extra points on their own —
judge actual technical substance.

Respond ONLY with JSON: {{"score": <integer 0-10>, "feedback": "<one specific sentence>"}}"""

    raw = await ollama_generate(prompt, system=SCORE_SYSTEM_PROMPT, temperature=0.2)
    match = re.search(r"\{.*\}", raw, re.DOTALL)
    if match:
        try:
            data = json.loads(match.group())
            score = float(data.get("score", 0))
            score = max(0.0, min(10.0, score))
            return score, str(data.get("feedback", ""))
        except (json.JSONDecodeError, ValueError, TypeError):
            pass
    return 0.0, "Could not auto-score this answer."


async def generate_session_summary(role: str, qna: list[dict]) -> str:
    qna_text = "\n".join(
        f"Q{item['question_number']}: {item['question']}\nA: {item['answer']} (score: {item.get('score')})"
        for item in qna
    )
    prompt = f"""Role: {role}
Full interview transcript:
{qna_text}

Write a short, honest 3-4 sentence summary of the candidate's overall performance — be specific about
genuine strengths and genuine weaknesses, not generic praise."""
    return await ollama_generate(prompt, temperature=0.4)