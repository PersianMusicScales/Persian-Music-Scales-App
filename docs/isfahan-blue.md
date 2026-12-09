# Minimal paper interface

The current application preserves the warm parchment palette, paper texture and subtle background repeat from the previous Isfahan design. Header Katibeh, floral sprays, corner buds, decorative borders and footer artwork are retired. The older artwork remains available in Git history, not in the active asset folder.

## Publication previews

The existing previews at [Desktop Scales](isfahan-blue/desktop.webp), [Mobile Scales](isfahan-blue/mobile.webp), [Desktop Guide](isfahan-blue/guide-desktop.webp), [Mobile Guide](isfahan-blue/guide-mobile.webp) and [Persian Guide](isfahan-blue/guide-persian.webp) must be regenerated before this change is published.

## Asset maintenance

On the cleanup branch, install the pinned dependencies and Chromium, then run:

```sh
npm install --no-audit --no-fund
npx playwright install chromium
npm run assets:refresh
npm run test:e2e
```

The capture script renders the actual app, refreshes the three PWA installation screenshots and all nine localized Guide diagrams, and builds the social preview using the original logo and actual Shur diagram without a decorative frame. It also captures desktop and mobile keyboards, tuner, analyzer, About and reference views. Existing public filenames are retained to avoid broken links. The original logo and icon files, notation SVGs, paper tile, faint background pattern and legacy `aboutBackground.png` fallback are unchanged.

Review and commit only the generated screenshot, image, documentation preview, Guide, manifest and service-worker changes. Do not merge until the generated image commit is present and the full browser regression checks pass. Existing historic design details can be retrieved from Git history.
