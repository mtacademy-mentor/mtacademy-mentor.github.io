# Update Mohamed Tamer’s professional headline and follower counts

Act as the front-end engineer for the bilingual MT Academy mentorship website. Implement the following content update in the current working tree, verify the rendered result, and report what you changed. Complete each phase in order. Leave the changes local for review.

## Phase 1 — Locate the exact content

- [ ] Read the repository instructions and `README.md`. Run `git status --short --untracked-files=all`. Preserve existing edits and untracked files. Save a temporary copy of the current `index.html` outside the repository so you can isolate your changes from earlier work.
- [ ] In `index.html`, find `#about .about-summary`. The English professional headline appears twice, once inside `.lang-ar` and once inside `.lang-en`. Both use `.about-role-line` with `dir="ltr"` and `lang="en"`.
- [ ] Locate the two follower cards under `#about .about-numbers`. Identify each `.abox` by its `.abox-label` text. The cards are shared by both languages. Confirm the existing values and labels before editing.

## Phase 2 — Update both copies of the headline

- [ ] In both role lines, replace just the standalone `Mentor` field between `Udemy Instructor` and `Computer Science Postgraduate Diploma` with `Software Engineering Consultant & Mentor`.
- [ ] The full visible headline must read exactly as follows after normalizing whitespace.

```text
Software Engineer | Ex- Elsewedy Electric | Founder & CEO | Udemy Instructor | Software Engineering Consultant & Mentor | Computer Science Postgraduate Diploma | ITIL® v4 | Technical Articles Writer
```

- [ ] In the HTML source, use `Founder &amp; CEO` and `Software Engineering Consultant &amp; Mentor`. Keep the eight fields, seven pipe separators, original capitalization, `Ex- Elsewedy Electric` spelling and `ITIL® v4` symbol. Preserve the English text and left-to-right direction in both language views.
- [ ] Keep the localized introduction, name, portrait badge, image alt text and separate credentials unchanged. Avoid a global replacement of the word `Mentor`.

## Phase 3 — Update the two shared follower cards

| Arabic label | English label | Current display | New display |
| --- | --- | ---: | ---: |
| متابع LinkedIn | LinkedIn Followers | 35,000+ | 37,000+ |
| متابع Facebook | Facebook Followers | 43,000+ | 46,000+ |

- [ ] Change only the numeric text in the corresponding `.abox-num` elements. Preserve the existing plus-sign spans, comma separators, left-to-right direction, platform labels and card order.

```html
<!-- LinkedIn -->
<div class="abox-num" dir="ltr">37,000<span>+</span></div>

<!-- Facebook -->
<div class="abox-num" dir="ltr">46,000<span>+</span></div>
```

- [ ] Use the supplied values as the source of truth. Keep the current static HTML and counter behavior. `initializeCounters()` in `assets/js/main.js` reads the values from the HTML and generates the animated and accessible text. No new script, dependency, API call or styling change is expected.
- [ ] Preserve the other statistics, hero flags, rankings, galleries, booking links and promotion. Keep the change scoped to the two headline copies and two numeric values in `index.html`.

## Phase 4 — Verify the result in a browser

- [ ] Serve the current working tree with `python3 -m http.server 8000 --bind 127.0.0.1` or reuse an existing local preview of this project. Open `http://127.0.0.1:8000/#about`.
- [ ] Check Arabic and English at 320, 390, 768, 1024 and 1440 CSS pixels. Switch languages without reloading, then refresh. Confirm that exactly one headline is visible in each language and that both copies match the full text above.
- [ ] Check the longer title at narrow widths and 200% zoom. Allow natural line wrapping. Verify that the title, separators and follower values remain readable, with no clipping, overlap or horizontal scrolling.
- [ ] Scroll the follower cards into view. Wait for the counters to finish, then confirm that LinkedIn displays `37,000+` and Facebook displays `46,000+`. Compare each card’s `.count-visual` and `.sr-only` text separately. Check that assistive technology receives the final value once.
- [ ] Repeat with reduced motion enabled. With JavaScript disabled, verify that the default language still shows the full headline and both final counts directly from the HTML.

## Phase 5 — Review and hand off

- [ ] Run `python3 tools/check_site.py` and `git diff --check`. Compare the edited `index.html` with your temporary baseline. Confirm that only the two headline fields and two follower counts changed. Check that the old values are gone from the target cards.
- [ ] Fix any regression caused by your changes and rerun the affected checks. Report any pre-existing or unverified issues separately.
- [ ] Provide a concise summary in Arabic with the updated headline, final follower counts, changed files, test results and desktop and mobile screenshots for both languages. Keep screenshots outside the published site. Do not commit, push or deploy.
