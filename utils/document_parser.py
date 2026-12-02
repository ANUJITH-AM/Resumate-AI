# ============================================================
# RESUMATE AI — utils/document_parser.py
# Extract text from uploaded PDF and DOCX files.
# ============================================================

import io
from pathlib import Path


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract plain text from a PDF using PyMuPDF (fitz)."""
    try:
        import fitz  # PyMuPDF
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        text_parts = []
        for page in doc:
            text_parts.append(page.get_text("text"))
        doc.close()
        return "\n".join(text_parts)
    except ImportError:
        return "[PyMuPDF not installed — PDF text extraction unavailable]"
    except Exception as e:
        return f"[PDF extraction error: {e}]"


def extract_text_from_docx(file_bytes: bytes) -> str:
    """Extract plain text from a DOCX file using python-docx."""
    try:
        from docx import Document
        doc = Document(io.BytesIO(file_bytes))
        paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
        # Also grab table text
        for table in doc.tables:
            for row in table.rows:
                for cell in row.cells:
                    if cell.text.strip():
                        paragraphs.append(cell.text.strip())
        return "\n".join(paragraphs)
    except ImportError:
        return "[python-docx not installed — DOCX text extraction unavailable]"
    except Exception as e:
        return f"[DOCX extraction error: {e}]"


def extract_text(uploaded_file) -> str:
    """Auto-detect file type and extract text."""
    if uploaded_file is None:
        return ""
    name = uploaded_file.name.lower()
    content = uploaded_file.read()
    if name.endswith(".pdf"):
        return extract_text_from_pdf(content)
    elif name.endswith((".docx", ".doc")):
        return extract_text_from_docx(content)
    else:
        try:
            return content.decode("utf-8", errors="ignore")
        except Exception:
            return ""
