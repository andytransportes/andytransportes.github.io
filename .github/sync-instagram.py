"""Build the static Instagram gallery using the account's private token."""
import json
import os
import re
import sys
from pathlib import Path
from urllib.error import URLError
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen


def photo_entry(post):
    media_type = post.get("media_type")
    if media_type not in {"IMAGE", "CAROUSEL_ALBUM", "VIDEO"}:
        return None

    source = post.get("thumbnail_url" if media_type == "VIDEO" else "media_url", "")
    permalink = (post.get("permalink") or "").split("?", 1)[0]
    if urlsplit(source).scheme != "https" or not re.fullmatch(
        r"https://(?:www\.)?instagram\.com/(?:p|reel)/[\w-]+/?", permalink
    ):
        return None

    caption = " ".join((post.get("caption") or "").split())
    if len(caption) > 240:
        caption = caption[:237].rstrip() + "…"
    return {
        "src": source,
        "alt": "Capa de um vídeo da Andy Transportes" if media_type == "VIDEO" else "Foto publicada pela Andy Transportes",
        "caption": caption,
        "instagramUrl": permalink,
    }


def fetch_gallery(token):
    query = urlencode({
        "fields": "caption,media_type,media_url,thumbnail_url,permalink",
        "limit": 50,
    })
    request = Request(
        "https://graph.instagram.com/me/media?" + query,
        headers={"Authorization": "Bearer " + token},
    )
    with urlopen(request, timeout=25) as response:
        result = json.load(response)
    if not isinstance(result.get("data"), list):
        raise ValueError("Resposta sem lista de publicações")
    entries = [entry for post in result["data"] if (entry := photo_entry(post))]
    return entries[:20]


def main():
    output = Path(sys.argv[1])
    token = os.environ.get("INSTAGRAM_ACCESS_TOKEN", "").strip()
    if not token:
        print("Instagram ainda sem token. A galeria editorial será usada.")
        return

    try:
        entries = fetch_gallery(token)
    except (URLError, TimeoutError, ValueError, OSError):
        print("Falha ao consultar o Instagram. Verifique o token e a permissão instagram_business_basic.", file=sys.stderr)
        raise SystemExit(1) from None

    output.write_text(json.dumps(entries, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Publicações do Instagram processadas: {len(entries)}")


if __name__ == "__main__":
    main()
