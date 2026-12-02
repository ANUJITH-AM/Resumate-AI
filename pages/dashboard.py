# ============================================================
# RESUMATE AI — pages/dashboard.py
# Futuristic 3D glassmorphic dashboard with animated counters
# and activity timeline.
# ============================================================

import streamlit as st
import streamlit.components.v1 as components
from database.db import list_resumes, delete_resume, list_cover_letters
from config import RESUME_TEMPLATES, GEMINI_MODEL


def render_dashboard(user_id: int):
    resumes = list_resumes(user_id)
    cls     = list_cover_letters(user_id)
    total_docs = len(resumes) + len(cls)

    latest_date = "Today"
    all_dates = [r.get("updated_at", "")[:10] for r in resumes if r.get("updated_at")] + \
                [c.get("updated_at", "")[:10] for c in cls if c.get("updated_at")]
    if all_dates:
        latest_date = max(all_dates)

    # ── Cinematic Header ──────────────────────────────────────
    st.markdown("""
    <div class="cinematic-enter" style="margin-bottom:1.5rem;">
        <div class="hero-pill-badge" style="margin-bottom:0.75rem;">
            <span>✦</span> NEURAL WORKSPACE
        </div>
        <h1 style="font-size:2.2rem;font-weight:900;margin-bottom:0.25rem;">
            Command <span class="gradient-hero-text">Dashboard</span>
        </h1>
        <p style="color:#94A3B8;font-size:0.95rem;">
            Manage your holographic resumes, AI cover letters, and real-time career documents.
        </p>
    </div>
    """, unsafe_allow_html=True)

    # ── Animated 3D Glassmorphic Stat Counters (GSAP) ─────────
    _render_animated_stats_bar(len(resumes), len(cls), total_docs, latest_date)

    st.markdown("<br>", unsafe_allow_html=True)

    # ── Quick Actions (Glowing 3D Action Cards) ───────────────
    st.markdown("#### ⚡ Quick Actions")
    q1, q2, q3, q4 = st.columns(4)
    with q1:
        if st.button("➕ Create Resume", use_container_width=True, type="primary"):
            st.session_state["current_page"] = "builder"
            st.session_state["editing_resume_id"] = None
            st.rerun()
    with q2:
        if st.button("✉️ Cover Letter", use_container_width=True):
            st.session_state["current_page"] = "cover_letter"
            st.rerun()
    with q3:
        if st.button("🎯 ATS Analyzer", use_container_width=True):
            st.session_state["current_page"] = "ats"
            st.rerun()
    with q4:
        if st.button("🤖 Career Copilot", use_container_width=True):
            st.session_state["current_page"] = "copilot"
            st.rerun()

    st.markdown("---")

    # ── Split Layout: Documents (Left) + Activity Timeline (Right)
    col_docs, col_timeline = st.columns([1.65, 1], gap="large")

    with col_docs:
        st.markdown("#### 📄 My 3D Resumes")
        if not resumes:
            st.markdown("""
            <div class="glass-panel-3d" style="text-align:center;color:#94A3B8;">
                <div style="font-size:2.4rem;margin-bottom:0.5rem;">📄</div>
                <div style="font-weight:700;color:#F8FAFC;margin-bottom:0.25rem;">No resumes created yet</div>
                <div style="font-size:0.85rem;">Click <b>Create Resume</b> above to launch the AI Builder.</div>
            </div>
            """, unsafe_allow_html=True)
        else:
            for resume in resumes:
                _render_resume_card(resume, user_id)

        st.markdown("<br>", unsafe_allow_html=True)
        st.markdown("#### ✉️ My Cover Letters")
        if not cls:
            st.markdown("""
            <div class="glass-panel-3d" style="text-align:center;color:#94A3B8;">
                <div style="font-size:2.2rem;margin-bottom:0.5rem;">✉️</div>
                <div style="font-weight:700;color:#F8FAFC;margin-bottom:0.25rem;">No cover letters yet</div>
                <div style="font-size:0.85rem;">Generate personalised cover letters tailored to any job.</div>
            </div>
            """, unsafe_allow_html=True)
        else:
            for cl in cls:
                _render_cl_card(cl)

    with col_timeline:
        st.markdown("#### 🕒 Activity Timeline")
        _render_activity_timeline(resumes, cls)


def _render_animated_stats_bar(resumes_count: int, cl_count: int, total_docs: int, latest_date: str):
    """Render 4 floating glassmorphic stat cards with GSAP animated counters."""
    html = f"""
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        * {{ margin: 0; padding: 0; box-sizing: border-box; }}
        body {{
          background: transparent;
          font-family: Inter, system-ui, sans-serif;
          overflow: hidden;
        }}
        .grid {{
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 14px;
          padding: 4px;
        }}
        .stat-card {{
          background: linear-gradient(145deg, rgba(16, 23, 48, 0.88), rgba(9, 13, 28, 0.92));
          border: 1px solid rgba(139, 92, 246, 0.28);
          border-radius: 18px;
          padding: 18px 14px;
          text-align: center;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.08);
          transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
        }}
        .stat-card:hover {{
          transform: translateY(-5px) scale(1.02);
          border-color: #06B6D4;
          box-shadow: 0 18px 40px rgba(124, 58, 237, 0.32), 0 0 24px rgba(6, 182, 212, 0.22);
        }}
        .icon {{ font-size: 24px; margin-bottom: 6px; }}
        .val {{
          font-size: 28px;
          font-weight: 800;
          background: linear-gradient(90deg, #F8FAFC, #A78BFA, #38BDF8);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }}
        .lbl {{
          font-size: 11px;
          color: #94A3B8;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          margin-top: 4px;
          font-weight: 600;
        }}
        @media (max-width: 640px) {{
          .grid {{ grid-template-columns: repeat(2, 1fr); }}
        }}
      </style>
    </head>
    <body>
      <div class="grid">
        <div class="stat-card">
          <div class="icon">📄</div>
          <div class="val counter" data-target="{resumes_count}">0</div>
          <div class="lbl">Resumes Created</div>
        </div>
        <div class="stat-card">
          <div class="icon">✉️</div>
          <div class="val counter" data-target="{cl_count}">0</div>
          <div class="lbl">Cover Letters</div>
        </div>
        <div class="stat-card">
          <div class="icon">🗂️</div>
          <div class="val counter" data-target="{total_docs}">0</div>
          <div class="lbl">Total Saved</div>
        </div>
        <div class="stat-card">
          <div class="icon">⚡</div>
          <div class="val" style="font-size:20px;padding-top:6px;">{latest_date}</div>
          <div class="lbl">Last Activity</div>
        </div>
      </div>
      <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
      <script>
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        document.querySelectorAll('.counter').forEach(el => {{
          const target = parseInt(el.dataset.target || '0', 10);
          if (reduced || !window.gsap) {{
            el.textContent = target;
            return;
          }}
          const obj = {{ n: 0 }};
          gsap.to(obj, {{
            n: target,
            duration: 1.1,
            ease: 'power2.out',
            onUpdate: () => {{ el.textContent = Math.round(obj.n); }}
          }});
        }});
      </script>
    </body>
    </html>
    """
    components.html(html, height=138, scrolling=False)


def _render_resume_card(resume: dict, user_id: int):
    tpl = next((t for t in RESUME_TEMPLATES if t["id"] == resume.get("template_id")), None)
    tpl_name = tpl["name"] if tpl else resume.get("template_id", "Unknown")
    tpl_icon = tpl["icon"] if tpl else "📄"
    accent   = resume.get("accent_color", "#7C3AED")

    with st.container():
        st.markdown(f"""
        <div class="glass-panel-3d" style="border-left:4px solid {accent};padding:1.1rem 1.3rem;margin-bottom:0.65rem;">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;">
                <div>
                    <span style="font-size:1.25rem;margin-right:0.5rem;">{tpl_icon}</span>
                    <span style="font-weight:700;font-size:1.05rem;color:#F8FAFC;">{resume.get('title','My Resume')}</span>
                    <span style="margin-left:0.75rem;font-size:0.75rem;padding:3px 10px;
                                 background:{accent}28;color:{accent};border:1px solid {accent}55;border-radius:100px;">
                        {tpl_name}
                    </span>
                </div>
                <div style="font-size:0.75rem;color:#94A3B8;">
                    v{resume.get('version',1)} · {resume.get('updated_at','')[:10]}
                </div>
            </div>
        </div>
        """, unsafe_allow_html=True)

        c1, c2, c3, c4 = st.columns([2, 2, 2, 1])
        with c1:
            if st.button("✏️ Edit", key=f"edit_res_{resume['id']}", use_container_width=True):
                st.session_state["editing_resume_id"] = resume["id"]
                st.session_state["current_page"] = "builder"
                st.rerun()
        with c2:
            if st.button("📧 Cover Letter", key=f"cl_res_{resume['id']}", use_container_width=True):
                st.session_state["cl_resume_id"] = resume["id"]
                st.session_state["current_page"] = "cover_letter"
                st.rerun()
        with c3:
            if st.button("🎯 ATS Check", key=f"ats_res_{resume['id']}", use_container_width=True):
                st.session_state["ats_resume_id"] = resume["id"]
                st.session_state["current_page"] = "ats"
                st.rerun()
        with c4:
            if st.button("🗑️", key=f"del_res_{resume['id']}", use_container_width=True):
                delete_resume(resume["id"], user_id)
                st.rerun()


def _render_cl_card(cl: dict):
    st.markdown(f"""
    <div class="glass-panel-3d" style="border-left:4px solid #06B6D4;padding:1.05rem 1.25rem;margin-bottom:0.75rem;">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;">
            <div>
                <span style="font-size:1.1rem;margin-right:0.5rem;">✉️</span>
                <span style="font-weight:700;color:#F8FAFC;">
                    {cl.get('job_title','Position')} at {cl.get('company_name','Company')}
                </span>
                <span style="margin-left:0.75rem;font-size:0.75rem;padding:2px 10px;
                             background:#06B6D425;color:#38BDF8;border:1px solid #06B6D445;border-radius:100px;">
                    {cl.get('tone','Professional')}
                </span>
            </div>
            <div style="font-size:0.75rem;color:#94A3B8;">
                {cl.get('updated_at','')[:10]}
            </div>
        </div>
    </div>
    """, unsafe_allow_html=True)


def _render_activity_timeline(resumes: list, cls: list):
    events = []
    for r in resumes:
        events.append({
            "time": r.get("updated_at", "")[:16].replace("T", " "),
            "title": f"Resume: {r.get('title', 'My Resume')}",
            "desc": f"Version {r.get('version', 1)} · {r.get('template_id', '').replace('_', ' ').title()}",
        })
    for c in cls:
        events.append({
            "time": c.get("updated_at", "")[:16].replace("T", " "),
            "title": f"Cover Letter: {c.get('company_name', 'Company')}",
            "desc": f"Role: {c.get('job_title', 'Position')} · {c.get('tone', 'Professional')} tone",
        })

    events.sort(key=lambda x: x["time"], reverse=True)

    if not events:
        st.markdown(f"""
        <div class="glass-panel-3d" style="padding:1.25rem;">
            <div style="font-size:0.9rem;font-weight:700;color:#F8FAFC;margin-bottom:0.4rem;">
                🤖 {GEMINI_MODEL} Ready
            </div>
            <div style="font-size:0.82rem;color:#94A3B8;">
                Create your first resume or cover letter to populate your real-time activity timeline.
            </div>
        </div>
        """, unsafe_allow_html=True)
        return

    items_html = ""
    for ev in events[:6]:
        items_html += f"""
        <div class="timeline-item">
            <div style="font-size:0.72rem;color:#38BDF8;font-weight:600;margin-bottom:2px;">{ev['time']}</div>
            <div style="font-size:0.9rem;font-weight:700;color:#F8FAFC;">{ev['title']}</div>
            <div style="font-size:0.78rem;color:#94A3B8;margin-top:2px;">{ev['desc']}</div>
        </div>
        """

    st.markdown(f'<div class="timeline-track">{items_html}</div>', unsafe_allow_html=True)
