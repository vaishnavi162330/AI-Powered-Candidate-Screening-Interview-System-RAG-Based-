from __future__ import annotations

import logging
from contextlib import asynccontextmanager

import httpx
from bson.errors import InvalidId
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pymongo.errors import PyMongoError

from app.config import settings
from app.database.mongo import get_database
from app.database.chroma import get_chroma_client
from app.routers import resume, interview, report, roles

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("interview_system")


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        await get_database().command("ping")
        logger.info("MongoDB: connected")
    except Exception as e:
        logger.warning(f"MongoDB not reachable -> {e}")
    yield


app = FastAPI(title="AI Interview Screening System", version="1.1.0", lifespan=lifespan)

origins = ["*"] if settings.allowed_origins == "*" else [o.strip() for o in settings.allowed_origins.split(",")]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(resume.router)
app.include_router(interview.router)
app.include_router(report.router)
app.include_router(roles.router)


@app.exception_handler(InvalidId)
async def invalid_id_handler(request: Request, exc: InvalidId):
    return JSONResponse(status_code=400, content={"detail": "Invalid ID format."})


@app.exception_handler(PyMongoError)
async def mongo_error_handler(request: Request, exc: PyMongoError):
    logger.warning(f"MongoDB error: {exc}")
    return JSONResponse(status_code=503, content={"detail": "Database unreachable. Is MongoDB running?"})


@app.exception_handler(httpx.ConnectError)
async def ollama_connect_error_handler(request: Request, exc: httpx.ConnectError):
    logger.warning(f"Ollama unreachable: {exc}")
    return JSONResponse(status_code=503, content={"detail": "Cannot reach Ollama. Is `ollama serve` running?"})


@app.exception_handler(httpx.HTTPStatusError)
async def ollama_http_error_handler(request: Request, exc: httpx.HTTPStatusError):
    logger.warning(f"Ollama returned error: {exc}")
    return JSONResponse(
        status_code=502,
        content={"detail": f"Ollama returned an error: {exc.response.status_code}"},
    )


@app.exception_handler(Exception)
async def generic_error_handler(request: Request, exc: Exception):
    logger.exception("Unhandled error")
    return JSONResponse(status_code=500, content={"detail": f"Unexpected server error: {exc}"})


@app.get("/")
async def root():
    return {"status": "ok", "service": "AI Interview Screening System"}


@app.get("/api/health")
async def health_check():
    status = {"mongo": "unknown", "ollama": "unknown", "chroma": "unknown"}

    try:
        await get_database().command("ping")
        status["mongo"] = "ok"
    except Exception as e:
        status["mongo"] = f"error: {e}"

    try:
        async with httpx.AsyncClient(timeout=5) as client:
            resp = await client.get(f"{settings.ollama_base_url}/api/tags")
            status["ollama"] = "ok" if resp.status_code == 200 else f"error: status {resp.status_code}"
    except Exception as e:
        status["ollama"] = f"error: {e}"

    try:
        get_chroma_client().heartbeat()
        status["chroma"] = "ok"
    except Exception as e:
        status["chroma"] = f"error: {e}"

    overall_ok = all(v == "ok" for v in status.values())
    return JSONResponse(
        status_code=200 if overall_ok else 503,
        content={"status": "ok" if overall_ok else "degraded", "components": status},
    )