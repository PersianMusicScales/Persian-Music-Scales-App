# Isfahan Blue

The crown, flowering stems, lower buds and footer palmette come from the painted ornament in the owner's *Isfahan Blue Persian Music Scales UI Board*. Each motif has a transparent background. The wide crown extends a short section of the floral band, and the wide footer extends the gold rule on either side of the palmette. The paper tile uses a small unprinted area of the board.

The shared stylesheet places these local WebP assets behind the interface. The circle, labels, keyboard, navigation and language-specific text remain live elements. The service worker precaches the artwork.

## Rendered application

[Desktop, 1440 × 960](isfahan-blue/desktop.webp) · [Mobile, 390 × 844](isfahan-blue/mobile.webp)

The Playwright workflow also captures both keyboard ranges, the analyzer, tuner, guide, about page, Persian layout and reference page in the `isfahan-visual-review` artifact.

## Vector refinement candidate

The new local SVGs reconstruct the crown, upper sprays, lower buds and footer with original Bézier paths, gold contours and layered enamel gradients. The legacy WebP artwork is retained as a baseline for comparison. No application JavaScript or musical data is modified. The original full design board was not available during this revision; the existing board-derived artwork was used as the reference. The artwork is a candidate pending actual application review and regression results.

The existing visual-review workflow includes a matched-comparison capture for English and Persian at 1440 × 960, 390 × 844 (1× and 3×), 320 × 844 and 1920 × 1080. The baseline uses the original stylesheet with the original assets; the candidate uses the new stylesheet. Results are uploaded under isfahan-review/matched-comparison in the existing Actions artifact. These are capture instructions, not a claim that the tests have passed.

### Header and short desktop viewport follow-up

The crown now spans the header without intrinsic SVG letterboxing. Its artwork is constrained to a fixed-height region, leaving a separate ivory title row. The compact browser-only Scales layout budgets vertical space for the two-row toolbar, action deck, legend and fixed navigation. The circle scales uniformly (unchanged interval geometry), with natural scrolling for exceptionally short screens. Standalone PWA and mobile circle sizing are unchanged. The regression adds the user-reported wide/short viewport and checks title clearance, metadata and deck visibility in all three languages. The original matched capture now compares workspace vertical positions relative to the circle because header height is intentionally changed.

### Katibeh direction (visual candidate)

Replaces the ribbon above the Scales, Guide and About title with a responsive Persian inscription cartouche. The title is live text inside an ivory opening, with separate grid columns for the language selector and existing installation invitation. Two original vector proportions, small desktop side medallions, gold-edged lapis fields, Khataei palmettes and paired Eslimi scrolls form the frame. The workspace uses an original, low-contrast arabesque repeat under an ivory central wash. The prior approved desktop circle-height formula, action deck, footer, existing botanical sprays and all musical source code are unchanged. The older crown remains on surfaces without a shared title header. The new assets are local and precached; stock screenshots served only as inspiration. Visual acceptance and full regression results remain pending.

### Fine illumination pass

Retains the approved katibeh composition, outer silhouette, inner inscription opening, header geometry, responsive sizing, and approved desktop height budget. Adds continuous paired scrolling stems, Shah Abbasi-inspired palmettes, split Eslimi leaves, alternating small blossoms and layered turquoise/gold edging. The paper has additional low-contrast Khataei and secondary scroll details, while the central wash remains quiet. Original versions remain in the repository for visual comparison. No application JavaScript or layout stylesheet changes. The refined assets are separately named and precached; screenshot and interaction checks remain enabled.

### Cross-browser regression follow-up

Run 48079666498 recorded 147 passed, two flaky tests following Chromium headless-shell segmentation faults, and a reproducible WebKit header selector overlap. The native select now has explicit border-box width and a maximum of its grid track, with 44 CSS px on mobile. No artwork, header height, circle sizing, musical source, or existing regression assertions are removed or altered. CI Chromium projects use the full Chromium channel in headless mode rather than the crashing headless-shell executable; WebKit is unchanged. The selector assertion now includes viewport, language and measured rectangles on failure, plus viewport containment. A new complete CI run is required to verify these fixes.

### Public asset and search presentation refresh

Following merged PR #71, the Guide cards, reference notes, offline and tuner ornaments use the refined Isfahan visual family. The capture script produces actual Shur, tuner and analyzer installation screenshots, current desktop/mobile documentation images, and English/French/Persian Guide diagrams (including verified C-to-D transposition). The social card combines live application artwork with the original logo; the Shur diagram is the preferred page image. The PWA colors, browser theme colors, canonical Guide URL, titles, descriptions, original favicon links and social metadata are aligned. Hidden analyzer controls are excluded from Google snippets with `data-nosnippet`.

Google may choose a different title, snippet or thumbnail. Independent site names and favicons are host-level rather than per project subdirectory; no domain migration or separate root site change is included. Once published, request recrawling through Search Console. Do not treat generated previews as published until the capture commit is present and the PR checks pass.
