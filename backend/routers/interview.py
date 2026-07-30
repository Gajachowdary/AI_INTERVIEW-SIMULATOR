# pyrefly: ignore [missing-import]
from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException, Body
# pyrefly: ignore [missing-import]
import fitz # PyMuPDF
# pyrefly: ignore [missing-import]
import docx
from io import BytesIO
from database import db
from services.ai_service import generate_initial_question, generate_followup_question, evaluate_answer, extract_skills_from_resume, analyze_and_score_resume
from services.audio_face_service import text_to_speech, speech_to_text, analyze_face
# pyrefly: ignore [missing-import]
from fastapi.responses import Response
# pyrefly: ignore [missing-import]
from pydantic import BaseModel
from datetime import datetime
from bson import ObjectId
from typing import Optional

router = APIRouter()

class QuestionRequest(BaseModel):
    email: str
    is_followup: bool = False
    previous_answer: str = ""
    current_skill: str = ""
    asked_questions: list[str] = []
    difficulty: str = "Mid"
    tone: str = "Professional"

class ReportSaveRequest(BaseModel):
    email: str
    overall_score: int
    score_data: list[dict]
    skills: str = None
    session_id: Optional[str] = None

class StartSessionRequest(BaseModel):
    email: str

class TerminateSessionRequest(BaseModel):
    session_id: str
    score_data: list[dict]


@router.post("/upload-resume")
async def upload_resume(file: UploadFile = File(...), email: str = Form(...), target_role: str = Form(None)):
    text = ""
    content = await file.read()
    if file.filename.endswith(".pdf"):
        doc = fitz.open(stream=content, filetype="pdf")
        for page in doc:
            text += page.get_text()
    elif file.filename.endswith(".docx"):
        doc = docx.Document(BytesIO(content))
        for para in doc.paragraphs:
            text += para.text + "\n"
    else:
        try:
            text = content.decode("utf-8")
        except Exception:
            text = content.decode("latin-1", errors="ignore")
    
    # Use AI service to analyze and score resume
    role_str = target_role or "Software Engineer"
    analysis = analyze_and_score_resume(text, role_str)
    
    update_data = {
        "resume_text": text, 
        "resume_filename": file.filename,
        "resume_uploaded_at": datetime.utcnow().isoformat(),
        "skills": analysis.get("skills", "None parsed yet"),
        "resume_score": analysis.get("score", 70),
        "resume_feedback": {
            "strengths": analysis.get("strengths", []),
            "gaps": analysis.get("gaps", []),
            "improvements": analysis.get("improvements", [])
        }
    }
    if target_role:
        update_data["target_role"] = target_role
        
    db.users.update_one({"email": email}, {"$set": update_data}, upsert=True)
    return {
        "message": "Resume processed successfully", 
        "skills": update_data["skills"],
        "resume_score": update_data["resume_score"],
        "resume_feedback": update_data["resume_feedback"]
    }

@router.post("/generate-question")
def get_question(req: QuestionRequest):
    user = db.users.find_one({"email": req.email})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    try:
        # Standardize difficulty and tone strings for robust prompt engineering
        diff_lower = req.difficulty.lower() if req.difficulty else ""
        tone_lower = req.tone.lower() if req.tone else ""
        
        if "entry" in diff_lower:
            difficulty = "Entry Level"
        elif "senior" in diff_lower or "exec" in diff_lower:
            difficulty = "Senior Executive"
        else:
            difficulty = "Mid Level"
            
        if "supportive" in tone_lower or "friendly" in tone_lower:
            tone = "Supportive & Friendly"
        elif "stress" in tone_lower or "challenge" in tone_lower:
            tone = "Stress Interview"
        else:
            tone = "Professional"

        if req.is_followup:
            question = generate_followup_question(
                role=user.get("target_role", "Engineer"),
                resume_skills=user.get("skills", ""),
                previous_answer=req.previous_answer,
                asked_questions=req.asked_questions,
                difficulty=difficulty,
                tone=tone
            )
        else:
            question = generate_initial_question(
                role=user.get("target_role", "Engineer"),
                resume_skills=user.get("skills", ""),
                asked_questions=req.asked_questions,
                difficulty=difficulty,
                tone=tone
            )
        
        return {"question": question}
    except Exception as e:
        raise HTTPException(status_code=500, detail="Internal server error generating question")

@router.post("/process-audio")
async def process_audio(audio: UploadFile = File(...)):
    content = await audio.read()
    # Clean the content_type to strip codecs or other parameters
    mime_type = audio.content_type
    if mime_type:
        mime_type = mime_type.split(";")[0].strip()
    else:
        mime_type = "audio/webm"
    
    text = speech_to_text(content, mime_type=mime_type)
    return {"text": text}

class TTSRequest(BaseModel):
    text: str

@router.post("/text-to-speech")
def get_audio(req: Optional[TTSRequest] = Body(None), text: Optional[str] = None):
    tts_text = ""
    if req and req.text:
        tts_text = req.text
    elif text:
        tts_text = text
    if not tts_text:
        raise HTTPException(status_code=400, detail="No text provided")
    audio_bytes = text_to_speech(tts_text)
    if not audio_bytes:
        raise HTTPException(status_code=500, detail="Failed to generate audio")
    return Response(content=audio_bytes, media_type="audio/flac")

@router.post("/process-face")
async def process_face(image: UploadFile = File(...)):
    content = await image.read()
    emotions = analyze_face(content)
    return emotions

class EvaluationRequest(BaseModel):
    question: Optional[str] = None
    answer: Optional[str] = None

@router.post("/evaluate-answer")
def eval_answer(req: Optional[EvaluationRequest] = Body(None), question: Optional[str] = None, answer: Optional[str] = None):
    q = ""
    a = ""
    if req:
        q = req.question
        a = req.answer
    if not q and question:
        q = question
    if not a and answer:
        a = answer

    result = evaluate_answer(q, a)
    return {
        "question": q,
        "answer": a,
        "score": result.get("score", 5),
        "strengths": result.get("strengths", "Good effort."),
        "weaknesses": result.get("weaknesses", "Could be improved."),
        "improvements": result.get("improvements", "Provide more concrete details."),
        "better_answer": result.get("better_answer", "A model high-quality response would showcase structured frameworks and direct technical term alignments.")
    }


@router.post("/start-session")
def start_session(req: StartSessionRequest):
    user = db.users.find_one({"email": req.email})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    session_doc = {
        "email": req.email,
        "name": user.get("name", "Student"),
        "target_role": user.get("target_role", "Candidate"),
        "timestamp": datetime.utcnow().isoformat(),
        "status": "ACTIVE",
        "overall_score": 0,
        "score_data": [],
        "skills": user.get("skills", "None parsed yet")
    }
    
    result = db.reports.insert_one(session_doc)
    return {
        "message": "Session started", 
        "session_id": str(result.inserted_id)
    }

@router.post("/terminate-session")
def terminate_session(req: TerminateSessionRequest):
    if not req.session_id:
        raise HTTPException(status_code=400, detail="session_id required")
        
    try:
        session = db.reports.find_one({"_id": ObjectId(req.session_id)})
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
            
        update_data = {
            "status": "TERMINATED",
            "termination_reason": "User Exited",
            "termination_timestamp": datetime.utcnow().isoformat(),
            "score_data": req.score_data
        }
        
        # Recalculate score if there's meaningful data
        if req.score_data and len(req.score_data) > 0:
            overall_score = round(sum(d.get("score", 0) for d in req.score_data) / len(req.score_data))
            update_data["overall_score"] = overall_score
            
        db.reports.update_one(
            {"_id": ObjectId(req.session_id)},
            {"$set": update_data}
        )
        return {"message": "Session terminated successfully"}
    except Exception as e:
        raise HTTPException(status_code=400, detail="Invalid session_id or database error")

@router.get("/session/{session_id}/status")
def get_session_status(session_id: str):
    try:
        session = db.reports.find_one({"_id": ObjectId(session_id)})
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        return {"status": session.get("status", "COMPLETED")}
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid session_id format")

@router.post("/save-report")
def save_report(req: ReportSaveRequest):
    user = db.users.find_one({"email": req.email})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    report = {
        "email": req.email,
        "name": user.get("name", "Student"),
        "target_role": user.get("target_role", "Candidate"),
        "timestamp": datetime.utcnow().isoformat(),
        "status": "COMPLETED",
        "overall_score": req.overall_score,
        "score_data": req.score_data,
        "skills": req.skills or user.get("skills", "None parsed yet")
    }
    
    if req.session_id:
        try:
            db.reports.update_one(
                {"_id": ObjectId(req.session_id)},
                {"$set": report}
            )
            return {
                "message": "Report updated successfully", 
                "report_id": req.session_id
            }
        except Exception:
            pass # fallback to insert

    result = db.reports.insert_one(report)
    return {
        "message": "Report saved successfully", 
        "report_id": str(result.inserted_id)
    }

@router.get("/get-report/{report_id}")
def get_report(report_id: str):
    try:
        report = db.reports.find_one({"_id": ObjectId(report_id)})
        if not report:
            raise HTTPException(status_code=404, detail="Report not found")
        report["_id"] = str(report["_id"])
        return report
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail="Invalid report ID format or database error")

@router.get("/get-reports")
def get_reports(email: str):
    reports_cursor = db.reports.find({"email": email}).sort("timestamp", -1)
    reports = []
    for r in reports_cursor:
        r["_id"] = str(r["_id"]) # convert ObjectId to string
        reports.append(r)
    return reports

class ProfileUpdateRequest(BaseModel):
    email: str
    name: str
    target_role: str
    phone_number: Optional[str] = None
    years_of_experience: Optional[str] = None
    college: Optional[str] = None
    degree: Optional[str] = None
    graduation_year: Optional[str] = None
    location: Optional[str] = None

@router.post("/update-profile")
def update_profile(req: ProfileUpdateRequest):
    user = db.users.find_one({"email": req.email})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    update_fields = {
        "name": req.name, 
        "target_role": req.target_role,
    }
    if req.phone_number is not None: update_fields["phone_number"] = req.phone_number
    if req.years_of_experience is not None: update_fields["years_of_experience"] = req.years_of_experience
    if req.college is not None: update_fields["college"] = req.college
    if req.degree is not None: update_fields["degree"] = req.degree
    if req.graduation_year is not None: update_fields["graduation_year"] = req.graduation_year
    if req.location is not None: update_fields["location"] = req.location

    db.users.update_one(
        {"email": req.email},
        {"$set": update_fields}
    )
    
    # Also update any reports where name/target_role is stored denormalized
    db.reports.update_many(
        {"email": req.email},
        {"$set": {"name": req.name, "target_role": req.target_role}}
    )
    
    return {"message": "Profile updated successfully"}

@router.get("/profile")
def get_profile(email: str):
    user = db.users.find_one({"email": email})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "name": user.get("name", "Student"),
        "email": user.get("email"),
        "target_role": user.get("target_role", "Candidate"),
        "skills": user.get("skills", "None parsed yet"),
        "resume_score": user.get("resume_score"),
        "resume_feedback": user.get("resume_feedback"),
        "resume_filename": user.get("resume_filename"),
        "resume_uploaded_at": user.get("resume_uploaded_at"),
        "phone_number": user.get("phone_number", ""),
        "years_of_experience": user.get("years_of_experience", ""),
        "college": user.get("college", ""),
        "degree": user.get("degree", ""),
        "graduation_year": user.get("graduation_year", ""),
        "location": user.get("location", "")
    }

# ─────────────────────────────────────────────────────────────────────────────
# NEW ENDPOINT: Generate a contextual reaction phrase for the given answer score
# Used by the Real Human Interview Experience to speak a reaction before the
# next question.  No AI call — uses a curated phrase bank for zero latency.
# ─────────────────────────────────────────────────────────────────────────────

import random as _random

_REACTIONS = {
    "positive": [
        "Excellent response! That shows strong technical depth.",
        "That's a very solid answer. I appreciate your clarity.",
        "Great perspective — you have clearly worked through this before.",
        "Very well articulated. I like how you structured that.",
        "Impressive. That is exactly the kind of thinking we look for.",
        "Wonderful. You demonstrated both breadth and precision there.",
    ],
    "neutral": [
        "Interesting. Let me build on that with our next question.",
        "I see — good attempt. You have covered some key points.",
        "Noted. There are a few more areas we can explore together.",
        "I can see your reasoning there. Let's dig a little deeper.",
        "Okay, I appreciate your answer. Let's continue.",
    ],
    "negative": [
        "I understand. Let's approach this from a different angle.",
        "Thank you for sharing that. Let's explore further.",
        "Okay, let's keep going and look at another area of your skills.",
        "Appreciate the effort. Moving on to our next topic.",
        "That's a starting point — let's see how you handle the next one.",
    ],
}

@router.post("/generate-reaction")
async def generate_reaction(payload: dict = Body(...)):
    """
    Return a short reaction phrase and sentiment based on the last answer score.
    Body: { "score": int (0-10) }
    Response: { "reaction": str, "sentiment": "positive"|"neutral"|"negative" }
    """
    score = payload.get("score", 5)
    if score >= 7:
        sentiment = "positive"
    elif score >= 4:
        sentiment = "neutral"
    else:
        sentiment = "negative"

    reaction_text = _random.choice(_REACTIONS[sentiment])
    return {"reaction": reaction_text, "sentiment": sentiment}
