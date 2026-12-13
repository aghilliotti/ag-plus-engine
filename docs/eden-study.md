# EDEN first voyage study

Use [Playtest.html](../Playtest.html) as an observer on a separate screen. The sheet runs offline, even when opened on its own. It never connects to the game or sends observations anywhere. It has no name fields, notes, device identifiers, wall-clock timestamps or recordings. A random code identifies each session. Keep exported files private and follow your study's retention agreement.

## Before inviting players

Choose a consistent session limit, a policy for giving hints and a fixed replay observation window, for example 60 seconds. Use one packed preview, input method and graphics preset per group. Use a fresh game profile for each first-time player. Keep the observer sheet open separately. Use `Playtest.html?test=1` for rehearsals. Test mode and WebDriver both label every export and session synthetic. Automation can go undetected, so verify the observation conditions separately.

Obtain permission to observe and explain how to withdraw. Keep the sheet, controls guide and route details out of the player's view. Say “Explore at your own pace. You may stop at any time.” Avoid coaching or suggesting a destination.

## Observe one voyage

1. Press **Start session** when the player has control. Mark **First meaningful action** at the first deliberate movement, flight or interaction. Ignore accidental touches and setup. Leave the mark empty if you missed it. Undo clears a mistaken mark. These are observer timings in elapsed milliseconds, subject to reaction delay.
2. Count one confusion episode for each distinct expressed difficulty, such as asking how to fly. Repeated questions about the same unresolved issue count once. Silence alone tells you little. Count each hint or demonstration given under your policy. Correct extra marks with the minus buttons.
3. Record the first temple whose song the player solved. Choose **Neither** only when you observed the whole attempt and no temple was solved. Use **Unobserved** if uncertain.
4. Freeze the clock with **Completed** at the main ending, or **Stalled** if the participant stops trying or reaches the agreed time limit without finishing. Optional quests are not required. For interruptions or withdrawal, choose **Cancel session → Discard session**. Previous saved sessions remain.
5. Observe whether the player starts another voyage voluntarily. Mark **Yes** for a spontaneous restart and **No** after the full agreed window with no restart. If the opportunity was missing, prompted or cut short, leave it unobserved. Then ask “From 1 to 10, how much did you enjoy playing, where 1 means not at all and 10 means very much?” Leave unanswered ratings unobserved.
6. Review the choices before **Save observation**. Sessions remain in page memory only. **Export JSON** downloads all saved sessions together. Export before closing or reloading. To remove a saved session after withdrawal, exclude it from every copy and recompute any summaries.

## Read the results

From the source checkout, analyze local downloads with Node. Keep the summary outside the input directory.

```sh
node field/eden-report.mjs observations/*.json > eden-summary.json
```

Each `eden-playtest/1` export has a build label, synthetic flag and sessions array. The packed sheet embeds the SHA-256 of the matching Journey.html bytes. Compare with `sha256sum dist/preview/Journey.html`. The source sheet uses `unknown`. Never pool unknown builds without verifying their origin. A hash alone cannot prove which game the player saw.

Report sample sizes, stalls and missing answers alongside completion counts and medians. The replay fraction among observed opportunities excludes unobserved sessions. The minimum fraction divides confirmed replays by all sessions. Keep synthetic checks separate. Random codes and duplicate checks cannot establish participant independence or explain why a player stopped.

## Check the sheet

With Python Playwright, Chromium and Node installed, run either command. The second also checks the packaged build hash. Both exercise narrow-screen controls, cancellation, missing observations and a synthetic two-session download through the analyzer.

```sh
CHROME=/usr/bin/chromium python journey/playtest-check.py
CHROME=/usr/bin/chromium python journey/playtest-check.py dist/preview/Playtest.html
```
