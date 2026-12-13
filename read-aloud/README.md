# Room to Listen 1.0 • Read Aloud

Open index.html directly in a modern browser. This offline prototype focuses on one high school case over 15 school days. All characters and conversations are fictional. The coaching prompts are drafts for review with David. Scores are provisional discussion aids.

## Two playtests

1. Ask before sitting, reflect, obtain permission, support lab access and prepare Mr. Reyes. Invite a meeting only if Nia is willing. Look for an invitation that requires fresh confirmation.
2. Choose the written plan instead of a meeting. In week three, plan with Val, respect a pass, protect the speaker’s turn and test an agreement. Compare Friday’s classroom feedback with the individual result. Try deferring the circle on another run.

The classroom circle is a separate community-building opportunity. It never asks the class to resolve the private referral. The diagram represents selected participants. Check the Journal for trust changes and delayed effects. People displays internal simulation estimates. The Case file records discoveries and permissions.

## Editing the game

Install Node.js 20 or newer for development. No packages or server required. Edit JSON in content/ then run:

    node build.js
    node test.js

Share the resulting index.html. Source JSON is external during development and embedded when built. Game progress is a local decision list, replayed on reload. Use Restart case before testing changed content. Change the key in app.js before distributing incompatible edits. File-based storage availability varies by browser.

- characters.json stores bios and portrait indexes. The build embeds portraits/N.jpg.
- read-aloud/case.json declares initial values, fact labels and the score rubric. The greater-than sign in a state key marks directional trust. The dot marks individual readiness.
- week-1.json through week-3.json hold the main story. Start with hall in week-1.json. Edit context, lines, coach, choice labels and replies. Keep identifiers stable.
- circle.json contains the optional community process. Holder controls the displayed gear. Edit pass to change Nia’s pass scene.
- events.json holds delayed outcomes. For example, nickname is evaluated five school days after Eli’s conversation. circleCheck is evaluated on Friday.
- engine/core.js interprets the scene graph. app.js renders the interface including case-specific closing text and seating. build.js assembles this case. template.html contains styles and markup.

## Story format

Scenes have a day, speaker (who), title, context, ordered lines, coach prompt and choices. A choice has a unique local id, tool, label, optional when, next scene and ordered replies. The first matching line or reply wins. End with an unconditional fallback. Boolean conditions match exactly. Numeric conditions mean at least. All conditions must hold. Numeric changes add points bounded to 0–100. Boolean changes assign facts. A reply may schedule a list of event IDs. Results evaluate state at delivery. Time advances to the next scene and processes due events in order. Keep the story acyclic and finish pending events before the final day. Use end true and no choices to close a path.

## Tests and scope

The Node test suite exercises 1,200 seeded paths plus targeted checks, a minimal simulated document for interaction and save recovery, and coverage of scenes, choices and scheduled event types. It does not verify browser layout. This is a branching case, not an open-ended classroom simulator. The circle has authored turns. The build has no AI, audio, authoring UI or server.

The ZIP includes a full Git bundle. To restore history separately run git clone room-to-listen.bundle my-copy. The earlier 12-story prototype remains in history at 05cbc4d.

## Version 0.4 • Monday morning

Use Next for suggestions or choose a tool group. New follow-ups depend on what Nia disclosed. Silence and reflection can reduce pressure. Consecutive questions increase it. Nia can withdraw and end the conversation, or agree to a lunch check-in before the bell. Her agreement to talk does not authorize sharing details. The permission prompt requires the role and privacy explanation plus discovery of the projected work. Her choice is recorded separately. Only the slide concern can be shared with the teacher. The original hallway sequence is replaced, and the rest of the three-week case continues from Tuesday. Version 0.4 has a separate save key.

For an exploratory run, ask to sit, explain your role under Connect and ask where she would start under Explore. Try reflecting, listening in silence, and asking about her return. For a contrasting run, use Explore to push for the whole story and then insist on names. Reload after she stops. Only a respectful close should remain.

Edit content/read-aloud/hallway.json to revise the 39 conversation prompts. Each entry has a stable id, group, requires (topic names, ! for absent), label, guarded and open responses, topic delivered on either answer, optional extra topic for the open version, and kind. engine/conversation.js handles pacing, willingness, pauses, session boundaries and coaching. Transitions and silence lines live there. engine/core.js ties this module to the case and the shared replay log. app.js renders categories and the transcript. All simulated values and thresholds are provisional. Test with David before using this in instruction.

## Version 0.5 • The teacher’s perspective

Continue through Monday and arrange lab access Tuesday. At lunch ask Mr. Reyes to rewind the moment of projection, explore what he saw, then ask about the referral. Leave a pause. Try his own notebook as the next example and follow up Friday. Replay while keeping Nia’s account private. A teacher can correct his own record without knowing what Nia shared.

The four openings live in week-1.json. faculty.json supplies the conversation. The after field names a prior prompt, while when checks actual simulation values. The first matching reply can change scores, set a fact or trigger a future observation in events.json. The office phase allows up to 13 exchanges including the opening. Repeated pressure can end it earlier. A distinct save key keeps earlier versions separate. No automatic migration.

The second playtest can also explore a deliberate breach of privacy. This is a simulation of a poor choice. Its effects reach Nia in the original delayed event. The classroom circle remains available independently. All coaching lines are draft material. Browser layout and device testing remain outstanding.

## Read Aloud 1.0 • One complete case

Start fresh in this release. Saves from earlier prototypes remain separate. Give the HTML file to a player. No installation is needed beyond a modern browser. The full source and history are for further development. Engine and UI tests run in Node, not an actual browser. Print support depends on the device.

### Playtest with a partner

- Week 1, days 1–5. Compare what Nia said with what you have permission to tell Mr. Reyes. Notice the cost of a missed lab and the evidence from the exit slips.
- Week 2, days 6–10. Find out what Eli’s friends contribute. Try rehearsing a response, then compare with a playthrough where Eli only promises to act. A joint meeting requires preparation and voluntary participation. The written and teacher-only routes are complete alternatives.
- Week 3, days 11–15. Observe participation in chemistry, co-keep a classroom circle with Val or prepare a later session, and check what happened at lunch. Decide who owns the next check-in. Print the review or open the decision journal.

With David, compare the two accounts of the same classroom. Which consequences seem plausible? Where did an adult make a choice that a student could have made? Would you change the scoring for a pass, a refusal or a decision to wait?

### Editing

content/read-aloud/extension.json adds missing school days, Eli’s lunch toolkit, conference branches, the indirect exchange, extra circle turns and the final handoff. It is merged with the three week files, circle and faculty at build time. Changing an ID requires checking incoming links, tests and old saves. Case summary logic is in app.js. This release completes one authored case. Later Tuesday follow-up is deliberately recorded as pending. All mentor copy and scoring need practitioner review.
