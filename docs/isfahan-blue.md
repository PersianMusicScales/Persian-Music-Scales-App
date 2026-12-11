# Minimal paper interface

The current application preserves the warm parchment palette, paper texture and subtle background repeat from the previous Isfahan design. Header Katibeh, floral sprays, corner buds, decorative borders and footer artwork are retired. The older artwork remains available in Git history, not in the active asset folder.

## Publication previews

Review the previews for [Desktop Scales](isfahan-blue/desktop.webp), [Mobile Scales](isfahan-blue/mobile.webp), [Desktop Guide](isfahan-blue/guide-desktop.webp), [Mobile Guide](isfahan-blue/guide-mobile.webp) and [Persian Guide](isfahan-blue/guide-persian.webp) after visual changes.

## Asset maintenance

Run **Capture publication assets for review** in GitHub Actions on the branch you want to preview. Download the validated `isfahan-publication-assets` artifact and compare its files with the same revision. The workflow has read-only access to repository contents and leaves the branch unchanged.

To reproduce the capture locally, run the following commands from the repository root.

```sh
npm install --no-audit --no-fund
npx playwright install chromium webkit
npm run assets:refresh
npm run test:e2e
```

The capture script renders the actual app, refreshes the three PWA installation screenshots and all nine localized Guide diagrams, and builds the social preview using the original logo and actual Shur diagram without a decorative frame. It also captures desktop and mobile keyboards, tuner, analyzer, About and reference views. Existing public filenames are retained to avoid broken links. The original logo and icon files, notation SVGs, paper tile, faint background pattern and legacy `aboutBackground.png` fallback are unchanged.

Review the screenshots and localized diagrams alongside any changes to the Guide, manifest and service worker. Include the approved files together in a pull request and run the full browser suite before merging.
