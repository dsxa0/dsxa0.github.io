# Blue Team Notes (Jekyll)

A Jekyll blog for GitHub Pages. Push to a repo named `<username>.github.io` and GitHub builds it for you.

## Add a post

1. Create a file in `_posts/` named `YYYY-MM-DD-your-title.md` (the date must not be in the future).
2. Copy the front matter and layout from `_drafts/new-post-template.md`.
3. Commit and push. The post appears in about a minute, with its card, category count and page generated automatically.

URL becomes `/posts/your-title/`.

### Front matter

| Key | Meaning |
|---|---|
| `title` | Post title |
| `topic` | One category (DFIR, Network Analysis, Projects, or a new one) |
| `tags` | List of tags, also searched by the blog search |
| `summary` | Text shown on the post card |
| `image` | Cover image path, optional (falls back to `assets/img/default.svg`) |

### Writing

- Images: `![Alt text](/assets/img/shot.png "Caption shown under it")` (click to zoom)
- Links: `[text](https://example.com)` (external links open in a new tab)
- Code: fenced blocks with three backticks get a Copy button
- Highlight box: `<div class="tldr" markdown="1">**TL;DR:** ...</div>`

## Edit the site

- `_config.yml`: site title, description, your GitHub username
- `index.html`: home page text and sections
- `about.md`, `contact.md`: those pages
- `assets/style.css`: colors and fonts (variables at the top)
- `_includes/header.html`, `footer.html`: menu and footer

## Preview locally (optional)

Install Ruby, then `bundle install` and `bundle exec jekyll serve`, and open http://localhost:4000.
Without it, push and view the result at https://<username>.github.io.

Note: brand navy `#01072a` comes from the style guide; the other colors and fonts are placeholders.
