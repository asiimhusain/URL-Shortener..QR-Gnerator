import re
import secrets
import string
from ipaddress import ip_address
from urllib.parse import urlparse
from app.database import get_db

ALPHABET = string.ascii_letters + string.digits
DOMAIN_LABEL = re.compile(r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?", re.IGNORECASE)
INVALID_URL = "Please enter a valid HTTP or HTTPS URL"

def generate_short_id(length: int = 6) -> str:
    return "".join(secrets.choice(ALPHABET) for _ in range(length))

def normalize_url(url: str) -> str:
    url = url.strip()
    if not url or any(char.isspace() or ord(char) < 32 or char in "\\\x7f" for char in url):
        raise ValueError(INVALID_URL)
    if not re.match(r"^[a-z][a-z0-9+.-]*://", url, re.IGNORECASE):
        url = "https://" + url

    try:
        parsed = urlparse(url)
        hostname = parsed.hostname
        port = parsed.port
        if (
            parsed.scheme not in {"http", "https"} or not hostname
            or parsed.username is not None or port == 0
        ):
            raise ValueError
        try:
            ip_address(hostname)
        except ValueError:
            domain = hostname.encode("idna").decode("ascii").removesuffix(".")
            labels = domain.split(".")
            if domain.lower() != "localhost" and (
                len(domain) > 253 or len(labels) < 2 or labels[-1].isdigit()
                or not all(DOMAIN_LABEL.fullmatch(label) for label in labels)
            ):
                raise ValueError
    except (ValueError, UnicodeError):
        raise ValueError(INVALID_URL) from None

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
        try:
            return normalize_url(url)
        except ValueError:
            return None
    return None


