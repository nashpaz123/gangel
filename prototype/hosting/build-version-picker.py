"""Generate navigable entry pages from the retained releases on Lightsail."""
import os
from pathlib import Path
import re
from tempfile import NamedTemporaryFile

BASE = Path("/srv/guardian-angel-demo")
VERSION = re.compile(r"v[0-9]+\.[0-9]+\.[0-9]+")


def version_key(release):
    return tuple(map(int, release.name[1:].split(".")))


def build_picker(releases):
    for release in releases:
        links = []
        for candidate in releases:
            current = ' aria-current="page"' if candidate == release else ""
            version = candidate.name
            links.append(f'<a href="/versions/{version}/"{current}>{version}</a>')
        picker = (
            '<nav class="version-picker" aria-label="גרסת ההדגמה">'
            '<span>גרסת ההדגמה</span><div dir="ltr">' + "".join(links) + "</div></nav>"
        )
        original = (release / "index.html").read_text(encoding="utf-8")
        if "</head>" not in original or "<body>" not in original:
            raise ValueError(f"Unsupported HTML layout in {release.name}")
        overlay = original.replace(
            "</head>", '<link rel="stylesheet" href="/version-picker.css">\n</head>', 1
        ).replace("<body>", "<body>\n" + picker, 1)
        output = release / "demo.html"
        with NamedTemporaryFile(dir=release, encoding="utf-8", mode="w", delete=False) as temp:
            temp.write(overlay)
            os.fchmod(temp.fileno(), 0o644)
        os.replace(temp.name, output)


if __name__ == "__main__":
    retained = (
        release for release in (BASE / "releases").iterdir()
        if VERSION.fullmatch(release.name) and release.is_dir()
        and all((release / asset).is_file() for asset in ("index.html", "app.js", "style.css"))
    )
    build_picker(sorted(retained, key=version_key, reverse=True))
