from urllib.parse import urlencode


def unsplash_source_url(query: str, width: int = 1200, height: int = 800) -> str:
    params = urlencode({"auto": "format", "fit": "crop", "w": width, "h": height, "q": 80})
    normalized = query.strip().replace(" ", ",") or "workspace"
    return f"https://images.unsplash.com/{normalized}?{params}"


def pexels_search_url(query: str) -> str:
    normalized = query.strip().replace(" ", "%20") or "booking"
    return f"https://www.pexels.com/search/{normalized}/"
