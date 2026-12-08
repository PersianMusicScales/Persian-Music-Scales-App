# Isfahan Blue visual theme

A deliberately restrained visual layer: ivory paper, fine eightfold geometric lattice, lapis/turquoise floral sprays, narrow gold-trimmed header ornament and shared navigation treatment. Original local SVG artwork, not a flattened screenshot. Existing fonts and control sizes are retained to preserve the established layout. On mobile the sprays are smaller and do not overlay controls.

The existing interval palette, scale geometry, note labels, scale and recognition data, tuner meter, piano sound, privacy text, language switching, navigation markup, logo/icon assets and manifest are unchanged. Only page stylesheet links/body classes, reference stylesheet, decorative CSS/SVG and service-worker asset list/version are changed at runtime. No application JavaScript or Python files change.

To compare visually, toggle the shared stylesheet in browser devtools. The new browser regression checks the geometry and semantic colors before/after disabling it, verifies local asset availability and exercises the keyboard and analyzer. Review on desktop, mobile, all three languages and actual iPhone/PWA before publishing. The style intentionally leaves functional state colors untouched and uses no external fonts or image services.

The browser workflow uploads an `isfahan-visual-review` artifact containing real screenshots from the test browsers, including collapsed, one-octave, two-octave and restored states, analyzer, other tabs and Persian language. These are rendered app screenshots, not the design mockup.
