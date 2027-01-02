#!/usr/bin/env python3
"""Build the static Decision Debrief blog from blog/_src/.

GitHub Pages serves the generated HTML. After adding or editing a post, run:

    python3 scripts/build-blog.py
"""

from __future__ import annotations

import html
import json
import re
import sys
from datetime import datetime, timezone
from email.utils import format_datetime
from pathlib import Path
from xml.sax.saxutils import escape as xml_escape

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "blog" / "_src"
POSTS_SRC = SRC / "posts"
BLOG = ROOT / "blog"
SITE = "https://decision-debrief.com"
AUTHOR = "Brian Evichin, VA-Accredited Claims Agent"
CATEGORIES = {"VA News", "Claim Tips", "State Benefits"}
SITEMAP = ROOT / "sitemap.xml"
NEWSLETTER = SRC / "newsletter.html"

GTAG = """<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-T0DM4V2ENC"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'G-T0DM4V2ENC');
</script>"""

HEAD_COMMON = """<meta charset="utf-8">
{gtag}
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{description}">
<link rel="canonical" href="{canonical}">
<link rel="alternate" type="application/rss+xml" title="Decision Debrief Blog" href="{site}/blog/feed.xml">
<meta property="og:type" content="{og_type}">
<meta property="og:site_name" content="Decision Debrief">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{description}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{site}/assets/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Decision Debrief: your VA decision letter, finally in plain English">
{article_meta}<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{description}">
<meta name="twitter:image" content="{site}/assets/og-image.png">
<meta name="apple-itunes-app" content="app-id=6844838412">
<meta name="theme-color" content="#0a1322">
<link rel="icon" href="/assets/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/tools.css">
<link rel="stylesheet" href="/assets/guides.css">
<link rel="stylesheet" href="/assets/blog.css">
<link rel="stylesheet" href="/assets/newsletter.css">
<script type="application/ld+json">{jsonld}</script>
<link rel="stylesheet" href="/assets/menu.css">
<script src="/assets/menu.js" defer></script>
<script src="/assets/js/analytics.js" defer></script>
<script src="/assets/js/newsletter.js" defer></script>"""

HEADER = """<header class="topbar" data-menu-host><div class="wrap"><a class="brand" href="/"><img src="/assets/logo.png" alt="Decision Debrief"></a><div class="menu-actions"><a class="toplink" href="/blog/">All posts</a></div></div></header>"""

FOOTER = """<footer><div class="wrap"><img src="/assets/logo.png" alt="Decision Debrief"><div class="foot-links"><a href="/">Home</a><a href="/get">Get the app</a><a href="/blog/">Blog</a><a href="/guides/">Guides</a><a href="/veteran-benefits/">State benefits</a><a href="/va-ratings/">VA ratings</a><a href="/tools/">Free tools</a><a href="/cheat-sheet/">Cheat sheet</a><a href="/how-to.html">How-to videos</a><a href="/paid-features.html">Paid features</a><a href="/privacy.html">Privacy</a><a href="/support.html">Support</a><a href="/delete-account.html">Delete account</a></div><div class="disc"><strong>Built with input from a VA-accredited claims agent.</strong><br>General information only, not representation or legal advice.<br>Not affiliated with or endorsed by the VA.</div></div></footer>"""

APP_CTA = """<div class="app-cta"><span class="kicker">Decision Debrief app</span><h2 style="margin-top:12px">Need a VA letter explained?</h2><p class="lede">Upload your VA decision letter and see what was granted, what was denied, and why, in plain English, with your appeal deadline and review options. Decision Debrief is free to download with free tools built in and optional paid features.</p>
      <div class="store-badges">
        <a class="store-apple" href="https://apps.apple.com/us/app/decision-debrief/id6844838412"><img src="/assets/download-on-the-app-store.svg" width="120" height="40" alt="Download on the App Store"></a>
        <a class="store-google" href="https://play.google.com/store/apps/details?id=com.veteranadvocacygroup.decisiondebrief"><img src="/assets/get-it-on-google-play.png" width="134" height="40" alt="Get it on Google Play"></a>
      </div>
      <p class="cta-note"><a href="https://decision-debrief.com/get">Get the app</a> · <a href="/tools/">Browse the free tools</a></p>
</div>"""

TOOL_CHIPS = """<div class="chips"><a href="/tools/state-benefits.html">State benefits finder</a><a href="/tools/payday-calendar.html">VA payday calendar</a><a href="/tools/smc-dependent-rates.html">SMC and dependent pay</a><a href="/tools/va-forms.html">Common VA forms</a><a href="/tools/tdiu-checker.html">TDIU checker</a><a href="/tools/back-pay.html">VA back pay calculator</a><a href="/tools/appeal-deadline.html">Appeal deadline calculator</a><a href="/tools/">All free tools</a></div>"""


def die(msg: str) -> None:
    print(f"build-blog.py: {msg}", file=sys.stderr)
    raise SystemExit(1)


def attr(value: str) -> str:
    return html.escape(value, quote=True)


def load_posts() -> list[dict]:
    posts = []
    for meta_path in sorted(POSTS_SRC.glob("*.json")):
        if meta_path.name.startswith("_"):
            continue
        body_path = meta_path.with_suffix(".html")
        if not body_path.exists():
            die(f"missing body for {meta_path.name}")
        meta = json.loads(meta_path.read_text(encoding="utf-8"))
        required = [
            "slug",
            "title",
            "seoTitle",
            "description",
            "excerpt",
            "datePublished",
            "dateModified",
            "category",
        ]
        for key in required:
            if not meta.get(key):
                die(f"{meta_path.name} is missing {key}")
        if meta["category"] not in CATEGORIES:
            die(f"{meta_path.name} has unknown category {meta['category']!r}")
        if meta["slug"] != meta_path.stem:
            die(f"{meta_path.name} slug must match the file name")
        if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", meta["slug"]):
            die(f"{meta_path.name} slug must be lowercase hyphenated")
        meta["author"] = meta.get("author") or AUTHOR
        meta["body"] = body_path.read_text(encoding="utf-8").strip() + "\n"
        meta["url"] = f"{SITE}/blog/{meta['slug']}/"
        posts.append(meta)
    posts.sort(key=lambda p: (p["datePublished"], p["slug"]), reverse=True)
    titles = [p["title"] for p in posts]
    if len(titles) != len(set(titles)):
        die("post titles must be unique")
    descriptions = [p["description"] for p in posts]
    if len(descriptions) != len(set(descriptions)):
        die("post meta descriptions must be unique")
    return posts


def pretty_date(iso: str) -> str:
    dt = datetime.strptime(iso, "%Y-%m-%d")
    return f"{dt.strftime('%B')} {dt.day}, {dt.year}"


def rfc822(iso: str) -> str:
    dt = datetime.strptime(iso, "%Y-%m-%d").replace(tzinfo=timezone.utc)
    return format_datetime(dt)


def newsletter_block() -> str:
    raw = NEWSLETTER.read_text(encoding="utf-8") if NEWSLETTER.exists() else ""
    stripped = re.sub(r"<!--.*?-->", "", raw, flags=re.S).strip()
    empty = "true" if not stripped else "false"
    return (
        f'<section class="sec newsletter-slot" data-empty="{empty}" '
        f'aria-label="Newsletter signup">\n<div class="wrap narrow">\n'
        f"{stripped}\n</div></section>"
    )


def page(title: str, description: str, canonical: str, og_type: str, jsonld: dict | list, body: str, article_meta: str = "") -> str:
    head = HEAD_COMMON.format(
        gtag=GTAG,
        title=attr(title),
        description=attr(description),
        canonical=attr(canonical),
        site=SITE,
        og_type=og_type,
        article_meta=article_meta,
        jsonld=json.dumps(jsonld, ensure_ascii=False, separators=(",", ":")),
    )
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
{head}
</head>
<body>
<div class="glow"></div>
{HEADER}
<main>
{body}
</main>
{FOOTER}
</body>
</html>
"""


def build_index(posts: list[dict]) -> str:
    cards = []
    for post in posts:
        cards.append(
            f'<a class="card card-link" href="/blog/{html.escape(post["slug"])}/">'
            f'<div class="meta"><span class="blog-tag">{html.escape(post["category"])}</span>'
            f'<time class="blog-date" datetime="{html.escape(post["datePublished"])}">{html.escape(pretty_date(post["datePublished"]))}</time></div>'
            f'<h3>{html.escape(post["title"])}</h3>'
            f'<p>{html.escape(post["excerpt"])}</p>'
            f'<span class="go">Read the post &rarr;</span></a>'
        )
    listing = "\n".join(cards) if cards else "<p class=\"lede\">No posts yet.</p>"
    jsonld = [
        {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "name": "VA News and Veteran Updates | Decision Debrief",
            "description": "Timely, plain-English posts on VA news, claim tips, and state benefits for veterans.",
            "url": f"{SITE}/blog/",
            "isPartOf": {"@type": "WebSite", "name": "Decision Debrief", "url": f"{SITE}/"},
            "hasPart": [
                {"@type": "Article", "headline": p["title"], "url": p["url"], "datePublished": p["datePublished"]}
                for p in posts
            ],
        },
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Home", "item": f"{SITE}/"},
                {"@type": "ListItem", "position": 2, "name": "Blog", "item": f"{SITE}/blog/"},
            ],
        },
    ]
    body = f"""<section class="page-hero"><div class="wrap narrow"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / Blog</nav><span class="kicker">Veteran updates</span><h1>VA news, in <span class="accent">plain English</span></h1><p class="lede">Timely posts on VA news, claim tips, and state benefits. Written for veterans, with official sources linked.</p><p class="byline">{html.escape(AUTHOR)}</p><p class="feed-link"><a href="/blog/feed.xml">RSS feed</a></p></div></section>
<section class="sec"><div class="wrap narrow"><div class="blog-list cards">{listing}</div></div></section>
<section class="sec"><div class="wrap narrow">{APP_CTA}</div></section>
<section class="sec alt"><div class="wrap narrow"><h3 style="font-size:20px">Free tools that go with these posts</h3>{TOOL_CHIPS}</div></section>
{newsletter_block()}"""
    return page(
        "VA News and Veteran Updates | Decision Debrief",
        "Timely, plain-English posts on VA news, claim tips, and state benefits for veterans.",
        f"{SITE}/blog/",
        "website",
        jsonld,
        body,
    )


def related_html(posts: list[dict], current: dict) -> str:
    others = [p for p in posts if p["slug"] != current["slug"]][:2]
    if not others:
        return ""
    cards = []
    for post in others:
        cards.append(
            f'<a class="card card-link" href="/blog/{html.escape(post["slug"])}/">'
            f'<div class="meta"><span class="blog-tag">{html.escape(post["category"])}</span></div>'
            f'<h3>{html.escape(post["title"])}</h3>'
            f'<p>{html.escape(post["excerpt"])}</p>'
            f'<span class="go">Read the post &rarr;</span></a>'
        )
    return (
        '<section class="sec"><div class="wrap narrow"><h2>Related posts</h2>'
        f'<div class="related cards two">{"".join(cards)}</div></div></section>'
    )


def build_post(posts: list[dict], post: dict) -> str:
    article_meta = (
        f'<meta property="article:published_time" content="{attr(post["datePublished"])}">\n'
        f'<meta property="article:modified_time" content="{attr(post["dateModified"])}">\n'
        f'<meta property="article:author" content="{attr(post["author"])}">\n'
        f'<meta property="article:section" content="{attr(post["category"])}">\n'
    )
    jsonld = [
        {
            "@context": "https://schema.org",
            "@type": "Article",
            "headline": post["title"],
            "description": post["description"],
            "url": post["url"],
            "mainEntityOfPage": post["url"],
            "image": f"{SITE}/assets/og-image.png",
            "datePublished": post["datePublished"],
            "dateModified": post["dateModified"],
            "inLanguage": "en-US",
            "author": {
                "@type": "Person",
                "name": "Brian Evichin",
                "jobTitle": "VA-Accredited Claims Agent",
            },
            "publisher": {
                "@type": "Organization",
                "@id": f"{SITE}/#organization",
                "name": "Veteran Advocacy Group LLC",
                "logo": {"@type": "ImageObject", "url": f"{SITE}/assets/logo.png"},
            },
        },
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Home", "item": f"{SITE}/"},
                {"@type": "ListItem", "position": 2, "name": "Blog", "item": f"{SITE}/blog/"},
                {"@type": "ListItem", "position": 3, "name": post["title"], "item": post["url"]},
            ],
        },
    ]
    body = f"""<section class="page-hero"><div class="wrap narrow"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/blog/">Blog</a> / {html.escape(post["title"])}</nav><span class="kicker">{html.escape(post["category"])}</span><h1>{html.escape(post["title"])}</h1><p class="lede">{html.escape(post["excerpt"])}</p><div class="post-meta"><span class="blog-tag">{html.escape(post["category"])}</span><time class="blog-date" datetime="{html.escape(post["datePublished"])}">{html.escape(pretty_date(post["datePublished"]))}</time></div><p class="byline">{html.escape(post["author"])}</p></div></section>
<section class="sec"><div class="wrap narrow guide">
{post["body"]}<div class="callout disclaimer-box"><b>Educational only.</b> This post is general information, not legal advice, representation, or a VA decision. Confirm details on the official pages linked above.</div>
</div></section>
<section class="sec"><div class="wrap narrow">{APP_CTA}</div></section>
<section class="sec alt"><div class="wrap narrow"><h3 style="font-size:20px">Free tools that go with this post</h3>{TOOL_CHIPS}</div></section>
{related_html(posts, post)}
{newsletter_block()}"""
    return page(post["seoTitle"], post["description"], post["url"], "article", jsonld, body, article_meta)


def build_feed(posts: list[dict]) -> str:
    items = []
    for post in posts:
        items.append(
            "    <item>\n"
            f"      <title>{xml_escape(post['title'])}</title>\n"
            f"      <link>{xml_escape(post['url'])}</link>\n"
            f"      <guid isPermaLink=\"true\">{xml_escape(post['url'])}</guid>\n"
            f"      <pubDate>{rfc822(post['datePublished'])}</pubDate>\n"
            f"      <category>{xml_escape(post['category'])}</category>\n"
            f"      <dc:creator>{xml_escape(post['author'])}</dc:creator>\n"
            f"      <description>{xml_escape(post['excerpt'])}</description>\n"
            "    </item>"
        )
    last = rfc822(posts[0]["datePublished"]) if posts else format_datetime(datetime.now(timezone.utc))
    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">\n'
        "  <channel>\n"
        "    <title>Decision Debrief Blog</title>\n"
        f"    <link>{SITE}/blog/</link>\n"
        "    <description>Timely, plain-English posts on VA news, claim tips, and state benefits for veterans.</description>\n"
        "    <language>en-us</language>\n"
        f"    <lastBuildDate>{last}</lastBuildDate>\n"
        f'    <atom:link href="{SITE}/blog/feed.xml" rel="self" type="application/rss+xml"/>\n'
        + "\n".join(items)
        + "\n  </channel>\n</rss>\n"
    )


def update_sitemap(posts: list[dict]) -> None:
    text = SITEMAP.read_text(encoding="utf-8")
    text = re.sub(
        r"\n  <url><loc>https://decision-debrief.com/blog/[^<]*</loc>(?:<lastmod>[^<]*</lastmod>)?</url>",
        "",
        text,
    )
    entries = [f'  <url><loc>{SITE}/blog/</loc><lastmod>{posts[0]["dateModified"] if posts else "2027-01-01"}</lastmod></url>']
    for post in posts:
        entries.append(
            f'  <url><loc>{post["url"]}</loc><lastmod>{post["dateModified"]}</lastmod></url>'
        )
    block = "\n".join(entries) + "\n"
    if "</urlset>" not in text:
        die("sitemap.xml is missing </urlset>")
    text = text.replace("</urlset>", block + "</urlset>")
    SITEMAP.write_text(text, encoding="utf-8")


def word_count(body: str) -> int:
    text = re.sub(r"<h2 id=\"sources\">.*", "", body, flags=re.S)
    text = re.sub(r"<[^>]+>", " ", text)
    return len(re.findall(r"[A-Za-z0-9’'$%.-]+", text))


def main() -> None:
    posts = load_posts()
    BLOG.mkdir(exist_ok=True)
    (BLOG / "index.html").write_text(build_index(posts), encoding="utf-8")
    keep = {p["slug"] for p in posts}
    for child in BLOG.iterdir():
        if child.is_dir() and child.name not in keep and child.name != "_src":
            for leftover in child.glob("*"):
                leftover.unlink()
            child.rmdir()
    for post in posts:
        out_dir = BLOG / post["slug"]
        out_dir.mkdir(exist_ok=True)
        (out_dir / "index.html").write_text(build_post(posts, post), encoding="utf-8")
        count = word_count(post["body"])
        print(f"{post['slug']}: {count} words before sources")
    (BLOG / "feed.xml").write_text(build_feed(posts), encoding="utf-8")
    update_sitemap(posts)
    print(f"built {len(posts)} post(s)")


if __name__ == "__main__":
    main()
