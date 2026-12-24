# Changelog

All notable changes to Tempo for Herdr are listed in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [0.3.1] - 2026-12-24

### Changed

- The count on the Tempo button is now the shown space's project's open questions, not
  every project's, so it matches the list. Other projects' new questions still show a notice.

## [0.3.0] - 2026-12-12

### Added

- Cmd+Shift+T shows and hides the panel. The key ships in `keys.json`; add it to your own
  `~/.config/herdr-app/keys.json` (the README says how).

## [0.2.0] - 2026-12-12

### Changed

- The panel keeps Tempo's order for the goal groups, "Other" included. Tempo now lists the
  goal with the newest news first, so "Other" (the questions without a goal) comes wherever
  Tempo puts it instead of always last.

## [0.1.0] - 2026-12-05

### Added

- A panel in Herdr's side panel, beside Files and Changes, that lists the open questions of
  the shown space's project, grouped by goal. The Tempo button in the tab bar shows and
  hides it.
- Click a question to read its context, its options (the recommended one marked) and its
  thread. Pick an option, add a note if you like, and send the answer; or send only the
  note to ask Claude for more context.
- After an answer, the panel goes back to the list of open questions.
- A Dismiss button closes a question that no longer matters, without an answer; Tempo
  archives it and tells Claude, with the note if there is one. It needs a Tempo with
  `tempo dismiss` (the next release after 0.14.0). A question dismissed elsewhere while
  a note is typed says "dismissed elsewhere".
- A project bar above the list, as in Tempo's terminal sidebar: `◂ project · N open ▸` to
  step between projects, and a line naming the other projects with open questions, each a
  click away. Another project's questions are no longer hidden behind its tab, and the bar
  stays two lines however many projects wait.
- A dot, as on Tempo's page, on each question Claude asked, reworded or added to since
  you last opened it, and on the projects in the bar that have one.
- A notice in Herdr when a new question arrives. Clicking it shows the panel, or the
  question when the panel already shows, whatever its project.
- While the panel is hidden, the Tempo button shows how many questions are open in every
  project.
- The questions are read again as soon as Tempo's database changes, and every few seconds
  as a fallback (less often while the window is hidden).
- Two command palette entries under Tempo: "Show or hide Tempo" and "Show the open
  questions", which only shows the panel.
- Cmd+Enter (Ctrl+Enter on Linux) in the note box sends the answer when an option is
  picked, else the note as a request for more context.
- The list and the question show what Tempo's page shows about each open question: a
  "Start here" badge with Claude's reason (such as "unlocks Q2 and Q3") on the question to
  answer first in its goal, a "quick" badge on one that is easy to answer, and how long it
  has been open ("open 3 hours"). Questions without a goal come last under an "Other"
  heading when other questions have a goal, as on the page.
- A reworded question says so in its header, "reworded (version 2)", and an answer in the
  thread names the option picked with its text, "answered (b) Keep it", from the wording it
  was given on, as Tempo's page does.
- Text sizes follow Herdr's terminal font size, and colours follow Herdr's theme.
- Unit tests for how question text becomes Markdown, and CI (continuous integration) that
  runs the lint and the tests on every pull request.

### Changed

- The panel is drawn bare, as Files and Changes are in Herdr's new default layout: no
  border, rounded corners or fill of its own, a 32px header without a line under it, and
  its content lined up with the header. It no longer looks like a card inside the side
  panel.
- The license is now the Apache License 2.0 instead of MIT, as in the other Herdr mods. It
  adds an explicit patent grant.

### Fixed

- A new or answered question shows in the panel within seconds again. Herdr can drop the
  panel's watch on Tempo's database without saying so, and the panel then waited up to a
  minute for its next read. The watch now starts afresh every minute, and while the window
  shows the panel also reads every 8 seconds.
- An answer no longer lands on the wrong option when Claude rewords the question while you
  answer it. The panel sends the version it showed (`tempo answer --version`, Tempo after
  0.13.4), and when the question was reworded it shows the new wording, clears your pick
  and keeps your note, as Tempo's page does. With an older Tempo it answers as before.
- A note you are typing is no longer lost when the question is answered elsewhere (on
  Tempo's page or in the terminal). The question stays on screen with a line saying so, and
  the note is still there to copy.

[Unreleased]: https://github.com/andrebras/herdr-tempo/compare/v0.3.1...HEAD
[0.3.1]: https://github.com/andrebras/herdr-tempo/releases/tag/v0.3.1
[0.3.0]: https://github.com/andrebras/herdr-tempo/releases/tag/v0.3.0
[0.2.0]: https://github.com/andrebras/herdr-tempo/releases/tag/v0.2.0
[0.1.0]: https://github.com/andrebras/herdr-tempo/releases/tag/v0.1.0
