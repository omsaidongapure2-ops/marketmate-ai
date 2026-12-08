import json
import os
import urllib.error
import urllib.request


def generate(prompt, fallback):
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        return fallback, True

    model = os.environ.get("GEMINI_MODEL", "gemini-2.0-flash").strip()
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    payload = json.dumps({
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.8, "responseMimeType": "application/json"},
    }).encode("utf-8")
    request = urllib.request.Request(
        url, data=payload, headers={"Content-Type": "application/json"}, method="POST"
    )
    try:
        with urllib.request.urlopen(request, timeout=25) as response:
            result = json.loads(response.read().decode("utf-8"))
        text = result["candidates"][0]["content"]["parts"][0]["text"]
        return json.loads(text), False
    except (urllib.error.URLError, TimeoutError, ValueError, KeyError, IndexError) as error:
        raise RuntimeError("The AI provider could not generate a response. Please try again.") from error
