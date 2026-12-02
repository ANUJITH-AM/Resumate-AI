# ============================================================
# RESUMATE AI — utils/docx_generator.py
# Generate professional DOCX resumes and cover letters.
# ============================================================

import io
from datetime import datetime
from docx import Document
from docx.shared import Pt, Cm, RGBColor, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement


def _hex_to_rgb(hex_str: str) -> tuple:
    h = hex_str.lstrip("#")
    return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


def _set_cell_bg(cell, hex_color: str):
    """Set table cell background color."""
    tc   = cell._tc
    tcPr = tc.get_or_add_tcPr()
    shd  = OxmlElement("w:shd")
    shd.set(qn("w:fill"), hex_color.lstrip("#"))
    shd.set(qn("w:val"), "clear")
    tcPr.append(shd)


def _add_horizontal_rule(doc: Document, accent_hex: str = "7C3AED"):
    """Add a styled horizontal rule."""
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after  = Pt(4)
    pPr = p._p.get_or_add_pPr()
    pBdr = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), "6")
    bottom.set(qn("w:space"), "1")
    bottom.set(qn("w:color"), accent_hex.lstrip("#"))
    pBdr.append(bottom)
    pPr.append(pBdr)


def _section_heading(doc: Document, text: str, accent_hex: str = "7C3AED"):
    """Add a styled section heading with underline rule."""
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(10)
    p.paragraph_format.space_after  = Pt(2)
    run = p.add_run(text.upper())
    run.bold = True
    run.font.size = Pt(10.5)
    r, g, b = _hex_to_rgb(accent_hex)
    run.font.color.rgb = RGBColor(r, g, b)
    _add_horizontal_rule(doc, accent_hex)


def generate_resume_docx(resume_data: dict, ai_content: dict = None,
                         template_id: str = "modern_professional",
                         accent_color: str = "#7C3AED") -> bytes:
    """Generate a professional DOCX resume and return bytes."""
    doc = Document()
    ai = ai_content or {}

    # ── Page margins ─────────────────────────────────────────
    for section in doc.sections:
        section.top_margin    = Cm(1.8)
        section.bottom_margin = Cm(1.8)
        section.left_margin   = Cm(2.0)
        section.right_margin  = Cm(2.0)

    # ── Default font ─────────────────────────────────────────
    style = doc.styles["Normal"]
    style.font.name = "Calibri"
    style.font.size = Pt(10)

    personal   = resume_data.get("personal", {})
    education  = resume_data.get("education", [])
    skills     = resume_data.get("skills", {})
    experience = resume_data.get("experience", [])
    projects   = resume_data.get("projects", [])
    certs      = resume_data.get("certifications", [])

    r_accent, g_accent, b_accent = _hex_to_rgb(accent_color)

    # ── Name ─────────────────────────────────────────────────
    name_para = doc.add_paragraph()
    name_para.alignment = WD_ALIGN_PARAGRAPH.LEFT
    name_run = name_para.add_run(personal.get("full_name", "Your Name"))
    name_run.bold = True
    name_run.font.size = Pt(22)
    name_run.font.color.rgb = RGBColor(15, 15, 30)

    # ── Contact info ─────────────────────────────────────────
    contact_parts = []
    for f in ("email", "phone", "location"):
        if personal.get(f):
            contact_parts.append(personal[f])
    for f in ("linkedin", "github", "portfolio"):
        if personal.get(f):
            contact_parts.append(personal[f])

    if contact_parts:
        contact_para = doc.add_paragraph(" · ".join(contact_parts))
        contact_para.paragraph_format.space_after = Pt(6)
        for run in contact_para.runs:
            run.font.size = Pt(9)
            run.font.color.rgb = RGBColor(100, 100, 115)

    # Divider line
    _add_horizontal_rule(doc, accent_color)

    # ── Professional Summary ──────────────────────────────────
    summary = ai.get("summary") or resume_data.get("summary", "")
    if summary:
        if "⚠️" in summary:
            summary = summary.split("\n\n", 1)[-1]
        _section_heading(doc, "Professional Summary", accent_color)
        p = doc.add_paragraph(summary)
        p.paragraph_format.space_after = Pt(4)
        for run in p.runs:
            run.font.size = Pt(9.5)

    # ── Education ────────────────────────────────────────────
    if education:
        _section_heading(doc, "Education", accent_color)
        for edu in education:
            degree = f"{edu.get('degree', '')} in {edu.get('department', '')}"
            p = doc.add_paragraph()
            run = p.add_run(degree)
            run.bold = True
            run.font.size = Pt(10)

            sub_parts = []
            if edu.get("college"):
                sub_parts.append(edu["college"])
            if edu.get("graduation_year"):
                sub_parts.append(f"Class of {edu['graduation_year']}")
            if edu.get("cgpa"):
                sub_parts.append(f"CGPA: {edu['cgpa']}")
            if sub_parts:
                sub_p = doc.add_paragraph(" | ".join(sub_parts))
                for run in sub_p.runs:
                    run.font.size = Pt(9)
                    run.font.color.rgb = RGBColor(100, 100, 115)
            if edu.get("coursework"):
                cw_p = doc.add_paragraph()
                cw_run = cw_p.add_run("Relevant Coursework: ")
                cw_run.bold = True
                cw_run.font.size = Pt(9.5)
                cw_p.add_run(edu["coursework"]).font.size = Pt(9.5)

    # ── Skills ───────────────────────────────────────────────
    _section_heading(doc, "Technical Skills", accent_color)
    for key, label in [
        ("programming_languages", "Languages"),
        ("technical", "Technical"),
        ("frameworks", "Frameworks"),
        ("tools", "Tools"),
        ("soft", "Soft Skills"),
    ]:
        vals = skills.get(key, [])
        if vals:
            p = doc.add_paragraph()
            run = p.add_run(f"{label}: ")
            run.bold = True
            run.font.size = Pt(9.5)
            p.add_run(", ".join(vals)).font.size = Pt(9.5)

    # ── Experience ───────────────────────────────────────────
    ai_exp = {e.get("company", ""): e.get("ai_bullets", [])
              for e in ai.get("experience", [])}
    if experience:
        _section_heading(doc, "Work Experience", accent_color)
        for exp in experience:
            p = doc.add_paragraph()
            title_run = p.add_run(exp.get("job_title", ""))
            title_run.bold = True
            title_run.font.size = Pt(10)

            co_parts = []
            if exp.get("company"):
                co_parts.append(exp["company"])
            if exp.get("duration"):
                co_parts.append(exp["duration"])
            if co_parts:
                co_p = doc.add_paragraph(" | ".join(co_parts))
                for run in co_p.runs:
                    run.font.size = Pt(9)
                    run.italic = True
                    run.font.color.rgb = RGBColor(100, 100, 115)

            bullets = ai_exp.get(exp.get("company", ""), [])
            if bullets:
                for b in bullets:
                    bp = doc.add_paragraph(b, style="List Bullet")
                    bp.paragraph_format.left_indent = Cm(0.5)
                    for run in bp.runs:
                        run.font.size = Pt(9.5)
            elif exp.get("responsibilities"):
                for line in exp["responsibilities"].split("\n"):
                    if line.strip():
                        bp = doc.add_paragraph(line.strip(), style="List Bullet")
                        for run in bp.runs:
                            run.font.size = Pt(9.5)

    # ── Projects ─────────────────────────────────────────────
    ai_proj = {p.get("title", ""): p.get("ai_bullets", [])
               for p in ai.get("projects", [])}
    if projects:
        _section_heading(doc, "Projects", accent_color)
        for proj in projects:
            p = doc.add_paragraph()
            run = p.add_run(proj.get("title", ""))
            run.bold = True
            run.font.size = Pt(10)
            if proj.get("technologies"):
                tech_run = p.add_run(f"  |  {proj['technologies']}")
                tech_run.font.size = Pt(9)
                tech_run.font.color.rgb = RGBColor(100, 100, 115)

            bullets = ai_proj.get(proj.get("title", ""), [])
            if bullets:
                for b in bullets:
                    bp = doc.add_paragraph(b, style="List Bullet")
                    for run in bp.runs:
                        run.font.size = Pt(9.5)
            elif proj.get("description"):
                bp = doc.add_paragraph(proj["description"], style="List Bullet")
                for run in bp.runs:
                    run.font.size = Pt(9.5)

    # ── Certifications ───────────────────────────────────────
    if certs:
        _section_heading(doc, "Certifications", accent_color)
        for cert in certs:
            line = cert.get("name", "")
            if cert.get("organization"):
                line += f" — {cert['organization']}"
            if cert.get("date"):
                line += f" ({cert['date']})"
            bp = doc.add_paragraph(line, style="List Bullet")
            for run in bp.runs:
                run.font.size = Pt(9.5)

    buffer = io.BytesIO()
    doc.save(buffer)
    buffer.seek(0)
    return buffer.read()


def generate_cover_letter_docx(cover_letter_text: str, candidate_name: str = "",
                                company: str = "", job_title: str = "") -> bytes:
    """Generate a professional DOCX cover letter."""
    doc = Document()

    for section in doc.sections:
        section.top_margin    = Cm(2.5)
        section.bottom_margin = Cm(2.5)
        section.left_margin   = Cm(2.5)
        section.right_margin  = Cm(2.5)

    style = doc.styles["Normal"]
    style.font.name = "Calibri"
    style.font.size = Pt(11)

    if candidate_name:
        p = doc.add_paragraph()
        run = p.add_run(candidate_name)
        run.bold = True
        run.font.size = Pt(18)

    doc.add_paragraph(datetime.now().strftime("%B %d, %Y"))
    doc.add_paragraph()

    if job_title:
        p = doc.add_paragraph()
        run = p.add_run(f"RE: Application for {job_title}")
        run.bold = True
    if company:
        doc.add_paragraph(company)

    doc.add_paragraph()

    if "⚠️" in cover_letter_text:
        cover_letter_text = cover_letter_text.split("\n\n", 1)[-1]

    for para in cover_letter_text.split("\n\n"):
        para = para.strip()
        if para:
            p = doc.add_paragraph(para)
            p.paragraph_format.space_after = Pt(10)

    buffer = io.BytesIO()
    doc.save(buffer)
    buffer.seek(0)
    return buffer.read()
