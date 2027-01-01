# Adding a blog post

This site is static HTML on GitHub Pages (`.nojekyll`). Posts are generated from files in `blog/_src/`.

## Fastest path

1. Copy `blog/_src/posts/_template.json` to `blog/_src/posts/your-slug.json`.
2. Copy `blog/_src/posts/_template.html` to `blog/_src/posts/your-slug.html`.
3. Fill in the JSON fields. Keep `slug` unique, lowercase, and hyphenated. `category` must be one of: `VA News`, `Claim Tips`, `State Benefits`.
4. Write the post body in the HTML file. Use `<h2>`, `<p>`, `<ul>`, and links. Do not wrap it in `<html>` or `<body>`.
5. From the repo root, run:

```bash
python3 scripts/build-blog.py
```

That rebuilds:

- `/blog/` (newest first)
- each post at `/blog/<slug>/`
- `/blog/feed.xml`
- the blog URLs in `sitemap.xml`

6. Open `/blog/` and the new post locally, then commit the source files **and** the generated HTML, feed, and sitemap.

## Rules for copy

- Point readers to `https://decision-debrief.com/get` and to the free tools.
- Decision Debrief is “free to download with free tools built in and optional paid features.” Do not call it a free app.
- Cite official sources. Leave out anything you cannot confirm. Do not present a proposed rule as law.
- Keep the educational / not-legal-advice note.

## Newsletter slot

`blog/_src/newsletter.html` is included at the end of every post. If `main` later adds a newsletter signup block, paste that block into the slot and rebuild.
