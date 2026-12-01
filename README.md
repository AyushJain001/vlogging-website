# VlogStart 🎬

A free, all-in-one website that helps beginner YouTubers start their vlogging journey.

**Live site:** https://vlogging-website-ayush.vercel.app/

## Features
- **7-step roadmap** from choosing a niche to growing and earning
- **10 articles** on planning, filming, audio, editing, thumbnails, SEO, growth and monetisation, with search, category filters and sorting
- **Creator tools:** vlog planner (autosave + download), title generator, title checker, video idea generator, upload schedule planner, upload checklist
- **Gear guide** by budget, plus a camera comparison table
- **About / FAQ**, **Contact** form with validation, custom **404** page
- Dark / light mode, mobile-friendly menu, reading progress bar, share and save buttons

## Project structure
```
index.html        Home
articles.html     Article list (search / filter / sort)
article.html      Single article (?id=...)
tools.html        Creator tools
gear.html         Gear guide
about.html        About + FAQ
contact.html      Contact form
404.html          Not found page
assets/css/style.css     All styles
assets/js/main.js        Shared header, footer, theme, newsletter
assets/js/articles.js    Article content — add new articles here
assets/js/tools.js       Tool logic
```

## Run locally
Open `index.html` in a browser, or use the VS Code **Live Server** extension.

## Deploy
Hosted on Vercel. Every push to `main` redeploys the site automatically.
