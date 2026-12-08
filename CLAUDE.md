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
  A week with `draft:true` shows a Draft tag until the sermon is preached and the week is rewritten.
- Kinds: `series` and `season` default to Mon–Fri, `month` (one 31-day week) and `path` default to every day. A program can set `days:[0-6]`.
  Pathways (`content/pathways.js`, eight programs) use weeks as levels: `Basics` first; add a level by appending a week and
  update `soon`. Badges for a level use `lvl(pid, weekIndex)`.
- Scheduler: each run has `days` (0=Sun). Today shows a rest card on unscheduled days; a missed day only breaks the streak
  if some running program was scheduled that day.
- `sw.js`: service worker. Network-first for the page and `content/` (so new weeks reach phones on next open), cache-first
  for the rest. Bump `CACHE` when changing icons or the manifest.
- `icons/badge.svg` is the master logo (round badge: two forged nails bound in a stitched leather band, "IRON SOUL" / "READ · PRAY · JOURNAL"); PNGs are rendered from it with resvg.

## Data
localStorage key `ironsoul`: `{v:1, set, runs:[{rid,pid,start}], cur, ended:[...], ent:{"pid:idx":{read,pray,journal,go,ja,ja2,date,done,touched}}, prayers:[{id,t,ts,ans}], ach}`.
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

## Working on it
- Test before pushing: a jsdom smoke test (start a program, mark parts, write a journal answer, reload, check it survives, restore a backup).
- Pushing to `main` publishes the site within a couple of minutes.
