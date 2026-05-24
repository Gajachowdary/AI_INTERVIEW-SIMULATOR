import os
import requests
# pyrefly: ignore [missing-import]
from dotenv import load_dotenv
# pyrefly: ignore [missing-import]
import google.generativeai as genai

load_dotenv()

HF_API_KEY = os.getenv("HUGGINGFACE_API_KEY")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
headers = {"Authorization": f"Bearer {HF_API_KEY}"}

# Configure Gemini for transcription if key is available
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

def text_to_speech(text: str) -> bytes:
    # Using facebook/mms-tts-eng or similar public endpoint
    API_URL = "https://api-inference.huggingface.co/models/facebook/mms-tts-eng"
    payload = {"inputs": text}
    try:
        response = requests.post(API_URL, headers=headers, json=payload, timeout=10)
        if response.status_code == 200:
            return response.content
        else:
            print(f"[TTS] HuggingFace TTS returned status {response.status_code}")
    except Exception as e:
        print(f"[TTS] HuggingFace TTS request failed: {e}")
    return None

def speech_to_text(audio_bytes: bytes, mime_type: str = "audio/webm") -> str:
    import tempfile
    
    # 1. Try Gemini transcription using the File API (handles webm and mp4 perfectly!)
    if GEMINI_API_KEY:
        try:
            print(f"[TRANSCRIPTION] Attempting Gemini transcription with mime_type: {mime_type}")
            
            # Save raw bytes to a secure temporary local file with matching suffix for Safari compatibility
            suffix = ".webm"
            if mime_type:
                if "mp4" in mime_type or "m4a" in mime_type:
                    suffix = ".mp4"
                elif "wav" in mime_type:
                    suffix = ".wav"
                elif "ogg" in mime_type:
                    suffix = ".ogg"
            
            with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp_file:
                temp_file.write(audio_bytes)
                temp_path = temp_file.name
                
            try:
                # Upload the local temp file to Gemini
                print(f"[TRANSCRIPTION] Uploading temporary file to Gemini: {temp_path}")
                uploaded_file = genai.upload_file(path=temp_path, mime_type=mime_type)
                
                model = genai.GenerativeModel("gemini-2.5-flash")
                response = model.generate_content([
                    uploaded_file,
                    "Please transcribe the following audio recording into written text. Output only the plain transcription text, with absolutely no notes, remarks, metadata, corrections, or introductory filler."
                ])
                
                text = response.text.strip()
                
                # Delete the file from Gemini cloud storage
                try:
                    uploaded_file.delete()
                    print("[TRANSCRIPTION] Successfully deleted uploaded file from Gemini storage.")
                except Exception as del_err:
                    print(f"[TRANSCRIPTION] Failed to delete file from Gemini storage: {del_err}")
                
                if text:
                    print(f"[TRANSCRIPTION] Gemini File API Success: '{text}'")
                    return text
            finally:
                # Always remove local temp file
                if os.path.exists(temp_path):
                    os.remove(temp_path)
                    print("[TRANSCRIPTION] Successfully removed local temporary file.")
        except Exception as e:
            print(f"[TRANSCRIPTION] Gemini File API failed: {e}. Falling back to Whisper...")

    # 2. Fallback to Hugging Face Whisper-large-v3
    try:
        API_URL = "https://api-inference.huggingface.co/models/openai/whisper-large-v3"
        response = requests.post(API_URL, headers=headers, data=audio_bytes, timeout=15)
        if response.status_code == 200:
            text = response.json().get("text", "")
            print(f"[TRANSCRIPTION] Whisper Success: '{text}'")
            return text
        else:
            print(f"[TRANSCRIPTION] Whisper HTTP error {response.status_code}: {response.text}")
    except Exception as e:
        print(f"[TRANSCRIPTION] Whisper fallback exception: {e}")
    
    return ""


def analyze_face(image_bytes: bytes) -> dict:
    # Using emotion detection model
    API_URL = "https://api-inference.huggingface.co/models/dima806/facial_emotions_image_detection"
    try:
        response = requests.post(API_URL, headers=headers, data=image_bytes, timeout=10)
        if response.status_code == 200:
            results = response.json()
            if isinstance(results, list) and len(results) > 0:
                # results might look like [{'label': 'happy', 'score': 0.9}, ...]
                return {"emotions": results}
    except Exception as e:
        print(f"[FACE] HuggingFace face analysis request failed: {e}")
    return {"emotions": []}
