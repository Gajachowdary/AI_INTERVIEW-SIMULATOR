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
    print(f"DEBUG: get_question called with req: {req}")
    user = db.users.find_one({"email": req.email})
    if not user:
        print(f"DEBUG: User not found for email: {req.email}")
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
            print(f"DEBUG: Generating initial question for {req.email}...")
            question = generate_initial_question(
                role=user.get("target_role", "Engineer"),
                resume_skills=user.get("skills", ""),
                asked_questions=req.asked_questions,
                difficulty=difficulty,
                tone=tone
            )
        
        print(f"DEBUG: Generated question: {question}")
        return {"question": question}
    except Exception as e:
        print(f"DEBUG: Error in get_question: {e}")
        import traceback
        traceback.print_exc()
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
    
    print(f"DEBUG: Processing audio file with content_type='{audio.content_type}' -> cleaned mime_type='{mime_type}'")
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

    print(f"DEBUG: eval_answer called for question='{q[:40]}...'")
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
        "overall_score": req.overall_score,
        "score_data": req.score_data,
        "skills": req.skills or user.get("skills", "None parsed yet")
    }
    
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

@router.post("/update-profile")
def update_profile(req: ProfileUpdateRequest):
    user = db.users.find_one({"email": req.email})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    db.users.update_one(
        {"email": req.email},
        {"$set": {"name": req.name, "target_role": req.target_role}}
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
        "resume_feedback": user.get("resume_feedback")
    }
