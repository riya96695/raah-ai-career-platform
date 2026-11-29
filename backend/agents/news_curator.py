import xml.etree.ElementTree as ET
import httpx

from agents.base import run_agent
from schemas import DigestSet

FEEDS = {
    "ai": [
        ("Hugging Face Blog", "https://huggingface.co/blog/feed.xml"),
        ("PyTorch Blog", "https://pytorch.org/feed.xml"),
    ],
    "web": [
        ("React Blog", "https://react.dev/rss.xml"),
        ("Node.js Blog", "https://nodejs.org/en/feed/blog.xml"),
    ],
    "data": [
        ("Python Insider", "https://blog.python.org/feeds/posts/default?alt=rss"),
    ],
    "security": [
        ("The Hacker News", "https://feeds.feedburner.com/TheHackersNews"),
    ],
    "cloud": [
        ("Kubernetes Blog", "https://kubernetes.io/feed.xml"),
    ],
}

CURATED_FALLBACK = {
    "ai": [
        {
            "title": "PyTorch 2.x torch.compile & Ecosystem Shift vs Legacy TF 1.x APIs",
            "source": "PyTorch / TensorFlow Release Notes",
            "url": "https://pytorch.org/docs/stable/torch.compiler.html",
            "raw_summary": "Modern ML repos standardize on PyTorch 2.x eager + torch.compile, while TensorFlow 2.16+ moved Keras 3 multi-backend defaults so older tf.contrib/legacy scripts break.",
        },
        {
            "title": "Structured JSON Outputs in Gemini & Open LLM SDKs",
            "source": "Google AI Developers",
            "url": "https://ai.google.dev/gemini-api/docs/structured-output",
            "raw_summary": "Production AI apps rely on Pydantic response schemas rather than brittle regex parsing of raw LLM markdown.",
        },
        {
            "title": "Hugging Face Transformers & Lightweight Quantized Models",
            "source": "Hugging Face",
            "url": "https://huggingface.co/blog",
            "raw_summary": "Smaller 3B-8B open models and fast inference pipelines make local/student AI prototypes much cheaper to run.",
        },
    ],
    "web": [
        {
            "title": "React 19 & Vite 6 Migration Highlights for New Projects",
            "source": "React & Vite Release Notes",
            "url": "https://react.dev/blog",
            "raw_summary": "React 19 deprecates legacy propTypes/string refs and improves form actions; Tailwind CSS v4 replaces old tailwind.config.js defaults with @theme in CSS.",
        },
        {
            "title": "Node.js 22+ Native Fetch & Built-in Test Runner",
            "source": "Node.js Official",
            "url": "https://nodejs.org/en/blog",
            "raw_summary": "Modern Node ships native fetch and test runner out of the box—no extra request libraries needed for starter APIs.",
        },
        {
            "title": "FastAPI + Pydantic v2 Validation Standards",
            "source": "FastAPI Docs",
            "url": "https://fastapi.tiangolo.com/",
            "raw_summary": "model_validate and model_dump replace older v1 .parse_obj() and .dict() methods in Python web backends.",
        },
    ],
}


def _bucket_for_role(role: str | None) -> str:
    r = (role or "").lower()
    if any(k in r for k in ("ai", "ml", "machine", "gen")):
        return "ai"
    if any(k in r for k in ("data", "analyst")):
        return "data"
    if any(k in r for k in ("sec", "cyber")):
        return "security"
    if any(k in r for k in ("cloud", "devops", "sre")):
        return "cloud"
    return "web"


def _fetch_rss(url: str, source_name: str, limit: int = 3) -> list[dict]:
    items = []
    try:
        r = httpx.get(url, timeout=3.5, follow_redirects=True, headers={"User-Agent": "RaahCareerBot/1.0"})
        if r.status_code != 200:
            return items
        root = ET.fromstring(r.text)
        # Support RSS <item> and Atom <entry>
        entries = root.findall(".//item") or root.findall(".//{http://www.w3.org/2005/Atom}entry")
        for el in entries[:limit]:
            title = (
                el.findtext("title")
                or el.findtext("{http://www.w3.org/2005/Atom}title")
                or ""
            ).strip()
            link_el = el.find("link")
            link = ""
            if link_el is not None:
                link = (link_el.text or link_el.attrib.get("href") or "").strip()
            else:
                atom_link = el.find("{http://www.w3.org/2005/Atom}link")
                if atom_link is not None:
                    link = atom_link.attrib.get("href", "").strip()
            desc = (
                el.findtext("description")
                or el.findtext("{http://www.w3.org/2005/Atom}summary")
                or ""
            ).strip()[:320]
            if title:
                items.append({"title": title, "source": source_name, "url": link or url, "raw_summary": desc})
    except Exception:
        pass
    return items


SYSTEM = """You are News Curator for Raah, an AI career platform for students.
Input includes fetched real articles/releases, the student's target role, roadmap skills, and language ("hinglish" or "english").
Rules:
- Summarize 3-4 items from the provided raw_items ONLY (never invent articles or fake URLs).
- Keep the exact source and url from raw_items.
- Explain clearly what changed and why it matters at a student's learning level.
- Set is_breaking_change=true ONLY when the update mentions a deprecation, version migration, or command/API change students might hit in old tutorials.
- affected_skill: pick the closest skill from roadmap_skills or role stack.
- action_for_roadmap: 1 short actionable takeaway (e.g. "Check docs for v2 syntax before copying old tutorial code").
- Respect language ("hinglish" = simple Hinglish; "english" = clear English).
Return only JSON matching DigestSet."""

MOCK_DIGEST = {
    "role_focus": "AI/ML & Modern Engineering",
    "items": [
        {
            "title": "PyTorch 2.x & Keras 3 Defaults — Old Tutorial Commands Breaking",
            "source": "PyTorch / TensorFlow Release Notes",
            "url": "https://pytorch.org/docs/stable/torch.compiler.html",
            "summary": "Naye ML projects mein ab PyTorch 2.x aur Keras 3 multi-backend default ho gaya hai; purane TF 1.x / legacy tutorial commands ab error dete hain.",
            "why_it_matters": "Agar tum YouTube ke 2–3 saal purane tutorial follow kar rahe ho, toh model training commands update karni padengi.",
            "is_breaking_change": True,
            "affected_skill": "PyTorch / Machine Learning",
            "action_for_roadmap": "Apne Week 7 ML task mein official latest docs ka starter snippet use karo, purana copy-paste nahi.",
        },
        {
            "title": "Structured JSON Schemas Replace Brittle LLM Parsing",
            "source": "Google AI Developers",
            "url": "https://ai.google.dev/gemini-api/docs/structured-output",
            "summary": "Gemini API aur modern SDKs ab direct Pydantic schema output dete hain taaki AI apps crash na karein.",
            "why_it_matters": "Portfolio projects mein structured JSON use karne se evaluators aur recruiters ko production-grade quality dikhti hai.",
            "is_breaking_change": False,
            "affected_skill": "APIs & AI Integration",
            "action_for_roadmap": "Apne capstone project mein response_schema pattern add karo.",
        },
        {
            "title": "Tailwind CSS v4 & Vite 6 Zero-Config Setup",
            "source": "React & Vite Release Notes",
            "url": "https://react.dev/blog",
            "summary": "Tailwind v4 ab CSS @theme tokens use karta hai aur purane tailwind.config.js setup ki zaroorat kam ho gayi hai.",
            "why_it_matters": "Frontend dashboard banate waqt v3 ke purane config snippets copy karne par build warning aa sakti hai.",
            "is_breaking_change": True,
            "affected_skill": "Frontend / React",
            "action_for_roadmap": "UI tasks mein Tailwind v4 CSS @import pattern follow karo.",
        },
    ],
}


def curate_digest(db, role: str | None, roadmap_skills: list[str], language: str = "hinglish"):
    bucket = _bucket_for_role(role)
    raw = []
    for name, url in FEEDS.get(bucket, FEEDS["web"]):
        raw.extend(_fetch_rss(url, name, limit=2))
    # Supplement with curated ecosystem alerts so breaking-change awareness is always crisp
    fallback = CURATED_FALLBACK.get("ai" if bucket in ("ai", "data") else "web", CURATED_FALLBACK["web"])
    raw.extend(fallback)
    raw = raw[:5]

    payload = {
        "target_role": role or "Software & AI Explorer",
        "roadmap_skills": roadmap_skills[:8],
        "language": language,
        "raw_items": raw,
    }
    return run_agent(db, "news_curator", SYSTEM, payload, DigestSet, MOCK_DIGEST)
