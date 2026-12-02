"""
Vercel Python serverless function — generates the resume PDF on demand.
Route: /api/resume

Single source of truth: reads src/data/resume.json — the SAME file the
Astro site's pages render from. Update content there once; both the
website and this PDF stay in sync automatically.
"""
import hmac
import urllib.request
from xml.sax.saxutils import escape
import json
import os
import urllib.parse
from urllib.parse import urlparse, parse_qs
from http.server import BaseHTTPRequestHandler
from io import BytesIO

from reportlab.lib.pagesizes import letter
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, HRFlowable
from reportlab.lib.styles import ParagraphStyle

DATA_PATH = os.path.join(os.path.dirname(__file__), "..", "src", "data", "resume.json")
# LaTeX version, built from the same resume.json by scripts/build_resume_tex.py
# (a GitHub Action rebuilds it whenever the data changes). Served when present.
LATEX_PDF_PATH = os.path.join(os.path.dirname(__file__), "..", "resume", "resume.pdf")

NAVY = colors.HexColor("#12161C")
ACCENT = colors.HexColor("#000000")  # black — classic, recruiter-safe for print
GREY = colors.HexColor("#555555")


NTFY_TOPIC = "ahmed-visits-f1750607b29c692c"
BOTS = ("bot", "crawl", "spider", "preview", "headless", "python", "curl", "wget")


def phone_alert(headers, title: str, message: str) -> None:
    """Best-effort phone notification via ntfy; never raises or delays much."""
    ua = (headers.get("user-agent") or "").lower()
    if not ua or any(b in ua for b in BOTS):
        return
    cc = headers.get("x-vercel-ip-country") or ""
    flag = "".join(chr(0x1F1E6 + ord(c) - 65) for c in cc.upper()) if len(cc) == 2 else "🌍"
    city = urllib.parse.unquote(headers.get("x-vercel-ip-city") or "")
    where = ", ".join(x for x in (city, cc) if x) or "Unknown location"
    body = json.dumps({"topic": NTFY_TOPIC, "title": f"{flag} Portfolio: {title}",
                       "message": f"{message}\n{where}", "tags": ["page_facing_up"]}).encode()
    try:
        req = urllib.request.Request("https://ntfy.sh/", data=body, headers={"Content-Type": "application/json"})
        urllib.request.urlopen(req, timeout=3).read()
    except Exception:
        pass


def load_resume():
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def build_pdf() -> bytes:
    resume = load_resume()
    buf = BytesIO()

    styles = {
        "name": ParagraphStyle("name", fontName="Helvetica-Bold", fontSize=20, textColor=NAVY, leading=24, spaceAfter=4),
        "role": ParagraphStyle("role", fontName="Helvetica", fontSize=11, textColor=ACCENT, spaceBefore=2, spaceAfter=8),
        "contact": ParagraphStyle("contact", fontName="Helvetica", fontSize=9, textColor=GREY, spaceAfter=2),
        "contact2": ParagraphStyle("contact2", fontName="Helvetica", fontSize=9, textColor=GREY, spaceAfter=6),
        "h2": ParagraphStyle("h2", fontName="Helvetica-Bold", fontSize=11.5, textColor=NAVY, spaceBefore=9, spaceAfter=3, keepWithNext=1),
        "body": ParagraphStyle("body", fontName="Helvetica", fontSize=9.3, textColor=colors.HexColor("#222222"), leading=13, spaceAfter=4),
        "jobtitle": ParagraphStyle("jobtitle", fontName="Helvetica-Bold", fontSize=9.8, textColor=NAVY, spaceBefore=6, keepWithNext=1),
        "jobmeta": ParagraphStyle("jobmeta", fontName="Helvetica-Oblique", fontSize=8.7, textColor=GREY, spaceAfter=3, keepWithNext=1),
        "cert": ParagraphStyle("cert", fontName="Helvetica", fontSize=9, textColor=colors.HexColor("#222222"), leading=11.5, leftIndent=12, spaceAfter=0.5),
        "skill": ParagraphStyle("skill", fontName="Helvetica", fontSize=9.2, textColor=colors.HexColor("#222222"), leading=12.5, spaceAfter=1.5),
        "bullet": ParagraphStyle("bullet", fontName="Helvetica", fontSize=9.2, textColor=colors.HexColor("#222222"), leading=12, leftIndent=12, spaceAfter=1.5),
    }

    def hr():
        return HRFlowable(width="100%", thickness=0.6, color=colors.HexColor("#CCCCCC"), spaceBefore=2, spaceAfter=6)

    doc = SimpleDocTemplate(
        buf, pagesize=letter,
        topMargin=0.5 * inch, bottomMargin=0.55 * inch,
        leftMargin=0.65 * inch, rightMargin=0.65 * inch,
    )

    contact = resume["contact"]
    contact_line1 = (
        f'<link href="mailto:{contact["email"]}" color="#000000">{contact["email"]}</link> &nbsp;&middot;&nbsp; '
        f'{contact["location"]}'
    )
    contact_line2 = (
        f'<link href="{contact["website"]}" color="#000000">{contact["websiteLabel"]}</link> &nbsp;&middot;&nbsp; '
        f'<link href="{contact["github"]}" color="#000000">{contact["githubLabel"]}</link> &nbsp;&middot;&nbsp; '
        f'<link href="{contact["linkedin"]}" color="#000000">{contact["linkedinLabel"]}</link>'
    )
    if contact.get("upwork"):
        contact_line2 += f' &nbsp;&middot;&nbsp; <link href="{contact["upwork"]}" color="#000000">Upwork</link>'

    flow = []
    flow.append(Paragraph(resume["name"], styles["name"]))
    flow.append(Paragraph(resume["role"], styles["role"]))
    flow.append(Paragraph(contact_line1, styles["contact"]))
    flow.append(Paragraph(contact_line2, styles["contact2"]))
    flow.append(hr())

    flow.append(Paragraph("SUMMARY", styles["h2"]))
    flow.append(Paragraph(resume["summary"], styles["body"]))

    flow.append(Paragraph("SKILLS", styles["h2"]))
    for group, items in resume["skills"].items():
        flow.append(Paragraph(f'<b>{escape(group)}:</b> {escape(", ".join(items))}', styles["skill"]))

    flow.append(Paragraph("EXPERIENCE", styles["h2"]))
    # "resume": false keeps an entry on the website but off the PDF; "resumeLast" moves it to
    # the end of the PDF's Experience (e.g. part-time work outside software).
    jobs = [j for j in resume["experience"] if not j.get("resumeLast")] + [j for j in resume["experience"] if j.get("resumeLast")]
    for job in jobs:
        if job.get("resume") is False:
            continue
        flow.append(Paragraph(f'{job["title"]} — {job["org"]}', styles["jobtitle"]))
        flow.append(Paragraph(job["meta"], styles["jobmeta"]))
        # "resumeBullets" (optional) is a shorter version for the one-page PDF.
        for b in job.get("resumeBullets") or job["bullets"]:
            flow.append(Paragraph("• " + b, styles["bullet"]))

    flow.append(Paragraph("PROJECTS", styles["h2"]))
    # Projects marked "resume": false stay on the website but are left off the PDF.
    for p in resume["projects"]:
        if p.get("resume") is False:
            continue
        desc = p.get("resumeDesc") or p["shortDesc"]
        line = f'<b>{escape(p["name"])}</b> — {escape(desc)}'
        url = p.get("url") or ""
        if url and "github.com" not in url:
            line += f' <link href="{url}" color="#000000"><u>Live demo</u></link>'
        flow.append(Paragraph(line, styles["bullet"]))

    flow.append(Paragraph("EDUCATION", styles["h2"]))
    for edu in resume["education"]:
        if edu.get("resume") is False:
            continue
        flow.append(Paragraph(f'<b>{edu["degree"]}</b> — {edu["school"]} ({edu["date"]})', styles["bullet"]))

    flow.append(Paragraph("CERTIFICATES", styles["h2"]))
    # "resume": false hides a certificate from the PDF only; certificates that
    # share a "resumeGroup" are collapsed into one entry. Listed compactly.
    seen_groups, certs = set(), []
    for cert in resume["certificates"]:
        if cert.get("resume") is False:
            continue
        group = cert.get("resumeGroup")
        if group:
            if group not in seen_groups:
                seen_groups.add(group)
                certs.append(escape(group))
            continue
        label = escape(f'{cert["title"]} — {cert["issuer"]} ({cert["date"]})')
        if cert.get("url"):
            label = f'<link href="{cert["url"]}" color="#000000">{label}</link>'
        certs.append(label)
    for c in certs:
        flow.append(Paragraph("• " + c, styles["cert"]))

    flow.append(Paragraph("ACHIEVEMENTS &amp; LANGUAGES", styles["h2"]))
    flow.append(Paragraph(
        escape(resume["achievements"]) + "<br/>Languages: " + escape(resume["languages"]),
        styles["skill"]))

    def page_footer(canvas, doc_):
        # "Name · page N" on every page, so a printed multi-page resume stays together.
        canvas.saveState()
        canvas.setFont("Helvetica", 7.5)
        canvas.setFillColor(GREY)
        canvas.drawRightString(letter[0] - 0.65 * inch, 0.32 * inch, f'{resume["name"]} · page {doc_.page}')
        canvas.restoreState()

    doc.build(flow, onFirstPage=page_footer, onLaterPages=page_footer)
    return buf.getvalue()


def key_is_valid(supplied: str) -> bool:
    """Check the access key against RESUME_ACCESS_KEY.

    Fails closed: if the variable is not set, nobody can download. The
    comparison is constant-time so response timing reveals nothing about the key.
    """
    expected = os.environ.get("RESUME_ACCESS_KEY", "")
    if not expected or not supplied:
        return False
    return hmac.compare_digest(supplied.strip().encode(), expected.encode())


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        query = parse_qs(urlparse(self.path).query)
        supplied = (query.get("key") or [""])[0]

        if not key_is_valid(supplied):
            phone_alert(self.headers, "Résumé download blocked", "No key or a wrong access key" if supplied else "Opened the résumé link without a key")
            # No key or a wrong key: send them to the contact page to ask for access.
            self.send_response(302)
            self.send_header("Location", "/contact?resume=denied")
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Robots-Tag", "noindex, nofollow")
            self.end_headers()
            return

        pdf_bytes = None
        try:
            with open(LATEX_PDF_PATH, "rb") as f:
                pdf_bytes = f.read()
        except OSError:
            pass
        phone_alert(self.headers, "Résumé downloaded", "Correct access key entered")
        if not pdf_bytes:
            # Fallback: the original ReportLab layout, generated on the fly.
            pdf_bytes = build_pdf()
        self.send_response(200)
        self.send_header("Content-Type", "application/pdf")
        self.send_header("Content-Disposition", 'attachment; filename="Ahmed_Ali_Shah_Resume.pdf"')
        self.send_header("Content-Length", str(len(pdf_bytes)))
        self.send_header("X-Robots-Tag", "noindex, nofollow")
        # Gated now, so never cache it anywhere shared.
        self.send_header("Cache-Control", "private, no-store")
        self.end_headers()
        self.wfile.write(pdf_bytes)
