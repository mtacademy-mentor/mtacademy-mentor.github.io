# Online Mentorship Program 🚀

The official website for the **Online Mentorship Program**, powered by **MT Software Solutions & Academy** and led by **Eng. Mohamed Tamer**.

[![Status: Active](https://img.shields.io/badge/status-active-brightgreen)](https://mtacademy-mentor.github.io/)
[![Languages: Arabic and English](https://img.shields.io/badge/languages-Arabic%20%7C%20English-blue)](#features)
[![License: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-orange)](LICENSE)

[View the live website](https://mtacademy-mentor.github.io/)

## Overview

This responsive, bilingual website introduces the mentorship program, its services and plans, the mentor's background, and testimonials from previous mentees. Visitors can explore the program in Arabic or English and contact the mentor directly through WhatsApp.

## Features

- Arabic (RTL) and English (LTR) content with a persistent language preference
- Responsive layouts for desktop, tablet, and mobile screens
- Mentorship services and subscription-plan comparisons
- Mentee testimonials, achievements, and program statistics
- Animated content reveals and interactive testimonial sliders
- Direct booking and contact links through WhatsApp
- Links to the mentor's courses, profiles, and community channels

## Program at a Glance

- **160+** mentees
- **14+** countries reached
- **21,707+** Udemy students worldwide and [750 Udemy reviews](https://www.udemy.com/user/mohamed-tamer-15/#ratings)
- **8+** years of software engineering experience

## Preview

The checked-in HTML, CSS and JavaScript run directly on GitHub Pages. There is no deployment build or runtime package installation. From the repository root, run the following command and open [the local homepage](http://127.0.0.1:8000/).

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

## Where to make changes

| File | Responsibility |
| --- | --- |
| `index.html` | Homepage, plan features, booking links, static gallery blocks and image viewer |
| `faq.html` and `terms.html` | Native FAQ disclosures, Terms contents and numbered sections |
| `assets/css/style.css` | Palette, typography, layouts, navigation, promotion, homepage components and viewer |
| `assets/css/faq.css`, `terms.css`, `responsive.css` | Page-specific rules followed by shared responsive controls, reading styles and motion preferences |
| `assets/css/fonts.css` and `assets/fonts/` | Local Cairo and Playfair Display variable fonts and Font Awesome Free 6.5.1 icon subsets with licenses |
| `assets/js/bootstrap.js` | First-paint language direction and immutable campaign configuration |
| `assets/js/main.js` | Site initialization, localization, booking messages, campaign state, navigation, FAQ, counters and motion |
| `assets/js/galleries.js` | Carousel navigation, visible ranges, enlarged view, zoom and Elsewedy autoplay |
| `assets/images/` | Originals, optimized previews, payment assets and paired gallery directories |
| `robots.txt` and `sitemap.xml` | Public crawl rules and canonical page list |

### Content, language and campaigns

Keep both `.lang-ar` and `.lang-en` spans. Use `data-label-ar/en` for accessible labels, `data-alt-ar/en` for image descriptions, and `data-ar/en` for titles and metadata. The Arabic version is the static default. The language switch writes only the preferred language to local storage. Keep each plan name in its own `.plan-name` heading so the inquiry message matches the card.

For a new campaign, update the dates with an explicit Cairo time offset, discount, ID, session key, recipient and translations in `bootstrap.js`. The start is inclusive and the end is exclusive. Keep all three static banners and popups, the plans callout and accessible descriptions in sync. Test before, during and after the window with a browser test clock. Check dismissal in the same tab, fresh sessions and blocked storage. Check WhatsApp links without sending messages.

### Insert a gallery image

Use Node.js 22.12+ for the maintenance command. Reading existing files requires only Node. Preview and insertion use Sharp, which can live outside the repository. The example below uses a POSIX shell and the two one-based positions for the December addition. For another image change the path, positions and descriptions. Pass `-` for a gallery to skip it.

```sh
npm install --prefix "$HOME/.local/share/mentor-tools" sharp@0.35.5
export NODE_PATH="$HOME/.local/share/mentor-tools/node_modules"
node tools/gallery.cjs check
node tools/gallery.cjs preview assets/images/Achievements/55.png 3 13 \
  'متدربة بتشارك خبر قبولها في وظيفة جديدة' 'A mentee shares news of a job offer'
```

After reviewing the proposed positions, run the same command with `insert` in place of `preview`. The utility fits artwork to a dark 4∶5 canvas, generates 640 × 800 and 960 × 1200 WebP files, preserves previous file bytes and rewrites only the marked HTML blocks. Each URL carries a content revision. Reinserting a known source at the same position is a no-op. Inspect the dark padding and text readability for each design. Keep raw screenshots out of the published tree and confirm permission to share them.

The command prints a temporary backup directory. Before further edits, copy its `old/` files back to their original relative paths to roll back. Compare `new/` with `old/` and remove only new trailing WebP files created by that run. Never remove an unrelated untracked file. Run both checks again.

### Verification

```sh
node tools/gallery.cjs check
python3 tools/check_site.py
git diff --check
git status --short --untracked-files=all
```

Check Arabic and English from 320px to desktop, both keyboard and touch, including the last carousel page, image zoom, FAQ open state, Terms links and reduced motion. Verify all image pairs and the mobile menu before publication. Keep full-size ranking reports as the links behind their previews. Marketing figures represent program totals independent of the number of displayed examples.

### Hosting

The site loads local assets and applies a same-origin resource policy and referrer policy on all three pages. Check browser console output when adding assets. Verify **Enforce HTTPS** in the GitHub Pages settings and inspect actual response headers after deployment. Framing restrictions via CSP `frame-ancestors`, HSTS and other HTTP-only protections require a host that sends them. The static HTML cannot establish these headers.

## License

Licensed under the [Apache License 2.0](LICENSE).

<p align="center">
  Made by <a href="https://github.com/mtacademy-mentor">MT Software Solutions &amp; Academy</a>
</p>
