# Implementation brief for the MT Academy mentorship website

Act as the senior front-end engineer, product designer and QA owner for `mtacademy-mentor.github.io`. Work in the actual repository. Execute the phases below, implement the changes, run the checks and deliver a reviewable local diff. A written audit alone is incomplete.

**The first deliverable is an exact gallery update.** Insert the supplied artwork at **Achievement 3** and **Review 13**, counting from 1. Preserve every existing image and its relative order. Then improve the experience across the homepage, FAQ and Terms in Arabic and English.

**The design goal** is for a prospective mentee to understand what Mohamed Tamer offers, see credible evidence of outcomes, compare four plans and reach the correct WhatsApp conversation from a phone. Make every design decision serve one of those steps or improve reading, accessibility or trust.

## Working agreement

- Read the repository instructions, `README.md`, `.gitignore` and current Git status first. Protect unrelated work, including untracked and ignored files. Do not reset, clean, force-add originals, commit, push, publish or change hosting settings.
- Keep the existing static GitHub Pages deployment, plain HTML, CSS and vanilla JavaScript. Preserve public URLs, anchors, Arabic by default, English preference, and the ability to serve the checked-in site without a build. Keep development tooling separate from site delivery.
- Retain the real mentor portrait, logos, testimonials, rankings, contact destinations, business figures, plan features, payment instructions, campaign dates and legal wording. Flag inconsistencies for the owner. Never invent prices, endorsements, claims, translations of private chats or new offers.
- Track each phase with a checklist. Record the files changed, checks run and remaining risks before moving on. Resolve routine implementation choices yourself. If an asset is missing, explain exactly what is missing and continue independent work.

## Phase 0 — Inspect the baseline

- [ ] Inspect `index.html`, `faq.html`, `terms.html`, `assets/css/style.css` and `assets/js/main.js`. Map shared navigation, language initialization, promotions, dialogs, sliders, counters, FAQ controls and booking links. Identify any dependencies on CSS classes, element order or hard-coded counts.
- [ ] Run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root or use an equivalent local server. Capture comparable screenshots and initial network, layout and console results in both languages. Store evidence outside the published site.
- [ ] Reproduce the observations below in a real browser. They were measured locally in Chromium with reduced motion, the December 2026 campaign active and its popup already dismissed. Use a test clock without editing the production dates. Also check a fresh session and an inactive campaign.

| Starting observation | Verification after the change |
| --- | --- |
| At 320 CSS pixels the homepage document measured 340 pixels wide in both languages. | Find the overflowing elements, including the About and credentials layout. Fix their sizing and wrapping. Only intentional scroll regions may scroll horizontally. |
| At 390 × 844 in Arabic the offer and navigation occupied about 321 pixels before scrolling. | Keep the offer legible and compact. The user can see the value proposition and the main plan action without a large stack of promotional elements. |
| At 1440 × 900 in English the hero buttons began around y = 866. | Rebalance typography, spacing and portrait composition so the main action is fully visible at this size. |
| In English the Lite Plan link still prepared an Arabic message. | Inspect all four plan URLs and the general inquiry URL after switching languages. The decoded message matches the language and selected plan. |
| On desktop, pressing End showed the final three reviews while the status announced only item 97 of 99. | Announce the actual visible range when multiple slides are visible and the individual position on mobile. |

## Phase 1 — Insert the artwork without losing any images

### 1.1 Identify the source and protect the baseline

- [ ] Check both `assets/images/Achievements/55.png` and `assets/images/reviews/55.png` directly on disk. At inspection the first was untracked and the second was ignored by Git. A fresh clone may contain neither. The two local copies were identical, 4375 × 3919 pixels, with SHA-256 `5849b26f801ffd31398792afe999389136f2a9fb9578e992075fbe84692730d5`.
- [ ] One verified copy is sufficient for both galleries. If neither is present, request the original PNG from the owner. If the inputs differ, verify the artwork before using it. Leave source files untouched and outside the published change set. Never substitute the existing `55.webp`.
- [ ] Inventory the four production directories. Record each file's gallery, width, numeric position, dimensions, path and SHA-256 in a temporary manifest outside the repository. Confirm both sizes have the same index sets. Sort numerically.
- [ ] Check for a prior run or partial insertion. If the new artwork is already placed correctly, verify it and skip the shift. If the baseline differs, reconcile it against Git and the working tree before moving files. Never overwrite newer work to force the expected totals.

### 1.2 Apply this exact mapping to both widths

| Gallery under `assets/images/` | Unchanged | New artwork | Move existing items | Final sequence per directory |
| --- | --- | --- | --- | --- |
| `Achievements-640/` and `Achievements-960/` | 1–2 | `3.webp` | 3 → 4, 4 → 5, 5 → 6 | 1–6 |
| `reviews-640/` and `reviews-960/` | 1–12 | `13.webp` | Each old index from 13 through 99 moves to its old index + 1 | 1–100 |

- [ ] Use a temporary staging directory to assemble and validate the full result before applying it. Copy the old WebP bytes unchanged from the baseline. If using in-place moves, work from the highest index down and check every destination. Keep a recoverable copy until verification passes.
- [ ] Produce one **640 × 800** and one **960 × 1200** WebP directly from the original. Scale proportionally to fit, center on a 4∶5 canvas, and fill the space above and below with the matching dark background sampled from the artwork. Compare with the current first achievement. Preserve all logos, messages and edge text. Avoid cropping, stretching, redrawing or retyping any part of the graphic.
- [ ] Tune compression for readable Arabic text and inspect both outputs at actual display size. Remove unnecessary metadata. Reuse each encoded file for both galleries so the two copies of a given size match byte for byte.
- [ ] Update the static markup in `index.html` so the DOM order, filenames, `src`, both `srcset` candidates, dimensions, `sizes`, lazy loading, accessible labels and localized positions agree. Recalculate `sizes` from the actual layout. Preserve exact filename case. Leave the three Elsewedy internship images and their order intact.
- [ ] Provide a concise, accurate Arabic and English description of the new achievement without repeating private names or chat details. Check that `updateLocalizedAttributes()` preserves meaningful per-image descriptions after switching languages. Keep slide position separate from the description.
- [ ] Account for returning visitors with previously cached numbered URLs. Use a small deterministic revision on affected image references if needed, consistently across `src` and `srcset`. Never generate a new cache key on every page load.

### 1.3 Prove the mapping before redesigning the galleries

- [ ] Compare every old hash with its expected destination. For this baseline, **28 files stay at their old paths, 180 old files move, and 4 new WebP files are added**. All 208 original files must be accounted for across 212 final files. Check that old Review 55 is now 56 and old Review 99 is now 100.
- [ ] Verify exactly 6 achievement slides and 100 review slides, with no missing numbers, repeated positions, broken paths or mismatched sizes. Compare the two new positions visually in the browser. Check neighboring slides 2–4 and 12–14 and both final slides.
- [ ] Keep the existing “160+ Mentorship Program Reviews” marketing figure separate from the 100 images currently displayed. Do not derive program statistics from gallery length.

## Phase 2 — Establish a maintainable structure

- [ ] Preserve working behavior with smoke tests before moving code. Keep each refactor independently reviewable. Avoid unrelated formatting changes, new front-end frameworks or a mandatory build pipeline.
- [ ] Consolidate the repeated early language and motion bootstrap into a small shared local script loaded before first paint. Preserve `preferredLanguage`, validate `ar` and `en`, and handle blocked storage. Keep essential content visible if scripts fail.
- [ ] Separate localization, navigation, promotions, dialog focus, carousels, FAQ and motion into focused initializers with explicit inputs. Keep a single startup path. Initialize only features present on each page. Avoid duplicate listeners, timers and globals. Choose plain scripts compatible with the documented preview workflow.
- [ ] Replace carousel identity checks based on presentation classes such as `.center-slider` with explicit gallery identifiers. Derive lengths from the rendered slides. Keep one implementation with clearly scoped options for reviews, achievements and the looping Elsewedy gallery.
- [ ] Add a lightweight local gallery maintenance command with a dry run and a read-only check. Use the numbered directories as the source of order. Validate paired widths, gaps, duplicates, image dimensions, markup and path case. Preserve per-image descriptions during moves. If generating markup, update only marked blocks, check in the static HTML, and prove a second run produces no diff.
- [ ] Organize CSS into design tokens, base rules, layout, reusable components, page-specific rules, responsive states and motion preferences. Consolidate competing overrides after checking computed styles. Use logical properties for direction-aware spacing. Keep explicitly LTR elements, such as numbers and gallery tracks, intentional.
- [ ] Keep campaign configuration and WhatsApp message generation consistent across all pages. Add checks for shared markup and promotion copy that can drift. Avoid fetching essential content at runtime just to remove duplication.

## Phase 3 — Improve visual direction and the booking journey

### Visual system

- [ ] Build on the current identity. Use warm off-white for reading surfaces, ink for strong headings, deep green for the primary action, and gold for small emphasis and verified milestones. Check foreground and background combinations. Keep the mentor's portrait and real student outcomes as the main visual evidence.
- [ ] Establish a responsive type scale and spacing system. Tune Cairo for Arabic and use Playfair Display selectively for English display text. Keep Arabic letter spacing natural. Test long English headings, Arabic line height, mixed-language phrases, percentages and numerals. Use deliberate wrapping and avoid isolated words on narrow screens.
- [ ] Give sections a consistent content width, alignment, vertical rhythm and heading hierarchy. Define shared button, text-link, card, badge, menu and dialog styles with hover, focus, active, disabled and pressed states where appropriate. Reduce competing shadows, badges, decorative borders and repeated motion.

### Homepage

1. **Navigation and offer.** Keep the brand, language switch, menu and booking action easy to identify. Use a compact offer strip on small screens with a clear discount and deadline. Keep the countdown and dismissal behavior accessible without covering the hero. Account for changing header height when jumping to sections. Ensure the popup, mobile menu and any image viewer cannot compete for keyboard focus.
2. **Hero.** Present a clear one-to-one mentorship promise, a short supporting statement, a primary link to `#plans` and a quieter link to `#about`. Use real anchors for core navigation. Pair the copy with the existing portrait. Group reach, experience and student statistics into a concise row or grid. Reduce the visual weight of the flag collection. Check mobile reading order and desktop balance with the campaign both visible and hidden.
3. **Credibility and services.** Improve scanning of the mentor biography, credentials, Favikon reports, services and country coverage. Keep evidence legible at full size. Add a clear way to jump to student outcomes from the decision path. Give Reviews and Achievements distinct headings and stable section IDs. Preserve existing URLs and external article links.
4. **Plan comparison.** Present Lite, Standard, Pro and Premium in a consistent order. Make the existing 1, 2, 4 and 8 monthly sessions, 90-minute duration, differentiating benefits and Pro best-seller indicator easy to compare. Align actions on wide screens. Use readable stacked layouts on phones. Keep the single-session option visible. Do not imply an unpublished price.
5. **Booking.** Group payment options, booking instructions and help links in the order a visitor needs them. Keep the recipient unchanged. Localize each prefilled WhatsApp message, encode it once, and preserve the exact plan name. Verify the resulting URL without sending a message or initiating a payment.
6. **Galleries.** Make screenshot text readable. Allow opening a larger view using the 960-pixel asset, with a usable link fallback. Provide obvious close and previous/next actions, keyboard support and focus restoration. Keep touch scrolling smooth and arrows clear of artwork. Show a compact localized position or range instead of 100 dots. At the end of a three-card view, announce “98–100 of 100”. Avoid live-region noise during automatic changes.
7. **Footer and social links.** Prioritize contact, FAQ and Terms. Group secondary destinations, give icon-only links accessible names and keep floating controls clear of text and page actions.

### FAQ and Terms

- [ ] Keep all 20 FAQ entries, native disclosure behavior, expand/collapse-all controls and open state during language changes. Make questions easy to scan and answers comfortable to read. Keep the next booking step accessible.
- [ ] Preserve the full wording and order of all 15 Terms sections. Improve reading width, numbered hierarchy and spacing. Provide section navigation when useful. Keep headings visible below the sticky header after anchor jumps.
- [ ] Bring all three pages into the same visual system. Correct the homepage title typo “Powerd”, provide appropriate bilingual titles and descriptions, and check canonical and social metadata against the existing site URLs. Preserve accurate static defaults for visitors and crawlers.

## Phase 4 — Accessibility, bilingual behavior and motion

- [ ] Target WCAG 2.2 AA across both languages. Check normal text contrast of at least 4.5∶1, large text at least 3∶1 and meaningful control boundaries at least 3∶1 where required. Aim for 44 × 44 CSS pixel touch targets on primary controls. Verify with automated and manual checks. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- [ ] Provide a working skip link on every page, a single descriptive H1, logical headings and landmarks, visible focus and native links/buttons. Keep visual order and keyboard order aligned. Never require a hover or swipe to reach content.
- [ ] Switch the document language and direction, titles, visible labels, alternate text, accessible names, menu state, slide status and inquiry messages together. Use natural Egyptian Arabic consistent with the current site. Preserve intentional brand names. Isolate bidirectional text where needed.
- [ ] Exercise Tab, Shift+Tab, Enter, Space, Escape, arrows, Home and End where relevant. Keep keyboard focus within an active modal, ensure the background is inactive, and restore focus when closed. Prevent the sticky header from hiding focused controls.
- [ ] Respect reduced motion for smooth scrolling, reveals, counters, reminders and autoplay. Offer an accessible pause/resume control for rotating content. Keep Reviews and Achievements user-controlled. Preserve the Elsewedy gallery's three images, dots and normal looping behavior.
- [ ] Test at 200% zoom, narrow reflow, blocked web fonts and disabled JavaScript. Keep core content, plan links, contact information, FAQ answers and Terms reachable. Avoid using page-wide overflow hiding to mask layout defects.

## Phase 5 — Harden the static site

- [ ] Review only this project's source, configuration and local browser behavior. Inventory executable code, styles, fonts, third-party requests, URL construction, storage and external destinations. Distinguish confirmed problems from hardening opportunities. Record evidence, impact, fix and verification for each finding.
- [ ] Keep DOM updates safe. Prefer text nodes and explicit attributes. Restrict dynamic destinations to intended protocols and hosts, validate configuration and stored values, and avoid untrusted HTML insertion, string execution and inline event handlers. Keep `noopener noreferrer` on new-tab links. Flag ambiguous short links for owner review without guessing replacements.
- [ ] Inventory Google Fonts and Font Awesome 6.5.1 on cdnjs. Prefer local licensed assets when practical, retaining license notices. For immutable cross-origin resources that remain, verify the real bytes and CORS support before using Subresource Integrity and `crossorigin="anonymous"`. Test the fallback if icons or fonts fail. [W3C Subresource Integrity](https://www.w3.org/TR/sri/)
- [ ] Derive a Content Security Policy from observed requests on all three pages. Start with same-origin defaults, restrict scripts to trusted local code, block object embedding, restrict base URLs and form submissions, and list only the stylesheet, font and image sources actually needed. Avoid broad wildcards and unsafe script exceptions. Test promotion height updates, motion, localization and galleries with the policy enabled.
- [ ] Use an early supported CSP meta policy when appropriate for static delivery. Keep header-only controls such as `frame-ancestors` and report-only CSP out of meta tags. Document any protection that needs hosting support separately. Do not claim it is active without evidence from a response header. [W3C CSP delivery rules](https://www.w3.org/TR/CSP3/#meta-element)
- [ ] Set an appropriate referrer policy, check resource references for mixed content and document how to verify HTTPS enforcement in Pages. Keep production configuration unchanged. [GitHub Pages HTTPS guidance](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https)
- [ ] Keep local and session storage limited to necessary preferences and campaign state. Exclude secrets, raw PNGs, temporary files, reports and personal chat transcripts from the public diff. Review the new image for unintended private details and flag concerns without changing the screenshot's meaning. Never upload testimonials to third-party testing tools.

## Phase 6 — Measure performance and resilience

- [ ] Compare cold-load requests, transferred bytes, layout shifts and the largest visible content element before and after under matching conditions. Measure the homepage and both supporting pages. Record device profile, language, promotion state and tool versions.
- [ ] Reserve image space, keep the actual above-the-fold hero image discoverable, and defer offscreen media. Verify `currentSrc` on normal and high-density displays. Avoid eager downloads of the full gallery or both widths for every image. Let the larger viewer load on demand.
- [ ] Review oversized flag assets, full-resolution ranking reports, font weights and icon payloads. Use lighter previews where beneficial and preserve access to the original detailed reports. Check the results visually before keeping optimizations.
- [ ] Avoid redundant layout reads during scrolling and resizing. Stop unused timers and observers when sections leave view or a campaign ends. Check the experience under slow connections and failed external font requests.
- [ ] Run three comparable mobile Lighthouse passes when available and report medians and raw metrics. Investigate regressions. Separate lab observations from real-user data. Never invent scores or claim accessibility conformance based only on an automated report.

## Phase 7 — Verify, document and hand over

Run the following acceptance checks on the final working tree. Use browser automation for repeatable behavior and inspect representative screenshots yourself.

| Area | Required evidence |
| --- | --- |
| Responsive layout | All three pages in Arabic and English at 320, 390, 768, 1024 and 1440 CSS pixels. Check 480/481, 768/769 and 1100/1101 around current breakpoints. Verify no page overflow, clipped content, obscured focus or overlay collisions. |
| Browser coverage | Exercise the main journey in Chromium, WebKit and Firefox where installed. Include mobile touch emulation. State precisely which environments were tested. |
| Galleries | Run the manifest comparison and markup checker. Decode both widths for all 106 positions. Test swipe, arrows, keyboard, enlarged view, first and last positions, language switching and resizing. Confirm the Elsewedy carousel remains independent. |
| Booking and navigation | Follow the hero to plans. Inspect the four plan messages, single-session note and general inquiry link. Check the booking section, mobile menu, language persistence, cross-page anchors, FAQ controls and Terms links. Do not submit anything externally. |
| Promotion | Use a test clock immediately before, at and after the configured boundaries of `2026-12-01T00:00:00+02:00` and `2027-01-01T00:00:00+02:00`. Check the 35% offer, countdown, first visit, dismissal, same-session navigation, expiration while open and blocked storage. No stale offer or reserved gap after expiration. |
| Quality and security | Check duplicate IDs, broken local links and fragments, missing or mis-cased assets, unexpected console errors, CSP violations, metadata, focus behavior and accessibility findings. Confirm the documented local preview still works. |
| Reproducibility | Run the gallery check twice, verify no second insertion or unrelated edits, and inspect `git diff --check`, `git diff --stat` and `git status --short --untracked-files=all`. Include required new files in the handoff and exclude raw sources. |

Update `README.md` with the actual project structure, including `terms.html`, preview steps, component ownership, bilingual content changes, campaign configuration, future gallery insertion and validation commands. Document any development-only dependencies and a safe rollback using the saved mapping.

### Final response to the owner

Provide a concise report in Arabic with these items.

1. Confirm Achievement 3 and Review 13 with the final counts, image dimensions and exact preservation results. Include evidence for the old and new neighboring positions.
2. Show matched before/after screenshots of the mobile and desktop hero, plan comparison, new gallery entries, FAQ and Terms, covering both languages.
3. Summarize UX changes, architecture decisions and the exact files changed. Give the command for adding the next artwork safely.
4. Report verified security improvements separately from hosting recommendations. Include measured performance changes, test commands, pass/fail results and remaining limitations.
5. State any missing inputs, unverified checks or owner decisions. Leave the work local and ready for review. Mark the task complete only after the required placement and preservation checks pass.
