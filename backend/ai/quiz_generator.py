"""
ai/quiz_generator.py — AI-powered MCQ quiz generator using Groq

Uses Groq (Llama 3.3-70B) to generate fresh, unique questions every time.
Falls back to the static question bank if the API is unavailable.
"""

import random
import json
import re

# ── Static fallback question bank ────────────────────────────────────────────
FALLBACK_BANK = {
    "python": [
        {"question": "What keyword is used to define a function in Python?",
         "options": ["func", "define", "def", "function"], "answer": 2,
         "explanation": "'def' is the keyword used to define functions in Python."},
        {"question": "Which of these is a valid Python data type?",
         "options": ["integer", "char", "list", "varchar"], "answer": 2,
         "explanation": "'list' is a built-in Python data type. 'integer' should be 'int', 'char' doesn't exist in Python, and 'varchar' is an SQL type."},
        {"question": "What does `len([1, 2, 3])` return?",
         "options": ["2", "3", "4", "Error"], "answer": 1,
         "explanation": "len() returns the number of elements in a list. [1,2,3] has 3 elements."},
        {"question": "Which symbol is used for comments in Python?",
         "options": ["//", "/*", "#", "--"], "answer": 2,
         "explanation": "Python uses the '#' character to start a single-line comment."},
        {"question": "What is the output of `print(2 ** 3)`?",
         "options": ["6", "8", "9", "5"], "answer": 1,
         "explanation": "** is the exponentiation operator in Python. 2**3 = 2×2×2 = 8."},
        {"question": "Which built-in function converts a string to integer?",
         "options": ["str()", "int()", "float()", "num()"], "answer": 1,
         "explanation": "int() converts a string or float to an integer."},
        {"question": "What does `range(5)` produce?",
         "options": ["[1,2,3,4,5]", "[0,1,2,3,4]", "[0,1,2,3,4,5]", "[1,2,3,4]"], "answer": 1,
         "explanation": "range(5) generates numbers from 0 up to (but not including) 5: 0,1,2,3,4."},
    ],
    "physics": [
        {"question": "What is the SI unit of force?",
         "options": ["Watt", "Joule", "Newton", "Pascal"], "answer": 2,
         "explanation": "The Newton (N) is the SI unit of force, defined as kg·m/s²."},
        {"question": "The speed of light in vacuum is approximately?",
         "options": ["3×10⁶ m/s", "3×10⁸ m/s", "3×10¹⁰ m/s", "3×10⁴ m/s"], "answer": 1,
         "explanation": "Light travels at approximately 3×10⁸ m/s (300,000 km/s) in a vacuum."},
        {"question": "Which law states F = ma?",
         "options": ["Newton's 1st Law", "Newton's 2nd Law", "Newton's 3rd Law", "Ohm's Law"], "answer": 1,
         "explanation": "Newton's Second Law states that Force = mass × acceleration (F = ma)."},
        {"question": "What is the unit of electrical resistance?",
         "options": ["Ampere", "Volt", "Ohm", "Watt"], "answer": 2,
         "explanation": "Electrical resistance is measured in Ohms (Ω), named after Georg Simon Ohm."},
        {"question": "The acceleration due to gravity on Earth is approximately?",
         "options": ["8.9 m/s²", "9.8 m/s²", "10.8 m/s²", "11.2 m/s²"], "answer": 1,
         "explanation": "The standard acceleration due to gravity on Earth's surface is 9.8 m/s²."},
    ],
    "mathematics": [
        {"question": "What is the value of π (pi) approximately?",
         "options": ["3.14", "2.71", "1.41", "1.73"], "answer": 0,
         "explanation": "Pi (π) ≈ 3.14159... It is the ratio of a circle's circumference to its diameter."},
        {"question": "What is the square root of 144?",
         "options": ["11", "12", "13", "14"], "answer": 1,
         "explanation": "√144 = 12, because 12 × 12 = 144."},
        {"question": "In a right triangle with legs 3 and 4, the hypotenuse is?",
         "options": ["5", "6", "7", "8"], "answer": 0,
         "explanation": "By the Pythagorean theorem: c = √(3² + 4²) = √(9+16) = √25 = 5."},
        {"question": "What is 15% of 200?",
         "options": ["20", "25", "30", "35"], "answer": 2,
         "explanation": "15% of 200 = (15/100) × 200 = 30."},
        {"question": "What is the derivative of x²?",
         "options": ["x", "2x", "x²", "2"], "answer": 1,
         "explanation": "Using the power rule: d/dx(xⁿ) = n·xⁿ⁻¹, so d/dx(x²) = 2x."},
    ],
}


def _groq_generate(topic: str, num_questions: int, difficulty: str) -> list:
    """Call Groq API to generate fresh quiz questions."""
    from flask import current_app
    from groq import Groq

    api_key = current_app.config.get("GROQ_API_KEY")
    if not api_key:
        return []

    difficulty_desc = {
        "easy":   "straightforward, fundamental concepts suitable for beginners",
        "medium": "moderate difficulty requiring solid understanding of the subject",
        "hard":   "challenging, requiring deep knowledge and analytical thinking",
    }.get(difficulty, "moderate difficulty")

    prompt = f"""Generate exactly {num_questions} multiple-choice quiz questions about "{topic}".
Difficulty level: {difficulty_desc}.

Return ONLY a valid JSON array with this exact structure (no markdown, no extra text):
[
  {{
    "question": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "answer": 0,
    "explanation": "Brief explanation of why this answer is correct."
  }}
]

Rules:
- "answer" is the 0-based index of the correct option (0, 1, 2, or 3)
- All 4 options must be plausible (no obviously wrong answers)
- Questions must be unique and varied, not repetitive
- Explanation should be 1-2 sentences
- Do NOT include any text outside the JSON array
"""

    client = Groq(api_key=api_key)
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": "You are a quiz generator. Always respond with valid JSON only."},
            {"role": "user", "content": prompt},
        ],
        max_tokens=1500,
        temperature=0.9,  # High temperature = more variety each run
    )

    raw = response.choices[0].message.content.strip()

    # Strip markdown code fences if present
    raw = re.sub(r'^```(?:json)?\s*', '', raw)
    raw = re.sub(r'\s*```$', '', raw)

    questions = json.loads(raw)

    # Validate structure
    valid = []
    for q in questions:
        if (isinstance(q, dict)
                and "question" in q
                and "options" in q
                and "answer" in q
                and len(q["options"]) == 4
                and isinstance(q["answer"], int)
                and 0 <= q["answer"] <= 3):
            q.setdefault("explanation", "")
            valid.append(q)

    return valid[:num_questions]


def generate_quiz(topic: str, num_questions: int = 5, difficulty: str = "medium") -> list:
    """
    Generate a list of MCQ questions for a given topic.
    Uses Groq AI for fresh, unique questions every time.
    Falls back to the static bank if the API is unavailable.

    Args:
        topic:         The study topic entered by the user.
        num_questions: How many questions to return (default 5).
        difficulty:    'easy', 'medium', or 'hard'.

    Returns:
        A list of question dicts: { question, options, answer, explanation }
    """
    # Try AI generation first
    try:
        questions = _groq_generate(topic, num_questions, difficulty)
        if questions:
            return questions
    except Exception as e:
        print(f"Groq quiz generation error: {e}")

    # Fallback to static bank
    topic_lower = topic.lower().strip()
    pool = None

    if topic_lower in FALLBACK_BANK:
        pool = FALLBACK_BANK[topic_lower]
    else:
        for key in FALLBACK_BANK:
            if key in topic_lower or topic_lower in key:
                pool = FALLBACK_BANK[key]
                break

    if pool is None:
        # Generic fallback
        pool = [
            {"question": "What is the powerhouse of the cell?",
             "options": ["Nucleus", "Ribosome", "Mitochondria", "Golgi body"], "answer": 2,
             "explanation": "The mitochondria produces ATP (energy) for the cell."},
            {"question": "Which gas do humans exhale?",
             "options": ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"], "answer": 2,
             "explanation": "During cellular respiration, we exhale CO₂ as a waste product."},
            {"question": "What is the largest planet in our solar system?",
             "options": ["Saturn", "Neptune", "Jupiter", "Uranus"], "answer": 2,
             "explanation": "Jupiter is the largest planet, with a mass more than twice all other planets combined."},
            {"question": "How many bits are in a byte?",
             "options": ["4", "6", "8", "16"], "answer": 2,
             "explanation": "A byte consists of 8 bits, which can represent 256 different values (0–255)."},
            {"question": "Which is a primary color of light?",
             "options": ["Yellow", "Green", "Purple", "Orange"], "answer": 1,
             "explanation": "The primary colors of light are Red, Green, and Blue (RGB)."},
        ]

    selected = random.sample(pool, min(num_questions, len(pool)))
    return selected
