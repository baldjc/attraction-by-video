# Speaking Page — Replit build brief

**Route:** `attractionbyvideo.com/speaking` · single long-scroll page, anchor nav
**Reference build:** `handoff/speaking-page-static.html` — a working static render of the approved design. Paste it into Replit and rebuild it as a component; every colour, size, and spacing value is already inline and correct.

---

## 1. What to give Replit Agent

1. `handoff/speaking-page-static.html` (the design, as HTML)
2. This file (the rules and the wiring)
3. `handoff/globals.css` — already in the repo; do **not** introduce new colour or font values

**Prompt to paste:**

> Build a new public route `/speaking` from the attached `speaking-page-static.html`. Keep the markup and inline styles exactly as-is — this is an approved design, not a starting point. Split it into section components, wire the booking form to GHL per the spec below, and make it responsive per the breakpoints already in the file's `<style>` block. Do not substitute fonts, colours, or copy.

---

## 2. Page structure (background rhythm — do not reorder)

| # | Section | Background |
|---|---|---|
| — | Sticky top nav | Canvas, blurred |
| 1 | Hero | Canvas `#FAFAF8` |
| 2 | Stat row + positioning line | Warm grey `#F5F4F0` |
| 3 | Video — "Watch Jared teach" | Dark `#1A1A1A` |
| 4 | Signature talks (01–04) | Canvas |
| 5 | Why planners book Jared | Warm grey |
| 6 | About Jared | Canvas |
| 7 | Speaker kit downloads | Dark |
| 8 | FAQ | Canvas |
| 9 | Booking form | Dark |
| — | Sticky bottom CTA bar | Dark, `position:fixed` |

---

## 3. Brand rules the build must not break

- Fonts: **Cabinet Grotesk** 700/800/900 (display only) + **Satoshi** 400/500/700 (body/UI), **Geist Mono** for the placeholder captions only. Self-host via `next/font/local` per `handoff/REPLIT_HANDOFF.md` — don't ship the CDN link to production.
- **Exactly one azure `#3DC3FF` word per headline.** Never two, never a phrase.
- Crimson `#FF0033` appears **only** on the talk index numbers 01–04.
- All CTA buttons and the eyebrow pill are pills (`border-radius:9999px`). The **form submit button is 8px radius**, not a pill. Cards and inputs are 8px.
- Sentence-case headlines. `UPPERCASE TRACKED` only on eyebrows and stat labels.
- No emoji anywhere on this page (emoji are member-platform only).

---

## 4. Assets still needed (placeholders in the file)

| Slot | Where | Spec |
|---|---|---|
| Studio photo — Jared on camera | Hero, 4:5 | Premium studio setup, camera and lights visible in frame. Print-res, horizontal + vertical crops. |
| Studio photo — candid | About, 4:5 | On-camera or behind-the-scenes. |
| 90-second planner video | Section 3, 16:9 | Bunny Stream, library **712748**. Ungated, no autoplay, no YouTube embed. Caption stays: "90 seconds: what your audience walks away with." |
| Speaker kit PDFs ×3 | Section 7 | Bios (50/100/250), emcee intro script, AV & tech rider. Direct file links, **no email gate**. |

Replace each striped placeholder `<div>` with the real `<img>`/`<iframe>`/`<a href>`; keep the surrounding wrapper styles.

---

## 5. Booking form wiring

Nine fields, in order: Name\*, Email\*, Organization / event name\*, Event date, Location + format (select), Audience, Engagement type (select), Budget range (select, optional), Tell us about your event (textarea).

- POST into **GHL** with a `speaking-inquiry` tag → internal notification + nurture sequence.
- On success, swap the form for the **thank-you state** — it's in the HTML file as a commented block at the bottom. It contains a placeholder for the **GHL discovery-call calendar embed**; drop the real embed in.
- Fallback line under the form: `speaking@attractionbyvideo.com` — **this mailbox needs to be created before launch.**
- Never publish fees on the page. The budget dropdown is the only money question.

---

## 6. SEO / tech

- Title: `Jared Chamberlain | YouTube Client-Attraction Keynote Speaker`
- Meta description is already in the file's `<head>`.
- Target terms: *YouTube marketing speaker*, *real estate marketing speaker*, *video marketing keynote speaker*. The FAQ block is the SEO surface — keep it as real text, not an accordion that hides content from crawlers (or use an accordion with content in the DOM).
- Schema.org `Person` markup on the About section — cheap, worth adding.
- Alt text on every photo. Compress hero + about images. Mobile-first.
- One video embed on the page. Lazy-load it.

---

## 7. Locked numbers — one version everywhere

- **$4,486,808** GCI generated from YouTube since 2021
- **210** leads from one video, in two days
- **36** warm appointments in January 2026
- **Weekly since June 2020** — this exact phrasing, never "242 weeks"
- **16 years on camera** · **25-person** team · **more than $4.4M** in commission income (prose)

Scoreboard is always deals / leads / GCI — never views or subscribers. No member real names in public copy.

---

## 8. Deferred to v2

- Organizer testimonials (collect 3–5 first — organizer-first, comparative or rehire language)
- "As seen at" logo bar (needs usage permissions)
- Speaker one-sheet PDF and headshot ZIP
