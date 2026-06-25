const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function handleResponse(res) {
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.detail) detail = body.detail;
    } catch {
      // body wasn't JSON — keep generic message
    }
    throw new ApiError(detail, res.status);
  }
  return res.json();
}

export async function uploadResume(file) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/api/resume/upload`, {
    method: "POST",
    body: formData,
  });
  return handleResponse(res);
}

export async function getRoles() {
  const res = await fetch(`${API_BASE}/api/roles/`);
  return handleResponse(res);
}

export async function startInterview(resumeId, role) {
  const res = await fetch(`${API_BASE}/api/interview/start`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resume_id: resumeId, role }),
  });
  return handleResponse(res);
}

export async function submitAnswer(sessionId, answer) {
  const res = await fetch(`${API_BASE}/api/interview/answer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ session_id: sessionId, answer }),
  });
  return handleResponse(res);
}

export async function getReport(sessionId) {
  const res = await fetch(`${API_BASE}/api/report/${sessionId}`);
  return handleResponse(res);
}

export async function getHealth() {
  const res = await fetch(`${API_BASE}/api/health`);
  // health endpoint returns 503 intentionally when degraded — still parse body
  try {
    return await res.json();
  } catch {
    throw new ApiError("Could not reach API", 0);
  }
}

export { ApiError, API_BASE };
