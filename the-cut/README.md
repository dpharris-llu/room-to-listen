# Room to Listen · Case 02 · The Cut

Open index.html in a modern browser with JavaScript enabled. No server, accounts or network required. Progress saves in the current browser where local file storage is permitted. This case has its own save key. Open the Guide for help. The scorecard and proposed coaching prompts are for David’s editorial review and discussion. All events are fictional.

## Playtest together

Try asking Val about what happened before the recording. Compare a private response with a school announcement. Explore the first send with Eli and the audience with Malik. Can you interrupt the harm without recirculating the video? Can Val decline contact and still get her lunch table back?

Try a second run with a different response to the public screening deadline. Use the Journal and print the final review. Compare what was promised with what could actually be observed.

## Edit and rebuild

Use Node 20+ with no additional packages. Run node build.js then node test.js. Share the generated index.html. The ZIP is a standalone case source snapshot.

- content/case.json defines cast, relationship baselines, case notes and scoring.
- content/week-1.json through week-3.json define scenes. Regular choices take the first matching reply. Numeric conditions are inclusive minima and booleans require exact matches. Numeric changes add points. Boolean changes assign facts.
- Conversation prompts have short and full responses, optional prerequisite prompt IDs and optional state requirements. needsTrust reserves the effect for an open response. Participants can stop early.
- content/events.json stores observations delayed by school days. The first matching result is applied when due.
- engine.js controls the conversation, effects, calendar and deterministic replay. app.js renders the story, transcript, circle and final report. template.html contains style and layout. portraits holds the original Harbor High character artwork.
- Saves replay choice IDs. Change the storage key before distributing incompatible story edits.

Tests include 1,800 simulated runs, replay checks, and interaction checks of the assembled script with a stub document. Real browser layout and device testing remain outstanding.
