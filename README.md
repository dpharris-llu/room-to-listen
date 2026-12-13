# Room to Listen

Two independent cases in one offline game for restorative practice at Harbor High. Start with Read Aloud or The Cut. Use Desk to return to the referrals at any point. Each story has a separate journal, scorecard and save. Restart affects only the selected case. Draft coaching text is for review.

Open index.html in a JavaScript-enabled browser. To serve via GitHub Pages, the entry point is index.html at the root of main. Publishing is a separate step. Storage is browser and origin specific. Standalone local saves may not appear on a hosted site.

## Development

Node 20 or later, no downloads needed. Run these commands from the repository root.

```sh
node build.js
node test.js
(cd read-aloud && node build.js && node test.js)
(cd the-cut && node build.js && node test.js)
```

The root build uses the original story sources directly. The combined HTML embeds both controllers and a single shared portrait collection. referrals.json contains intake notes and dates. menu.js and menu.css define navigation. Per-case folders contain story JSON, game logic, test scripts and optional standalone builds. The integration test exercises both complete paths and case switching with a simulated document. It does not test Safari rendering.

Edit library.json for the offline reference material and online links. Run node build.js and node test.js before committing the rebuilt index.html.
