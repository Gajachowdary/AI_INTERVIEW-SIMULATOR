import os
import time
# pyrefly: ignore [missing-import]
from playwright.sync_api import sync_playwright

BASE_URL = "http://localhost:5173"
TEST_NAME = "Autonomous QA Tester"
TEST_ROLE = "Full Stack Developer"
TEST_EMAIL = "qa_tester_automated@example.com"
TEST_PASSWORD = "securepassword123"

# Setup screenshots directory
SCREENSHOT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "screenshots")
os.makedirs(SCREENSHOT_DIR, exist_ok=True)

# List of realistic high-quality technical answers for each progressive stage
CANDIDATE_ANSWERS = [
    "Hi, I am Autonomous QA Tester. I have 3 years of experience as a Full Stack Developer building scalable web applications with React, Node.js, FastAPI, and MongoDB.",
    "In Node.js, the event loop handles asynchronous operations on a single main thread, while blocking tasks like I/O or crypto are delegated to the libuv thread pool.",
    "I built a real-time messaging platform using MongoDB. To optimize queries, I created custom compound indices on room ID and message creation timestamps, reducing search latency by 45%.",
    "On a recent project, we encountered a memory leak under load. I utilized heap snapshots in Chrome DevTools to locate a dangling event listener in our WebSocket server, resolving the leak completely.",
    "To design a scalable URL shortener like Bit.ly, I would implement an MD5 hashing algorithm to base62, use Redis for caching frequent short URLs, and persist metadata in a distributed NoSQL MongoDB cluster."
]

def run_browser_e2e_test():
    print("=" * 70)
    print("LAUNCHING AUTONOMOUS QA BROWSER E2E TEST WITH PLAYWRIGHT")
    print("=" * 70)

    console_logs = []
    page_errors = []
    network_errors = []

    with sync_playwright() as p:
        # Launch headed chromium browser so the user can observe the automated flow
        print("\n[STEP 1] Launching visible browser (headed mode, Edge)...")
        browser = p.chromium.launch(headless=False, channel="msedge")
        context = browser.new_context(viewport={"width": 1280, "height": 800})
        page = context.new_page()

        # Listen for console messages
        def on_console(msg):
            log_str = f"[{msg.type.upper()}] {msg.text}"
            console_logs.append(log_str)
            if msg.type == "error":
                print(f"  [CONSOLE ERROR] {msg.text}")
            else:
                print(f"  [CONSOLE] {msg.text}")
        page.on("console", on_console)

        # Listen for runtime page errors
        def on_pageerror(err):
            err_str = f"RUNTIME EXCEPTION: {err.message}"
            page_errors.append(err_str)
            print(f"  [RUNTIME EXCEPTION] {err.message}")
        page.on("pageerror", on_pageerror)

        # Listen for failed network responses
        def on_response(response):
            if response.status >= 400:
                try:
                    body_text = response.text()
                except Exception:
                    body_text = "<could not read body>"
                err_str = f"API FAIL: {response.url} ({response.status}) - {body_text}"
                network_errors.append(err_str)
                print(f"  [NETWORK FAILURE] {response.url} -> {response.status} -> {body_text}")
        page.on("response", on_response)

        # 1. LOAD WEBSITE
        print(f"\n[STEP 2] Navigating to AI Coach App: {BASE_URL}...")
        page.goto(BASE_URL)
        page.wait_for_timeout(2000)
        
        # Take login page screenshot
        login_shot = os.path.join(SCREENSHOT_DIR, "01_login_signup_screen.png")
        page.screenshot(path=login_shot)
        print(f"  Saved screenshot: {login_shot}")

        # 2. SIGNUP & LOGIN FLOW
        print("\n[STEP 3] Testing Signup & Login Forms...")
        # Toggle to SignUp mode
        signup_toggle = page.locator("button:has-text('Sign Up')")
        if signup_toggle.is_visible():
            print("  Switching to Signup form mode...")
            signup_toggle.click()
            page.wait_for_timeout(500)

        # Fill Signup form
        page.locator("input[name='name']").fill(TEST_NAME)
        page.locator("input[name='target_role']").fill(TEST_ROLE)
        page.locator("input[name='email']").fill(TEST_EMAIL)
        page.locator("input[name='password']").fill(TEST_PASSWORD)
        
        signup_submit = page.locator("form button[type='submit']")
        print("  Submitting Signup Form...")
        signup_submit.click()
        page.wait_for_timeout(1500)

        # If signup displays "Email already registered" or user already exists, fallback to login
        error_container = page.locator("div[style*='color: var(--error)']")
        if error_container.is_visible():
            err_text = error_container.inner_text()
            print(f"  Form status: {err_text}. Proceeding to Login...")
            
            # Check if we are still in Signup mode
            is_signup = page.locator("h2:has-text('Create Account')").is_visible()
            if is_signup:
                # Switch to Login mode
                login_toggle = page.locator("p.text-center button:has-text('Login')")
                if login_toggle.is_visible():
                    login_toggle.click()
                    page.wait_for_timeout(500)
                
            # Fill Login details
            page.locator("input[name='email']").fill(TEST_EMAIL)
            page.locator("input[name='password']").fill(TEST_PASSWORD)
            
            # Submit login
            print("  Submitting Login Form...")
            page.locator("form button[type='submit']").click()
            page.wait_for_timeout(1500)

        # 3. VERIFY ROUTING TO DASHBOARD
        print("\n[STEP 4] Verifying redirection to student Dashboard...")
        page.wait_for_url("**/dashboard", timeout=5000)
        print(f"  Successfully redirected! Current URL: {page.url}")
        page.wait_for_timeout(1000)
        
        dashboard_shot = os.path.join(SCREENSHOT_DIR, "02_dashboard_desktop.png")
        page.screenshot(path=dashboard_shot)
        print(f"  Saved desktop dashboard screenshot: {dashboard_shot}")

        # Test mobile responsiveness
        print("  Testing mobile viewport responsiveness (iPhone 12/13 Pro width)...")
        page.set_viewport_size({"width": 375, "height": 812})
        page.wait_for_timeout(1000)
        mobile_shot = os.path.join(SCREENSHOT_DIR, "03_dashboard_mobile.png")
        page.screenshot(path=mobile_shot)
        print(f"  Saved mobile dashboard screenshot: {mobile_shot}")
        
        # Reset back to desktop
        page.set_viewport_size({"width": 1280, "height": 800})
        page.wait_for_timeout(500)

        # 4. CONFIGURE INTERVIEW OPTIONS
        print("\n[STEP 5] Adjusting Interview Custom Configuration...")
        # Question count (1st select)
        page.locator("select").nth(0).select_option("5")
        # Difficulty level (2nd select)
        page.locator("select").nth(1).select_option("Mid Level")
        # AI Tone (3rd select)
        page.locator("select").nth(2).select_option("Professional")
        
        # Click "Start Custom Mock Interview"
        print("  Navigating to Resume Upload...")
        page.locator("button:has-text('Start Custom Mock Interview')").click()
        page.wait_for_url("**/upload", timeout=5000)
        print(f"  Successfully routed! Current URL: {page.url}")
        page.wait_for_timeout(1000)

        # 5. RESUME UPLOAD FLOW
        print("\n[STEP 6] Testing Resume Upload Flow...")
        # Write temporary mock resume text file
        resume_text_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "temp_resume_qa.txt")
        resume_content = (
            "Autonomous QA Tester. Experienced developer and tester.\n"
            "Core skills: React, Node.js, FastAPI, MongoDB, Playwright, E2E automation, Python.\n"
            "Designed and optimized compound indexes in MongoDB and implemented speech synthesis fallbacks."
        )
        with open(resume_text_path, "w", encoding="utf-8") as f:
            f.write(resume_content)
        print(f"  Created temporary plain text resume file: {resume_text_path}")

        # Fill target role/position field
        page.locator("input[placeholder*='e.g. Full Stack']").fill(TEST_ROLE)
        
        # Upload resume file
        print("  Selecting resume file in browser...")
        page.locator("input[type='file']").set_input_files(resume_text_path)
        page.wait_for_timeout(1000)
        
        resume_shot = os.path.join(SCREENSHOT_DIR, "04_resume_ready.png")
        page.screenshot(path=resume_shot)
        print(f"  Saved resume upload screenshot: {resume_shot}")

        # Submit upload to start interview
        print("  Uploading resume and initializing Mock Interview...")
        page.locator("button:has-text('Upload & Start Interview')").click()
        page.wait_for_url("**/interview", timeout=10000)
        print(f"  Successfully entered Interview Screen! URL: {page.url}")
        
        # Clean up temp resume file
        try:
            os.remove(resume_text_path)
        except Exception:
            pass

        # 6. INTERACTIVE MOCK INTERVIEW LOOP (5 STAGES)
        print("\n[STEP 7] Executing Interactive Mock Interview Stages...")
        for i in range(5):
            stage_num = i + 1
            print(f"\n--- Stage {stage_num} / 5 ---")
            
            # Wait for question header to appear
            page.wait_for_selector(f"h3:has-text('Question {stage_num} of 5')", timeout=30000)
            
            # Wait until the question text is no longer the loading placeholder
            print(f"  Waiting for AI question to load for Stage {stage_num}...")
            page.wait_for_function(
                """() => {
                    const el = document.querySelector('div[style*="border-left"]');
                    return el && !el.textContent.includes('Loading') && !el.textContent.includes('Could not load');
                }""",
                timeout=30000
            )
            
            # Fetch the question text from UI
            question_box = page.locator("h3:has-text('Question')").locator("xpath=../following-sibling::div").first
            question_text = question_box.inner_text().strip()
            print(f"  AI Interviewer Question: {question_text}")

            # Wait for TTS/speech to finish and "Type Answer" button to appear
            print("  Waiting for AI speech to finish and Type Answer button to appear...")
            type_btn = page.locator("button:has-text('Type Answer')")
            type_btn.wait_for(state="visible", timeout=60000)
            page.wait_for_timeout(500)
            
            # Click "Type Answer"
            type_btn.click()
            page.wait_for_timeout(500)

            # Wait for textarea to appear
            page.wait_for_selector("textarea", timeout=10000)
            
            # Fill text response
            print(f"  Typing candidate response for Stage {stage_num}...")
            page.locator("textarea").fill(CANDIDATE_ANSWERS[i])
            
            interview_shot = os.path.join(SCREENSHOT_DIR, f"05_stage_{stage_num}_interview.png")
            page.screenshot(path=interview_shot)
            
            # Submit answer
            print("  Submitting response for evaluation...")
            page.locator("button:has-text('Submit & Evaluate')").click()
            
            # Wait for evaluation spinner to detach (indicates response parsed and next question loaded)
            page.wait_for_selector("text=Analyzing response metrics", state="detached", timeout=60000)
            print(f"  Stage {stage_num} evaluated successfully!")

        # 7. SCORECARD REPORT VALIDATION
        print("\n[STEP 8] Validating Final Scorecard Report...")
        page.wait_for_url("**/report*", timeout=15000)
        print(f"  Scorecard loaded! Final URL: {page.url}")
        page.wait_for_timeout(2000)
        
        scorecard_shot = os.path.join(SCREENSHOT_DIR, "06_final_scorecard.png")
        page.screenshot(path=scorecard_shot)
        print(f"  Saved final scorecard screenshot: {scorecard_shot}")

        # Check overall score display
        overall_score_elem = page.locator("h3:has-text('Overall Performance')").locator("xpath=preceding-sibling::div")
        score_val = overall_score_elem.inner_text().strip()
        print(f"  E2E TEST RESULT: Student Overall Score calculated as: {score_val} / 10")

        # 8. RETURN TO DASHBOARD FEED
        print("\n[STEP 9] Returning to Dashboard to verify feed loading...")
        page.locator("button:has-text('Go to Dashboard')").click()
        page.wait_for_url("**/dashboard", timeout=5000)
        page.wait_for_timeout(1500)
        
        final_dash_shot = os.path.join(SCREENSHOT_DIR, "07_dashboard_final.png")
        page.screenshot(path=final_dash_shot)
        print(f"  Saved final updated dashboard screenshot: {final_dash_shot}")

        print("\n[STEP 10] Testing Complete! Closing browser context...")
        browser.close()

    print("\n" + "=" * 70)
    print("AUTONOMOUS QA BROWSER TEST RUN COMPLETED SUCCESSFULLY!")
    print("=" * 70)
    
    return {
        "score": score_val,
        "console_errors": [log for log in console_logs if "[ERROR]" in log],
        "page_errors": page_errors,
        "network_errors": network_errors
    }

if __name__ == "__main__":
    results = run_browser_e2e_test()
    print(f"\nFinal Test Results Data Summary:\n{results}")
