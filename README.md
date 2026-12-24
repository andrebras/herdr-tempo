# Tempo for Herdr

[![CI](https://github.com/andrebras/herdr-tempo/actions/workflows/ci.yml/badge.svg)](https://github.com/andrebras/herdr-tempo/actions/workflows/ci.yml)
[![License: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)

A panel for the [Herdr](https://herdr.dev) desktop app that lists the open questions of
[Tempo](https://github.com/andrebras/tempo) for the project in front of you. Tempo keeps the
questions Claude asks you while it works; this panel lets you read and answer them beside
your terminals and coding agents.

It is a mod, a small plugin that runs inside Herdr.

![Herdr in dark colours, with a space for the project and a stand-in for Claude's pane that says it asked two questions in Tempo. The Tempo panel beside it lists the project's open questions by goal. Q1 opens in the panel with its context, its options (the recommended one marked) and a note box. Once Q1 is answered, the panel goes back to the list, one question fewer, and Claude's pane shows it got the answer and goes on. Claude asks a new question: a notice names it in the corner and the list shows it. With the panel hidden, the Tempo button in the tab bar shows the open-question count.](docs/herdr.gif)

## What it does

- Lists the open questions of the shown space's project, grouped by goal, as Tempo's page
  does. A bar above the list, as in Tempo's terminal sidebar, reads `◂ tempo · 2 open ▸`:
  the arrows step to the previous or next project, and a second line names the other
  projects with open questions, with their counts. Click one to list its questions.
- Each question shows what Tempo's page shows: the question to answer first is marked
  "Start here" with Claude's reason, an easy one is marked "quick", and each shows how
  long it has been open. A dot marks a question Claude asked, reworded or added to since
  you last opened it, and the projects in the bar that have one.
- Click one to read its context and options. Pick an option, add a note if you like, and
  send it; the panel then goes back to the list. Or send just the note to ask Claude for
  more, and watch the reply arrive in the question's thread.
- A question that no longer matters can be dismissed: Dismiss closes it without an answer,
  Tempo moves it to the archived questions and tells Claude, with your note if you wrote
  one. The panel then goes back to the list.
- A new question shows a notice in Herdr. Click it to see the question, whatever its
  project.
- While the panel is hidden, the Tempo button in the tab bar shows how many questions are
  open in the shown space's project.

## Requirements

- **Tempo**, with the `tempo` command on your `PATH`. See
  [Tempo's install guide](https://github.com/andrebras/tempo#install). With a Tempo that has
  `tempo answer --version` (after 0.13.4), an answer is refused if Claude reworded the
  question after the panel showed it; with an older one, the panel still works without
  that check. The Dismiss button needs a Tempo with `tempo dismiss` (the next Tempo
  release after 0.14.0); with an older one, it shows a notice saying Tempo needs updating,
  and the rest of the panel works as before.
- **A Herdr that puts mods in its side panel**, through the `panel` key in a mod's
  `mod.json` (the file that describes a mod). Today only a fork of Herdr does that:
  [andrebras/herdr-app](https://github.com/andrebras/herdr-app). The Herdr released on
  [herdr.dev](https://herdr.dev) has no `panel` key, so the panel doesn't appear there.

Herdr keeps its files in `~/.config/herdr-app`, or in the folder named by `HERDR_APP_HOME`
if you set it. Use that folder wherever this guide says `~/.config/herdr-app`.

## Install

### With your agent

Herdr lets the coding agents you run in it install mods. Give your agent this line:

```text
Read ~/.config/herdr-app/AGENTS.md, then add this mod: https://github.com/andrebras/herdr-tempo
```

### By hand

1. If `~/.config/herdr-app/mods/tempo` already exists, delete it first.
2. Copy the mod into Herdr's folder:

   ```sh
   git clone https://github.com/andrebras/herdr-tempo.git
   cp -R herdr-tempo/mods/tempo ~/.config/herdr-app/mods/tempo
   ```

3. Check that it loads:

   ```sh
   herdr-app check ~/.config/herdr-app/mods/tempo
   ```

   It prints `check passed:` followed by the mod's path.

4. Add the shortcut: copy the `cmd-shift-t` entry from this repo's `keys.json` into the
   `global` section of `~/.config/herdr-app/keys.json`. If Cmd+Shift+T already does
   something there, pick another key.

To update it, delete `~/.config/herdr-app/mods/tempo` and copy the folder again. To remove
it, delete that folder.

## Usage

The panel sits in Herdr's side panel, beside Files and Changes. The Tempo button in the tab
bar shows and hides it, and so does Cmd+Shift+T.

Herdr adds the panel to its own layouts by itself. A layout of your own (a file in
`~/.config/herdr-app/layouts/`) only shows what it lists, so add the panel to its
`panel-body` stack, beside `files` and `changes`:

```json
{ "id": "panel-tempo", "type": "block", "content": { "mod": "tempo" } }
```

Without it, the palette entries below are there but show nothing.

In the note box under a question, Cmd+Enter (Ctrl+Enter on Linux) sends: the answer when an
option is picked, else the note alone as a request for more context. Enter starts a new
line.

Herdr's command palette has two entries under Tempo:

| Entry                   | What it does                                   |
| ----------------------- | ---------------------------------------------- |
| Show or hide Tempo      | Shows or hides the panel.                      |
| Show the open questions | Shows the panel, and leaves it shown if it is. |

## Privacy and permissions

- **Programs it runs:** `tempo list --json` whenever Tempo's database changes, and on a
  timer as a safety net: once a minute while the database is watched, otherwise every 4
  seconds (every 30 while the window is hidden). Once per space folder, it also runs
  `tempo list --json` there to learn that folder's project. It runs `tempo show --json` for
  the question you open, and `tempo answer`, `tempo reply` or `tempo dismiss` when you send. It finds
  `tempo` with `command -v tempo`.
- **Files it watches:** Tempo's database folder (`~/.claude/tempo`), so it reads the
  questions again as soon as they change.
- **Network:** it makes no network requests.

## Development

You need Node.js 22.13 or newer. The exact version is pinned in `.tool-versions`.

```sh
npm ci             # install the development tools
npm test           # run the unit tests
npm run lint       # check the code with Biome
npm run format     # format the code with Biome
npm run typecheck  # check the types (main.js too, when Herdr is installed)
bin/ci             # run every check, and load the mod in Herdr when herdr-app is installed
```

The unit tests cover the parts that do not need Herdr, which live in modules beside
`mods/tempo/main.js`: the text the panel shows (`text.js`), which questions are new and how
they group (`questions.js`), the commands it takes (`commands.js`), how often it reads (`timing.js`),
which read of the questions counts (`reads.js`), what Cmd+Enter in the note sends (`note.js`)
how an answer is sent and refused (`answer.js`), and how a question is dismissed
(`dismiss.js`).

## License

[Apache License 2.0](LICENSE)
