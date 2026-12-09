"""Generate the public sitemap from the pages included in the Pages artifact."""
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import quote
from xml.etree import ElementTree as ET


SITE_URL = "https://andytransportes.github.io/"
SITEMAP_NS = "http://www.sitemaps.org/schemas/sitemap/0.9"


class PageMetadata(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonical = []
        self.noindex = False

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if tag == "link" and "canonical" in (attrs.get("rel") or "").lower().split():
            self.canonical.append(attrs.get("href"))
        if tag == "meta" and (attrs.get("name") or "").lower() in {"robots", "googlebot"}:
            directives = (attrs.get("content") or "").lower().replace(",", " ").split()
            self.noindex |= "noindex" in directives or "none" in directives


def build_sitemap(directory):
    ET.register_namespace("", SITEMAP_NS)
    root = ET.Element(f"{{{SITEMAP_NS}}}urlset")
    for file in sorted(directory.rglob("index.html")):
        relative = file.relative_to(directory)
        url = SITE_URL + "/".join(quote(part) for part in relative.parts[:-1])
        if len(relative.parts) > 1:
            url += "/"
        metadata = PageMetadata()
        metadata.feed(file.read_text(encoding="utf-8"))
        if metadata.noindex:
            continue
        if metadata.canonical != [url]:
            raise ValueError(f"URL canônica ausente ou inesperada em {relative}: {metadata.canonical}")
        item = ET.SubElement(root, f"{{{SITEMAP_NS}}}url")
        ET.SubElement(item, f"{{{SITEMAP_NS}}}loc").text = url

    tree = ET.ElementTree(root)
    ET.indent(tree)
    tree.write(directory / "sitemap.xml", encoding="utf-8", xml_declaration=True)


if __name__ == "__main__":
    build_sitemap(Path(sys.argv[1]))
