from __future__ import annotations

import re
from app.utils.ollama_client import ollama_generate

SYSTEM_PROMPT = (
    "You are a senior technical interviewer. Generate exactly ONE clear, specific, "
    "concise interview question (max 2 sentences) grounded in the given context. "
    "Never copy phrasing verbatim from the context — rephrase it as a question. "
    "Never ask multiple sub-questions in one. Do not include the answer. "
    "Output only the question text, nothing else."
)


def _clean(text: str) -> str:
    text = text.strip().strip('"')
    text = re.sub(r"^(question\s*\d*\s*[:\-]\s*)", "", text, flags=re.IGNORECASE)
    return text.strip()


def determine_difficulty(question_number: int, history: list[dict]) -> str:
    """Adaptive difficulty: first question is a baseline probe, later ones scale
    up/down based on the candidate's running average score so far."""
    if not history:
        return "medium (foundational question to gauge baseline understanding)"

    scored = [item.get("score") for item in history if item.get("score") is not None]
    if not scored:
        return "medium (balanced conceptual + applied)"

    avg = sum(scored) / len(scored)
    if avg >= 7:
        return "hard (push into edge cases, internals, or trade-off reasoning)"
    if avg <= 4:
        return "easy (focus on core/foundational concepts to rebuild confidence)"
    return "medium (balanced conceptual + applied)"


def _format_history(history: list[dict]) -> str:
    """Keeps full detail only for the most recent answer (for follow-up continuity)
    and just titles for older ones, so a small model isn't overloaded with repeated
    long text -- which was causing near-duplicate questions in testing."""
    if not history:
        return "None yet — this is the first question."
    lines = [f"- Already asked Q{item['question_number']}: {item['question']}" for item in history[:-1]]
    last = history[-1]
    lines.append(
        f"- Most recent — Q{last['question_number']}: {last['question']}\n"
        f"  Candidate answered: {last['answer'][:300]}"
    )
    return "\n".join(lines)


async def generate_question(
    role: str,
    skills: list[str],
    context_chunks: list[dict],
    history: list[dict],
    question_number: int,
) -> str:
    context_text = "\n---\n".join(c["text"] for c in context_chunks) or "No specific context retrieved."
    skills_text = ", ".join(skills) if skills else "not specified"
    difficulty = determine_difficulty(question_number, history)
    history_text = _format_history(history)

    prompt = f"""Role: {role}
Candidate skills (from resume): {skills_text}
Question number: {question_number} of the session
Target difficulty: {difficulty}

Knowledge base context (ground the question in this, do not quote it directly):
{context_text}

Session so far:
{history_text}

Generate question #{question_number}. Requirements:
- Grounded in the context above, in your own words
- Relevant to the role and the candidate's skills
- A DIFFERENT topic/angle than every question already asked above
- Matches the target difficulty
- One focused question, max 2 sentences, no sub-parts, no yes/no questions"""

    raw = await ollama_generate(prompt, system=SYSTEM_PROMPT, temperature=0.5)
    return _clean(raw)