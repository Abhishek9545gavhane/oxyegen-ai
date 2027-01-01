from __future__ import annotations

import os
import re
import secrets
import sqlite3
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional
from uuid import uuid4

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")


def _resolve_path(env_key: str, default_relative: str) -> Path:
    raw = os.getenv(env_key, default_relative).strip() or default_relative
    path = Path(raw)
    return path if path.is_absolute() else (BASE_DIR / path).resolve()


DATABASE_PATH = _resolve_path("DATABASE_PATH", "applications.db")
UPLOAD_DIR = _resolve_path("UPLOAD_DIR", "uploads")
MAX_UPLOAD_SIZE_MB = max(1, int(os.getenv("MAX_UPLOAD_SIZE_MB", "5")))
MAX_UPLOAD_SIZE_BYTES = MAX_UPLOAD_SIZE_MB * 1024 * 1024
ALLOWED_EXTENSIONS = {".pdf", ".doc", ".docx"}
MAGIC_SIGNATURES = {
    ".pdf": (b"%PDF",),
    ".doc": (b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1",),
    ".docx": (b"PK\x03\x04", b"PK\x05\x06", b"PK\x07\x08"),
}
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
PHONE_DIGITS_RE = re.compile(r"\D+")


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DATABASE_PATH, timeout=10)
    conn.row_factory = sqlite3.Row
    return conn


def init_storage() -> None:
    DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS applications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                reference_id TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                phone TEXT NOT NULL,
                role TEXT NOT NULL,
                message TEXT NOT NULL,
                resume_original_name TEXT,
                resume_stored_name TEXT,
                resume_size_bytes INTEGER,
                resume_content_type TEXT,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.commit()


def _sanitize_original_filename(filename: str) -> str:
    clean = Path(filename).name.strip()
    clean = re.sub(r"[^\w.\- ]+", "_", clean)
    return clean[:120] if clean else "resume"


def _validate_text_field(value: str, label: str, min_len: int, max_len: int) -> str:
    cleaned = value.strip()
    if len(cleaned) < min_len:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"{label} must be at least {min_len} characters.",
        )
    if len(cleaned) > max_len:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"{label} must be {max_len} characters or fewer.",
        )
    return cleaned


async def _store_resume(upload: UploadFile) -> tuple[str, str, int, str]:
    original_name = _sanitize_original_filename(upload.filename or "")
    ext = Path(original_name).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Resume must be a PDF, DOC, or DOCX file.",
        )

    total_bytes = 0
    header = b""
    chunks: list[bytes] = []
    chunk_size = 256 * 1024

    try:
        while True:
            chunk = await upload.read(chunk_size)
            if not chunk:
                break
            total_bytes += len(chunk)
            if total_bytes > MAX_UPLOAD_SIZE_BYTES:
                raise HTTPException(
                    status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                    detail=f"Resume exceeds the {MAX_UPLOAD_SIZE_MB} MB limit.",
                )
            if len(header) < 16:
                header += chunk[: 16 - len(header)]
            chunks.append(chunk)
    finally:
        await upload.close()

    if total_bytes == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded resume file is empty.",
        )

    expected_signatures = MAGIC_SIGNATURES[ext]
    if not any(header.startswith(sig) for sig in expected_signatures):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File contents do not match the declared PDF, DOC, or DOCX format.",
        )

    stored_name = f"{uuid4().hex}{ext}"
    destination = (UPLOAD_DIR / stored_name).resolve()
    if destination.parent != UPLOAD_DIR.resolve():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid resume file path.",
        )

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    with destination.open("wb") as handle:
        for chunk in chunks:
            handle.write(chunk)

    content_type = (upload.content_type or "application/octet-stream").strip()
    return original_name, stored_name, total_bytes, content_type


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_storage()
    yield


app = FastAPI(
    title="Oxyegen AI API",
    version="1.0.0",
    description="Backend API for the Oxyegen AI website and open-application workflow.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Accept"],
)


@app.get("/api/health")
def health_check() -> dict[str, str]:
    try:
        with get_connection() as conn:
            conn.execute("SELECT 1").fetchone()
    except sqlite3.Error as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Database unavailable: {exc}",
        ) from exc

    return {
        "status": "ok",
        "service": "oxyegen-ai-api",
        "database": "ok",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.post("/api/applications", status_code=status.HTTP_201_CREATED)
async def submit_application(
    name: str = Form(...),
    email: str = Form(...),
    phone: str = Form(...),
    role: str = Form(...),
    message: str = Form(...),
    resume: Optional[UploadFile] = File(None),
) -> dict[str, object]:
    clean_name = _validate_text_field(name, "Full name", 2, 120)
    clean_email = _validate_text_field(email, "Email address", 5, 254).lower()
    if not EMAIL_RE.match(clean_email):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Please provide a valid email address.",
        )

    clean_phone = _validate_text_field(phone, "Phone number", 7, 32)
    digits = PHONE_DIGITS_RE.sub("", clean_phone)
    if len(digits) < 7 or len(digits) > 15:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Please provide a valid phone number (7 to 15 digits).",
        )

    clean_role = _validate_text_field(role, "Role or area of interest", 2, 120)
    clean_message = _validate_text_field(message, "Message", 15, 4000)

    resume_original_name: Optional[str] = None
    resume_stored_name: Optional[str] = None
    resume_size_bytes: Optional[int] = None
    resume_content_type: Optional[str] = None

    if resume is not None and (resume.filename or "").strip():
        (
            resume_original_name,
            resume_stored_name,
            resume_size_bytes,
            resume_content_type,
        ) = await _store_resume(resume)

    created_at = datetime.now(timezone.utc).isoformat()
    year = datetime.now(timezone.utc).year
    reference_id = f"OXY-{year}-{secrets.token_hex(3).upper()}"

    try:
        with get_connection() as conn:
            cursor = conn.execute(
                """
                INSERT INTO applications (
                    reference_id,
                    name,
                    email,
                    phone,
                    role,
                    message,
                    resume_original_name,
                    resume_stored_name,
                    resume_size_bytes,
                    resume_content_type,
                    created_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    reference_id,
                    clean_name,
                    clean_email,
                    clean_phone,
                    clean_role,
                    clean_message,
                    resume_original_name,
                    resume_stored_name,
                    resume_size_bytes,
                    resume_content_type,
                    created_at,
                ),
            )
            application_id = cursor.lastrowid
            conn.commit()
    except sqlite3.Error as exc:
        if resume_stored_name:
            stored_path = (UPLOAD_DIR / resume_stored_name).resolve()
            if stored_path.exists():
                stored_path.unlink(missing_ok=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to save application. Please try again.",
        ) from exc

    return {
        "id": application_id,
        "reference_id": reference_id,
        "name": clean_name,
        "email": clean_email,
        "role": clean_role,
        "resume_uploaded": resume_stored_name is not None,
        "resume_filename": resume_original_name,
        "created_at": created_at,
        "message": "Your application has been received.",
    }
