# Browser V4 release compatibility

Release r1 is a byte-for-byte copy of the existing forest and evidence helper, with only the worker import and fetch URLs changed. The panel loads `src/v4-recognition.r1.worker.js`, which loads `src/v4-evidence.r1.js` and `data/v4-forest.r1.json`. Older clients can still request the original unversioned assets. Use distinct filenames, not just query parameters, because installed older service workers ignore URL search parameters when matching cached files.

For any future worker, model or evidence changes, create a new release suffix for all three files, update the panel URL and service-worker core asset list/cache version together, and retain prior paths while old clients may still use them. Do not overwrite an existing versioned release. Run the recognition suite and an online-install / offline-restart / upgrade check on an existing installation before releasing.
