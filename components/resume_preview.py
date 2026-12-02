# ============================================================
# RESUMATE AI — components/resume_preview.py
# HTML-based live resume preview renderer with 10 genuinely
# distinct structural layouts.
# ============================================================

import streamlit as st


def _build_skills_list(skills: dict) -> list:
    out = []
    for key in ("programming_languages", "technical", "frameworks", "tools"):
        out.extend(skills.get(key, []))
    return out


def render_resume_html(
    resume_data: dict,
    ai_content: dict = None,
    template_id: str = "professional_single_column",
    accent_color: str = "#111827",
) -> str:
    """Render resume as genuinely distinct HTML/CSS layout per template."""
    ai = ai_content or {}
    personal   = resume_data.get("personal", {})
    education  = resume_data.get("education", [])
    skills     = resume_data.get("skills", {})
    experience = resume_data.get("experience", [])
    projects   = resume_data.get("projects", [])
    certs      = resume_data.get("certifications", [])
    target_role = resume_data.get("career", {}).get("target_role", "")

    # Normalize legacy IDs
    legacy_map = {
        "minimal_ats": "minimalist_ats",
        "executive": "executive_elite",
        "creative_designer": "creative_portfolio",
        "software_developer": "technical_developer",
        "student_fresher": "academic_scholar",
    }
    tpl = legacy_map.get(template_id, template_id)

    summary = ai.get("summary") or resume_data.get("summary", "")
    if summary and "⚠️" in summary:
        summary = summary.split("\n\n", 1)[-1]

    name = personal.get("full_name", "Your Name")
    contacts_plain = [personal.get(k, "") for k in ("email", "phone", "location", "linkedin", "github") if personal.get(k)]
    contact_line = " &nbsp;|&nbsp; ".join(contacts_plain)

    all_skills = _build_skills_list(skills)
    soft_skills = skills.get("soft", [])

    # Reusable section fragments
    edu_html = "".join(
        f"""<div style="margin-bottom:8px;display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
            <div><b>{e.get('degree','')} {('in ' + e['department']) if e.get('department') else ''}</b>
            <div style="font-size:12px;color:#475569;">{e.get('college','')}</div></div>
            <div style="text-align:right;font-size:12px;color:#64748b;flex-shrink:0;">
                <div>{e.get('graduation_year','')}</div>
                {f'<div style="font-size:11px;">CGPA: {e["cgpa"]}</div>' if e.get("cgpa") else ''}
            </div>
        </div>"""
        for e in education
    )

    ai_exp_map = {e.get("company", ""): e.get("ai_bullets", []) for e in ai.get("experience", [])}
    exp_html = ""
    for exp in experience:
        bullets = ai_exp_map.get(exp.get("company", ""), [])
        if not bullets and exp.get("responsibilities"):
            bullets = [l.strip() for l in exp["responsibilities"].split("\n") if l.strip()]
        b_html = "".join(f"<li style='margin-bottom:3px;'>{b}</li>" for b in bullets)
        exp_html += f"""
        <div style="margin-bottom:12px;">
            <div style="display:flex;justify-content:space-between;font-weight:700;">
                <span>{exp.get('job_title','')} — <span style="font-weight:600;color:#475569;">{exp.get('company','')}</span></span>
                <span style="font-size:12px;font-weight:400;color:#64748b;">{exp.get('duration','')}</span>
            </div>
            <ul style="margin:4px 0 0 0;padding-left:18px;font-size:13px;color:#334155;">{b_html}</ul>
        </div>"""

    ai_proj_map = {p.get("title", ""): p.get("ai_bullets", []) for p in ai.get("projects", [])}
    proj_html = ""
    for proj in projects:
        bullets = ai_proj_map.get(proj.get("title", ""), []) or ([proj["description"]] if proj.get("description") else [])
        b_html = "".join(f"<li style='margin-bottom:3px;'>{b}</li>" for b in bullets)
        tech = f"<span style='font-size:11px;color:#64748b;'> ({proj['technologies']})</span>" if proj.get("technologies") else ""
        proj_html += f"""
        <div style="margin-bottom:10px;">
            <div style="font-weight:700;">{proj.get('title','')}{tech}</div>
            <ul style="margin:3px 0 0 0;padding-left:18px;font-size:13px;color:#334155;">{b_html}</ul>
        </div>"""

    cert_html = "".join(
        f"<li style='font-size:13px;margin-bottom:2px;'>{c.get('name','')}{(' — ' + c['organization']) if c.get('organization') else ''}{(' (' + c['date'] + ')') if c.get('date') else ''}</li>"
        for c in certs
    )
    if cert_html:
        cert_html = f"<ul style='margin:0;padding-left:18px;'>{cert_html}</ul>"

    # ── 0. PROFESSIONAL SINGLE COLUMN (Attached Resume Format) ─
    if tpl == "professional_single_column":
        def bsec(t, b):
            if not b:
                return ""
            return f'<div style="margin-bottom:14px;"><div style="font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:{accent_color};border-bottom:1px solid {accent_color};padding-bottom:2px;margin-bottom:6px;">{t}</div>{b}</div>'
        tools_str = ", ".join(skills.get("tools", []))
        tech_str = ", ".join(skills.get("technical", []) + skills.get("frameworks", []))
        lang_str = ", ".join(skills.get("programming_languages", []))
        spoken_str = ", ".join(resume_data.get("languages", []) or resume_data.get("additional", {}).get("languages", []))
        skills_block = "".join([
            f"<div><b>Technical Skills:</b> {tech_str}</div>" if tech_str else "",
            f"<div><b>Tools:</b> {tools_str}</div>" if tools_str else "",
            f"<div><b>Programming Languages:</b> {lang_str}</div>" if lang_str else "",
            f"<div><b>Languages Known:</b> {spoken_str}</div>" if spoken_str else "",
        ])
        ach_block = f"<div><b>Certifications:</b> {cert_html}</div>" if cert_html else ""
        return f"""
        <div style="background:white;color:#000;font-family:Inter,Arial,sans-serif;padding:32px 38px;border-radius:6px;box-shadow:0 20px 60px rgba(0,0,0,0.45);min-height:840px;font-size:12.5px;line-height:1.5;">
            <div style="text-align:center;margin-bottom:16px;">
                <div style="font-size:24px;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;">{name}</div>
                <div style="font-size:11.5px;color:#222;margin-top:4px;">{contact_line}</div>
            </div>
            {bsec("Summary", f"<p style='margin:0;'>{summary}</p>" if summary else "")}
            {bsec("Education", edu_html)}
            {bsec("Work Experience", exp_html)}
            {bsec("Projects", proj_html)}
            {bsec("Skills", skills_block)}
            {bsec("Achievements", ach_block)}
        </div>"""

    # ── 8. MODERN SIDEBAR (True 2-Column 32% / 68%) ──────────
    if tpl == "modern_sidebar":
        skill_tags = "".join(
            f'<span style="display:inline-block;padding:3px 9px;margin:2px;border-radius:6px;background:#1e293b;color:#e2e8f0;font-size:11px;border:1px solid #334155;">{s}</span>'
            for s in all_skills
        )
        return f"""
        <div style="background:white;color:#0f172a;font-family:Inter,sans-serif;display:grid;grid-template-columns:32% 68%;border-radius:8px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.45);min-height:840px;">
            <div style="background:#0f172a;color:#f1f5f9;padding:28px 22px;">
                <div style="width:48px;height:48px;border-radius:12px;background:{accent_color};color:white;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:20px;margin-bottom:14px;">{name[:1]}</div>
                <div style="font-size:20px;font-weight:800;line-height:1.2;">{name}</div>
                {f'<div style="font-size:12px;color:{accent_color};font-weight:600;margin-top:4px;">{target_role}</div>' if target_role else ''}
                <div style="margin-top:20px;padding-top:16px;border-top:1px solid #334155;font-size:11.5px;color:#cbd5e1;line-height:1.7;">
                    <div style="font-size:10px;text-transform:uppercase;letter-spacing:0.12em;color:#94a3b8;font-weight:700;margin-bottom:6px;">Contact</div>
                    {'<br>'.join(contacts_plain)}
                </div>
                {f'<div style="margin-top:18px;padding-top:16px;border-top:1px solid #334155;"><div style="font-size:10px;text-transform:uppercase;letter-spacing:0.12em;color:#94a3b8;font-weight:700;margin-bottom:8px;">Skills</div>{skill_tags}</div>' if skill_tags else ''}
                {f'<div style="margin-top:18px;padding-top:16px;border-top:1px solid #334155;font-size:11.5px;color:#cbd5e1;"><div style="font-size:10px;text-transform:uppercase;letter-spacing:0.12em;color:#94a3b8;font-weight:700;margin-bottom:6px;">Certifications</div>{cert_html}</div>' if cert_html else ''}
            </div>
            <div style="padding:28px 30px;font-size:13px;line-height:1.55;">
                {f'<div style="margin-bottom:18px;"><div style="font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:{accent_color};margin-bottom:6px;">Profile</div><p style="margin:0;color:#334155;">{summary}</p></div>' if summary else ''}
                {f'<div style="margin-bottom:18px;"><div style="font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:{accent_color};border-bottom:1px solid #e2e8f0;padding-bottom:4px;margin-bottom:10px;">Experience</div>{exp_html}</div>' if exp_html else ''}
                {f'<div style="margin-bottom:18px;"><div style="font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:{accent_color};border-bottom:1px solid #e2e8f0;padding-bottom:4px;margin-bottom:10px;">Projects</div>{proj_html}</div>' if proj_html else ''}
                {f'<div><div style="font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:{accent_color};border-bottom:1px solid #e2e8f0;padding-bottom:4px;margin-bottom:10px;">Education</div>{edu_html}</div>' if edu_html else ''}
            </div>
        </div>"""

    # ── 3. MINIMALIST ATS (Pure Black & White, Zero Graphics) ─
    if tpl == "minimalist_ats":
        return f"""
        <div style="background:white;color:#000;font-family:Arial,Helvetica,sans-serif;padding:34px 38px;border-radius:4px;box-shadow:0 16px 45px rgba(0,0,0,0.4);min-height:840px;font-size:13px;line-height:1.5;">
            <div style="border-bottom:2px solid #000;padding-bottom:10px;margin-bottom:16px;">
                <div style="font-size:24px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;">{name}</div>
                <div style="font-size:12px;color:#222;margin-top:4px;">{contact_line}</div>
            </div>
            {f'<div style="margin-bottom:14px;"><div style="font-size:12px;font-weight:700;text-transform:uppercase;border-bottom:1px solid #000;margin-bottom:6px;">Professional Summary</div><p style="margin:0;">{summary}</p></div>' if summary else ''}
            {f'<div style="margin-bottom:14px;"><div style="font-size:12px;font-weight:700;text-transform:uppercase;border-bottom:1px solid #000;margin-bottom:6px;">Skills</div><div>{", ".join(all_skills + soft_skills)}</div></div>' if all_skills else ''}
            {f'<div style="margin-bottom:14px;"><div style="font-size:12px;font-weight:700;text-transform:uppercase;border-bottom:1px solid #000;margin-bottom:8px;">Work Experience</div>{exp_html}</div>' if exp_html else ''}
            {f'<div style="margin-bottom:14px;"><div style="font-size:12px;font-weight:700;text-transform:uppercase;border-bottom:1px solid #000;margin-bottom:8px;">Projects</div>{proj_html}</div>' if proj_html else ''}
            {f'<div style="margin-bottom:14px;"><div style="font-size:12px;font-weight:700;text-transform:uppercase;border-bottom:1px solid #000;margin-bottom:8px;">Education</div>{edu_html}</div>' if edu_html else ''}
            {f'<div><div style="font-size:12px;font-weight:700;text-transform:uppercase;border-bottom:1px solid #000;margin-bottom:6px;">Certifications</div>{cert_html}</div>' if cert_html else ''}
        </div>"""

    # ── 2. EXECUTIVE ELITE (Centered Serif + Double Rule) ─────
    if tpl == "executive_elite":
        return f"""
        <div style="background:white;color:#111827;font-family:Georgia,'Times New Roman',serif;padding:34px 40px;border-radius:8px;box-shadow:0 20px 60px rgba(0,0,0,0.45);min-height:840px;font-size:13px;line-height:1.55;">
            <div style="text-align:center;border-bottom:4px double {accent_color};padding-bottom:14px;margin-bottom:18px;">
                <div style="font-size:25px;font-weight:700;text-transform:uppercase;letter-spacing:0.12em;color:{accent_color};">{name}</div>
                {f'<div style="font-style:italic;color:#475569;margin-top:3px;">{target_role}</div>' if target_role else ''}
                <div style="font-size:11.5px;color:#64748b;margin-top:6px;">{contact_line}</div>
            </div>
            {f'<div style="background:#f8fafc;border-left:3px solid {accent_color};border-right:3px solid {accent_color};padding:12px 18px;text-align:center;font-style:italic;margin-bottom:18px;">{summary}</div>' if summary else ''}
            {f'<div style="margin-bottom:18px;"><div style="text-align:center;font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.2em;color:{accent_color};border-bottom:1px solid #cbd5e1;padding-bottom:4px;margin-bottom:10px;">Executive Experience</div>{exp_html}</div>' if exp_html else ''}
            {f'<div style="margin-bottom:18px;"><div style="text-align:center;font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.2em;color:{accent_color};border-bottom:1px solid #cbd5e1;padding-bottom:4px;margin-bottom:10px;">Education</div>{edu_html}</div>' if edu_html else ''}
            {f'<div><div style="text-align:center;font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.2em;color:{accent_color};border-bottom:1px solid #cbd5e1;padding-bottom:4px;margin-bottom:10px;">Core Competencies</div><div style="text-align:center;">{" · ".join(all_skills)}</div></div>' if all_skills else ''}
        </div>"""

    # ── 4. CREATIVE PORTFOLIO (Dark Banner + Monogram + Grid) ─
    if tpl == "creative_portfolio":
        proj_cards = "".join(
            f'<div style="padding:12px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;"><div style="font-weight:700;color:#0f172a;">{p.get("title","")}</div><div style="font-size:11px;color:{accent_color};margin:2px 0 4px;">{p.get("technologies","")}</div><div style="font-size:12px;color:#475569;">{p.get("description","")}</div></div>'
            for p in projects
        )
        return f"""
        <div style="background:white;color:#0f172a;font-family:Inter,sans-serif;border-radius:10px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.45);min-height:840px;font-size:13px;">
            <div style="background:#090d16;color:white;padding:28px 32px;display:flex;justify-content:space-between;align-items:center;border-bottom:4px solid {accent_color};">
                <div>
                    {f'<span style="display:inline-block;background:{accent_color};padding:2px 10px;border-radius:999px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:8px;">{target_role}</span>' if target_role else ''}
                    <div style="font-size:26px;font-weight:800;">{name}</div>
                    <div style="font-size:11.5px;color:#cbd5e1;margin-top:4px;">{contact_line}</div>
                </div>
                <div style="width:58px;height:58px;border-radius:14px;background:linear-gradient(135deg,{accent_color},#6366F1);display:flex;align-items:center;justify-content:center;font-weight:900;font-size:20px;">{name[:2].upper()}</div>
            </div>
            <div style="padding:26px 32px;">
                {f'<p style="border-left:4px solid {accent_color};padding-left:12px;color:#334155;margin-bottom:18px;">{summary}</p>' if summary else ''}
                {f'<div style="margin-bottom:18px;"><div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.12em;color:{accent_color};margin-bottom:10px;">Featured Projects</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">{proj_cards}</div></div>' if proj_cards else ''}
                {f'<div style="margin-bottom:18px;"><div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.12em;color:{accent_color};margin-bottom:8px;">Experience</div>{exp_html}</div>' if exp_html else ''}
                {f'<div><div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.12em;color:{accent_color};margin-bottom:8px;">Education</div>{edu_html}</div>' if edu_html else ''}
            </div>
        </div>"""

    # ── 5. TECHNICAL DEVELOPER (Terminal Matrix + Projects 1st)
    if tpl == "technical_developer":
        matrix_rows = "".join(
            f'<div><span style="color:#38bdf8;">{k}:</span> [{", ".join(skills[k])}]</div>'
            for k in ("programming_languages", "frameworks", "tools", "technical")
            if skills.get(k)
        )
        return f"""
        <div style="background:white;color:#0f172a;font-family:Inter,sans-serif;padding:30px 34px;border-radius:8px;box-shadow:0 20px 60px rgba(0,0,0,0.45);min-height:840px;font-size:13px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid {accent_color};padding-bottom:12px;margin-bottom:16px;">
                <div>
                    <div style="font-family:monospace;font-size:23px;font-weight:800;color:{accent_color};">&lt;{name} /&gt;</div>
                    {f'<div style="font-family:monospace;font-size:12px;color:#475569;">{target_role}</div>' if target_role else ''}
                </div>
                <div style="text-align:right;font-family:monospace;font-size:11px;color:#475569;">{"<br>".join(contacts_plain)}</div>
            </div>
            {f'<div style="background:#0f172a;color:#e2e8f0;font-family:monospace;font-size:11.5px;padding:12px 16px;border-radius:8px;margin-bottom:18px;line-height:1.6;"><div style="color:{accent_color};font-size:10px;margin-bottom:4px;">// TECH STACK</div>{matrix_rows}</div>' if matrix_rows else ''}
            {f'<div style="margin-bottom:16px;"><div style="font-family:monospace;font-size:12px;font-weight:700;color:{accent_color};margin-bottom:8px;">01. ENGINEERING PROJECTS</div>{proj_html}</div>' if proj_html else ''}
            {f'<div style="margin-bottom:16px;"><div style="font-family:monospace;font-size:12px;font-weight:700;color:{accent_color};margin-bottom:8px;">02. EXPERIENCE</div>{exp_html}</div>' if exp_html else ''}
            {f'<div><div style="font-family:monospace;font-size:12px;font-weight:700;color:{accent_color};margin-bottom:8px;">03. EDUCATION</div>{edu_html}</div>' if edu_html else ''}
        </div>"""

    # ── 6. ACADEMIC SCHOLAR (Education First Formal CV) ───────
    if tpl == "academic_scholar":
        return f"""
        <div style="background:white;color:#0f172a;font-family:'Times New Roman',Georgia,serif;padding:34px 40px;border-radius:6px;box-shadow:0 20px 60px rgba(0,0,0,0.45);min-height:840px;font-size:13px;line-height:1.55;">
            <div style="text-align:center;border-bottom:1px solid #94a3b8;padding-bottom:10px;margin-bottom:16px;">
                <div style="font-size:24px;font-weight:700;">{name}</div>
                <div style="font-size:12px;color:#475569;margin-top:4px;">{contact_line}</div>
            </div>
            {f'<div style="margin-bottom:16px;"><div style="font-size:12px;font-weight:700;text-transform:uppercase;color:{accent_color};border-bottom:1px solid #cbd5e1;margin-bottom:8px;">Education & Academic Credentials</div>{edu_html}</div>' if edu_html else ''}
            {f'<div style="margin-bottom:16px;"><div style="font-size:12px;font-weight:700;text-transform:uppercase;color:{accent_color};border-bottom:1px solid #cbd5e1;margin-bottom:6px;">Research & Career Objective</div><p style="margin:0;">{summary}</p></div>' if summary else ''}
            {f'<div style="margin-bottom:16px;"><div style="font-size:12px;font-weight:700;text-transform:uppercase;color:{accent_color};border-bottom:1px solid #cbd5e1;margin-bottom:8px;">Academic Projects</div>{proj_html}</div>' if proj_html else ''}
            {f'<div style="margin-bottom:16px;"><div style="font-size:12px;font-weight:700;text-transform:uppercase;color:{accent_color};border-bottom:1px solid #cbd5e1;margin-bottom:8px;">Internships & Experience</div>{exp_html}</div>' if exp_html else ''}
            {f'<div><div style="font-size:12px;font-weight:700;text-transform:uppercase;color:{accent_color};border-bottom:1px solid #cbd5e1;margin-bottom:6px;">Skills & Certifications</div><div>{", ".join(all_skills)}</div>{cert_html}</div>' if (all_skills or cert_html) else ''}
        </div>"""

    # ── 7. CORPORATE CLASSIC (Left Header + Shaded Section Bars)
    if tpl == "corporate_classic":
        def bar(t, b):
            if not b:
                return ""
            return f'<div style="margin-bottom:16px;"><div style="background:#f1f5f9;border-left:4px solid {accent_color};color:{accent_color};font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:0.1em;padding:5px 10px;margin-bottom:8px;">{t}</div>{b}</div>'
        return f"""
        <div style="background:white;color:#0f172a;font-family:Calibri,Inter,sans-serif;padding:32px 36px;border-radius:8px;box-shadow:0 20px 60px rgba(0,0,0,0.45);min-height:840px;font-size:13px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid {accent_color};padding-bottom:12px;margin-bottom:18px;">
                <div><div style="font-size:25px;font-weight:800;">{name}</div>{f'<div style="color:{accent_color};font-weight:600;">{target_role}</div>' if target_role else ''}</div>
                <div style="text-align:right;font-size:11.5px;color:#475569;">{"<br>".join(contacts_plain)}</div>
            </div>
            {bar("Executive Summary", f"<p style='margin:0;'>{summary}</p>" if summary else "")}
            {bar("Professional Experience", exp_html)}
            {bar("Key Projects", proj_html)}
            {bar("Education", edu_html)}
            {bar("Core Skills", " · ".join(all_skills) if all_skills else "")}
        </div>"""

    # ── 9. ELEGANT GRADIENT (Soft Gradient Header + Callout) ──
    if tpl == "elegant_gradient":
        return f"""
        <div style="background:white;color:#0f172a;font-family:Inter,sans-serif;border-radius:10px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.45);min-height:840px;font-size:13px;">
            <div style="background:linear-gradient(120deg,{accent_color}22,#38bdf818);border-bottom:1px solid {accent_color}40;padding:28px 34px;">
                <div style="font-size:26px;font-weight:800;color:{accent_color};">{name}</div>
                {f'<div style="font-weight:600;color:#334155;margin-top:2px;">{target_role}</div>' if target_role else ''}
                <div style="font-size:11.5px;color:#64748b;margin-top:6px;">{contact_line}</div>
            </div>
            <div style="padding:26px 34px;">
                {f'<div style="background:{accent_color}0D;border:1px solid {accent_color}30;border-radius:10px;padding:14px 16px;margin-bottom:18px;color:#334155;">{summary}</div>' if summary else ''}
                {f'<div style="margin-bottom:18px;"><div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.12em;color:{accent_color};margin-bottom:8px;">Experience</div>{exp_html}</div>' if exp_html else ''}
                {f'<div style="margin-bottom:18px;"><div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.12em;color:{accent_color};margin-bottom:8px;">Projects</div>{proj_html}</div>' if proj_html else ''}
                {f'<div style="margin-bottom:18px;"><div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.12em;color:{accent_color};margin-bottom:8px;">Education</div>{edu_html}</div>' if edu_html else ''}
                {f'<div><div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.12em;color:{accent_color};margin-bottom:6px;">Skills</div><div>{" · ".join(all_skills)}</div></div>' if all_skills else ''}
            </div>
        </div>"""

    # ── 10. BOLD IMPACT (Oversized Banner + Thick Left Bars) ──
    if tpl == "bold_impact":
        def bsec(t, b):
            if not b:
                return ""
            return f'<div style="margin-bottom:18px;"><div style="font-size:12px;font-weight:900;text-transform:uppercase;letter-spacing:0.08em;border-left:4px solid {accent_color};padding-left:10px;margin-bottom:8px;">{t}</div>{b}</div>'
        return f"""
        <div style="background:white;color:#0f172a;font-family:Inter,sans-serif;border-radius:8px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.45);min-height:840px;font-size:13px;">
            <div style="background:{accent_color};color:white;padding:28px 34px;">
                <div style="font-size:30px;font-weight:900;text-transform:uppercase;letter-spacing:-0.02em;">{name}</div>
                {f'<div style="font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.12em;opacity:0.9;margin-top:4px;">{target_role}</div>' if target_role else ''}
                <div style="font-size:11.5px;opacity:0.92;margin-top:8px;">{contact_line}</div>
            </div>
            <div style="padding:26px 34px;">
                {bsec("Summary", f"<p style='margin:0;'>{summary}</p>" if summary else "")}
                {bsec("Experience", exp_html)}
                {bsec("Projects", proj_html)}
                {bsec("Education", edu_html)}
                {bsec("Key Skills", " · ".join(all_skills) if all_skills else "")}
            </div>
        </div>"""

    # ── 1. MODERN PROFESSIONAL (Default Split Header + Top Bar)
    return f"""
    <div style="background:white;color:#0f172a;font-family:Inter,sans-serif;border-top:8px solid {accent_color};padding:30px 34px;border-radius:8px;box-shadow:0 20px 60px rgba(0,0,0,0.45);min-height:840px;font-size:13px;line-height:1.55;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1px solid #e2e8f0;padding-bottom:14px;margin-bottom:18px;">
            <div>
                <div style="font-size:25px;font-weight:800;">{name}</div>
                {f'<div style="font-size:13px;font-weight:600;color:{accent_color};margin-top:2px;">{target_role}</div>' if target_role else ''}
            </div>
            <div style="text-align:right;font-size:11.5px;color:#475569;">{"<br>".join(contacts_plain)}</div>
        </div>
        {f'<div style="margin-bottom:16px;"><div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.12em;color:{accent_color};margin-bottom:6px;">Professional Summary</div><p style="margin:0;color:#334155;">{summary}</p></div>' if summary else ''}
        {f'<div style="margin-bottom:16px;"><div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.12em;color:{accent_color};border-bottom:1px solid #e2e8f0;padding-bottom:4px;margin-bottom:8px;">Work Experience</div>{exp_html}</div>' if exp_html else ''}
        {f'<div style="margin-bottom:16px;"><div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.12em;color:{accent_color};border-bottom:1px solid #e2e8f0;padding-bottom:4px;margin-bottom:8px;">Projects</div>{proj_html}</div>' if proj_html else ''}
        {f'<div style="margin-bottom:16px;"><div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.12em;color:{accent_color};border-bottom:1px solid #e2e8f0;padding-bottom:4px;margin-bottom:8px;">Education</div>{edu_html}</div>' if edu_html else ''}
        {f'<div><div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.12em;color:{accent_color};border-bottom:1px solid #e2e8f0;padding-bottom:4px;margin-bottom:8px;">Technical Skills</div><div>{" · ".join(all_skills)}</div></div>' if all_skills else ''}
    </div>"""


def show_resume_preview(
    resume_data: dict,
    ai_content: dict = None,
    template_id: str = "modern_professional",
    accent_color: str = "#7C3AED",
):
    """Render resume preview in Streamlit."""
    html = render_resume_html(resume_data, ai_content, template_id, accent_color)
    st.markdown(html, unsafe_allow_html=True)
