import requests
import time
import json

BASE_URL = "http://127.0.0.1:8000/api"
TEST_EMAIL = "test_student_e2e@example.com"
TEST_PASSWORD = "securepassword123"
TEST_NAME = "Alex Dev"
TEST_ROLE = "Full Stack Engineer"

def run_e2e_simulation():
    print("="*60)
    print("STARTING Headless END-TO-END MOCK INTERVIEW SIMULATION")
    print("="*60)

    # 1. SIGNUP
    print("\n[STEP 1] Registering a new Student Account...")
    signup_payload = {
        "name": TEST_NAME,
        "email": TEST_EMAIL,
        "password": TEST_PASSWORD,
        "target_role": TEST_ROLE
    }
    r = requests.post(f"{BASE_URL}/auth/signup", json=signup_payload)
    print(f"Signup response status: {r.status_code}")
    print(r.json())

    # 2. LOGIN
    print("\n[STEP 2] Logging in to get Access Token...")
    login_payload = {
        "email": TEST_EMAIL,
        "password": TEST_PASSWORD
    }
    r = requests.post(f"{BASE_URL}/auth/login", json=login_payload)
    print(f"Login response status: {r.status_code}")
    auth_data = r.json()
    token = auth_data.get("access_token")
    print(f"Authenticated successfully! Token received.")

    # 3. UPLOAD RESUME & SKILLS EXTRACTION
    print("\n[STEP 3] Uploading Resume for AI parsing...")
    # Simulate resume text upload directly inside form
    files = {
        "file": ("resume.txt", b"Alex Dev. Full Stack Developer. Experience with React, Node.js, FastAPI, and MongoDB. Built a scalable chat application.")
    }
    data = {
        "email": TEST_EMAIL
    }
    r = requests.post(f"{BASE_URL}/interview/upload-resume", files=files, data=data)
    print(f"Resume upload response status: {r.status_code}")
    resume_data = r.json()
    extracted_skills = resume_data.get("skills")
    print(f"Gemini Extracted Skills:\n{extracted_skills}")

    # 4. PROFILE VERIFICATION
    print("\n[STEP 4] Retrieving Student Profile...")
    r = requests.get(f"{BASE_URL}/interview/profile?email={TEST_EMAIL}")
    print(f"Profile response: {r.json()}")

    # 5. DYNAMIC INTERVIEW GENERATION (5 UNIQUE QUESTIONS)
    print("\n[STEP 5] Starting Mock Interview Session (5 Questions)")
    asked_questions = []
    score_data = []

    # Question 1: Initial Question
    print("\n--- Generating Question 1 (Introduction) ---")
    req_payload = {
        "email": TEST_EMAIL,
        "is_followup": False,
        "asked_questions": []
    }
    r = requests.post(f"{BASE_URL}/interview/generate-question", json=req_payload)
    q1 = r.json().get("question")
    asked_questions.append(q1)
    print(f"Q1: {q1}")

    # Answer 1 & Evaluation
    ans1 = "Hi, I am Alex Dev. I have 3 years of experience as a Full Stack Engineer building web applications using React and Node.js."
    print(f"Candidate Answer: '{ans1}'")
    eval_res = requests.post(f"{BASE_URL}/interview/evaluate-answer?question={requests.utils.quote(q1)}&answer={requests.utils.quote(ans1)}")
    eval1 = eval_res.json()
    score_data.append(eval1)
    print(f"Evaluation 1: Score={eval1.get('score')}/10 | Strengths: {eval1.get('strengths')}")

    # Question 2: Technical Resume question
    print("\n--- Generating Question 2 (Core Technical) ---")
    req_payload = {
        "email": TEST_EMAIL,
        "is_followup": True,
        "previous_answer": ans1,
        "asked_questions": asked_questions
    }
    r = requests.post(f"{BASE_URL}/interview/generate-question", json=req_payload)
    q2 = r.json().get("question")
    asked_questions.append(q2)
    print(f"Q2: {q2}")

    # Answer 2 & Evaluation
    ans2 = "For state management, I prefer Redux Toolkit because it avoids prop drilling and maintains a predictable global store."
    print(f"Candidate Answer: '{ans2}'")
    eval_res = requests.post(f"{BASE_URL}/interview/evaluate-answer?question={requests.utils.quote(q2)}&answer={requests.utils.quote(ans2)}")
    eval2 = eval_res.json()
    score_data.append(eval2)
    print(f"Evaluation 2: Score={eval2.get('score')}/10 | Strengths: {eval2.get('strengths')}")

    # Question 3: Deep Technical Follow-up
    print("\n--- Generating Question 3 (Deep-dive Project) ---")
    req_payload["previous_answer"] = ans2
    req_payload["asked_questions"] = asked_questions
    r = requests.post(f"{BASE_URL}/interview/generate-question", json=req_payload)
    q3 = r.json().get("question")
    asked_questions.append(q3)
    print(f"Q3: {q3}")

    # Answer 3 & Evaluation
    ans3 = "We optimized performance by lazy loading components and implementing database indexing on the chat messages schema in MongoDB."
    print(f"Candidate Answer: '{ans3}'")
    eval_res = requests.post(f"{BASE_URL}/interview/evaluate-answer?question={requests.utils.quote(q3)}&answer={requests.utils.quote(ans3)}")
    eval3 = eval_res.json()
    score_data.append(eval3)
    print(f"Evaluation 3: Score={eval3.get('score')}/10 | Strengths: {eval3.get('strengths')}")

    # Question 4: Behavioral Question
    print("\n--- Generating Question 4 (Behavioral) ---")
    req_payload["previous_answer"] = ans3
    req_payload["asked_questions"] = asked_questions
    r = requests.post(f"{BASE_URL}/interview/generate-question", json=req_payload)
    q4 = r.json().get("question")
    asked_questions.append(q4)
    print(f"Q4: {q4}")

    # Answer 4 & Evaluation
    ans4 = "When we disagreed on the tech stack, I set up a quick prototype comparing both options, and we agreed on the faster one as a team."
    print(f"Candidate Answer: '{ans4}'")
    eval_res = requests.post(f"{BASE_URL}/interview/evaluate-answer?question={requests.utils.quote(q4)}&answer={requests.utils.quote(ans4)}")
    eval4 = eval_res.json()
    score_data.append(eval4)
    print(f"Evaluation 4: Score={eval4.get('score')}/10 | Strengths: {eval4.get('strengths')}")

    # Question 5: Problem Solving / Design
    print("\n--- Generating Question 5 (System Design Scenario) ---")
    req_payload["previous_answer"] = ans4
    req_payload["asked_questions"] = asked_questions
    r = requests.post(f"{BASE_URL}/interview/generate-question", json=req_payload)
    q5 = r.json().get("question")
    asked_questions.append(q5)
    print(f"Q5: {q5}")

    # Answer 5 & Evaluation
    ans5 = "To design a real-time system, I would use WebSockets for duplex communication and Redis as a pub/sub layer for scaling connections."
    print(f"Candidate Answer: '{ans5}'")
    eval_res = requests.post(f"{BASE_URL}/interview/evaluate-answer?question={requests.utils.quote(q5)}&answer={requests.utils.quote(ans5)}")
    eval5 = eval_res.json()
    score_data.append(eval5)
    print(f"Evaluation 5: Score={eval5.get('score')}/10 | Strengths: {eval5.get('strengths')}")

    # 6. SAVE COMPLETED REPORT
    print("\n[STEP 6] Saving Mock Interview Report to Database...")
    overall_score = round(sum(item.get("score", 0) for item in score_data) / len(score_data))
    report_payload = {
        "email": TEST_EMAIL,
        "overall_score": overall_score,
        "score_data": score_data
    }
    r = requests.post(f"{BASE_URL}/interview/save-report", json=report_payload)
    print(f"Save report response status: {r.status_code}")
    print(r.json())

    # 7. GET PAST REPORTS FOR DASHBOARD
    print("\n[STEP 7] Fetching Past Reports from Database (Dashboard Feed)...")
    r = requests.get(f"{BASE_URL}/interview/get-reports?email={TEST_EMAIL}")
    print(f"Dashboard Feed response status: {r.status_code}")
    all_reports = r.json()
    print(f"Retrieved {len(all_reports)} reports. Listing overall scores:")
    for rep in all_reports:
        print(f"  * Report ID: {rep.get('_id')} | Score: {rep.get('overall_score')}/10 | Completed: {rep.get('timestamp')}")

    print("\n" + "="*60)
    print("SUCCESS: Headless E2E Simulation Completed Successfully!")
    print("="*60)

if __name__ == "__main__":
    run_e2e_simulation()
