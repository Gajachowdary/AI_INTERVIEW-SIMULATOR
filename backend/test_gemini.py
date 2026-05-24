from services.ai_service import generate_followup_question, extract_skills_from_resume
import sys

print("Testing Resume Extraction...")
try:
    skills = extract_skills_from_resume("Alex. Skills: React, Node, Python, MongoDB.")
    print("Skills extracted:", skills)
except Exception as e:
    print("Resume extraction error:", e)

print("\nTesting Follow-up Question...")
try:
    q = generate_followup_question(
        role="Full Stack Engineer",
        resume_skills="React, Node.js, FastAPI",
        previous_answer="I built a web application using React.",
        asked_questions=["Hello welcome to the mock interview!"]
    )
    print("Followup Question Generated:", q)
except Exception as e:
    import traceback
    traceback.print_exc()

