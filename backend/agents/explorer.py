from agents.base import run_agent
from schemas import ExplorerAdvice

TECH_WORLD_MAP = [
    {
        "id": "frontend",
        "title": "Frontend & UI Engineering",
        "role": "Frontend Developer",
        "tagline": "Jo screens, buttons aur animations user dekhta aur click karta hai",
        "what_they_build": "Websites, mobile-friendly dashboards, interactive forms, aur smooth animations.",
        "real_life_example": "Instagram ka feed scroll, Zomato ka menu page, ya Raah ka dashboard.",
        "starter_skills": ["HTML", "CSS", "JavaScript", "React"],
        "avg_fresher_range": "4 – 9 LPA",
        "taste_test_type": "ui",
    },
    {
        "id": "backend",
        "title": "Backend & API Systems",
        "role": "Backend Developer",
        "tagline": "Behind-the-scenes engine jo data save, login check aur logic run karta hai",
        "what_they_build": "APIs, login/security systems, payment flows, aur databases.",
        "real_life_example": "UPI payment verify hona, ya login karne par aapka profile fetch hona.",
        "starter_skills": ["Python", "SQL", "FastAPI / Node.js", "Git"],
        "avg_fresher_range": "5 – 11 LPA",
        "taste_test_type": "api",
    },
    {
        "id": "ai_ml",
        "title": "AI & Machine Learning",
        "role": "AI/ML Engineer",
        "tagline": "Computer ko examples dikha kar predict aur samajhna sikhana",
        "what_they_build": "Chatbots, spam filters, recommendation engines, aur vision/voice models.",
        "real_life_example": "YouTube next video suggest karta hai, ya Gemini/ChatGPT sawal samajhta hai.",
        "starter_skills": ["Python", "Math Basics", "Scikit-Learn", "PyTorch"],
        "avg_fresher_range": "6 – 14 LPA",
        "taste_test_type": "ai",
    },
    {
        "id": "data",
        "title": "Data Science & Analytics",
        "role": "Data Scientist",
        "tagline": "Bade tables aur numbers mein se smart business insights nikalna",
        "what_they_build": "Sales dashboards, trend predictions, aur decision reports.",
        "real_life_example": "Swiggy dekhta hai kis area mein barish mein orders badhte hain.",
        "starter_skills": ["Python", "SQL", "Pandas", "Excel / Charts"],
        "avg_fresher_range": "5 – 11 LPA",
        "taste_test_type": "data",
    },
    {
        "id": "cyber",
        "title": "Cybersecurity",
        "role": "Cybersecurity Analyst",
        "tagline": "Apps aur networks ko hackers aur data leaks se bachana",
        "what_they_build": "Security audits, ethical hacking tests, aur threat monitors.",
        "real_life_example": "Bank app aapka OTP aur suspicious login turant block karta hai.",
        "starter_skills": ["Networking", "Linux", "OWASP Basics", "Python"],
        "avg_fresher_range": "5 – 10 LPA",
        "taste_test_type": "security",
    },
    {
        "id": "cloud",
        "title": "Cloud & DevOps",
        "role": "Cloud / DevOps Engineer",
        "tagline": "Apps ko internet par 24x7 fast aur crash-free chalana",
        "what_they_build": "Auto-deploy pipelines, Docker containers, aur cloud servers.",
        "real_life_example": "Diwali sale par Flipkart crash na ho isliye servers auto-scale hote hain.",
        "starter_skills": ["Linux", "Git", "Docker", "AWS / Cloud"],
        "avg_fresher_range": "5 – 12 LPA",
        "taste_test_type": "cloud",
    },
]

SYSTEM = """You are Explorer, a super friendly tech guide for a college student who has ZERO prior knowledge of technology or coding.
Input contains their answers to 4 simple non-technical interest questions and their language preference ("hinglish" or "english").
Available domain_id values: frontend, backend, ai_ml, data, cyber, cloud.
Rules:
- Recommend exactly 3 matching domains ordered from highest fit_percent to lowest.
- Use zero technical jargon! Explain what the role does using everyday analogies (Instagram, UPI, Swiggy, YouTube).
- If language is "hinglish", write warm, clear Hinglish (Hindi in Roman script + simple English).
- first_taste_tip: encourage them to try the 2-minute interactive Taste Test right on this page.
Return only JSON matching ExplorerAdvice."""

MOCK = {
    "intro": "Tension bilkul mat lo! Har engineer pehle din zero se hi shuru karta hai. Tumhare jawab dekh kar ye 3 tech worlds tumhare mindset se sabse zyada match karte hain:",
    "matches": [
        {
            "domain_id": "ai_ml",
            "role": "AI/ML Engineer",
            "fit_percent": 90,
            "plain_explanation": "Tumhe patterns aur smart puzzles pasand hain. AI engineer computer ko data dikha kar khud decisions lena sikhata hai.",
            "real_example": "Jaise Netflix samajh jata hai tumhe kaunsi movie pasand aayegi, ya Gmail spam khud alag kar deta hai.",
            "first_taste_tip": "Neeche AI/ML ka 2-minute Spam Detector Taste Test try karke dekho!",
        },
        {
            "domain_id": "frontend",
            "role": "Frontend Developer",
            "fit_percent": 81,
            "plain_explanation": "Agar tumhe visual cheezein design aur polish karna achha lagta hai, toh frontend mein tum wahi banate ho jo screen par dikhta hai.",
            "real_example": "Zomato app ke buttons, colors, aur smooth checkout screen.",
            "first_taste_tip": "Frontend Taste Test mein live button color aur layout tweak karke turant dekho.",
        },
        {
            "domain_id": "data",
            "role": "Data Scientist",
            "fit_percent": 75,
            "plain_explanation": "Numbers aur charts se kahani nikalna tumhara strong point ho sakta hai — companies iske basis par bade decisions leti hain.",
            "real_example": "Cricket mein match prediction graphs ya business sales trends.",
            "first_taste_tip": "Data Taste Test mein ek mini student table filter karke insights nikalo.",
        },
    ],
}


def recommend_worlds(db, answers: dict, language: str = "hinglish"):
    payload = {"answers": answers, "language": language, "domains": [d["id"] for d in TECH_WORLD_MAP]}
    return run_agent(db, "explorer", SYSTEM, payload, ExplorerAdvice, MOCK)
