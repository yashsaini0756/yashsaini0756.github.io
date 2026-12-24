import sys

KEYWORDS = {
    "web": ("website", "html", "css", "browser"),
    "android": ("android", "kotlin", "mobile", "phone"),
    "ai": ("ai", "model", "agent", "prompt"),
}

def classify(text: str) -> str:
    words = set(text.lower().split())
    scores = {name: len(words.intersection(keys))
              for name, keys in KEYWORDS.items()}
    best = max(scores, key=scores.get)
    return best if scores[best] else "unknown"

if __name__ == "__main__":
    print(classify(" ".join(sys.argv[1:]) or "ai agent"))
