# Smartup Learning website (Smartup-Ad-web)

A modern, animated rebuild of **smartuplearning.in**, the Smartup Learning website of Smart Up (Kochi). It is a separate website from the main Smart Up site and portal (repository `smartup-redesign`).

**Live:** https://aaronsebast.github.io/Smartup-Ad-web/ (GitHub Pages, from the `main` branch)

## What is in it

- **19 pages:** Home, Our Story, Results, Courses, Smartup App, Centres & contact, Find your program (free demo), Founders, Faculty, Life @ Smartup, YouTube classes, Testimonials, Alumni, Teach with Smartup (careers), Ask Smartup, Blog, Smartup Quest, Community, Privacy.
- **Real content** from smartuplearning.in: 148 photos and result posters, 6 student and parent videos, the YouTube classes, all descriptions, 4 blog articles, 9 centres with phone numbers and map links, social and app-store links.
- **Site search** (the magnifier, *Ctrl K* or */*): pages, programs, centres, teachers, questions, videos, articles and jobs. A result opens the page at that exact teacher, video or question.
- **Request progress:** after sending a form, a line at the top of every page shows the request moving (received, with the team, called, answered) as the team works on it in the portal. In this demo that works between tabs of the same browser.
- **Motion:** pages fade into each other, headings rise word by word, counters, a scroll-drawn timeline, result posters in motion, a lightbox and video player (swipe and keyboard), and the owl whose eyes follow the pointer. *Reduce motion* turns it off.

## The one connection: enquiries go to Marketing

The **free demo** form and the **Ask Smartup** form send each enquiry to the Smart Up portal's marketing inbox. Smart Up AI scores it and shares real customers with the marketing team. **Job applications** (Teach with Smartup) go to the admins instead.

How it works in this demo: both sites are served from `aaronsebast.github.io`, so the form writes to the browser's shared enquiry inbox (`localStorage` key `su-leads-inbox`) and the portal picks it up. To see it, open the portal on the same device and sign in as `marketing1` / `marketing1`.

**In production** (for example smartuplearning.in and the portal on a different domain) the forms must post to the portal's server endpoint instead. The single place to change is `sendLead()` in `js/learning.js`.

## Editing

The pages are generated. Change `data/content.json` (results, faculty, timeline, life, videos, alumni), `data/blog.json` or the copy in `tools/build.py`, then run:

```bash
python3 tools/build.py
```

## Files

| Path | What |
|------|------|
| `*.html` | The 19 generated pages |
| `css/learning.css`, `js/learning.js` | Styles and all interactions |
| `media/` | Photos (`img/`), videos (`video/`), app screens (`app/`), brand files |
| `js/search-index.js` | What the search can find (generated) |
| `data/` | Content used by the generator |
| `tools/build.py` | Page generator |
| `assets/` | GSAP, ScrollTrigger, the animated owl logo |

Demo content only; no real student records or passwords are stored here.
