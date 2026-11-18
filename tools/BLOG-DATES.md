# Blog dates: automatic 12-day rhythm

All blog posts keep a 12-day gap between publish dates. The newest post (the first card on
the blog page) gets the date of the day it is committed, and every older post is dated
12 days before the one above it.

## How it works

When you **commit a new blog post** (a new `blog/<name>.html` file), the git hook
`tools/githooks/pre-commit` runs `tools/redate-blogs.js` and adds the updated files to the
same commit. It updates:

- each post: the date under the title, and `datePublished` / `dateModified` in its schema
- `blog/index.html`: every card's date and the featured banner's date
- `sitemap.xml`: `lastmod` of every post that is in the sitemap

Commits that don't add a new post (fixes, other pages) don't change any dates.

The script also prints a **WARNING** when an article mentions a month later than its new
date (for example "October 2026" in a post now dated September). Reword those sentences.

## Adding a new post

1. Create `blog/<name>.html` and put its card **at the top** of the grid in
   `blog/index.html` (and point the featured banner at it if it should be featured).
2. Commit as usual. The dates are set during the commit.

The order of the cards on the blog page decides the order of the dates.

## One-time setup on another computer

Git hooks are switched on per copy of the project. In the project folder, run once:

```
git config core.hooksPath tools/githooks
```

Node.js must be installed (the hook skips with a message if it isn't).

## Run it by hand

```
node tools/redate-blogs.js              # newest post = today
node tools/redate-blogs.js 2026-11-18   # newest post = a given date
node tools/redate-blogs.js --dry        # only show what would change
```

Skip the automatic step for one commit: `SKIP_BLOG_DATES=1 git commit ...`

The `tools/` folder is never uploaded to the live server.
