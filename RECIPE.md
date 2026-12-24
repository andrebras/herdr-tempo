# Tempo

A panel in Herdr's side panel, beside Files and Changes, that lists the open questions
[Tempo](https://github.com/andrebras/tempo) holds for the project in the shown space. Tempo
keeps the questions Claude asks while it works. A click opens a question in the panel: its
context, its options with the recommended one marked, a note box, and its thread. The
person picks an option and sends the answer, sends only a note to ask for more, or
dismisses a question that no longer matters. A notice
says when a new question arrives, a project bar above the list leads to other projects'
questions, and the Tempo button in the tab bar shows the open count while the panel is hidden.

![Tempo](preview.png)

## What you see

- **Sizes:** text follows the terminal font size (`settings().font_size`, 14 when unset).
  Below, `size(n)` means that size minus 1, plus `n`: the list is `size(0)`, labels
  `size(-1)`, question text `size(1)`, the question's title `size(2)`.
- **The panel:** fills Herdr's side panel, bare as Files and Changes are there: no border,
  corners or fill of its own, so the side panel's surface shows through. `foreground`
  text, clipped at its edges. Its content lines up 14px from the side, as the header's.
- **Header:** as Files' and Changes' bare headers: 32px high, 14px side padding, 8px gaps,
  12.5px text, no line under it. Left to right: a back arrow `←` (20px wide, `muted`) only
  while a question is open; "Tempo" (medium weight); then, right-aligned in `dim`, the
  listed project's name, or `Q<n>` while a question is open.
- **Project bar:** under the header, as Tempo's terminal sidebar has it, so it stays two
  lines however many projects wait. 10x6px padding, a 1px `border` line under it; it
  doesn't scroll with the list.
  - **First line:** `◂`, the listed project's name (semibold, cut when too long), `· N
    open` in `muted`, `▸`. The arrows are `muted`, with a `hover` fill.
  - **Second line:** the other projects with open questions, as `name N`, `size(-1)`,
    `dim`, 10px apart, never wrapped: what doesn't fit is cut at the panel's edge. Each
    turns `foreground` on hover. A project with a question that has something new gets
    the new dot after its count.
  - The projects, in name order ignoring case, are those with open questions plus the
    shown space's project and the listed one. No bar while only the shown project has
    open questions and it lists. While the shown space reads or isn't on this computer,
    only the second line shows.
- **List:** scrolls; 8px padding, 2px between rows.
  - **Goal headings:** the goal's name, `size(-1)`, `dim`, 6px above, cut when too long.
    The groups keep Tempo's order (the goal with the newest question first). Questions
    without a goal go under "Other" when any question has a goal, wherever Tempo puts them,
    and with no heading when none has, as on Tempo's page.
  - **Rows:** 6x5px padding, radius 6, `hover` fill on hover. The label (`Q12`, at least
    34px, never wrapped) in `accent`, or `working` while Claude owes a reply to a
    follow-up, with the new dot 5px after it when the question has something new; then,
    2px apart, the title, wrapped; the start-here line, if any; and the facts line.
  - **New dot:** a 7px circle in `done`. A question has something new, as on Tempo's
    page, when Claude asked, reworded or added to it (its `activity` in `tempo list
    --json`) since it was last opened in the panel. None while Claude owes a reply, and
    none on the first read: only what changes later gets one. Opening the question clears
    it.
  - **Badges:** 7px side padding, fully rounded, semibold, `size(-2)`.
  - **Start-here line**, on the question with `start_here`: a "Start here" badge
    (`accent` fill, `accent_foreground` text), then the reason as Tempo has it ("unlocks
    Q2 and Q3") in `accent`, `size(-1)`.
  - **Facts line:** a "quick" badge (`raised` fill, `muted` text) when `quick` is true,
    then how long the question has been open ("open 3 hours", in the largest whole unit,
    as Tempo's page says it), `muted`, `size(-1)`.
  - **Status line**, when there is nothing to list: one `size(-1)` `muted` line. "The tempo
    command wasn't found. Install it with /tempo:install.", the error text, "Reading…",
    "This space isn't on this computer." or "No open questions here."
- **A question:** scrolls; 14x12px padding, 12px gaps. Top to bottom:
  - The label in `accent`, "reworded (version N)" once Claude has reworded it, and the
    goal, these two in `dim`, at `size(-1)`; the title below,
    `size(2)`, semibold; then the facts line (not once the question was answered
    elsewhere) and the start-here line, as in the list.
  - While Claude owes a reply: "Waiting on Claude to answer your follow-up." in `working`
    on `raised`, radius 6.
  - The context, as Markdown at `size(1)`, selectable.
  - The options, 4px apart. Each is radius 8 with 8x6px padding and a 1px border:
    `(a)` in `accent`, the text, and "recommended" in `done` at `size(-1)` on the
    recommended one. The picked option has an `accent` border and `selected` fill; the
    others a `border` border and `surface` fill; `hover` fill on hover.
  - A note box: placeholder "A note, or what you need to know", 3 lines high, growing to
    10. Radius 8, a 1px `input` border, `background` fill, `size(1)`.
  - Three buttons side by side, 8px apart, each a third of the width, 32px high, radius 8,
    medium weight: "Send answer" (`solid` with `solid_foreground` when it can act, else
    `raised` with `dim`), then "Ask for more context" and "Dismiss" (each a `border` border
    on `surface`; `foreground` text when it can act, else `dim`). While sending, the first
    reads "Sending…" and none can act.
  - A `dim` hint at `size(-1)`: "Pick an option to answer. To send only a note, use Ask
    for more context: the question stays open. ⌘Enter in the note does either (Ctrl+Enter
    on Linux). Dismiss closes a question that no longer matters, without an answer."
  - **Thread**, when the question has entries: a "Thread" heading, then one `surface` block
    per entry (radius 6, 8x6px padding): "You" or "Claude" and the time (`YYYY-MM-DD
    HH:MM`) in `dim`, then the text as Markdown. An answer reads `answered (b) <option>`, then
    the note on the next line, the option's text taken from the version the answer was given
    on (`versions` in `tempo show --json`: after a reword the same letter may name another
    option); `answered (b): <note>` when that text isn't found. A new version reads
    `reworded the question: <why>`.

## How it behaves

- **Which questions:** those of the project Tempo finds in the shown space's folder, which
  is the folder of the shown tab's focused terminal (or its first one), else the space's
  folder, else the home folder. A space on another machine has none.
- **Switching spaces:** the panel checks the shown space every 300ms. After each read, it
  learns the project of every space's folder in the background (`tempo list --json` there,
  one folder at a time, once per folder). On a switch to a folder whose project it knows,
  that project's questions show at once, taken from every project's list; for one it
  doesn't know yet, "Reading…" shows, never the last space's list. Either way a fresh read
  starts at once, and a read still running for the last space is dropped. A question open
  for another project closes, and the list goes back to the shown space's project.
- **Project bar:** `◂` and `▸` list the previous and next project, round the list; a name
  on the second line lists that project. It lists until another pick, a switch of space,
  or that project has no open question left (unless one of its questions is open); then
  the shown space's project lists again. The arrows always reach the shown project.
- **Reading:** `tempo list --json --all-projects` (in the home folder) and
  `tempo list --json` (in the shown folder) run together, at once when Tempo's database
  changes. A timer reads too, as a safety net: once a minute while the database is
  watched, otherwise every 4 seconds (every 30 while the window is hidden). A
  read asked for while one runs is done right after it; a read that ends after a newer
  one is dropped.
- **Clicks:** a row opens its question (`tempo show <n> --json --project <p>`); `←` goes
  back to the list. A click on an option picks it, and a second click unpicks it.
- **Send answer** (only with an option picked): `tempo answer <n> <letter> --project <p>
  --version=<shown version>`, with `--note=<note>` when the note isn't empty. Then a
  "Answered Q<n>" notice, and the panel goes back to the list of open questions.
- **A reword while answering:** when the open question reloads at a new version, or Tempo
  refuses the answer ("changed since you looked at it"), the pick is cleared and a notice
  says so: "Claude reworded this question while you were answering it (now version <v>).",
  then "Your pick was cleared: read the options again." and "Your note is kept." as they
  apply. The note stays. A Tempo without `--version` (0.13.4 and older) fails with
  "unrecognized arguments: --version"; the answer is then sent again without it.
- **Ask for more context** (only with a note): `tempo reply <n> --project <p> -- <note>`.
  The note box empties and the question reloads, with "Waiting on Claude…" shown.
- **Dismiss** (always, unless the question left the list): `tempo dismiss <n> --project
  <p>`, with `--note=<note>` when the note isn't empty. Tempo closes the question without
  an answer, moves it to archived, and tells Claude, with the note. Then a "Dismissed Q<n>"
  notice ("Claude will be told."), and the panel goes back to the list of open questions,
  as after an answer. A Tempo without `tempo dismiss` (0.14.0 and older) fails with
  "invalid choice: 'dismiss'"; instead of that text, an error notice says "Dismissing a
  question needs a newer Tempo, one with the tempo dismiss command. Update Tempo, then try
  again." The question stays.
- **Cmd+Enter** (Ctrl+Enter on Linux) in the note does what Send answer does with an
  option picked, else what Ask for more context does with a note, else nothing. Enter and
  Shift+Enter start a new line.
- **A failed send:** an error notice with Tempo's message; the question stays.
- **An open question** reloads when its version or waiting state changes, and closes when
  it is no longer open. With a note typed, it stays instead, so the note isn't lost: a line
  says "Q<n> was answered elsewhere, so it is no longer open. Your note is still here to
  copy." (or "was dismissed elsewhere" when `tempo show --json` has `dismissed`, "was
  withdrawn by Claude" when its `dismissed.author` is `claude`, else archived, from its
  status), the buttons and Cmd+Enter do nothing, and `←` goes back. If it is reopened meanwhile, it can be answered again.
- **New questions:** each read compares the newest `created_at` with the one last
  announced. Up to three new ones get a notice, "Tempo: Q<n> in <project>" with the title,
  for 8 seconds. Whatever its project, a click opens the question when the panel shows
  (and lists its project once it closes), or shows the panel when it is hidden. The first
  read only sets the mark.
- **Count:** the shown space's project's open count is shared as `tempo.badge`; Herdr shows
  it on the Tempo button while the panel is hidden. It follows a space switch at once.
  Other projects' new questions still get their notice.
- **Agent status:** the panel shows none of its own. A question where Claude owes a reply
  has its label in `working`.
- **Palette:** "Show or hide Tempo" toggles the panel. "Show the open questions" only shows
  it (`layout.select` with `show`), so it never hides it.
- **Never:** edits or deletes a question (a dismissal only archives it), opens Tempo's database itself, or touches the
  network.

## Built from

- **Mod:** `mods/tempo/` with `main.js` (the view), the modules it imports that know
  nothing about Herdr (`text.js`, `questions.js`, `commands.js`, `timing.js`,
  `reads.js`, `note.js`, `answer.js`, `dismiss.js`), `icon.svg` (the button's icon) and `mod.json`:
  `place: "none"`, title "Tempo", `panel: {title: "Tempo", icon: "icon.svg"}`, and two
  palette entries in group "Tempo": "Show or hide Tempo" (`layout.toggle {id: "panel",
  stack: "panel-body", child: "panel-tempo"}`, words `questions sidebar panel`) and "Show
  the open questions" (`layout.select {stack: "panel-body", child: "panel-tempo", show:
  true}`, words `questions`).
- **Keys:** `keys.json` binds Cmd+Shift+T in the `global` section to the same
  `layout.toggle` as "Show or hide Tempo", so the key shows and hides the panel.
- **Libraries:** `View` and `div` from `gpui-kit`; `h_flex`, `v_flex`, `Textarea`,
  `TextareaState` and `TextView` (Markdown, with `raw_html(false)`) from `gpui-base`.
- **Herdr functions:** `spaces`, `panes`, `layout`, `theme`, `settings`, `window`, `home`,
  `exec`, `watchFolder`, `notify`, `shared`, `setShared`, `nextCommand`, `checking`.
- **Commands:** `layout.select {stack: "panel-body", child: "panel-tempo", show: true}`
  from a notice; the mod's own `tempo.open` and `tempo.open:<n>:<project>`.
- **Programs:** `/bin/sh -c "command -v tempo"`, else `~/.local/bin/tempo` when
  `/bin/test -x` passes; `tempo list`, `show`, `answer`, `reply` and `dismiss` as above, with a
  15-second limit on the reads; `/bin/test -e` to find the database.
- **Watched:** `~/.claude/tempo`, or `~/.claude/open-questions` (its name before a rename),
  whichever holds `questions.db`.
- **Shared values:** `tempo.announced` (the newest `created_at` announced),
  `tempo.badge` (the count) and `tempo.opened` (each open question's `activity` when it was
  last opened, for the new dot).
- **Tests:** `tests/` runs with `node --test`, without Herdr.

## Watch out

- **The `panel` key exists only in a fork of Herdr**
  ([andrebras/herdr-app](https://github.com/andrebras/herdr-app)). On the Herdr released at
  herdr.dev the panel does not appear.
- **Watch only** `questions.db` and `questions.db-wal`. Every read touches `-shm`, so
  watching it starts a read after every read.
- **Compare with `?? null`:** with no shown space, `undefined` and `null` must not count as
  a change, or each draw starts a read that draws again, without end.
- **Pass the note as one word** (`--note=<note>`, for an answer and a dismissal) and the follow-up after `--`, so text that
  starts with a dash isn't read as an option.
- `tempo show --json` has no waiting state; take it from the list.
- **Redraw once a minute** while the panel shows: a read draws only when the questions
  change, so the ages ("open 3 hours") would stop moving.
- **The note box types the line break before it reports Cmd+Enter** (its `submit` event,
  with `secondary` set). Take out the `\n` just before the cursor before sending.
- A database set with `TEMPO_DB`, or a branch's own, isn't watched; the timer still reads
  it.
- Under `herdr-app check` (`checking()`), run no programs and start no timers.
- macOS and Linux only: it calls `/bin/sh` and `/bin/test`.

## Done when

- `herdr-app check mods/tempo` passes.
- The Tempo button shows and hides the panel beside Files and Changes.
- In a project with questions under two goals and one without, the panel lists them under
  three headings, the one without a goal last under "Other".
- A question added with `--start-here "unlocks Q2"` shows "Start here" and "unlocks Q2";
  one with a recommended option and at most three options shows "quick"; each shows
  "open 1 minute" and the age moves on while the panel shows.
- Clicking a question shows its context, its options with "recommended" on the right one,
  the note box and the three buttons; "Send answer" stays dim until an option is picked.
- Picking an option and sending answers it in Tempo, shows "Answered Q<n>" and goes back
  to the list.
- A note sent with "Ask for more context" appears in the thread, and the waiting line
  shows.
- "Dismiss" with a note shows "Dismissed Q<n>" and goes back to the list; `tempo show <n>`
  has the question archived and dismissed, with the note. With Tempo 0.14.0 it shows the
  notice that a newer Tempo is needed, and the question stays open.
- `tempo add` in another terminal shows a notice within a few seconds, and the list gains
  the question.
- With open questions in another project too, the bar's second line names it with its
  count; clicking it lists that project's questions, and the arrows lead back. With many
  projects waiting, the bar stays two lines. A notice for another project's question
  opens it.
- With the panel hidden, the Tempo button shows the shown project's open count; it changes
  when a question is answered and when another space shows.
- With `tempo` missing from `PATH` and `~/.local/bin`, the panel says "The tempo command
  wasn't found."
