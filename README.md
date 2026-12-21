# Region 1 Basketball — standalone website

A self-contained static copy of the Region 1 Basketball hub. No server,
no build step, no external requests at runtime (system font stacks only).
Open `index.html` from any static host, or serve the folder with any
static file server.

## Files

- `index.html` — page markup. Teams, rankings, spotlight, live-score
  links and footer are hardcoded here (they change rarely).
- `styles.css` — all styling (crimson/black, light + dark mode).
- `app.js` — Boys/Girls toggle, district chips, team search, and the
  scores renderer. Loads `scores.json` on page load. Team names in game
  rows link to that school's ArbiterLive Teams page for the 15 Region 1
  schools (map `TEAM_LINKS` in app.js); opponents from outside Region 1
  render as plain text. The team directory rows in `index.html` link the
  same way.
- `scores.json` — ALL time-sensitive data: today's slate, recent finals,
  the ledes, and the "updated as of" timestamp. This is the only file an
  hourly refresh job needs to rewrite.

## Updating scores (for the hourly job)

Rewrite `scores.json` only — never touch the markup. Keep this schema:

```json
{
  "updated_as_of": "Tuesday, December 8, 2026, 1:48 AM CT",
  "today_label": "Tuesday, December 8, 2026",
  "today_lede": "Tuesday, December 8, 2026 — slate via the Kentucky High School Sports scoreboard. Times are Central.",
  "today": {
    "boys":  [ {"away","home","connector","time","status"} ... ],
    "girls": [ ... ]
  },
  "finals_lede": "Monday, December 7, ... — Region 1 results via ...",
  "finals": [ blocks ... ]
}
```

Game object fields:

- `away`, `home` — team names (away = visitor, home = host).
- `connector` — `"at"` renders "Away at Home" (away listed first,
  score away–home); `"vs"` renders finals winner-first (score
  winner–loser) and scheduled games home-first. Use `"vs"` only when
  the source lists the teams that way (neutral-site / Hoopfest
  style games).
- `time` — e.g. `"7:30 PM"` or `"TBA"` (shown in the time chip).
- `status` — `"scheduled"` (no score yet) or `"final"`.
- Finals only: `away_score`, `home_score`, `winner` (`"away"` or
  `"home"` — the winner's name renders in crimson), `note` (short
  recap line, plain text).

Finals blocks, in display order:

- `{"type":"group","label":"Boys — Final · Monday, Dec. 7","games":[...]}`
  — a date-label row followed by game cards. A group may also carry a
  `"note"` rendered as a paragraph under its games.
- `{"type":"note","text":"..."}` — a standalone note paragraph
  (e.g. "Still awaiting a reported score…").

## Standing corrections — do not reintroduce scoreboard errors

- **McCracken County Dec 5 played Charleston, 3:30 PM, at Vienna.**
  The scoreboard lists this as "McCracken County at South Laurel" or
  "TBA" — both are wrong. Never put South Laurel back for Dec 5.
- Dec 4 Hoopfest opponents are TBA on the scoreboard; the verified
  matchups are McCracken vs Huntsville (AL) and Marshall vs McCallie
  (TN). Keep those instead of "TBA".
- **Dec 11 boys: Graves County 80, St. Mary 70** (verified on
  ArbiterLive, flagged by Cory Dec 12). The scoreboard lists it as
  64–61 — wrong. Never put 64–61 back for that game.
- **Dec 12: Roger Bacon vs Community Christian is NOT Paducah.**
  Roger Bacon's Dec 12 opponent is Community Christian Academy of
  Independence, KY, at the John Turner Classic in Newport. Paducah
  Community Christian does not play Dec 12. Never list a Roger
  Bacon–Community Christian game or final as a Region 1 game.
- **Dec 12 boys: Marshall County's opponent is Southwind (TN),**
  7:30 PM at Reed Conder Gym (MC Showcase; MaxPreps lists it from
  both schools' sides). Arbiter's Charleston entry is wrong —
  Charleston (MO) has no Dec 12 game. Never list Charleston for
  this game.
- **Dec 15 boys finals (scoreboard never posted them; verified
  Dec 16 from Ballard Memorial Sports Pics and YourSportsEdge):**
  Hickman County 55, Ballard Memorial 38 at Barlow; Trigg County
  74, Christian Fellowship 31 at Trigg County (Wildcat Gym — the
  scoreboard had the site reversed). Never revert these to
  "no score reported."
- **Wed Dec 16: no Region 1 games.** The scoreboard's Dec 16 page
  duplicates Thu Dec 17's slate (Fulton City at Crittenden County,
  Graves County at Paducah Tilghman, Christian Fellowship at the
  CCA Christmas Tournament — all Dec 17, verified on ArbiterLive/
  MaxPreps and flagged by Cory Dec 16). Never list those three
  as Dec 16 games. Watch for the feed duplicating the next day's
  slate onto today again.

- **Dec 17/18 girls: Paducah Tilghman at Crittenden County was
  played Thu Dec 17** (Crittenden County 65, Paducah Tilghman 27,
  per ArbiterLive). The scoreboard lists that final on its Dec 18
  page and the Dec 18 7:30 PM game was canceled. Never list it as
  a Dec 18 game; it belongs in the Dec 17 girls finals.
- **Sat Dec 19 boys: nine games; the feed misses four and invents
  one** (flagged by Cory, audited Dec 19 against KyTicker,
  YourSportsEdge, and MaxPreps). Missing from the feed: Christian
  Fellowship at Dresden (TN) 12:30 PM CT; Livingston Central at
  Community Christian (Paducah) 5:00 PM CT; Paducah Tilghman vs
  Daviess County 5:30 PM CT at the Owensboro Sportscenter;
  Marshall County vs Louisville Ballard 8:00 PM CT, King of the
  Bluegrass nightcap at Fairdale. Never drop those four. The
  feed's "St. Mary at Livingston Central, noon" is wrong: St.
  Mary hosts Hancock County at 2:00 PM in the St. Mary Christmas
  Classic in Paducah, and Union County–Hickman County (noon) and
  Trigg County–Carlisle County (6:00 PM) are neutral-site Classic
  games in Paducah too.

## Known issues carried over from the artifact (not fixed here)

- The Mustangs Spotlight still describes Dec 4 games as "Tonight"
  (10:00 PM vs Huntsville, girls vs Henderson County) even though
  both are already finals. Refresh the spotlight text in `index.html`
  before publishing.
- The footer still says "This page doesn't update itself." Remove or
  reword that sentence once the hourly `scores.json` update is live.

Standing correction (Dec 21, 2026, audited against KyTicker, YourSportsEdge, ArbiterLive — feed misses games): Mon Dec 21 true slate is 9 boys / 3 girls. Feed misses boys Hancock vs Hickman noon, Mayfield at Stewart County (TN) 3:00, Union vs St. Mary 4:00, Bowling Green vs McCracken 4:30 at Henderson, Russellville vs Carlisle 6:00 (St. Mary Classic games in Paducah); girls McCracken vs Taylor County 2:30 at Bullitt East, Marshall at Notre Dame 6:00. Never drop those because feed omits them. Sun Dec 20 girls final McCracken 52, Boyle County 41 at Bullitt East — never revert to "no games Sunday."
