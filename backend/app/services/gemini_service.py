import json
import re
from typing import List, Dict, Any, Tuple, Optional
from app.core.config import settings

def classify_query(query: str) -> str:
    """Classifies a user query into academic, administrative, campus, or general."""
    q = query.lower()
    
    academic_keywords = ["exam", "syllabus", "attendance", "cgpa", "grade", "assignment", "course", "credit", "lecture", "curriculum", "marks", "semester"]
    admin_keywords = ["fee", "fees", "scholarship", "bonafide", "transcript", "admission", "refund", "id card", "challan", "documents", "certificate"]
    campus_keywords = ["library", "lab", "laboratory", "canteen", "cafeteria", "hostel", "room", "building", "doctor", "sports", "gym", "faculty", "professor", "hod"]

    for kw in academic_keywords:
        if kw in q:
            return "academic"
    for kw in admin_keywords:
        if kw in q:
            return "administrative"
    for kw in campus_keywords:
        if kw in q:
            return "campus"
            
    return "general"

def generate_answer_with_rag(
    query: str,
    retrieved_chunks: List[Dict[str, Any]],
    conversation_history: List[Dict[str, str]] = None
) -> Dict[str, Any]:
    """
    Generates an answer grounded strictly in retrieved college documents.
    Returns:
    {
        "answer": str,
        "sources": List[Dict],
        "category": str,
        "follow_ups": List[str],
        "is_grounded": bool,
        "escalate_suggested": bool
    }
    """
    category = classify_query(query)
    sources = []
    
    for c in retrieved_chunks:
        sources.append({
            "title": c.get("document_title", "Official Policy"),
            "category": c.get("category", "academic"),
            "chunk_index": c.get("chunk_index", 0),
            "relevance": c.get("similarity", 0.0),
            "excerpt": c.get("chunk_text", "")[:180] + "..."
        })

    # Prepare context string
    context_text = "\n\n".join([
        f"[Source: {c['document_title']}]\n{c['chunk_text']}"
        for c in retrieved_chunks
    ])

    # Check if we have sufficient context
    has_sufficient_context = len(retrieved_chunks) > 0 and retrieved_chunks[0].get("similarity", 0) >= 0.12

    # Check for Gemini API Key
    if settings.GEMINI_API_KEY:
        try:
            from google import genai
            client = genai.Client(api_key=settings.GEMINI_API_KEY)
            
            history_text = ""
            if conversation_history:
                for h in conversation_history[-4:]:
                    history_text += f"{h.get('sender', 'user')}: {h.get('message', '')}\n"

            system_instruction = (
                "You are the official AI Academic and Campus Assistant for the University.\n"
                "CRITICAL INSTRUCTIONS:\n"
                "1. Strictly answer based ONLY on the provided College Document Context.\n"
                "2. Never hallucinate, fabricate, or invent college policies, dates, fees, or rules.\n"
                "3. If the context does NOT contain enough factual information to answer accurately, explicitly state:\n"
                "   'Official college documents do not contain specific information regarding this query. You may escalate this question to university administration.'\n"
                "4. Always cite the document title when stating facts.\n"
                "5. Provide answers in the same language as the user's question (supports multilingual: English, Hindi, etc.).\n"
                "6. Format with clear bullet points and polite university tone.\n"
                "7. At the end, provide 2 short relevant follow-up questions formatted as: [FOLLOW_UP: question 1] and [FOLLOW_UP: question 2]."
            )

            prompt = f"""
College Document Context:
{context_text if context_text else 'No matching college documents found.'}

Previous Conversation:
{history_text}

Student Question:
{query}
"""
            response = client.models.generate_content(
                model=settings.GEMINI_MODEL,
                contents=prompt,
                config={"system_instruction": system_instruction}
            )

            raw_text = response.text or ""
            
            # Extract follow-ups
            follow_ups = re.findall(r"\[FOLLOW_UP:\s*([^\]]+)\]", raw_text)
            clean_answer = re.sub(r"\[FOLLOW_UP:\s*[^\]]+\]", "", raw_text).strip()

            escalate = not has_sufficient_context or "escalate" in clean_answer.lower() or "do not contain specific" in clean_answer.lower()

            return {
                "answer": clean_answer,
                "sources": sources if has_sufficient_context else [],
                "category": category,
                "follow_ups": follow_ups[:3] if follow_ups else [
                    "What is the minimum attendance requirement?",
                    "How can I track my examination schedule?",
                    "Where can I submit a grievance?"
                ],
                "is_grounded": has_sufficient_context,
                "escalate_suggested": escalate
            }
        except Exception as e:
            print(f"Gemini API generation exception: {e}. Falling back to internal grounded synthesis.")

    # High-quality grounded fallback engine
    if has_sufficient_context:
        top_chunk = retrieved_chunks[0]
        doc_title = top_chunk["document_title"]
        chunk_content = top_chunk["chunk_text"]
        
        answer = f"According to the official **{doc_title}**:\n\n{chunk_content}\n\n*Source: {doc_title} (Verified University Document)*"
        follow_ups = [
            f"Are there any exceptions outlined in {doc_title}?",
            "How do I submit an application regarding this?",
            "Who is the faculty or administrative coordinator?"
        ]
        return {
            "answer": answer,
            "sources": sources,
            "category": category,
            "follow_ups": follow_ups,
            "is_grounded": True,
            "escalate_suggested": False
        }
    else:
        # Honest limitation reporting as required by prompt
        answer = (
            "I could not locate verified official information regarding your query in the current college documents database.\n\n"
            "To ensure absolute accuracy, I have not generated an unverified response. "
            "You can escalate this query directly to the administration or check with your department coordinator."
        )
        return {
            "answer": answer,
            "sources": [],
            "category": category,
            "follow_ups": [
                "How do I escalate this unanswered query?",
                "What are the official campus contact emails?",
                "Where is the administrative office located?"
            ],
            "is_grounded": False,
            "escalate_suggested": True
        }
