# dsxa0 (Jekyll blog)

A GitHub Pages blog where each entry is a **card that points to an article published on another platform** (Medium, Substack, GitHub, and so on). Nothing is written inside the site.

## Add an entry

1. Create a file in `_posts/` named `YYYY-MM-DD-short-english-title.md` (the date must not be in the future).
2. Copy the front matter from `_drafts/new-post-template.md` and fill it in. The file needs only front matter, no body text.
3. Put the cover image in `assets/img/` (or use a full `https://` image URL).
4. Commit and push. The card, the entry page, the tag links and the search appear within about a minute.

| Key | Meaning |
|---|---|
| `title` | Card and page title |
| `topic` | Category (sidebar and filter) |
| `platform` | Where the original article lives |
| `external_url` | Link to the original article |
| `image` | Cover, optional (a default cover is used if missing) |
| `tags` | List of tags. Use the same spelling and case across entries so related entries match |
| `summary` | Short text on the card |

## How it behaves

- **Cards** show cover, platform, date, title, summary and tag chips. The newest entry is shown large.
- **Tags** are links. Clicking one filters the blog page (`/?tag=Name`).
- **Search icon** in the header (or press `/`) searches titles, summaries, platforms and tags, and lists every tag with its count.
- **You may also like** appears on an entry page when other entries share at least one tag. Entries with more shared tags come first, up to three.
- **`direct_cards`** in `_config.yml`: `false` (default) opens the entry page first; `true` makes cards open the original article directly in a new tab (the "You may also like" section is then not reachable from cards).

## Edit the site

- `_config.yml`: site title, description, GitHub username
- `index.html`: home page
- `about.md`, `contact.md`: those pages
- `assets/style.css`: colors and fonts (variables at the top)
- `_includes/`: header, footer, card and search modal

## Preview locally (optional)

Install Ruby, then `bundle install` and `bundle exec jekyll serve`, and open http://localhost:4000.
Without it, push and view the result at https://dsxa0.github.io.

Visitors can switch the look from the palette icon in the header. Each theme (blue, red, green, violet, amber) is a palette plus its own background image: `assets/img/bg-<name>.jpg`. Tokens and theme blocks are in `assets/style.css`; to add a theme, add an image, a `:root[data-theme="name"]` block, a button in `_includes/header.html`, and the name in the regex in `_layouts/default.html` and the `metas` map in `assets/app.js`.
