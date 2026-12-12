#!/usr/bin/env python3
"""BMGI static site generator.

Reads the Word documents in /content and writes every inner page (*.html) plus
assets/data.js (colleges + menu). index.html is hand-written and not touched.
Run:  python tools/build.py
"""
import html, json, re
from pathlib import Path
import docx
from docx.oxml.ns import qn
from docx.table import Table
from docx.text.paragraph import Paragraph

ROOT = Path(__file__).resolve().parent.parent
SRC = {"A": ROOT / "content" / "ABOUT.docx", "B": ROOT / "content" / "BMGI WEBSITE.docx"}

# ---------------------------------------------------------------- site data
def slug(s):
    return re.sub(r"(^-|-$)", "", re.sub(r"[^a-z0-9]+", "-", s.lower().replace("&", "and")))

def L(sec, names):
    return [[n, f"{sec}-{slug(n)}.html"] for n in names]

COLLEGES = [  # name, key, icon, programmes, doc section title
    ("Mahavir Swami Institute of Technology", "msit", "cog",
     ["B.Tech (Civil Engineering)", "B.Tech (Computer Science Engineering)", "B.Tech (Electrical Engineering)",
      "B.Tech (Electronics & Communication Engineering)", "B.Tech (Mechanical Engineering)",
      "M.Tech (Electronics & Communication Engineering)", "M.Tech (Computer Science Engineering)",
      "M.Tech (Mechanical Engineering)", "MCA", "BCA", "MBA", "BBA"],
     "A. Mahaveer Swami Institute of Technology (MSIT)"),
    ("Bhagwan Mahaveer Institute of Medical Sciences", "bmims", "pill", ["D.Pharm", "B.Pharm"],
     "D. Bhagwan Mahaveer Institute of Medical Sciences"),
    ("Bhagwan Mahaveer College of Education", "bmce", "cap", ["D.El.Ed", "B.Ed", "M.Ed"],
     "B. Bhagwan Mahaveer College of Education"),
    ("Bhagwan Mahaveer Institute of Polytechnic", "bmip", "tool", ["Polytechnic Diploma"],
     "E. Bhagwan Mahaveer Institute of Polytechnic"),
    ("Bhagwan Mahaveer College of Engineering and Management", "bmcem", "bank",
     ["B.Tech", "MBA", "BBA", "BCA", "MCA"], None),
    ("Vardhman College of Education", "vce", "book", ["B.Ed", "D.El.Ed"], "C. Vardhman College of Education"),
    ("Veer Mahaveer College of Engineering and Management", "vmcem", "bank",
     ["B.Tech (Artificial Intelligence & Data Science)", "B.Tech (Computer Science Engineering)", "B.Tech (Electrical Engineering)", "B.Tech (Mechanical Engineering)", "B.Tech (Electronics & Communication Engineering)", "B.Tech (Artificial Intelligence & Machine Learning)", "MBA", "MCA"], None),
]

MENU = [
    ["About", "about.html", L("about", ["Our Trust", "Chairman Message", "Academic Board", "Vision & Mission",
                                        "Approval & Affiliations", "Why BMGI", "Event", "Our Blogs"])],
    ["Colleges", "index.html#colleges", "mega"],
    ["Academics", "academics.html", L("academics", ["Academic Calendar", "Time Table", "Syllabus"]) +
     [["Examination", None, L("academics", ["Exam Date", "Result", "SOP"])]]],
    ["Admission", "admission.html", L("admission", ["Latest Updates", "Programmes Offered", "Registration",
                                                    "Fee Structure", "Fee Payment", "Scholarships", "Fee Refund Policy"])],
    ["Placements", "placements-about-placements.html", L("placements", [
        "About Placements", "Placement Procedure", "Our Recruiters", "Recruiters Registration",
        "Student Opportunity", "Internships", "Student Placements"])],
    ["Campus", None, [["Infrastructure", None, L("campus-infrastructure", [
        "Buildings", "Classrooms", "Hall & Auditorium", "Labs", "Library", "Medical Room", "Meditation Room",
        "Power Backup", "Canteen", "Security", "Playground", "Sports Facilities", "Student Council",
        "Training Center"])]] + L("campus", ["Virtual Tour", "NSS", "Societies"])],
    ["Facilities", "facilities.html", L("facilities", ["Hostel", "Media"])],
    ["Events", None, L("events", ["Orientation", "Guest Lectures", "Conference / Seminar", "Workshops",
                                  "Sports Events", "Awards", "Degree Distribution", "Competitions", "Fest"])],
    ["Alumni", "alumni.html", L("alumni", ["Alumni Meet", "Alumni Interaction"])],
    ["Publications", "publications.html", L("publications", ["Journals", "BMGI - Magazines", "Newsletters"])],
    ["Mandatory Disclosure", None, L("mandatory-disclosure", ["AICTE", "IQAC", "ICC", "Grievance Redressal",
                                                              "Student Committee", "Student Council"])],
]
EXTRA_PAGES = {  # footer / support pages that are not in the main menu
    "contact.html": "Contact Us", "careers.html": "Careers", "student-support.html": "Student Support",
    "anti-ragging.html": "Anti-Ragging", "nirf.html": "NIRF", "privacy-policy.html": "Privacy Policy",
    "terms-and-conditions.html": "Terms & Conditions", "disclaimer.html": "Disclaimer", "sitemap.html": "Sitemap"}

# ---------------------------------------------------------------- docx parsing
SUBH = {"about the institution": "About the Institution", "courses offered": "Courses Offered",
        "course offered": "Courses Offered", "course previously provided": "Courses Offered",
        "training & practical exposure": "Training & Practical Exposure",
        "affiliation & approvals": "Affiliation & Approvals"}
DEV = re.compile(
    r"^(developer|note for developer|important developer|verification required|privacy requirement|display only|"
    r"display the current|obtain permission|add the |embed |confirm |important:|suggested (online application|fee table)|"
    r"\*course duration)|developer (note|verification|functionality)|must be (confirmed|verified|displayed)|"
    r"should be confirmed|before publica|before publish|previously (provided|supplied|mentioned|specified|approved|shared)|"
    r"not a substitute|pending confirmation|verify the|verification required|before publication", re.I)
CITE = re.compile(r"^[\w.\- ]+\.(in|com|org)(\+\d)?$|^[A-Za-z ]+\+\d$")
FORM = re.compile(r"^Suggested (form fields|application form|fields)\s*:?\s*(.*)$", re.I)


def load(path):
    d = docx.Document(str(path))
    out = []
    for ch in d.element.body.iterchildren():
        if ch.tag == qn("w:p"):
            p = Paragraph(ch, d)
            t = p.text.strip()
            if not t:
                continue
            m = re.match(r"Heading (\d)", p.style.name)
            li = p._p.pPr is not None and p._p.pPr.numPr is not None
            runs = [r for r in p.runs if r.text.strip()]
            bold = bool(runs) and all(r.bold for r in runs)
            if m:
                out.append(dict(k="h", lvl=int(m[1]), t=t))
            elif bold and not li and len(t) < 60:
                out.append(dict(k="h", lvl=4, t=t))
            else:
                out.append(dict(k="li" if li else "p", t=t))
        elif ch.tag == qn("w:tbl"):
            tb = Table(ch, d)
            out.append(dict(k="tb", rows=[[c.text.strip().replace("\n", " / ") for c in r.cells] for r in tb.rows]))
    return out


DOC = {k: load(v) for k, v in SRC.items()}
A, B = DOC["A"], DOC["B"]


def S(doc, title, lvl=None):
    """Blocks under a heading, up to the next heading of the same or higher level."""
    for i, b in enumerate(doc):
        if b["k"] == "h" and b["t"].lower() == title.lower() and (lvl is None or b["lvl"] == lvl):
            out = []
            for c in doc[i + 1:]:
                if c["k"] == "h" and c["lvl"] <= b["lvl"]:
                    break
                out.append(c)
            return out
    raise KeyError(title)


def tail(doc, title):
    idx = [i for i, b in enumerate(doc) if b["k"] == "h" and b["t"] == title]
    return doc[idx[-1]:]


def pair(doc, title):
    for i, b in enumerate(doc):
        t = b.get("t", "")
        if b["k"] in ("li", "p") and t.split("\n")[0] == title:
            return t.split("\n", 1)[1] if "\n" in t else (doc[i + 1]["t"] if i + 1 < len(doc) else "")
    return ""


# ---------------------------------------------------------------- rendering
def esc(t):
    return html.escape(t, quote=False).replace("\n", "<br>")


def table(rows):
    heads = rows[0]
    th = "".join(f"<th>{esc(c)}</th>" for c in heads)
    tr = "".join("<tr>" + "".join(f'<td data-label="{html.escape(heads[i] if i < len(heads) else "")}">{esc(c)}</td>' for i, c in enumerate(r)) + "</tr>" for r in rows[1:])
    return f'<div class="tbw"><table class="tbl rt"><thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table></div>'


def field(label):
    """One form field from a doc label."""
    opt = "(optional)" in label.lower()
    name = re.sub(r"\s*\(optional\)", "", label).strip()
    low = name.lower()
    req = "" if opt else " required"
    if re.search(r"consent|declaration|agree", low):
        return f'<label class="tc2 full"><input type="checkbox"{req}><span>{esc(name)}</span></label>'
    opts = None
    if ":" in name:
        name, o = name.split(":", 1)
        opts = [x.strip() for x in o.split("/")]
        low = name.lower()
    if opts is None and "institution" in low:
        opts = [c[0] for c in COLLEGES]
    if opts is None and low.startswith("course") and "completed" not in low:
        opts = sorted({p for c in COLLEGES for p in c[3] if "(" not in p} | {"B.Tech", "M.Tech"})
    if opts is None and low == "enquiry type":
        opts = ["Admission", "General", "Other"]
    if opts is None and "category" in low:
        opts = None
    full = " full" if re.search(r"message|grievance|address|description", low) or opts else ""
    if re.search(r"message|grievance|description", low):
        ctl = f"<textarea{req}></textarea>"
    elif opts:
        ctl = f'<select{req}><option value="">Select</option>' + "".join(f"<option>{esc(o)}</option>" for o in opts) + "</select>"
    else:
        t = ("email" if "email" in low else "tel" if re.search(r"mobile|phone|contact number", low) else
             "date" if "date of birth" in low else "file" if re.search(r"upload|image|photograph|cv", low) else "text")
        ctl = f'<input type="{t}"{req}>'
    return f'<div class="{full.strip()}"><label>{esc(name)}</label>{ctl}</div>'


def form(fields, btn, src, intro=""):
    body = "".join(field(f) for f in fields if f.strip())
    return (f'<div class="card formc">{intro}<form class="enq cf" data-src="{html.escape(src)}">{body}'
            f'<button class="btn full" type="submit">{esc(btn)}</button>'
            f'<div class="ok full">Thank you! (Demo – backend connect hona baaki hai)</div></form></div>')


def R(bl, src="Page"):
    """Render a list of doc blocks to HTML."""
    levels = [b["lvl"] for b in bl if b["k"] == "h"]
    minl = min(levels) if levels else None
    hl = lambda l: min(5, 2 + l - minl)
    sub_lvl = 2 if minl is None else 3
    out, i, skipli = [], 0, False
    while i < len(bl):
        b = bl[i]
        k, t = b["k"], b.get("t", "")
        if k == "h":
            skipli = False
            out.append(f"<h{hl(b['lvl'])}>{esc(t)}</h{hl(b['lvl'])}>")
            i += 1
        elif k == "tb":
            out.append(table(b["rows"]))
            i += 1
        elif t.lower() in SUBH:
            out.append(f"<h{sub_lvl}>{SUBH[t.lower()]}</h{sub_lvl}>")
            if t.lower() == "affiliation & approvals":
                out.append("<!--APPR-->")
            i += 1
        elif t.startswith("Q."):
            items = []
            while i < len(bl) and bl[i].get("t", "").startswith("Q."):
                q, _, a = bl[i]["t"].partition("\n")  # answer is on the next line of the same paragraph
                i += 1
                if not a and i < len(bl):
                    a, i = bl[i]["t"], i + 1
                if not DEV.search(a):  # skip internal-only answers
                    items.append((q[2:].strip(), a.strip()))
            out.append('<div class="faq">' + "".join(
                f"<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>" for q, a in items) + "</div>")
        elif k == "p":
            skipli = False
            if t.lower().startswith("buttons:") or CITE.match(t):
                pass
            elif DEV.search(t):
                skipli = t.rstrip().endswith(":") or "functionality" in t.lower()
            elif FORM.match(t):
                m = FORM.match(t)
                fields = [x.strip(" .") for x in m[2].split(",")] if m[2] else []
                while not m[2] and i + 1 < len(bl) and bl[i + 1]["k"] == "li":
                    fields.append(bl[i + 1]["t"])
                    i += 1
                btn = "Submit"
                if i + 1 < len(bl) and bl[i + 1].get("t", "").startswith("Button:"):
                    btn = bl[i + 1]["t"].split(":", 1)[1].strip()
                    i += 1
                out.append(form(fields, btn, src))
            elif t == "Photo":
                out.append('<div class="photo-ph">Photo</div>')
            elif t[0] in "“\"":
                out.append(f"<blockquote>{esc(t)}</blockquote>")
            elif re.match(r"(Note|Placement Assistance Disclaimer)\b", t):
                out.append(f'<p class="note">{esc(t)}</p>')
            else:
                out.append(f"<p>{esc(t.replace('Suggested features', 'Features'))}</p>")
            i += 1
        else:  # list group
            if skipli:
                i += 1
                continue
            items = []
            while i < len(bl) and bl[i]["k"] == "li" and bl[i]["t"].lower() not in SUBH and not bl[i]["t"].startswith("Q."):
                it, desc = bl[i]["t"], None
                if "\n" in it:  # "Title\nDescription" in one paragraph
                    it, desc = [x.strip() for x in it.split("\n", 1)]
                nx = bl[i + 1] if i + 1 < len(bl) else None
                if (desc is None and nx and nx["k"] == "p" and len(it) < 70 and not it.endswith((".", ":")) and not DEV.search(nx["t"])
                        and not CITE.match(nx["t"]) and not FORM.match(nx["t"]) and not nx["t"].startswith(("Q.", "Button"))):
                    desc = nx["t"]
                    i += 1
                items.append((it, desc))
                i += 1
            if items and all(d for _, d in items):
                out.append('<div class="cards2">' + "".join(
                    f"<div><h4>{esc(a)}</h4><p>{esc(d)}</p></div>" for a, d in items) + "</div>")
            else:
                out.append('<ul class="bl">' + "".join(
                    f"<li>{'<b>' + esc(a) + '</b> – ' + esc(d) if d else esc(a)}</li>" for a, d in items) + "</ul>")
    return "\n".join(out)


# ---------------------------------------------------------------- page shell
BUILT = {}
HEAD = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Poppins:wght@600;700&display=swap" rel="stylesheet">
<script>document.documentElement.className="js"</script>
<link rel="stylesheet" href="assets/site.css">
{css}</head>
<body>
"""
FOOT = """<script src="assets/config.js"></script>
<script src="assets/data.js"></script>
<script src="assets/site.js"></script>
{extra}</body>
</html>
"""


def crumbs_html(crumbs, title):
    parts = ['<a href="index.html">Home</a>']
    for label, url in crumbs:
        parts.append(f'<a href="{url}">{esc(label)}</a>' if url else f"<span style='opacity:1'>{esc(label)}</span>")
    parts.append(f"<b>{esc(title)}</b>")
    return "<span>›</span>".join(parts)


def page(url, title, crumbs, body, college=None, lead="", chips="", side=True, extra="", h1=None, css=""):
    plain = re.sub(r"<[^>]+>", " ", re.search(r"<p[^>]*>(.*?)</p>", body, re.S).group(1)) if "<p" in body else title
    desc = html.escape(re.sub(r"\s+", " ", plain).strip()[:155], quote=True)
    hero = (f'<div class="ph2"><div class="wrap"><nav class="bc" aria-label="Breadcrumb">{crumbs_html(crumbs, title)}</nav>'
            f"<h1>{esc(h1 or title)}</h1>{'<p>' + esc(lead) + '</p>' if lead else ''}{chips}"
            '<div class="acts"><a class="btn yel lg pulse" href="admission-registration.html">Registration</a>'
            '<button class="btn out lg" data-enq>Enquire Now</button></div></div></div>\n')
    if side:
        main = (f'<section><div class="wrap dg"><main class="cnt2">{body}</main>'
                '<aside class="side" id="side"></aside></div></section>\n')
        sidejs = f"<script>$(\"#side\").innerHTML=sideHTML({json.dumps(college)});</script>\n"
    else:
        main, sidejs = f'<section><div class="wrap cnt2">{body}</div></section>\n', ""
    (ROOT / url).write_text(
        HEAD.format(title=html.escape(f"{title} | Bhagwan Mahavir Group of Institutions"), desc=desc, css=css)
        + hero + main + FOOT.format(extra=sidejs + extra), encoding="utf-8")
    BUILT[url] = title


def sec_html(blocks, src, college=None):
    out = R(blocks, src)
    return out or "<p>This section will be updated soon.</p>"


# ---------------------------------------------------------------- derived data
def norm(s):
    m = re.search(r"\(([^)]+)\)", s)
    return re.sub(r"[^a-z]", "", (m[1] if m else s).lower())


def base_key(course):
    k = re.sub(r"[^a-z]", "", course.split("(")[0].lower())
    return "diplomainengineering" if k == "polytechnicdiploma" else k


APPR = {}
for r in next(b for b in A if b["k"] == "tb")["rows"][1:]:
    APPR[norm(r[0])] = (r[0], r[1], r[2])

TBL, GT, ABOUT = {}, {}, {}
for name, key, _, _, dsec in COLLEGES:
    if not dsec:
        continue
    blocks = S(B, dsec, 3)
    TBL[key] = {}
    for b in blocks:
        if b["k"] == "tb":
            for r in b["rows"][1:]:
                TBL[key][norm(r[0])] = r
                GT.setdefault(norm(r[0]), r)
    ABOUT[key] = next(blocks[i + 1]["t"] for i, b in enumerate(blocks) if b.get("t") == "About the Institution")
ABOUT["vmcem"] = "Veer Mahaveer College of Engineering and Management offers B.Tech, MBA and MCA programmes at Jagdishpur, Sonipat."
ABOUT["bmcem"] = "Part of Bhagwan Mahavir Group of Institutions at Jagdishpur, Sonipat, Haryana, offering engineering and management programmes."
FIRST = lambda t: re.split(r"(?<=\.)\s", t)[0]


def appr_table(key):
    cols = [c for c in COLLEGES if c[1] == key][0][3]
    seen, rows = set(), []
    for p in cols:
        k = base_key(p)
        if k in APPR and k not in seen:
            seen.add(k)
            rows.append(list(APPR[k]))
    return table([["Course / Programme", "Approved By", "Affiliated To"]] + rows) if rows else ""


# ---------------------------------------------------------------- build pages
def build():
    # --- About group
    page("about.html", "About Us", [], R(_about_blocks(), "About"))
    page("about-our-trust.html", "Our Trust", [("About", "about.html")], R(S(A, "Bhagwan Mahavir Education Foundation", 1), "Trust"))
    page("about-chairman-message.html", "Chairman Message", [("About", "about.html")],
         R(S(A, "MESSAGE FROM THE CHAIRMAN", 1)))
    page("about-vision-mission.html", "Vision & Mission", [("About", "about.html")], R(tail(B, "Our Vision")))
    page("about-approval-and-affiliations.html", "Approval & Affiliations", [("About", "about.html")],
         R(S(A, "APPROVALS & AFFILIATIONS", 1)))
    page("about-why-bmgi.html", "Why BMGI", [("About", "about.html")],
         R(S(B, "Why Choose BMGI?") + [dict(k="h", lvl=3, t="Campus Highlights")] + S(B, "Campus Highlights")))
    # --- Colleges + courses
    for name, key, icon, courses, dsec in COLLEGES:
        about = ABOUT[key]
        if dsec:
            body = R(S(B, dsec, 3), name).replace("<!--APPR-->", appr_table(key))
        else:
            body = f"<h2>About the Institution</h2><p>{esc(about)}</p><h2>Affiliation & Approvals</h2>{appr_table(key)}"
        cards = '<div class="pcards">' + "".join(
            f'<a class="pc" href="{key}-{slug(p)}.html"><span class="ib"><svg class="i"><use href="#i-{icon}"/></svg></span>'
            f"<div><b>{esc(p)}</b><span>View details</span></div></a>" for p in courses) + "</div>"
        body = f"<h2>Programmes</h2>{cards}\n{body}"
        chips = (f'<div class="chips"><span class="chip"><svg class="i"><use href="#i-book"/></svg>{len(courses)} Programmes</span>'
                 '<span class="chip"><svg class="i"><use href="#i-pin"/></svg>Jagdishpur, Sonipat, Haryana</span></div>')
        page(f"college-{key}.html", name, [("Colleges", "index.html#colleges")], body, name, FIRST(about), chips)
        train = (S(B, dsec, 3) if dsec else [])
        tr_html = ""
        if dsec:
            idx = next((i for i, b in enumerate(train) if b.get("t") == "Training & Practical Exposure"), None)
            if idx is not None:
                j = idx + 1
                while j < len(train) and train[j]["k"] == "li" and train[j]["t"].lower() not in SUBH:
                    j += 1
                tr_html = "<h2>Training & Practical Exposure</h2>" + R(train[idx + 1:j])
        for p in courses:
            bk = base_key(p)
            row = TBL.get(key, {}).get(bk) or GT.get(bk)
            ap = APPR.get(bk)
            facts = [("clock", "Duration", row[1] if row else "—"), ("book", "Eligibility", row[2] if row else "—"),
                     ("cap", "Mode", "Full-time"), ("bank", "Institution", name)]
            fh = '<div class="facts">' + "".join(
                f'<div><svg class="i"><use href="#i-{i}"/></svg><span>{a}</span><b>{esc(b)}</b></div>' for i, a, b in facts) + "</div>"
            others = "".join(f'<li><a href="{key}-{slug(q)}.html">{esc(q)}</a></li>' for q in courses if q != p)
            b = (fh + f"<h2>Overview</h2><p>{esc(p)} at {esc(name)}. {esc(about)}</p>"
                 + (f"<h2>Eligibility</h2><p>{esc(row[2])}</p>" if row else "")
                 + "<blockquote>Candidates must have secured a minimum of 50% marks in the qualifying examination. Candidates belonging to "
                   "eligible reserved categories shall be entitled to relaxation in the minimum qualifying marks, with eligibility at 47.5% marks, "
                   "wherever applicable, as per the rules and regulations of the concerned University, Government and Regulatory Authority.</blockquote>"
                 + tr_html
                 + (f"<h2>Approval & Affiliation</h2>{table([['Approved By', 'Affiliated To'], [ap[1], ap[2]]])}" if ap else "")
                 + (f'<h2>Other Programmes at this College</h2><ul class="bl">{others}</ul>' if others else ""))
            page(f"{key}-{slug(p)}.html", p, [("Colleges", "index.html#colleges"), (name, f"college-{key}.html")], b, name,
                 f"{p} – Direct Admission 2027 open.", f'<div class="chips"><span class="chip"><svg class="i"><use href="#i-clock"/></svg>{esc(row[1]) if row else "Duration as per norms"}</span></div>')
    # --- Academics
    ac = S(B, "4. ACADEMICS")
    page("academics.html", "Academics", [], R(ac, "Academics"))
    for u, t, k in [("academics-academic-calendar.html", "Academic Calendar", "Academic Calendar"),
                    ("academics-time-table.html", "Time Table", "Academic Schedule"),
                    ("academics-syllabus.html", "Syllabus", "Academic Syllabus")]:
        page(u, t, [("Academics", "academics.html")], f"<p>{esc(pair(ac, k))}</p>")
    # --- Admission
    adm = S(B, "5. ADMISSIONS")
    page("admission.html", "Admission", [], R(adm, "Admission"))
    page("admission-fee-structure.html", "Fee Structure", [("Admission", "admission.html")], sec_html(S(B, "Fee Structure"), "Fee"))
    page("admission-scholarships.html", "Scholarships", [("Admission", "admission.html")], R(S(B, "6. SCHOLARSHIP"), "Scholarship"))
    page("admission-latest-updates.html", "Latest Updates", [("Admission", "admission.html")],
         "<h2>Important Dates</h2><p>The current academic session's application dates will be published here after official confirmation.</p>")
    pg = "".join(f"<h2>{esc(n)}</h2>" + "".join(table(b['rows']) for b in S(B, d, 3) if b['k'] == 'tb') for n, k, _, _, d in COLLEGES if d)
    page("admission-programmes-offered.html", "Programmes Offered", [("Admission", "admission.html")],
         pg + R(S(B, "Common Eligibility Note")))
    page("admission-registration.html", "Registration", [("Admission", "admission.html")],
         '<div id="portal"></div><noscript><p>Please enable JavaScript to use the registration portal.</p></noscript>',
         side=False, lead="Direct Admission 2027 – register, apply and track your application.",
         css='<link rel="stylesheet" href="assets/portal.css">', extra='<script src="assets/portal.js"></script>')
    # --- Placements
    pl = S(B, "8. PLACEMENTS")
    page("placements-about-placements.html", "About Placements", [("Placements", "placements-about-placements.html")], R(pl, "Placement"))
    page("placements-placement-procedure.html", "Placement Procedure", [("Placements", "placements-about-placements.html")], sec_html(S(B, "Placement Process"), "P"))
    page("placements-our-recruiters.html", "Our Recruiters", [("Placements", "placements-about-placements.html")],
         sec_html(S(B, "Our Recruiting Partners"), "P"))
    page("placements-student-placements.html", "Student Placements", [("Placements", "placements-about-placements.html")],
         sec_html(S(B, "Placement Gallery"), "P"))
    # --- Facilities, campus
    fc = S(B, "7. FACILITIES")
    page("facilities.html", "Facilities", [], R(fc, "Facilities"))
    page("facilities-media.html", "Media", [("Facilities", "facilities.html")], R(S(B, "11. MEDIA"), "Media"))
    for u, k in {"facilities-hostel.html": "Hostel Facilities", "campus-infrastructure-library.html": "Central Library",
                 "campus-infrastructure-labs.html": "Laboratories", "campus-infrastructure-medical-room.html": "Medical Room & First Aid",
                 "campus-infrastructure-sports-facilities.html": "Indoor & Outdoor Sports Facilities",
                 "campus-infrastructure-canteen.html": "Cafeteria & Dining Facilities",
                 "campus-infrastructure-hall-and-auditorium.html": "Seminar Halls",
                 "campus-infrastructure-meditation-room.html": "Yoga & Meditation Centre"}.items():
        page(u, k, [("Facilities", "facilities.html")], f'<p>{esc(pair(fc, k))}</p><p><a class="btn" href="facilities.html">View all facilities</a></p>')
    # --- Alumni, publications
    page("alumni.html", "Alumni Connect", [], R(S(B, "9. ALUMNI CONNECT"), "Alumni"))
    page("alumni-alumni-meet.html", "Alumni Meet", [("Alumni", "alumni.html")], sec_html(S(B, "Alumni Meet & Reunions"), "A"))
    page("alumni-alumni-interaction.html", "Alumni Interaction", [("Alumni", "alumni.html")], sec_html(S(B, "Alumni Networking & Mentorship"), "A"))
    page("publications.html", "Publications", [], R(S(B, "10. PUBLICATIONS"), "Publications"))
    page("publications-journals.html", "Journals", [("Publications", "publications.html")], R(S(B, "Journal")))
    page("publications-bmgi-magazines.html", "BMGI - Magazines", [("Publications", "publications.html")], sec_html(S(B, "Magazine"), "P"))
    page("publications-newsletters.html", "Newsletters", [("Publications", "publications.html")], sec_html(S(B, "Newsletter"), "P"))
    # --- Contact, careers, support
    page("contact.html", "Contact Us", [], R(S(B, "12. CONTACT US"), "Contact") +
         '<h2>Contact Details</h2><div class="cx" id="cx"></div><h2>Location Map</h2><div class="mapb"><iframe id="map" title="Location map" loading="lazy"></iframe></div>',
         extra='<script>$("#cx").innerHTML=contactHTML();$("#map").src=mapSrc();</script>\n')
    page("careers.html", "Careers", [], R(S(B, "A. CAREERS"), "Careers"))
    page("student-support.html", "Student Support", [], R(S(B, "B. STUDENT SUPPORT"), "Support"))
    page("anti-ragging.html", "Anti-Ragging", [("Student Support", "student-support.html")], R(S(B, "Anti-Ragging Committee & Squad")))
    page("mandatory-disclosure-icc.html", "ICC", [("Student Support", "student-support.html")], R(S(B, "Internal Complaints Committee (ICC)")))
    gi = S(A, "Grievance Redressal", 2)
    desc, note = gi[0]["t"], gi[1]["t"]
    flds = [b["t"] for b in gi[2:] if b["k"] in ("p", "li")]
    page("mandatory-disclosure-grievance-redressal.html", "Grievance Redressal", [("Student Support", "student-support.html")],
         R(S(B, "Grievance Redressal Committee (GRC)")) + f"<h2>Grievance Redressal</h2><p>{esc(desc)}</p><p class='note'>{esc(note)}</p>"
         + form(flds, "Submit Grievance", "Grievance Form"))
    # --- Stubs for every remaining link + sitemap
    titles = {}
    def walk(items, parent):
        for n, u, *c in items:
            if u and u not in ("index.html#colleges",):
                titles.setdefault(u, (n, parent))
            if c and isinstance(c[0], list):
                walk(c[0], parent)
    for n, u, ch in MENU:
        if isinstance(ch, list):
            walk(ch, (n, u))
    for u, t in EXTRA_PAGES.items():
        titles.setdefault(u, (t, None))
    for u, (t, parent) in titles.items():
        if u in BUILT or u == "sitemap.html":
            continue
        page(u, t, [parent] if parent and parent[1] else [], "<p>This page will be updated soon. For any information, please "
             '<a href="contact.html">contact the admissions office</a>.</p>')
    smap = "".join(f'<li><a href="{u}">{esc(t)}</a></li>' for u, t in sorted(BUILT.items(), key=lambda x: x[1]))
    page("sitemap.html", "Sitemap", [], f'<ul class="bl">{smap}</ul>')


def _about_blocks():
    out = []
    for b in S(B, "2. ABOUT US"):
        out.append(b)
    keep, skip = [], False
    for b in out:
        if b["k"] == "h":
            skip = b["t"] in ("Vision", "Mission", "Core Values")
        if not skip:
            keep.append(b)
    return keep


def write_data():
    cols = []
    for name, key, icon, courses, dsec in COLLEGES:
        cols.append([name, courses, FIRST(ABOUT[key]), icon, key])
    js = ("/* AUTO-GENERATED by tools/build.py – do not edit by hand */\n"
          f"const COL={json.dumps(cols, ensure_ascii=False)};\n"
          f"const MENU={json.dumps(MENU, ensure_ascii=False)};\n"
          "const COLK=n=>COL.find(x=>x[0]===n)[4];\n"
          "const cl=c=>`college-${COLK(c)}.html`;\n"
          "const cu=(c,p)=>`${COLK(c)}-${slug(p)}.html`;\n")
    (ROOT / "assets" / "data.js").write_text(js, encoding="utf-8")


if __name__ == "__main__":
    write_data()
    build()
    print(f"built {len(BUILT)} pages")
