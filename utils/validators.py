# ============================================================
# RESUMATE AI — utils/validators.py
# Input validation helpers.
# ============================================================

import re
from pathlib import Path
from config import MAX_UPLOAD_SIZE_MB, ALLOWED_UPLOAD_TYPES


def validate_email(email: str) -> bool:
    pattern = r"^[\w\.-]+@[\w\.-]+\.\w{2,}$"
    return bool(re.match(pattern, email.strip())) if email else True


def validate_phone(phone: str) -> bool:
    cleaned = re.sub(r"[\s\-\(\)\+]", "", phone)
    return cleaned.isdigit() and 7 <= len(cleaned) <= 15 if phone else True


def validate_url(url: str) -> bool:
    pattern = r"^https?://[\w\-\.]+(:\d+)?(/[\w\-\./?%&=]*)?$"
    return bool(re.match(pattern, url.strip(), re.IGNORECASE)) if url else True


def validate_cgpa(cgpa: str) -> tuple[bool, str]:
    if not cgpa:
        return True, ""
    cgpa = cgpa.strip()
    # Accept X/Y format or plain float
    match = re.match(r"^(\d+\.?\d*)\s*/\s*(\d+\.?\d*)$", cgpa)
    if match:
        num, denom = float(match.group(1)), float(match.group(2))
        if num > denom:
            return False, "Numerator cannot exceed denominator."
        return True, ""
    try:
        val = float(cgpa)
        if 0 <= val <= 100:
            return True, ""
        return False, "Value must be between 0 and 100."
    except ValueError:
        return False, "Enter a valid CGPA/percentage (e.g. 8.5 or 85%)."


def validate_uploaded_file(uploaded_file) -> tuple[bool, str]:
    """Validate Streamlit uploaded file object."""
    if uploaded_file is None:
        return False, "No file uploaded."
    ext = Path(uploaded_file.name).suffix.lower().lstrip(".")
    if ext not in ALLOWED_UPLOAD_TYPES:
        return False, f"Invalid file type '.{ext}'. Allowed: {', '.join(ALLOWED_UPLOAD_TYPES)}"
    size_mb = uploaded_file.size / (1024 * 1024)
    if size_mb > MAX_UPLOAD_SIZE_MB:
        return False, f"File too large ({size_mb:.1f} MB). Maximum: {MAX_UPLOAD_SIZE_MB} MB."
    return True, ""


def sanitize_text(text: str, max_len: int = 5000) -> str:
    """Strip dangerous characters and truncate."""
    if not text:
        return ""
    text = text.replace("\x00", "").strip()
    return text[:max_len]


def validate_personal_info(data: dict) -> list[str]:
    errors = []
    if not data.get("full_name", "").strip():
        errors.append("Full name is required.")
    if data.get("email") and not validate_email(data["email"]):
        errors.append("Invalid email address.")
    if data.get("phone") and not validate_phone(data["phone"]):
        errors.append("Invalid phone number.")
    for field in ("linkedin", "github", "portfolio"):
        if data.get(field) and not validate_url(data[field]):
            errors.append(f"Invalid URL for {field}.")
    return errors
