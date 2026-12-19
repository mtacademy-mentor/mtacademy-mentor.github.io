# Restore the country flags beside Mohamed Tamer’s portrait

Act as the front-end engineer and UI designer for the MT Academy mentorship website. Implement this focused homepage change, inspect it in a browser, fix any regressions and provide evidence. Work through the checklist in order. Leave the result local for review.

## Outcome

Visitors should immediately see that the mentor works with people across 14+ countries. Restore all 14 flags beside the portrait on wide screens. On phones, keep them directly attached to the portrait area in a compact strip below it. Make the entire group one link to the existing list of country names.

The portrait should still attract attention first. The flags should support the portrait, and “Compare plans” should remain the strongest action.

## Phase 1 — Confirm the starting point

- [ ] Read the repository instructions and `README.md`. Run `git status --short --untracked-files=all`. Preserve all existing edits and untracked files. The redesigned website is in the **current working tree**. A clean checkout of the older commit may lack the redesign and optimized assets.
- [ ] Verify that `index.html` contains `#home .hero-right > .photo-frame`, the mentor nameplate `.photo-badge`, the `.hero-stats` row and the lower `.countries-section .countries-track`. If you only have the legacy rectangular portrait and tall flag panel, request the redesigned working files before editing.
- [ ] For historical context, inspect `git show 4d116c1:index.html` and search for `.photo-countries` if that commit is available. Use it to understand the former placement. Keep the current arched portrait, offset green backing, gold outline, white nameplate, copy, buttons and statistics.
- [ ] Start a local server with `python3 -m http.server 8000 --bind 127.0.0.1`. Capture the current hero in Arabic and English at 1440 × 900 and 390 × 844. Record the portrait width, primary button position and any existing layout issues. Keep screenshots outside the published site.

## Phase 2 — Build one accessible component

- [ ] In `index.html`, add a single native anchor such as `<a class="hero-reach" href="#countries">` inside `.hero-right`, as a **sibling of `.photo-frame`**. The existing `.photo-frame img` rule absolutely positions and stretches every descendant image. Keep the flags outside that selector.
- [ ] Give the existing lower countries section the unique ID `countries` after checking for conflicts. Keep its 14 labeled entries, order and styling intact. Use its existing heading as the section label if helpful.
- [ ] Use the existing `.lang-ar` and `.lang-en` convention. Show a short caption such as **14+ دولة** and **14+ countries**. Wrap the Arabic count in `<bdi dir="ltr">14+</bdi>`. Append visually hidden localized text such as “عرض قائمة الدول” and “View the country list” using the existing `.sr-only` utility. Keep the visible words in the accessible link name.
- [ ] Use an understated directional cue that mirrors with the language, or a down arrow in both languages. Hide decorative marks and flag images from assistive technology with an `aria-hidden="true"` wrapper and empty `alt` values. Keep the lower list as the accessible source of country names. The hero group must add exactly one keyboard stop.
- [ ] Use static HTML and CSS. The anchor must work with JavaScript disabled. Avoid individual flag links, hover-only country names, modal dialogs, auto-scrolling strips and additional third-party libraries.

## Phase 3 — Reuse the correct artwork

Use the same 14 exact URLs as the live lower section. At inspection the files were under `assets/images/countries/preview/` in this order.

```text
egypt.webp          saudi-arabia.webp  Syria.webp          jordan.webp
yemen.webp          canada.webp        algeria.webp        kuwait.webp
lebanon.webp        morocco.webp       united-states.webp  palestine.webp
sweden.webp         mauritania.webp
```

- [ ] Preserve the capital **S** in `Syria.webp`. Follow the current lower section’s DOM order, which differs slightly from the older hero. Keep one set of 14 hero images across breakpoints. Avoid manually reversing the sequence in Arabic.
- [ ] Reuse the local 160 × 160 transparent WebP files, totaling approximately 60 KB. Set `width="160"`, `height="160"`, `alt=""` and `decoding="async"`. Reserve space with CSS. Keep the portrait’s existing responsive sources and high fetch priority. Give the flags low fetch priority, avoid preloading them and check a cold load.
- [ ] Keep the existing **14+** claim and the existing statistics row. Do not substitute emojis, add countries, duplicate the panel for mobile, or load the older 512-pixel PNGs.

## Phase 4 — Fit the new design

Work primarily in the hero rules in `assets/css/style.css`. Use `assets/css/responsive.css` only where the existing cascade requires it. Keep selectors local to `.hero-reach` and `.hero-right`. Check legacy `.flag-badge-img` and `.photo-countries` rules before reusing any names.

| Available space | Layout and visual target |
| --- | --- |
| Wide desktop | Place a slim panel in the space between the copy and the portrait. Show two columns of seven flags. In Arabic the panel sits to the right of the portrait. In English it sits to the left. Aim for 28–32 px flags with 6–9 px gaps and 10–14 px internal padding. |
| Compact desktop and landscape tablet | Use 24–28 px flags and reduce the panel padding first. Preserve a clear gap from the gold outline, green backing and nameplate. If the group cannot fit cleanly, switch to the horizontal arrangement before the portrait becomes cramped. |
| Stacked hero at 900 px and below | Center a strip directly below the portrait and above the statistics. Use seven columns and two rows. Put the caption above the grid. Aim for 24–30 px flags and allow a small reduction at 320 px. Show all flags together without swiping. |

- [ ] Use grid or flex layout within the existing portrait area. Use logical spacing and the document direction. At 1440 px the image column is approximately 526 px wide and the portrait is 400 px wide. At 1024 px the column is approximately 382 px wide. Recalculate the frame’s current `84%` width against the available track so it does not shrink twice. Keep the portrait near its original size on wide screens.
- [ ] Align the panel around the upper-middle of the portrait. Leave room for the nameplate, which extends outside the frame at the bottom. Keep the face, shoulders and nameplate unobstructed. Never use fixed viewport coordinates or page-level overflow clipping to conceal collisions.
- [ ] Use the existing Cairo typeface, deep green text, a white or warm off-white surface, a fine neutral or gold edge and a restrained shadow. Match the radius and finish of the nameplate. Give the circular flags equal visual weight, native colors, a fine rim for white edges and `object-fit: contain`.
- [ ] Make the link recognizable on touchscreens. Provide a visible focus ring and subtle hover feedback on the group. Respect reduced motion. Keep the flags still at rest, without staggered animation, bouncing or continuous rotation.

## Phase 5 — Verify and refine

- [ ] Test both languages at widths of 320, 390, 768, 900, 901, 1024, 1100, 1101, 1280 and 1440 CSS pixels. Also check either side of any new breakpoint. Inspect 200% zoom, a live language switch, and the promotion banner shown and hidden.
- [ ] At 1280 and 1440 px, verify that all flags are beside the portrait, with no overlap and no downward movement of the main action. At 390 px, ensure that the photo, flags and statistics read as a single sequence, with the primary action still above the portrait.
- [ ] Confirm that every hero flag decodes successfully. Compare the ordered hero and lower-section `src` arrays. Both must contain the same 14 distinct paths. Inspect the network panel for unexpected image transfers, failed requests or new external hosts.
- [ ] Test Tab and Enter, touch activation, browser Back, direct loading of `#countries`, and navigation with JavaScript disabled. The destination heading must remain visible below the sticky header. Check that the page has no horizontal overflow or visible jump as flags load.
- [ ] Run `python3 tools/check_site.py`, `node tools/gallery.cjs check` and `git diff --check`. Compare the final working tree against the starting inventory. Keep the galleries, campaign logic, plans, booking links, FAQ, Terms and security policy unchanged.

## Delivery

Report in Arabic. Include the files you changed, the final responsive behavior, matched before-and-after screenshots in both languages on desktop and mobile, and test results. Include a mobile capture scrolled far enough to show the complete portrait and flag strip together. Disclose any unverified checks or design compromises. Do not commit, push, deploy or revert existing work.
