# Real iPhone audio release checklist

Run before merging audio behavior changes. Playwright WebKit is an engine smoke test, not a physical iPhone or standalone Safari validation.

- [ ] Safari: allow microphone, record and analyze a short melody; verify results and playback.
- [ ] Safari: deny microphone, retry permission, cancel or interrupt recording, verify usable controls and released microphone.
- [ ] Home Screen installed app: launch after an online installation; play a scale, example and local upload; verify audio after backgrounding/foregrounding.
- [ ] Installed app: restart offline; verify cached example (if previously loaded), recognition and tuner as applicable.
- [ ] Upgrade an existing installation without clearing data; verify V4 release and repeat upload/playback.
- [ ] Record device model, iOS version, Safari/standalone mode and observed results before release.
