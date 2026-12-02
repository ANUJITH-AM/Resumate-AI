# ============================================================
# RESUMATE AI — utils/pdf_generator.py
# Generate professional PDF resumes and cover letters.
# ============================================================

import io
from datetime import datetime
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm, mm
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, HRFlowable,
    Table, TableStyle, KeepTogether
)
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_RIGHT, TA_JUSTIFY
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont


def _hex_to_color(hex_str: str):
    """Convert hex color string to ReportLab Color."""
    hex_str = hex_str.lstrip("#")
    r, g, b = int(hex_str[0:2], 16), int(hex_str[2:4], 16), int(hex_str[4:6], 16)
    return colors.Color(r/255, g/255, b/255)


def _make_styles(accent_hex: str = "#7C3AED"):
    accent = _hex_to_color(accent_hex)
    dark   = colors.Color(0.1, 0.1, 0.15)
    grey   = colors.Color(0.4, 0.4, 0.45)

    styles = {
        "name": ParagraphStyle(
            "name", fontName="Helvetica-Bold", fontSize=24, leading=28,
            textColor=dark, spaceAfter=2
        ),
        "contact": ParagraphStyle(
            "contact", fontName="Helvetica", fontSize=9, leading=12,
            textColor=grey, spaceAfter=4
        ),
        "section_title": ParagraphStyle(
            "section_title", fontName="Helvetica-Bold", fontSize=11, leading=14,
            textColor=accent, spaceBefore=12, spaceAfter=4, borderPadding=(0,0,2,0)
        ),
        "body": ParagraphStyle(
            "body", fontName="Helvetica", fontSize=9.5, leading=14,
            textColor=dark, spaceAfter=3
        ),
        "bullet": ParagraphStyle(
            "bullet", fontName="Helvetica", fontSize=9.5, leading=14,
            textColor=dark, spaceAfter=2, leftIndent=12, bulletIndent=0
        ),
        "job_title": ParagraphStyle(
            "job_title", fontName="Helvetica-Bold", fontSize=10, leading=13,
            textColor=dark, spaceAfter=1
        ),
        "company": ParagraphStyle(
            "company", fontName="Helvetica-Oblique", fontSize=9.5, leading=12,
            textColor=grey, spaceAfter=4
        ),
        "summary": ParagraphStyle(
            "summary", fontName="Helvetica", fontSize=9.5, leading=15,
            textColor=dark, spaceAfter=4, alignment=TA_JUSTIFY
        ),
    }
    return styles, accent


def generate_resume_pdf(resume_data: dict, ai_content: dict = None,
                        template_id: str = "modern_professional",
                        accent_color: str = "#7C3AED") -> bytes:
    """Generate a professional PDF resume and return bytes."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer, pagesize=A4,
        leftMargin=1.8*cm, rightMargin=1.8*cm,
        topMargin=1.5*cm, bottomMargin=1.5*cm
    )
    styles, accent = _make_styles(accent_color)
    story = []

    personal = resume_data.get("personal", {})
    education = resume_data.get("education", [])
    skills    = resume_data.get("skills", {})
    experience = resume_data.get("experience", [])
    projects  = resume_data.get("projects", [])
    certs     = resume_data.get("certifications", [])
    ai        = ai_content or {}

    # ── Header ───────────────────────────────────────────────
    name = personal.get("full_name", "Your Name")
    story.append(Paragraph(name, styles["name"]))

    contact_parts = []
    for field in ("email", "phone", "location"):
        val = personal.get(field, "")
        if val:
            contact_parts.append(val)
    for field in ("linkedin", "github", "portfolio"):
        val = personal.get(field, "")
        if val:
            contact_parts.append(val)
    if contact_parts:
        story.append(Paragraph(" · ".join(contact_parts), styles["contact"]))

    story.append(HRFlowable(width="100%", thickness=2, color=accent,
                            spaceAfter=8, spaceBefore=4))

    # ── Summary ──────────────────────────────────────────────
    summary = ai.get("summary") or resume_data.get("summary", "")
    if summary:
        story.append(Paragraph("PROFESSIONAL SUMMARY", styles["section_title"]))
        # Strip demo-mode warning prefix if present
        if "⚠️" in summary:
            summary = summary.split("\n\n", 1)[-1]
        story.append(Paragraph(summary, styles["summary"]))
        story.append(HRFlowable(width="100%", thickness=0.5,
                                color=colors.Color(0.85, 0.85, 0.9), spaceAfter=4))

    # ── Education ────────────────────────────────────────────
    if education:
        story.append(Paragraph("EDUCATION", styles["section_title"]))
        story.append(HRFlowable(width="100%", thickness=0.5,
                                color=colors.Color(0.85, 0.85, 0.9), spaceAfter=4))
        for edu in education:
            degree = f"{edu.get('degree', '')} in {edu.get('department', '')}"
            story.append(Paragraph(degree, styles["job_title"]))
            college_line = edu.get("college", "")
            dur = edu.get("graduation_year", "")
            cgpa = edu.get("cgpa", "")
            sub = []
            if college_line:
                sub.append(college_line)
            if dur:
                sub.append(f"Class of {dur}")
            if cgpa:
                sub.append(f"CGPA/Score: {cgpa}")
            story.append(Paragraph(" | ".join(sub), styles["company"]))
            if edu.get("coursework"):
                story.append(Paragraph(
                    f"<b>Relevant Coursework:</b> {edu['coursework']}",
                    styles["body"]
                ))
            story.append(Spacer(1, 4))

    # ── Skills ───────────────────────────────────────────────
    all_skills = []
    for key in ("programming_languages", "technical", "frameworks", "tools"):
        all_skills.extend(skills.get(key, []))
    if all_skills:
        story.append(Paragraph("TECHNICAL SKILLS", styles["section_title"]))
        story.append(HRFlowable(width="100%", thickness=0.5,
                                color=colors.Color(0.85, 0.85, 0.9), spaceAfter=4))
        # Format as grouped rows
        for key, label in [
            ("programming_languages", "Languages"),
            ("technical", "Technical"),
            ("frameworks", "Frameworks"),
            ("tools", "Tools"),
        ]:
            vals = skills.get(key, [])
            if vals:
                story.append(Paragraph(
                    f"<b>{label}:</b> {', '.join(vals)}", styles["body"]
                ))
        soft = skills.get("soft", [])
        if soft:
            story.append(Paragraph(
                f"<b>Soft Skills:</b> {', '.join(soft)}", styles["body"]
            ))
        story.append(Spacer(1, 4))

    # ── Experience ───────────────────────────────────────────
    ai_exp = {e.get("company", ""): e.get("ai_bullets", [])
              for e in ai.get("experience", [])}
    if experience:
        story.append(Paragraph("WORK EXPERIENCE", styles["section_title"]))
        story.append(HRFlowable(width="100%", thickness=0.5,
                                color=colors.Color(0.85, 0.85, 0.9), spaceAfter=4))
        for exp in experience:
            story.append(Paragraph(exp.get("job_title", ""), styles["job_title"]))
            co_line = []
            if exp.get("company"):
                co_line.append(exp["company"])
            if exp.get("duration"):
                co_line.append(exp["duration"])
            story.append(Paragraph(" | ".join(co_line), styles["company"]))
            bullets = ai_exp.get(exp.get("company", ""), [])
            if bullets:
                for b in bullets:
                    story.append(Paragraph(f"• {b}", styles["bullet"]))
            elif exp.get("responsibilities"):
                for line in exp["responsibilities"].split("\n"):
                    if line.strip():
                        story.append(Paragraph(f"• {line.strip()}", styles["bullet"]))
            story.append(Spacer(1, 4))

    # ── Projects ─────────────────────────────────────────────
    ai_proj = {p.get("title", ""): p.get("ai_bullets", [])
               for p in ai.get("projects", [])}
    if projects:
        story.append(Paragraph("PROJECTS", styles["section_title"]))
        story.append(HRFlowable(width="100%", thickness=0.5,
                                color=colors.Color(0.85, 0.85, 0.9), spaceAfter=4))
        for proj in projects:
            title = proj.get("title", "")
            tech  = proj.get("technologies", "")
            header = f"<b>{title}</b>"
            if tech:
                header += f" <font color='grey'>| {tech}</font>"
            story.append(Paragraph(header, styles["body"]))
            bullets = ai_proj.get(title, [])
            if bullets:
                for b in bullets:
                    story.append(Paragraph(f"• {b}", styles["bullet"]))
            elif proj.get("description"):
                story.append(Paragraph(f"• {proj['description']}", styles["bullet"]))
            story.append(Spacer(1, 4))

    # ── Certifications ───────────────────────────────────────
    if certs:
        story.append(Paragraph("CERTIFICATIONS", styles["section_title"]))
        story.append(HRFlowable(width="100%", thickness=0.5,
                                color=colors.Color(0.85, 0.85, 0.9), spaceAfter=4))
        for cert in certs:
            line = cert.get("name", "")
            if cert.get("organization"):
                line += f" — {cert['organization']}"
            if cert.get("date"):
                line += f" ({cert['date']})"
            story.append(Paragraph(f"• {line}", styles["bullet"]))

    doc.build(story)
    buffer.seek(0)
    return buffer.read()


def generate_cover_letter_pdf(cover_letter_text: str, candidate_name: str = "",
                               company: str = "", job_title: str = "") -> bytes:
    """Generate a PDF cover letter."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer, pagesize=A4,
        leftMargin=2.5*cm, rightMargin=2.5*cm,
        topMargin=2.5*cm, bottomMargin=2.5*cm
    )
    styles, accent = _make_styles("#7C3AED")
    story = []

    # Header
    if candidate_name:
        story.append(Paragraph(candidate_name, styles["name"]))
        story.append(Spacer(1, 6))

    story.append(Paragraph(datetime.now().strftime("%B %d, %Y"), styles["contact"]))
    story.append(Spacer(1, 12))

    if company or job_title:
        if job_title:
            story.append(Paragraph(f"RE: Application for {job_title}", styles["job_title"]))
        if company:
            story.append(Paragraph(company, styles["company"]))
        story.append(Spacer(1, 12))

    story.append(HRFlowable(width="100%", thickness=1, color=accent,
                            spaceAfter=12, spaceBefore=4))

    # Body — split on double newlines
    if "⚠️" in cover_letter_text:
        cover_letter_text = cover_letter_text.split("\n\n", 1)[-1]

    paragraphs = cover_letter_text.split("\n\n")
    for para in paragraphs:
        para = para.strip()
        if para:
            story.append(Paragraph(para.replace("\n", "<br/>"), styles["summary"]))
            story.append(Spacer(1, 8))

    doc.build(story)
    buffer.seek(0)
    return buffer.read()
