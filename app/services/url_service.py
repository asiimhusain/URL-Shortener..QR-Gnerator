import string
import secrets
from urllib.parse import urlparse
from app.database import get_db

ALPHABET = string.ascii_letters + string.digits

def generate_short_id(length: int = 6) -> str:
    return "".join(secrets.choice(ALPHABET) for _ in range(length))

def normalize_url(url: str) -> str:
    url = url.strip()
    if not url:
        raise ValueError("URL cannot be empty")
    
    if not (url.startswith("http://") or url.startswith("https://")):
        url = "https://" + url

    parsed = urlparse(url)
    if not parsed.netloc:
        raise ValueError("Invalid URL format")
        
    return url

def create_short_link(original_url: str, base_url: str) -> tuple[str, str]:
    normalized_url = normalize_url(original_url)
    db = get_db()
    links_coll = db["links"]

    # Generate collision-free short ID
    for _ in range(10):  # Retry up to 10 times in case of collision
        short_id = generate_short_id(6)
        if not links_coll.find_one({"shortId": short_id}):
            break
    else:
        raise RuntimeError("Failed to generate unique short ID. Please try again.")

    links_coll.insert_one({
        "originalUrl": normalized_url,
        "shortId": short_id
    })

    clean_base = base_url.rstrip("/")
    full_short_url = f"{clean_base}/{short_id}"
    return short_id, full_short_url

def extract_short_id(input_str: str) -> str:
    input_str = input_str.strip()
    if not input_str:
        return ""
    
    # If it's a URL, extract the last path segment
    if "/" in input_str:
        parsed = urlparse(input_str)
        path = parsed.path.strip("/")
        parts = [p for p in path.split("/") if p]
        return parts[-1] if parts else ""
    return input_str

def resolve_short_url(short_url_input: str) -> str | None:
    short_id = extract_short_id(short_url_input)
    if not short_id:
        return None
        
    db = get_db()
    link = db["links"].find_one({
        "$or": [
            {"shortId": short_id},
            {"short_id": short_id}
        ]
    })
    
    if link:
        url = (link.get("originalUrl") or link.get("original_url") or "").strip()
        if not url:
            return None
        if not (url.startswith("http://") or url.startswith("https://")):
            url = "https://" + url
        return url
    return None


