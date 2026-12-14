import re
import json
from typing import Dict, Any, List
from app.core.config import settings

def analyze_notice_text(text: str, filename: str = "Notice.pdf") -> Dict[str, Any]:
    """
    Extracts summary, important dates, deadlines, eligibility, venue, and required actions
    from notice text using Gemini if available, or regex-based extraction.
    """
    if settings.GEMINI_API_KEY:
        try:
            from google import genai
            client = genai.Client(api_key=settings.GEMINI_API_KEY)
            
            prompt = f"""
You are an expert college notice analyzer. Analyze the following campus notice and extract key structured information in JSON format.

Notice Text:
\"\"\"{text[:4000]}\"\"\"

Return ONLY valid JSON matching this exact structure:
{{
  "title": "Clear concise notice title",
  "summary": "2-3 sentence executive summary of the notice",
  "important_dates": ["list of key dates mentioned like commencement, registration, etc."],
  "deadlines": ["list of explicit deadlines or last dates for submission"],
  "eligibility": "eligibility criteria (e.g. 3rd year CSE, CGPA > 7.0, all students)",
  "venue": "campus location or online platform",
  "required_actions": ["step 1 for student", "step 2 for student"],
  "is_urgent": true or false
}}
"""
            response = client.models.generate_content(
                model=settings.GEMINI_MODEL,
                contents=prompt,
                config={"response_mime_type": "application/json"}
            )
            data = json.loads(response.text)
            return data
        except Exception as e:
            print(f"Notice analysis Gemini API notice ({e}), applying rule-based extractor.")

    # Rule-based fallback analyzer
    lines = [line.strip() for line in text.split("\n") if line.strip()]
    title = lines[0] if lines else "University Official Notice"
    if len(title) > 100:
        title = title[:97] + "..."

    # Date pattern extraction
    date_pattern = r"\b(?:\d{1,2}[-/th|st|nd|rd\s]+(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?|\d{1,2})[-/,\s]+\d{2,4})\b"
    dates_found = list(set(re.findall(date_pattern, text, re.IGNORECASE)))
    
    # Deadlines
    deadlines = []
    for line in lines:
        if any(term in line.lower() for term in ["deadline", "last date", "due date", "submission by", "before"]):
            deadlines.append(line[:120])
    if not deadlines and dates_found:
        deadlines = [f"Final submission date: {dates_found[-1]}"]

    # Venue
    venue = "Main Campus / Academic Block"
    for line in lines:
        if any(term in line.lower() for term in ["venue", "room", "hall", "auditorium", "lab", "online", "portal"]):
            venue = line[:100]
            break

    # Eligibility
    eligibility = "All registered undergraduate and postgraduate students"
    for line in lines:
        if any(term in line.lower() for term in ["eligible", "eligibility", "criteria", "semester", "cgpa"]):
            eligibility = line[:150]
            break

    # Required actions
    actions = []
    for line in lines:
        if any(term in line.lower() for term in ["submit", "register", "apply", "fill", "upload", "contact", "pay"]):
            actions.append(line[:120])
    if not actions:
        actions = ["Review notice guidelines", "Contact department coordinator for queries"]

    # Summary
    summary = " ".join(lines[1:5]) if len(lines) > 1 else text[:300]
    if len(summary) > 400:
        summary = summary[:397] + "..."

    is_urgent = any(term in text.lower() for term in ["urgent", "immediate", "mandatory", "strictly", "penal"])

    return {
        "title": title,
        "summary": summary,
        "important_dates": dates_found[:5],
        "deadlines": deadlines[:3],
        "eligibility": eligibility,
        "venue": venue,
        "required_actions": actions[:4],
        "is_urgent": is_urgent
    }
