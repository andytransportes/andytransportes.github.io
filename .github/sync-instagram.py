"""Build the static Instagram gallery using the account's private token."""
import json
import os
import re
import sys
from pathlib import Path
from urllib.error import URLError
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen


GRAPH_API = "https://graph.facebook.com/v27.0"


def gallery_entry(post):
    media_type = post.get("media_type")
    if media_type not in {"IMAGE", "CAROUSEL_ALBUM", "VIDEO"}:
        return None

    is_video = media_type == "VIDEO" or post.get("media_product_type") == "REELS"
    source = post.get("thumbnail_url" if is_video else "media_url") or ""
    video_url = (post.get("media_url") or "") if is_video else ""
    permalink = (post.get("permalink") or "").split("?", 1)[0]
    if not re.fullmatch(r"https://(?:www\.)?instagram\.com/(?:p|reel)/[\w-]+/?", permalink):
        return None

    entry = {
        "type": "video" if is_video else "photo",
        "alt": "Vídeo publicado pela Andy Transportes" if is_video else "Foto publicada pela Andy Transportes",
        "instagramUrl": permalink,
    }
    if urlsplit(source).scheme == "https":
        entry["src"] = source
    if urlsplit(video_url).scheme == "https":
        entry["videoUrl"] = video_url
    return entry


def graph_get(token, path, params):
    request = Request(
        f"{GRAPH_API}/{path}?{urlencode(params)}",
        headers={"Authorization": "Bearer " + token},
    )
    with urlopen(request, timeout=25) as response:
        return json.load(response)


def fetch_gallery(token, expected_username, account_id=""):
    if account_id and not re.fullmatch(r"[0-9]+", account_id):
        raise ValueError("INSTAGRAM_ACCOUNT_ID precisa ser o ID numérico do Instagram.")

    if account_id:
        account = graph_get(token, account_id, {"fields": "id,username"})
        accounts = [account]
    else:
        assigned = graph_get(token, "me/assigned_instagram_accounts", {"fields": "id,username"})
        accounts = assigned.get("data", [])
    account = next((
        item for item in accounts
        if (item.get("username") or "").casefold() == expected_username.casefold()
    ), {})
    instagram_id = str(account.get("id", ""))
    if not re.fullmatch(r"[0-9]+", instagram_id):
        raise ValueError("O token não deu acesso ao perfil de Instagram configurado no site.")

    result = graph_get(token, f"{instagram_id}/media", {
        "fields": "media_type,media_product_type,media_url,thumbnail_url,permalink",
        "limit": 50,
    })
    if not isinstance(result.get("data"), list):
        raise ValueError("Resposta sem lista de publicações")
    posts = result["data"]
    entries = [entry for post in posts if (entry := gallery_entry(post))]
    print(f"Publicações retornadas pela Meta: {len(posts)} | Fora do formato da galeria: {len(posts) - len(entries)}")
    photos = [entry for entry in entries if entry["type"] == "photo"]
    videos = [entry for entry in entries if entry["type"] == "video"]
    return photos[:20] + videos[:20]


def main():
    output = Path(sys.argv[1])
    token = os.environ.get("INSTAGRAM_ACCESS_TOKEN", "").strip()
    if not token:
        print("Instagram ainda sem token. A galeria editorial será usada.")
        return

    try:
        config = (output.parent.parent / "assets/config.js").read_text(encoding="utf-8")
        profile = re.search(r"""\binstagram\s*:\s*["']https://www\.instagram\.com/([\w.]+)/?["']""", config)
        if not profile:
            raise ValueError("Preencha a URL pública do perfil em assets/config.js.")
        account_id = os.environ.get("INSTAGRAM_ACCOUNT_ID", "").strip()
        entries = fetch_gallery(token, profile[1], account_id)
    except ValueError as error:
        print(f"Falha ao montar a galeria do Instagram: {error}", file=sys.stderr)
        raise SystemExit(1) from None
    except (URLError, TimeoutError, OSError):
        print("Falha ao consultar o Instagram. Verifique o token do Login Unificado e a permissão instagram_basic.", file=sys.stderr)
        raise SystemExit(1) from None

    output.write_text(json.dumps(entries, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Publicações do Instagram processadas: {len(entries)}")


if __name__ == "__main__":
    main()
