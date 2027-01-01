"""AI proxy. API keys live only on the server. Without keys it returns a
curriculum-grounded offline hint so the endpoint is always usable."""
import httpx
from fastapi import APIRouter, Depends, HTTPException

from app.config import settings
from app.deps import get_current_user
from app.models import User
from app.schemas import ChatIn

router = APIRouter(prefix="/api/ai", tags=["AI Teacher"])

OFFLINE_HINT = (
    "I am the offline StudyOS tutor. Open the topic in Subjects → AI Teach for the full "
    "step-by-step lesson, diagram, flashcards and MCQs. For unrestricted conversation, "
    "set GEMINI_API_KEY or OPENAI_API_KEY in the backend .env and restart the API."
)


@router.post("/chat")
async def chat(body: ChatIn, _: User = Depends(get_current_user)):
    messages = body.messages or []
    system = body.system or "You are StudyOS AI Teacher. Teach simple English, step by step."

    if settings.gemini_api_key:
        url = (
            "https://generativelanguage.googleapis.com/v1beta/models/"
            f"gemini-2.0-flash:generateContent?key={settings.gemini_api_key}"
        )
        contents = [
            {"role": "model" if m.get("role") == "assistant" else "user",
             "parts": [{"text": m.get("content", "")}]}
            for m in messages if m.get("role") != "system"
        ]
        try:
            async with httpx.AsyncClient(timeout=40) as client:
                res = await client.post(url, json={
                    "systemInstruction": {"parts": [{"text": system}]},
                    "contents": contents,
                })
                res.raise_for_status()
                data = res.json()
            reply = data["candidates"][0]["content"]["parts"][0]["text"]
            return {"reply": reply, "provider": "gemini"}
        except Exception as e:  # noqa: BLE001
            raise HTTPException(502, f"Gemini error: {e}")

    if settings.openai_api_key:
        try:
            async with httpx.AsyncClient(timeout=40) as client:
                res = await client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={"Authorization": f"Bearer {settings.openai_api_key}"},
                    json={
                        "model": settings.openai_model,
                        "messages": [{"role": "system", "content": system}, *messages],
                    },
                )
                res.raise_for_status()
                data = res.json()
            return {"reply": data["choices"][0]["message"]["content"], "provider": "openai"}
        except Exception as e:  # noqa: BLE001
            raise HTTPException(502, f"OpenAI error: {e}")

    last = next((m.get("content", "") for m in reversed(messages) if m.get("role") == "user"), "")
    return {"reply": f"{OFFLINE_HINT}\n\nYour question: {last[:300]}", "provider": "offline"}
