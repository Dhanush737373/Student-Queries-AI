import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional

from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.models import User, Conversation, ChatMessage, UnansweredQuery
from app.schemas.schemas import MessageCreate, EscalateQueryRequest
from app.services.rag_service import search_relevant_chunks
from app.services.gemini_service import generate_answer_with_rag, classify_query

router = APIRouter()

@router.get("/conversations")
def get_conversations(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    convs = db.query(Conversation).filter(Conversation.user_id == current_user.id).order_by(Conversation.updated_at.desc()).all()
    return [
        {
            "id": c.id,
            "title": c.title,
            "created_at": c.created_at,
            "updated_at": c.updated_at,
            "message_count": len(c.messages)
        }
        for c in convs
    ]

@router.post("/conversations")
def create_conversation(payload: dict = {}, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    title = payload.get("title", "New Query Session")
    conv = Conversation(user_id=current_user.id, title=title)
    db.add(conv)
    db.commit()
    db.refresh(conv)
    return {
        "id": conv.id,
        "title": conv.title,
        "created_at": conv.created_at,
        "messages": []
    }

@router.get("/conversations/{conv_id}")
def get_conversation_history(conv_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    conv = db.query(Conversation).filter(Conversation.id == conv_id, Conversation.user_id == current_user.id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation session not found.")
    
    messages = []
    for m in conv.messages:
        messages.append({
            "id": m.id,
            "sender": m.sender,
            "message": m.message,
            "sources": json.loads(m.sources or "[]"),
            "query_category": m.query_category,
            "created_at": m.created_at
        })

    return {
        "id": conv.id,
        "title": conv.title,
        "created_at": conv.created_at,
        "updated_at": conv.updated_at,
        "messages": messages
    }

@router.post("/message")
def send_chat_message(msg_in: MessageCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # 1. Resolve or create conversation
    conv = None
    if msg_in.conversation_id:
        conv = db.query(Conversation).filter(Conversation.id == msg_in.conversation_id, Conversation.user_id == current_user.id).first()
    
    if not conv:
        # Generate initial title from first query
        short_title = msg_in.message[:45] + "..." if len(msg_in.message) > 45 else msg_in.message
        conv = Conversation(user_id=current_user.id, title=short_title)
        db.add(conv)
        db.commit()
        db.refresh(conv)

    # 2. Save user message
    user_category = classify_query(msg_in.message)
    user_msg = ChatMessage(
        conversation_id=conv.id,
        sender="user",
        message=msg_in.message,
        sources="[]",
        query_category=user_category
    )
    db.add(user_msg)
    db.commit()

    # 3. Retrieve relevant chunks via RAG
    retrieved_chunks = search_relevant_chunks(db, msg_in.message, top_k=4)

    # 4. Fetch last few conversation turns for context
    history_turns = []
    recent_msgs = db.query(ChatMessage).filter(ChatMessage.conversation_id == conv.id).order_by(ChatMessage.created_at.asc()).all()
    for m in recent_msgs[-6:]:
        history_turns.append({"sender": m.sender, "message": m.message})

    # 5. Generate grounded response with Gemini
    ai_result = generate_answer_with_rag(
        query=msg_in.message,
        retrieved_chunks=retrieved_chunks,
        conversation_history=history_turns
    )

    # 6. Save AI message
    ai_msg = ChatMessage(
        conversation_id=conv.id,
        sender="ai",
        message=ai_result["answer"],
        sources=json.dumps(ai_result["sources"]),
        query_category=ai_result["category"]
    )
    db.add(ai_msg)
    db.commit()
    db.refresh(ai_msg)

    # 7. If query could not be answered with confidence, optionally record in unanswered queries
    if ai_result.get("escalate_suggested"):
        existing_unanswered = db.query(UnansweredQuery).filter(
            UnansweredQuery.query_text == msg_in.message,
            UnansweredQuery.status == "Pending"
        ).first()
        if not existing_unanswered:
            unanswered = UnansweredQuery(
                user_id=current_user.id,
                query_text=msg_in.message,
                category=ai_result["category"],
                status="Pending"
            )
            db.add(unanswered)
            db.commit()

    return {
        "conversation_id": conv.id,
        "user_message": {
            "id": user_msg.id,
            "message": user_msg.message,
            "sender": "user",
            "created_at": user_msg.created_at
        },
        "ai_response": {
            "id": ai_msg.id,
            "message": ai_msg.message,
            "sender": "ai",
            "sources": ai_result["sources"],
            "category": ai_result["category"],
            "follow_ups": ai_result.get("follow_ups", []),
            "is_grounded": ai_result["is_grounded"],
            "escalate_suggested": ai_result["escalate_suggested"],
            "created_at": ai_msg.created_at
        }
    }

@router.post("/escalate")
def escalate_query(payload: EscalateQueryRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    unanswered = UnansweredQuery(
        user_id=current_user.id,
        query_text=payload.query_text,
        category=payload.category or "academic",
        status="Pending"
    )
    db.add(unanswered)
    db.commit()
    return {
        "status": "Escalated",
        "message": "Your query has been escalated to university administrators. An official response will be updated in your notices and portal."
    }

@router.delete("/conversations/{conv_id}")
def delete_conversation(conv_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    conv = db.query(Conversation).filter(Conversation.id == conv_id, Conversation.user_id == current_user.id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation session not found.")
    db.delete(conv)
    db.commit()
    return {"message": "Conversation session deleted successfully."}
