"""Build the two lists on the home page: the human side (left) and the artificial side (right).

Each side is a list of writing and research, newest first. Which side a post belongs to is chosen
by hand below; anything not listed stays off the home page (its essay page still exists).

Run from the repo root:  python3 blog/_build/home.py
"""
import datetime
import html
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent

# Chosen by Stefan, December 2026. Order here does not matter: each list is sorted newest first.
LEFT = [  # human minds
    "weird-apartment-lobby-near-london", "i-analysed-58406-portraits-to-see", "the-renaissance-did-not-take-place",
    "the-future-of-psychology-w-dario", "theres-something-alive-down-there", "hyper-hypotheticals-in-psychological",
    "desire-as-a-responsibility", "ghoststoriesjpg", "you-best-start-believing-in-ghost", "on-groups-and-individuals",
    "everythings-going-exactly-as-expected", "who-burned-down-the-shoreditch-cereal", "an-actually-good-psychology-reading",
    "if-its-on-tv-its-a-tv-show", "priced-in-the-collapse-of-conscientiousness", "love-island-uk-s12-e47-is-a-totally",
    "priced-in-self-sabotage-edition", "romance-often-occurs-at-unsolved", "cultural-moloch", "on-violence-and-orderliness",
    "why-did-slavoj-zizek-write-copy-for", "someone-else-was-in-the-room-where", "the-semiotics-of-spiking-someones",
    "your-dichotomy-between-real-and-fake", "how-to-learn-about-people-in-art", "she-said-i-want-something-that-i",
    "culture-is-a-system", "inertia-with-a-capital-i", "the-for-you-everything", "youre-even-more-on-your-own-from",
    "what-corecore-was-actually-about", "why-making-up-for-lost-time-is-hard",
]
RIGHT = [  # artificial minds
    "models-speaking-neuralese-probably", "a-natural-development-cannot-be-halted", "dangerously_skip_permissionsjpg",
    "synthetic-men-cant-jump", "please-stop-using-that-mit-cognitive", "how-to-move-two-goalposts-at-the",
    "ai-agents-have-a-trust-value-complexity", "priced-in-replication-and-replicants", "the-things-you-dont-want-to-know",
    "zucks-friendship-numbers-dont-add", "theres-a-reasonable-chance-that-youre", "what-is-the-white-lotus-for",
    "agi-isnt-for-happy-people", "the-status-quo-is-dead-long-live",
]


def world_of(slug):
    """Which side a post belongs to, for the essay builder: 'natural', 'artificial' or None."""
    return "artificial" if slug in RIGHT else "natural" if slug in LEFT else None


def cover(url, width=480):
    """Ask the Substack CDN for a sensibly sized cover."""
    return re.sub(r"(\$s_![^!]+!,)", rf"\1w_{width},c_limit,", url or "", count=1)


def item(p, files):
    date = datetime.datetime.fromisoformat(p["post_date"].replace("Z", "+00:00")).strftime("%-d %b %Y")
    if p.get("type") == "podcast":
        date = f"Conversation · {date}"
    img = cover(p.get("cover_image"))
    sub = p.get("subtitle") or ""
    return (
        f'      <li><a class="entry" href="/blog/{files.get(p["slug"], p["slug"])}.html">'
        + (f'<span class="entry-img"><img loading="lazy" src="{html.escape(img)}" alt=""></span>' if img else '<span class="entry-img"></span>')
        + f'<span class="entry-body"><span class="label">{date}</span>'
        f'<span class="entry-title">{html.escape(p["title"])}</span>'
        + (f'<span class="entry-sub">{html.escape(sub)}</span>' if sub else "")
        + "</span></a></li>"
    )


def main():
    archive = json.loads((ROOT / "blog/_build/archive.json").read_text())
    files = json.loads((ROOT / "blog/_build/posts.json").read_text())["files"]
    by_slug = {p["slug"]: p for p in archive}
    missing = sorted(set(LEFT + RIGHT) - set(by_slug))
    if missing:
        raise SystemExit(f"Unknown slugs: {missing}")
    out = []
    for world, slugs in (("natural", LEFT), ("artificial", RIGHT)):
        posts = sorted((by_slug[s] for s in slugs), key=lambda p: p["post_date"], reverse=True)
        out.append(f'    <ol class="feed" data-in="{world}">\n' + "\n".join(item(p, files) for p in posts) + "\n    </ol>")
    page = ROOT / "index.html"
    doc = page.read_text()
    doc, count = re.subn(r"(<!--BELIEFS:START-->\n).*?(<!--BELIEFS:END-->)",
                         lambda m: m.group(1) + "\n".join(out) + "\n" + m.group(2), doc, flags=re.S)
    if count != 1:
        raise SystemExit("list markers not found in index.html")
    page.write_text(doc)
    print(f"left {len(LEFT)}, right {len(RIGHT)}; {len(archive) - len(set(LEFT + RIGHT))} posts off the home page")


if __name__ == "__main__":
    main()
