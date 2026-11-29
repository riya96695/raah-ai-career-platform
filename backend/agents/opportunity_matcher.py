from agents.base import run_agent
from schemas import OpportunityCoverOut

LISTINGS = [
    {
        "id": "unsaidtalks-ai-2026",
        "title": "UnsaidTalks Product Hackathon",
        "org": "UnsaidTalks × Unstop",
        "kind": "hackathon",
        "role": "AI/ML Engineer",
        "location": "Online • Pan-India",
        "stipend_or_prize": "Prizes + Mentorship + PPI",
        "deadline": "29 Nov 2026",
        "required_skills": ["Python", "APIs", "React", "AI Integration", "Git"],
        "apply_url": "https://unstop.com/hackathons",
        "summary": "Build a functional AI-powered student product MVP with real utility and UX.",
    },
    {
        "id": "sih-2026",
        "title": "Smart India Hackathon (SIH)",
        "org": "Ministry of Education, Govt. of India",
        "kind": "hackathon",
        "role": "Full Stack Developer",
        "location": "Hybrid • India",
        "stipend_or_prize": "₹1,00,000 per problem statement",
        "deadline": "15 Dec 2026",
        "required_skills": ["HTML", "CSS", "JavaScript", "React", "APIs", "Databases", "Git"],
        "apply_url": "https://www.sih.gov.in/",
        "summary": "National-level innovation hackathon solving real government and industry problem statements.",
    },
    {
        "id": "flipkart-grid",
        "title": "Flipkart GRiD Software Track",
        "org": "Flipkart",
        "kind": "hackathon",
        "role": "Backend Developer",
        "location": "Online • Pan-India",
        "stipend_or_prize": "₹1,50,000 + Internship Interviews",
        "deadline": "22 Dec 2026",
        "required_skills": ["Python", "Java", "Data Structures", "APIs", "Databases", "System Design"],
        "apply_url": "https://unstop.com/hackathons",
        "summary": "Flagship engineering challenge testing CS fundamentals, system thinking, and working prototypes.",
    },
    {
        "id": "ml-intern-blr",
        "title": "Applied AI / ML Summer Intern",
        "org": "Krutrim / Indian AI Startups",
        "kind": "internship",
        "role": "AI/ML Engineer",
        "location": "Bengaluru / Remote",
        "stipend_or_prize": "₹25,000 – ₹40,000 / month",
        "deadline": "10 Jan 2027",
        "required_skills": ["Python", "Statistics", "Linear Algebra", "Machine Learning", "PyTorch"],
        "apply_url": "https://wellfound.com/jobs",
        "summary": "Work on model evaluation, prompt pipelines, and fine-tuning lightweight classifiers.",
    },
    {
        "id": "frontend-intern-saas",
        "title": "Frontend React Developer Intern",
        "org": "SaaS Product Startup",
        "kind": "internship",
        "role": "Frontend Developer",
        "location": "Remote • India",
        "stipend_or_prize": "₹15,000 – ₹25,000 / month",
        "deadline": "18 Dec 2026",
        "required_skills": ["HTML", "CSS", "JavaScript", "React", "Tailwind CSS", "Git"],
        "apply_url": "https://internshala.com/internships/front-end-development-internship",
        "summary": "Build responsive React dashboards, accessible UI components, and connect REST APIs.",
    },
    {
        "id": "fullstack-intern",
        "title": "Full Stack Web Engineering Intern",
        "org": "FinTech Growth Team",
        "kind": "internship",
        "role": "Full Stack Developer",
        "location": "Hybrid • Gurugram / Remote",
        "stipend_or_prize": "₹20,000 – ₹30,000 / month",
        "deadline": "28 Dec 2026",
        "required_skills": ["JavaScript", "React", "Node.js", "Python", "Databases", "APIs", "Git"],
        "apply_url": "https://internshala.com/internships/web-development-internship",
        "summary": "Ship customer-facing features across React UI, FastAPI/Express services, and SQL tables.",
    },
    {
        "id": "data-intern",
        "title": "Data Science & Analytics Intern",
        "org": "E-Commerce Analytics Lab",
        "kind": "internship",
        "role": "Data Scientist",
        "location": "Remote",
        "stipend_or_prize": "₹18,000 – ₹28,000 / month",
        "deadline": "05 Jan 2027",
        "required_skills": ["Python", "SQL", "Pandas", "Statistics", "Data Visualization"],
        "apply_url": "https://internshala.com/internships/data-science-internship",
        "summary": "Clean transactional datasets, build cohort metrics, and present weekly KPI notebooks.",
    },
    {
        "id": "postman-student",
        "title": "Postman Student Expert Program",
        "org": "Postman",
        "kind": "hackathon",
        "role": "Backend Developer",
        "location": "Online • Global",
        "stipend_or_prize": "Official Badge + Swag + Campus Mentorship",
        "deadline": "Rolling • Open",
        "required_skills": ["APIs", "HTTP", "JSON", "Git"],
        "apply_url": "https://www.postman.com/student-program/student-expert/",
        "summary": "Hands-on API testing, documentation, and automation certification ideal for 1st–3rd year students.",
    },
    {
        "id": "kaggle-playground",
        "title": "Kaggle Tabular & GenAI Playground",
        "org": "Kaggle",
        "kind": "hackathon",
        "role": "Data Scientist",
        "location": "Online • Global",
        "stipend_or_prize": "Kaggle Medals + Swag + Portfolio Proof",
        "deadline": "Monthly",
        "required_skills": ["Python", "Pandas", "Machine Learning", "Statistics"],
        "apply_url": "https://www.kaggle.com/competitions",
        "summary": "Beginner-friendly ML competitions with public notebooks and real benchmark leaderboards.",
    },
    {
        "id": "gsoc-prep",
        "title": "Google Summer of Code (GSoC) Prep Track",
        "org": "Google Open Source",
        "kind": "internship",
        "role": "Full Stack Developer",
        "location": "Remote • Global",
        "stipend_or_prize": "$1,500 – $3,000 USD Stipend",
        "deadline": "Feb–Mar 2027 (Start PRs now)",
        "required_skills": ["Git", "Python", "JavaScript", "Testing", "Open Source"],
        "apply_url": "https://summerofcode.withgoogle.com/",
        "summary": "Contribute starter bug fixes to open-source organizations ahead of the summer coding cohort.",
    },
    {
        "id": "cyber-intern",
        "title": "Junior Security & AppSec Intern",
        "org": "CloudSec India",
        "kind": "internship",
        "role": "Cybersecurity Analyst",
        "location": "Remote",
        "stipend_or_prize": "₹15,000 – ₹22,000 / month",
        "deadline": "12 Jan 2027",
        "required_skills": ["Networking", "Linux", "OWASP", "Python", "APIs"],
        "apply_url": "https://internshala.com/internships/cyber-security-internship",
        "summary": "Perform API security checklists, vulnerability triage, and basic log monitoring.",
    },
    {
        "id": "devops-cloud-jam",
        "title": "Cloud & Docker Deployment Challenge",
        "org": "CNCF / Student Cloud Guild",
        "kind": "hackathon",
        "role": "Cloud / DevOps Engineer",
        "location": "Online",
        "stipend_or_prize": "Cloud Credits + Certification Voucher",
        "deadline": "20 Dec 2026",
        "required_skills": ["Linux", "Git", "Docker", "CI/CD", "Cloud"],
        "apply_url": "https://mlh.io/seasons/2026/events",
        "summary": "Containerize a full-stack app, configure health checks, and ship a zero-downtime deploy.",
    },
]


def _norm(items) -> set[str]:
    return {str(x).strip().lower() for x in (items or []) if str(x).strip()}


def match_opportunities(profile: dict | None, selected_role: str | None, skill_levels: dict | None):
    user_skills = _norm((profile or {}).get("skills", []))
    for k, v in (skill_levels or {}).items():
        if isinstance(v, dict) and v.get("level") in ("beginner", "intermediate", "advanced"):
            user_skills.add(k.strip().lower())
        elif isinstance(v, str) and v != "none":
            user_skills.add(k.strip().lower())

    role_l = (selected_role or "").strip().lower()
    results = []
    for op in LISTINGS:
        req = op["required_skills"]
        matched = [s for s in req if any(s.lower() in u or u in s.lower() for u in user_skills)]
        missing = [s for s in req if s not in matched]
        base_pct = round(100 * len(matched) / len(req)) if req else 50
        role_bonus = 15 if role_l and (role_l in op["role"].lower() or op["role"].lower() in role_l) else 0
        match_pct = min(98, max(20, base_pct + role_bonus))
        results.append({
            **op,
            "match_percent": match_pct,
            "matched_skills": matched,
            "missing_skills": missing,
            "role_match": role_bonus > 0,
        })

    results.sort(key=lambda x: (x["role_match"], x["match_percent"]), reverse=True)
    return {"opportunities": results, "user_skill_count": len(user_skills)}


SYSTEM = """You help Indian college students write crisp, honest application cover notes or hackathon pitches.
Input includes the student's profile, verified skills, and the target opportunity.
Rules:
- Never exaggerate or claim skills the student does not have. Highlight eagerness to learn missing skills fast.
- Keep cover_note under 140 words, warm, confident, and ready to paste into Unstop/Internshala/email.
- Respect language preference if "hinglish" vs "english" for prep_tip, while keeping the formal cover_note in clear professional English.
Return only JSON matching OpportunityCoverOut."""

MOCK_COVER = {
    "subject": "Application for Applied Tech Opportunity — Ready to Build & Learn",
    "cover_note": (
        "Hi Hiring / Organizing Team,\n\n"
        "I am a Computer Science student building practical projects in my target track and strengthening my core stack every week. "
        "My background aligns well with your requirements, and I have been actively practising problem-solving, Git workflows, and clean project delivery.\n\n"
        "I would love the opportunity to contribute, learn fast from your team, and ship measurable work. Looking forward to connecting!"
    ),
    "highlights": [
        "Verified baseline skills from Raah diagnostic assessment",
        "Structured weekly roadmap with hands-on portfolio deliverables",
        "Fast learner actively closing remaining skill gaps",
    ],
    "prep_tip": "Apply with your 1-2 cleanest GitHub links and mention the exact missing skill you are learning this week.",
}


def draft_cover(db, profile: dict | None, selected_role: str | None, skill_levels: dict | None, opp: dict):
    payload = {
        "profile": profile or {},
        "selected_role": selected_role,
        "skill_levels": skill_levels or {},
        "opportunity": opp,
    }
    return run_agent(db, "opportunity_cover", SYSTEM, payload, OpportunityCoverOut, MOCK_COVER)
