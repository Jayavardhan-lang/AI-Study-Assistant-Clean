"""
ai/summarizer.py — Offline text summarizer (no API key needed)

Uses a simple extractive summarization approach:
1. Split text into sentences
2. Score each sentence by word frequency
3. Pick top N sentences as the summary
"""

import re
from collections import Counter

# Common words to ignore when scoring (stopwords)
STOPWORDS = set([
    "the","a","an","and","or","but","in","on","at","to","for","of","with",
    "is","are","was","were","be","been","being","have","has","had","do",
    "does","did","will","would","could","should","may","might","shall",
    "that","this","these","those","it","its","as","by","from","up","about",
    "into","through","than","then","so","if","because","when","where","how",
    "what","which","who","he","she","they","we","i","you","not","no","can"
])

def summarize(text: str, num_sentences: int = 4) -> str:
    """
    Return a bullet-point summary of the given text.
    Tries Groq API first; falls back to offline extractive summarization.

    Args:
        text: The study notes to summarize.
        num_sentences: How many key sentences to extract (offline fallback).

    Returns:
        A formatted summary string.
    """
    if not text or len(text.strip()) < 50:
        return "Please provide more text to summarize (at least 50 characters)."

    # ── Try Groq AI first ──────────────────────────────────────────────────────
    try:
        from flask import current_app
        from groq import Groq

        api_key = current_app.config.get("GROQ_API_KEY")
        if api_key:
            client = Groq(api_key=api_key)
            completion = client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[
                    {
                        "role": "system",
                        "content": (
                            "You are a study assistant. Summarize the following study notes "
                            "into 4-5 clear bullet points. Use emojis for each bullet. "
                            "Be concise and educational."
                        )
                    },
                    {"role": "user", "content": text}
                ],
                max_tokens=400,
            )
            return "📋 **AI Summary:**\n\n" + completion.choices[0].message.content
    except Exception as e:
        print(f"Groq summarizer error: {e}")

    # ── Offline fallback: extractive summarization ─────────────────────────────
    # Split into sentences (handles . ! ?)
    sentences = re.split(r'(?<=[.!?])\s+', text.strip())
    sentences = [s.strip() for s in sentences if len(s.strip()) > 10]

    if len(sentences) <= num_sentences:
        return "📋 **Summary:**\n\n" + "\n".join(f"• {s}" for s in sentences)

    # Tokenize all words (lowercase, letters only)
    all_words = re.findall(r'[a-zA-Z]+', text.lower())
    content_words = [w for w in all_words if w not in STOPWORDS]
    freq = Counter(content_words)

    def score_sentence(sentence):
        words = re.findall(r'[a-zA-Z]+', sentence.lower())
        return sum(freq.get(w, 0) for w in words if w not in STOPWORDS)

    scored = sorted(sentences, key=score_sentence, reverse=True)
    top_sentences = scored[:num_sentences]
    top_sentences_ordered = [s for s in sentences if s in top_sentences]

    bullet_points = "\n".join(f"• {s}" for s in top_sentences_ordered)
    word_count  = len(text.split())
    reduced_pct = round((1 - num_sentences / len(sentences)) * 100)

    return (
        f"📋 **AI Summary** ({word_count} words -> {num_sentences} key points, "
        f"~{reduced_pct}% shorter):\n\n{bullet_points}"
    )

