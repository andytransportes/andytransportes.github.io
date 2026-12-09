"""Publish the approved feed posts, skipping captions already on the account."""
import json
import os
import re
import sys
import time
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

GRAPH = "https://graph.facebook.com/v27.0"
IMAGE_BASE = "https://andytransportes.github.io/assets/imagens/instagram-feed/"
USERNAME = "andytransportesoficial"


class MetaError(RuntimeError):
    def __init__(self, status, details):
        self.code = details.get("code")
        self.subcode = details.get("error_subcode")
        super().__init__(f"Meta respondeu HTTP {status} (código {self.code}, subcódigo {self.subcode}).")


def graph(path, params, token, *, post=False):
    query = urlencode(params)
    url = f"{GRAPH}/{path}"
    request = Request(
        url if post else f"{url}?{query}",
        data=query.encode() if post else None,
        headers={"Authorization": f"Bearer {token}"},
    )
    try:
        with urlopen(request, timeout=40) as response:
            return json.load(response)
    except HTTPError as error:
        details = json.load(error).get("error", {})
        raise MetaError(error.code, details) from None


def existing_captions(account_id, token):
    cursor = None
    captions = set()
    while True:
        params = {"fields": "caption", "limit": 100}
        if cursor:
            params["after"] = cursor
        result = graph(f"{account_id}/media", params, token)
        captions.update((item.get("caption") or "").strip() for item in result["data"])
        paging = result.get("paging", {})
        if not paging.get("next"):
            return captions
        cursor = paging["cursors"]["after"]


def publish_container(account_id, container_id, token):
    for _ in range(15):
        status = graph(container_id, {"fields": "status_code"}, token)["status_code"]
        if status == "FINISHED":
            try:
                return graph(f"{account_id}/media_publish", {
                    "creation_id": container_id,
                }, token, post=True)
            except MetaError as error:
                if (error.code, error.subcode) != (9007, 2207027):
                    raise
        elif status != "IN_PROGRESS":
            raise RuntimeError(f"Estado inesperado do contêiner da Meta: {status}.")
        time.sleep(4)
    raise RuntimeError("A Meta ainda não disponibilizou a imagem para publicação.")


def main():
    token = os.environ["INSTAGRAM_ACCESS_TOKEN"].strip()
    if not token:
        raise RuntimeError("O segredo do Instagram está vazio.")
    accounts = graph("me/assigned_instagram_accounts", {"fields": "id,username"}, token)
    matches = [row for row in accounts["data"] if row.get("username") == USERNAME]
    if len(matches) != 1 or not re.fullmatch(r"\d+", str(matches[0]["id"])):
        raise RuntimeError("A conta da Andy Transportes não foi encontrada.")
    account_id = matches[0]["id"]

    posts = json.loads(Path(".github/instagram-feed.json").read_text(encoding="utf-8"))
    existing = existing_captions(account_id, token)
    pending = [row for row in posts if row["caption"].strip() not in existing]
    print(f"@{USERNAME}: {len(pending)} pendentes de {len(posts)}", flush=True)

    for row in pending:
        url = IMAGE_BASE + row["file"]
        with urlopen(Request(url, method="HEAD"), timeout=15) as response:
            if response.headers.get_content_type() != "image/jpeg":
                raise RuntimeError(f"A imagem pública não é JPEG: {row['file']}")
    for row in pending:
        print(f"Publicando {row['file']}", flush=True)
        container = graph(f"{account_id}/media", {
            "image_url": IMAGE_BASE + row["file"],
            "caption": row["caption"],
        }, token, post=True)
        media = publish_container(account_id, container["id"], token)
        print(f"Publicado: {row['file']} | ID {media['id']}", flush=True)


if __name__ == "__main__":
    try:
        main()
    except (KeyError, OSError, RuntimeError, ValueError) as error:
        print(f"Publicação interrompida: {error}", file=sys.stderr)
        sys.exit(1)
