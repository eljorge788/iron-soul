# Iron Soul

Chris's daily discipleship app (Reading, Prayer, Journal), a sister app to Arc & Iron and Iron Canteen, published with
GitHub Pages at https://eljorge788.github.io/iron-soul/

## Layout
- `index.html`: the whole app (markup, CSS and JS in one file, no build step). Five views (`#v-today`, `#v-programs`,
  `#v-journal`, `#v-awards`, `#v-set`) switched by the bottom tab bar (`showTab()`).
- `content/*.js`: one file per program. Each pushes onto `window.IS_PROGRAMS` and is loaded by a `<script>` tag in
  index.html and listed in `CORE` in `sw.js`. Program: `{id, name, kind, when, desc, art, weeks:[{t, ref, by, draft?, days:[day]}], close?}`.
  Day: `t` title, `ref` passage, `v` verse text + `ver` its version (only text quoted from the guides or checked), `r` reflection
  paragraphs, `q` `{x, by}` sermon quote, `p` prayer, `j` journal question, `j2` deeper question (Deep length), `go` Take it further.
  Don't draft placeholder weeks ahead of a sermon (Chris, Dec 15 2026). The next unpreached week of a current series is
  `{t, soon:'After the Dec 20 sermon', days:[]}`: Programs shows it with a Coming soon tag, and Today shows a Coming soon card
  once the person is caught up (a program with a soon week never counts as finished). When the sermon is written, fill its 7 days
  in place and remove `soon` (it's the last week, so no day positions move). `draft:true` (Draft tag) remains only for old data.
- Every week is 7 days (Dec 15 2026; Chris's call): series and season weeks run days 1-5 from the sermon guide, day 6 one more passage on the theme,
  day 7 "Rest and remember" (looks back over the week). New sermon weeks are written as 7 days. All kinds default to every day; a program can set `days:[0-6]`.
- Changing the length of a published week shifts day positions: add a `RESHAPE` entry in index.html (`[flag, pid, old week lengths, new]`),
  which moves saved `ent` keys once (flags in `S.mig`, also applied to restored backups) and marks added days behind the person's progress `skip:1`.
  Pathways (`content/pathways.js`, eight programs) use weeks as levels: `Basics` first; add a level by appending a week and
  update `soon`. Badges for a level use `lvl(pid, weekIndex)`.
- Scheduler: each run has `days` (0=Sun). Today shows a rest card on unscheduled days; a missed day only breaks the streak
  if some running program was scheduled that day.
- `sw.js`: service worker. Network-first for the page and `content/` (so new weeks reach phones on next open), cache-first
  for the rest. Bump `CACHE` when changing icons or the manifest.
- `icons/badge.svg` is the master logo (round badge: two forged nails bound in a stitched leather band, "IRON SOUL" / "READ · PRAY · JOURNAL"); PNGs are rendered from it with resvg.

## Data
localStorage key `ironsoul`: `{v:1, set, runs:[{rid,pid,start}], cur, ended:[...], ent:{"pid:idx":{read,pray,journal,go,ja,ja2,date,done,touched}}, prayers:[{id,t,ts,ans,note}], ach}`.
- `idx` is a day's position in the flattened program, so **never reorder, insert into, or delete days of a published program**;
  only append weeks or reword in place. Never remove a program id.
- A day is done when every part turned on in Settings has a timestamp; `date` is the day it was finished. Streaks are recounted
  from `ent` dates; today unfinished doesn't break a streak.
- Earned awards (`ACH`) are never taken away and ids never change.
- Backup files use `app: "iron-soul"`; restore merges (journal text from both is kept) and never deletes.
- Partner cards (Settings, off by default) read `ironcanteen` (water vs goal), `ironflow-logs` (workouts logged today) and `ironflow-today`
  (Arc & Iron's scheduled sessions, `{date,due:[{label,min}],done:[{title,min}]}`) from localStorage (same origin, eljorge788.github.io).
  Iron Soul writes `ironsoul-today` `{date,t,ref,v,ver,pname,done}` for the sister apps' "Today's verse" card. iOS home-screen apps keep separate storage.

## Voice and content
Content comes from the Grove's sermon series and Chris's discussion guides: overview, series arc, key verses, questions with a
sermon quote under each, closing prayer, Take it further. Warm, direct, honest about brokenness, grounded in grace; mission line
"To be changed by Christ, to love like Christ." Prayers follow the guides' closing pattern and end "In Jesus' name, amen."
Quote Scripture briefly with its version label; whole passages open on Bible Gateway in the reader's chosen version.

## Backups
Backups (IronBackup, shared with the sister apps; keep the three copies the same): an inline `<script>` before the main one holds the module and its `IronBackup.init({...})` config. On the first open of each day, before the app runs, it copies the app's own localStorage keys into IndexedDB (`<app>-snapshots`, store `snaps`, keyed by day): the last 7 days, one per week for 5 more weeks, and always the largest copy, so a wipe can't push good copies out. Restoring a copy (two taps, Settings backup section `#ibPanel`) replaces the app's keys and reloads; the data it replaced is kept as `undo` ("Before your last restore"). Save backup hands the normal backup file (`bkData()`) to the share sheet (Save to Files → iCloud Drive), falling back to a download; meta in localStorage `ib-<app>` `{last, every (days, 0 = off, default 7), snooze}`. When `last` is older than `every` and there is data, `[data-ib-card]` shows a Time for a backup card. A web app can't write to iCloud on its own, so the off-phone copy always takes the user's tap. Restore from a backup file is unchanged (merges). The card sits above Today's body; `own` is the `ironsoul` key (not `ironsoul-today`).

## Failed saves and damaged data
IronSafe, shared with the sister apps; keep the three copies the same: an inline module right after IronBackup. `fail()` / `ok()` show and clear the red NOT saved bar, `setAside(key,raw)` copies unreadable data to `<key>-damaged`, `damaged(key)` shows the bar that leads to the automatic copies. Every function that writes the app's data must call `fail()` when the write throws, and nothing may say Saved unless the write worked. `save()` returns true or false, and toasts stay quiet while the bar is up.

## Feedback
Feedback (IronFeedback, shared with the sister apps; keep the three copies the same): an inline `<script>` right after the IronBackup one holds the module and its `IronFeedback.init({app,label,mount:'fbPanel'})`. It draws Send feedback in `#fbPanel` (section marked `data-fb-box`, hidden until `FORM` in the module has the Google Form's `formResponse` URL and `entry.<id>` names for app, type, msg, contact, info). A note is posted with fetch `mode:'no-cors'` (the reply can't be read); it waits in localStorage `fb-outbox` until the request goes out and is retried on `online` and on the next open. Only the note, the optional contact and `info` (app name, version from `document.lastModified`, home-screen app or browser, device kind) are sent, never the app's data. Responses land in the developer's Google Sheet. Copy promises: contact is optional, shared only with the developer and only to answer; no information or data from these apps will ever be sold. Keep those promises true if this changes.

## What's new
What's new (IronNews, shared with the sister apps; keep the three copies the same): an inline `<script>` right after the IronFeedback one holds the module and its `IronNews.init({app,label,mount:'newsPanel',used,list})`. `list` is this app's own changelog, newest first: `[{id:'YYYY-MM-DD' (add a letter for a second entry the same day), items:[one plain sentence per change, saying where to find it]}]`. localStorage `news-<app>` `{seen}` holds the newest id this phone has shown. On a phone that has never saved anything for the app (`used()` false at startup, before the main script runs), everything is marked seen quietly; otherwise `[data-news-card]` (top of the main screen, above the backup card) shows "New in <app>: N updates" with See what's new (lists every unseen entry) and ✕ / Got it (marks the newest seen). Settings has a What's new section (`#newsPanel`) with the full history.

## Tour and guide
Tour and guide (IronTour, shared with the sister apps; keep the three copies the same): an inline `<script>` right after the IronNews one holds the module and its `IronTour.init({app,label,tabSel,guideWhere,mount:'tourPanel',used,canStart,steps,guide})`. `steps` are the tour stops `{tab,sel,open,t,x}` (tab switched by clicking `tabSel` with % = tab name; null = no switch); the last stop is always `#tourBox`, the How it works section, so new users learn where the full guide is. `guide` is `[{h,items:[{t,x,tab,sel,open}]}]`, drawn in `#tourPanel` with Take the tour and a Show me per topic (a one-stop tour of that element; closed `<details>` around it are opened; a target that isn't on screen yet says so). The tour dims the page with a highlight hole and a bubble (Back / Next / Skip, Esc and arrow keys). localStorage `tour-<app>` `{s}`: 'new' on a phone with nothing saved for the app at startup, then the tour starts by itself once `canStart()` is true (`canStart` is always true) and becomes 'done'; 'offer' for existing users, who get a one-time `[data-tour-card]` card (Start tour / No thanks → 'no'); 'done' after finishing or skipping. When a feature is added, moved or renamed, update its tour stop or guide topic in the init call (every `sel` must exist; the tests check them).

## Working on it
- When a change users will notice ships, add an entry at the top of the What's new `list` and update the tour or How it works guide if it changes what they describe (in the `IronNews.init` call) in the same push: plain words, one line per change, saying where to find it. Behind-the-scenes fixes don't get an entry.
- Test before pushing: a jsdom smoke test (start a program, mark parts, write a journal answer, reload, check it survives, restore a backup).
- Pushing to `main` publishes the site within a couple of minutes.
