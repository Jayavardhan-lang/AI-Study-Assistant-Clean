"""
ai/chatbot.py — Offline study chatbot (no API key needed)

Matches user questions against a keyword dictionary and returns
relevant study-domain answers. Falls back to a friendly default reply.
"""

import random
import re

# ── Knowledge base ────────────────────────────────────────────────────────────
# Each entry: list of trigger keywords → list of possible responses
KNOWLEDGE_BASE = [
    {
        "keywords": ["photosynthesis", "plant", "chlorophyll", "sunlight", "glucose"],
        "responses": [
            "🌿 **Photosynthesis** is the process by which plants convert sunlight, water, and CO₂ into glucose and oxygen. The equation is: 6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂.",
            "🌱 Plants use **chlorophyll** in their leaves to absorb sunlight. This energy powers the conversion of carbon dioxide and water into food (glucose).",
        ]
    },
    {
        "keywords": ["newton", "gravity", "force", "acceleration", "motion", "physics"],
        "responses": [
            "⚙️ **Newton's Laws of Motion:**\n1. An object at rest stays at rest unless acted upon by a force.\n2. F = ma (Force = mass × acceleration)\n3. Every action has an equal and opposite reaction.",
            "🍎 **Gravity** is the attractive force between masses. Near Earth's surface, the acceleration due to gravity is approximately **9.8 m/s²**.",
        ]
    },
    {
        "keywords": ["pythagoras", "triangle", "hypotenuse", "math", "geometry", "square"],
        "responses": [
            "📐 **Pythagorean Theorem:** In a right triangle, a² + b² = c², where c is the hypotenuse (longest side).",
            "🔢 For any right triangle with legs a and b, the hypotenuse c = √(a² + b²). Example: a=3, b=4 → c = √(9+16) = 5.",
        ]
    },
    {
        "keywords": ["cell", "biology", "mitosis", "dna", "chromosome", "nucleus"],
        "responses": [
            "🧬 **Cells** are the basic units of life. **Mitosis** is cell division that produces two identical daughter cells — used for growth and repair.",
            "🔬 **DNA** (deoxyribonucleic acid) carries genetic information. It is stored in the **nucleus** and organized into **chromosomes**.",
        ]
    },
    {
        "keywords": ["history", "world war", "ww2", "ww1", "revolution", "independence"],
        "responses": [
            "📜 **World War II** (1939–1945) was the deadliest conflict in history, involving most of the world's nations. It ended with the defeat of Nazi Germany and Imperial Japan.",
            "🗽 The **American Revolution** (1775–1783) resulted in the 13 colonies gaining independence from Britain, forming the United States of America.",
        ]
    },
    {
        "keywords": ["atom", "electron", "proton", "neutron", "chemistry", "element", "periodic"],
        "responses": [
            "⚛️ An **atom** consists of a nucleus (protons + neutrons) surrounded by electrons. The number of protons = atomic number = the element's identity.",
            "🧪 The **Periodic Table** organizes elements by atomic number. Elements in the same column (group) share similar chemical properties.",
        ]
    },
    {
        "keywords": ["python", "code", "programming", "function", "variable", "loop"],
        "responses": [
            "🐍 **Python basics:**\n- Variables: `x = 10`\n- Functions: `def greet(name): return f'Hello {name}'`\n- Loops: `for i in range(5): print(i)`",
            "💻 In Python, **indentation** defines code blocks. Use 4 spaces per level. Functions use `def`, classes use `class`.",
        ]
    },
    {
        "keywords": ["memory", "study", "memorize", "remember", "learn", "tips", "technique"],
        "responses": [
            "🧠 **Top study techniques:**\n1. **Spaced Repetition** — review material at increasing intervals\n2. **Active Recall** — test yourself instead of re-reading\n3. **Pomodoro** — 25 min focus + 5 min break\n4. **Mind Maps** — visual note organization",
            "📚 **To memorize better:** use mnemonics, teach the concept to someone else (Feynman Technique), and practice retrieval rather than passive review.",
        ]
    },
    {
        "keywords": ["hello", "hi", "hey", "good morning", "good evening"],
        "responses": [
            "👋 Hello! I'm your AI Study Assistant. Ask me about any subject — physics, math, biology, history, programming, or study tips!",
            "😊 Hi there! Ready to study? Ask me anything — I'm here to help you understand your subjects better!",
        ]
    },
    {
        "keywords": ["thank", "thanks", "thankyou", "great", "good", "helpful", "awesome"],
        "responses": [
            "🎉 You're welcome! Keep up the great work. Consistency is the key to success!",
            "😊 Happy to help! Don't forget to take short breaks — your brain needs rest to consolidate learning.",
        ]
    },
]

# Default responses when no keyword matches
DEFAULT_RESPONSES = [
    "🤔 That's an interesting question! I'm not sure about that specific topic yet, but I suggest checking your textbook or asking your teacher for more detail.",
    "📖 I'd recommend searching this topic in your study notes or a trusted online resource like Khan Academy or Wikipedia.",
    "💡 Great question! Could you rephrase it or give me more context? I'll do my best to help you understand the concept.",
    "🧩 I'm still learning! For this topic, try breaking it down into smaller sub-questions and we can tackle them one by one.",
]


def get_response(user_message: str) -> str:
    """
    Return an AI-style study response for the given user message.
    If GEMINI_API_KEY is configured, it uses a real LLM.
    Otherwise, it falls back to offline keyword matching.
    """
    if not user_message or not user_message.strip():
        return "Please type a question!"

    # ── Attempt Real AI Model (Groq) ──
    from flask import current_app
    from groq import Groq

    api_key = current_app.config.get("GROQ_API_KEY")
    if api_key:
        try:
            client = Groq(api_key=api_key)
            completion = client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[
                    {
                        "role": "system",
                        "content": (
                            "You are an AI Study Assistant for students. "
                            "Be helpful, concise, and friendly. "
                            "Format your response with emojis and clear structure if helpful."
                        )
                    },
                    {"role": "user", "content": user_message}
                ],
                max_tokens=512,
            )
            return completion.choices[0].message.content
        except Exception as e:
            # Fall back to offline logic if API fails
            print(f"Groq API Error: {e}")

    # ── Fallback Offline Logic ──
    # Normalize to lowercase for matching
    msg_lower = user_message.lower()
    words_in_msg = set(re.findall(r'[a-zA-Z]+', msg_lower))

    best_match  = None
    best_score  = 0

    for entry in KNOWLEDGE_BASE:
        # Count how many keywords match the user message
        score = sum(1 for kw in entry["keywords"] if kw in words_in_msg or kw in msg_lower)
        if score > best_score:
            best_score = score
            best_match = entry

    if best_match and best_score >= 1:
        return random.choice(best_match["responses"])

    return random.choice(DEFAULT_RESPONSES)
