# Isfahan Blue

The crown, flowering stems, lower buds and footer palmette come from the painted ornament in the owner's *Isfahan Blue Persian Music Scales UI Board*. Each motif has a transparent background. The wide crown extends a short section of the floral band, and the wide footer extends the gold rule on either side of the palmette. The paper tile uses a small unprinted area of the board.

The shared stylesheet places these local WebP assets behind the interface. The circle, labels, keyboard, navigation and language-specific text remain live elements. The service worker precaches the artwork.

## Rendered application

[Desktop, 1440 × 960](isfahan-blue/desktop.webp) · [Mobile, 390 × 844](isfahan-blue/mobile.webp)

The Playwright workflow also captures both keyboard ranges, the analyzer, tuner, guide, about page, Persian layout and reference page in the `isfahan-visual-review` artifact.

## Vector refinement candidate

The new local SVGs reconstruct the crown, upper sprays, lower buds and footer with original Bézier paths, gold contours and layered enamel gradients. The legacy WebP artwork is retained as a baseline for comparison. No application JavaScript or musical data is modified. The original full design board was not available during this revision; the existing board-derived artwork was used as the reference. The artwork is a candidate pending actual application review and regression results.

The existing visual-review workflow includes a matched-comparison capture for English and Persian at 1440 × 960, 390 × 844 (1× and 3×), 320 × 844 and 1920 × 1080. The baseline uses the original stylesheet with the original assets; the candidate uses the new stylesheet. Results are uploaded under isfahan-review/matched-comparison in the existing Actions artifact. These are capture instructions, not a claim that the tests have passed.
