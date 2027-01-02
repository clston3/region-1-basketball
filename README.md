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

Standing correction (Dec 22, 2026, audited against YourSportsEdge's St. Mary Christmas Classic bracket, ArbiterLive, MaxPreps, and school schedules — feed misses games and duplicates one): Tue Dec 22 slate found so far is 7 boys / 3 girls. Feed misses boys Hickman County vs University Heights 2:00 PM (St. Mary Classic fifth-place, Paducah), Carlisle County at St. Mary 6:00 PM (St. Mary Classic championship, Paducah — both won Dec 21 semifinals), Mayfield at Clarksville Academy (TN) 6:00 PM, and McCracken County at Henderson County 7:30 PM; girls McCracken County vs Nicholas County 1:00 PM CT at Bullitt East. Never drop those because the feed omits them. Marshall County does NOT play Dec 22 — its Dec 21 win over Male was its last King of the Bluegrass game; never add a Marshall finale for Dec 22. Feed errors Dec 22: Calloway County boys play at Marion (IL) 3:00 PM in the Southern Illinois Shootout — the feed's duplicate "Calloway County at Marion County" is bogus; Ballard Memorial vs Whitesville Trinity 4:00 PM is a neutral WXMZ Classic game at Ohio County, not at Whitesville; Calloway County girls host Muhlenberg County 2:30 PM in Murray (feed reverses it). Dec 21 boys Beech–Graves County was neutral at South Warren, not in Mayfield.

Standing correction (Dec 24, 2026 — feed duplicates future games onto Christmas Eve): Thu Dec 24 has NO Region 1 games. The scoreboard's Dec 24 pages list boys Graves County at Thomas Nelson, St. Mary at Lexington Christian, St. Mary vs South Laurel, and girls St. Mary at Allen County-Scottsville, Ballard Memorial (Kelly Classic), Ballard Memorial at Thomas Nelson — all duplicates (same game IDs) of Dec 26/27 games. Never list those as Dec 24 games; Dec 24 stays empty.

Standing correction (Dec 25, 2026 — feed duplicates future games onto Christmas Day): Fri Dec 25 has NO Region 1 games. The scoreboard's Dec 25 pages list boys Graves County at Thomas Nelson (game 12327, real Dec 26), St. Mary at Lexington Christian (4086, Dec 27), St. Mary vs South Laurel (12333, Dec 27), and girls St. Mary at Allen County-Scottsville (15043, Dec 27), Ballard Memorial Kelly Classic PPD (10930, Dec 27), Ballard Memorial at Thomas Nelson (17869, Dec 27) — all duplicates of Dec 26/27 games. Never list those as Dec 25 games; Dec 25 stays empty.

Standing correction (Dec 26, 2026 — Eastern tip time): Sat Dec 26 boys Graves County vs Thomas Nelson is at the Taylor County Farm Bureau Holiday Classic in Campbellsville (Eastern Time). The scoreboard's 4:30 PM is ET, so the site (Times are Central) lists it as 3:30 PM CT with the ET time in the note. Never list it as 4:30 PM CT. No Region 1 girls games Dec 26 on the scoreboard; Fri Dec 25 stays empty (feed duplicates, above).

Standing correction (Dec 27, 2026 — feed blanks a final, misses two boys games, invents one): Sat Dec 26 boys final Graves County 69, Thomas Nelson 61 at Campbellsville (AP/ScoreStream via Reflector; feed still blank) — never revert to scheduled/no score. Sun Dec 27 slate found so far is 3 boys / 2 girls: boys St. Mary vs South Laurel 2:00 PM CT (3:00 ET, Jim Rose Classic at Lexington Christian), Graves County vs Glasgow 5:00 PM CT (6:00 ET, Campbellsville — Glasgow beat Marion County 72-55 Dec 26), Marshall County vs Simon Kenton 8:00 PM CT (9:00 ET, White, Greer & Maggard at Lexington Catholic); girls Ballard Memorial vs Thomas Nelson 5:15 PM CT (6:15 ET, Kelly Holiday Classic at Bourbon County), St. Mary at Allen County-Scottsville 5:45 PM CT (Lady Invitational of the South). Feed misses Graves and Marshall Dec 27, adds a bogus second St. Mary boys game vs Lexington Christian (TBA — that pairing is Dec 28), duplicates the Dec 27 slate onto Dec 26, and lists a postponed TBA at Ballard Memorial girls entry that is not a separate game. Never drop Graves/Marshall or re-add the bogus St. Mary-Lexington Christian or TBA-Ballard lines for Dec 27.

Standing correction (Dec 27, 2026 afternoon — feed still blank on a finished game): Sun Dec 27 boys final St. Mary 58, South Laurel 49 at the Central Bank Jim Rose Classic at Lexington Christian (PrepSpin box-score report, Griffin Mayes 22 points; kyhssports feed still showed only the 3:00 PM ET tip with no score at 4:18 PM CT). Never revert this to scheduled/no score because the feed is blank.

Standing correction (Dec 27, 2026 evening — feed still blank on finished games; verified on MaxPreps schedules): Sun Dec 27 boys final Glasgow 68, Graves County 52 at Campbellsville; girls final St. Mary 65, Allen County-Scottsville 44 in the Lady Invitational of the South. Never revert either to scheduled/no score because the kyhssports feed is blank.

Standing correction (Dec 27, 2026 late evening — feed still blank/missing finished games; verified on PrepSpin): Sun Dec 27 boys final Marshall County 65, Simon Kenton 45 at the White, Greer & Maggard Holiday Classic at Lexington Catholic (Matthew Langhi 34 points; kyhssports feed omits this game entirely). Never revert to scheduled/no score or drop it because the feed omits it. Ballard Memorial girls vs Thomas Nelson (Kelly Holiday Classic) still had no reported final as of 10:04 PM CT Dec 27.

Standing correction (Dec 28, 2026 — feed misses tournament continuations and same-name school): Mon Dec 28 slate found so far is 8 boys / 13 girls. Feed misses boys Mayfield vs RePublic (TN) 1:00 PM, Marshall County vs Taylor County 7:30 PM CT (8:30 ET, WGM quarterfinal at Lexington Catholic — Taylor beat Ryle 75-48 Dec 27), Graves County's Campbellsville placement game (opponent/time TBA after the Dec 27 Glasgow loss); girls Paducah Tilghman at Clarksville (TN) 1:30 PM, Fulton County vs White Station (TN) 3:00 PM, St. Mary Lady Invitational of the South quarterfinal (opponent Russell County/Davidson Academy winner, time TBA). Feed's St. Mary at Lexington Christian TBA is wrong — St. Mary plays Montgomery County 3:30 PM CT (4:30 ET) in the Jim Rose semifinal; never re-add Lexington Christian for Dec 28. Community Christian at Bishop Brossart Dec 28 is the Independence, KY school (Dave Schabell Classic), NOT Paducah — never list it. ET-venue tips converted to Central: Murray-Muhlenberg 2:45 PM CT (3:45 ET, Central Hardin), Calloway girls-Pisgah 12:30 PM CT (1:30 ET, Orlando), Ballard Memorial girls-Male 5:15 PM CT (6:15 ET, Bourbon County).

Standing correction (Dec 28, 2026 afternoon — feed still blank on a finished game; verified on ArbiterLive): Mon Dec 28 girls final Webster County 44, Mayfield 40 in the Murray Bank Lady Tiger Classic in Murray. Never revert this to scheduled/no score because the kyhssports feed is blank.

Standing correction (Dec 28, 2026 evening — feed still blank on finished games; verified on PrepSpin and MaxPreps schedules): Mon Dec 28 finals Montgomery County 78, St. Mary 63 (boys, Jim Rose semifinal at Lexington Christian; Jude Harmon 22); Murray 74, Muhlenberg County 68 (boys, Central Hardin); Graves County girls 57, Hancock County 36; Paducah Tilghman girls 44, Clarksville (TN) 32 — tip was 12:30 PM CT, and MaxPreps' second 1:30 PM Clarksville entry is Clarksville, TX, a conflation, never list it; Marshall County girls 71, Edmonson County 47. Graves County boys' Campbellsville placement game is vs Wayne County, 5:00 PM CT (6:00 PM ET), not TBA. Never revert these to scheduled/no score because the kyhssports feed is blank.

Standing correction (Dec 28, 2026 evening — feed still blank on a finished game; verified on ArbiterLive): Mon Dec 28 girls final Webster County 53, Murray 48 in the Murray Bank Lady Tiger Classic in Murray. Never revert this to scheduled/no score because the kyhssports feed is blank.

Standing correction (Dec 28, 2026 late evening — feed still blank/missing finished games; verified on MaxPreps Kentucky scoreboard): Mon Dec 28 slate found so far is 9 boys / 13 girls. Feed misses boys Paducah Tilghman at Westview (TN) 7:30 PM in Martin — never drop it. Finals: Graves County boys 78, Wayne County 67; Carlisle County boys 63, South Warren 58; Taylor County 67, Marshall County boys 30; McKenzie (TN) girls 55, Murray 43; McKenzie (TN) girls 72, Mayfield 36; Ballard Memorial girls 62, Male 51; Carlisle County girls 70, Whitesville Trinity 49; Graves County girls 62, Butler County 43. St. Mary girls' Lady Invitational of the South quarterfinal opponent is Russell County (not TBA). Never revert these to scheduled/no score because the kyhssports feed is blank. Note: MaxPreps lists Sun Dec 27 Ballard Memorial girls 57, Thomas Nelson 53, conflicting with the kyhssports final 56-38 already on the site — unresolved, keep 56-38 unless a third source confirms otherwise.

Standing correction (Dec 28, 2026 late evening — feed blank on a finished game; verified on MaxPreps Kentucky girls scoreboard): Mon Dec 28 girls final Russell County 54, St. Mary 48 in the Lady Invitational of the South quarterfinal at Allen County-Scottsville. Never revert this to scheduled/no score because the kyhssports feed is blank. Still no reported final as of 9:50 PM CT Dec 28 for boys Mayfield–RePublic, Calloway County at East Robertson, Paducah Tilghman at Westview, or girls Fulton County–White Station (all "Missing score" on MaxPreps).

Standing correction (Dec 29, 2026 — same-name school and feed misses tournament continuations): Tue Dec 29 slate found so far is 5 boys / 4 girls. Dixie Heights vs Community Christian Dec 29 is the Independence, KY school at the Dave Schabell Classic at Bishop Brossart, NOT Paducah Community Christian — never list it. Feed misses boys Marshall County vs TBA 3:30 PM CT (4:30 ET, White, Greer & Maggard at Lexington Catholic, ArbiterLive) and girls Mayfield in the Murray Bank Lady Tiger Classic (opponent/time TBA); never drop those because the feed omits them. McCracken County vs Owensboro Catholic 4:00 PM CT is at Franklin-Simpson (neutral), not at Owensboro Catholic. Calloway County girls' KSA Orlando tip is 8:00 AM CT (9:00 AM ET). Dec 28 finals archived as 6 boys / 12 girls finals plus 3 boys / 1 girls with no score reported yet (Mayfield–RePublic, Calloway County at East Robertson, Paducah Tilghman at Westview, Fulton County girls vs White Station).

Standing correction (Dec 29, 2026 morning audit against ArbiterLive schedules for all 15 schools and YourSportsEdge — feed misses most tournament continuations): Tue Dec 29 slate found so far is 10 boys / 9 girls, not 5/4. Feed misses boys Carlisle County vs Daviess County 3:45 PM (H&H at Logan County), Murray vs Southern 1:00 PM CT (2:00 ET, Central Hardin), Paducah Tilghman vs Humboldt (TN) 5:30 PM at Westview, Mayfield vs Lovett (GA) 6:00 PM CT (7:00 ET, Gatlinburg), Ballard Memorial Bomber Classic semifinal 7:15 PM in Barlow (opponent Union County/Edmonson County winner, TBA); girls Mayfield vs Hancock County 10:00 AM, Murray vs Union County 10:00 AM, Graves County vs McKenzie (TN) 11:30 AM (all Murray Bank Lady Tiger Classic in Murray), Carlisle County vs Greenwood 2:00 PM (Logan County), Paducah Tilghman vs Sycamore (TN) 3:30 PM at Stewart County, Ballard Memorial vs St. Henry 5:15 PM CT (6:15 ET, Bourbon County). Calloway County girls' Orlando opponent is Martins Mill, 8:00 AM CT. Marshall County girls play AT Ohio County 6:00 PM (Dairy Queen Classic), not at home. Fulton City boys play AT Christian Fellowship 4:30 PM (girls 3:00 PM same site), not at home. Dec 28 finals added: Mayfield boys 55, RePublic (TN) 27; Westview (TN) 69, Paducah Tilghman boys 58. Graves County girls' Dec 28 wins over Hancock County and Butler County were at the Murray Bank Lady Tiger Classic in Murray, not at home in Mayfield; Marshall County girls' Dec 28 win over Edmonson County was at Ohio County. Never revert these because the kyhssports feed omits them.

Standing correction (Dec 29, 2026 second morning audit against MaxPreps, ArbiterLive, YourSportsEdge, KyTicker — feed misses one more girls game): Tue Dec 29 slate found so far is 10 boys / 10 girls, not 10/9. Feed misses girls St. Mary vs Christian County 5:30 PM in the Lady Invitational of the South at Allen County-Scottsville (YourSportsEdge Dec 29 and ArbiterLive Christian County schedule) — never drop it; when the final posts keep that matchup. Marshall County boys' Dec 29 White, Greer & Maggard opponent is Henderson County, 3:30 PM CT (4:30 ET) at Lexington Catholic (bracket: Henderson lost to North Laurel, Marshall lost to Taylor County Dec 28) — not TBA. Mon Dec 28 girls final White Station (TN) 78, Fulton County 26 — never revert to no score reported. Still unresolved Dec 29 morning: St. Mary boys vs Lexington Christian tip time (bracket-inferred 3:30 PM CT, no direct listing — keep TBA until confirmed), Ballard Memorial boys' Bomber Classic semifinal opponent (Union County/Edmonson County winner), and Dec 28 boys Calloway County at East Robertson final (still unreported).

Standing correction (Dec 29, 2026 late morning — feed lists opponent as TBA): Tue Dec 29 girls final Martins Mill 52, Calloway County 41 in the KSA Holiday Tournament in Orlando (kyhssports final "TBA 52, Calloway County 41"; opponent Martins Mill per Dec 29 morning audit). Never revert to scheduled or to a TBA opponent.

Standing correction (Dec 29, 2026 afternoon — feed still shows scheduled/TBA; verified PrepSpin): Tue Dec 29 boys final Lexington Christian 101, St. Mary 66 in the Central Bank Jim Rose Classic at Lexington Christian (Jude Harmon 25 points). Never revert this to scheduled/TBA because the kyhssports feed is blank.

Standing correction (Dec 29, 2026 afternoon — feed still blank on finished games; verified on MaxPreps Kentucky scoreboard): Tue Dec 29 finals White House Heritage (TN) 64, Calloway County boys 51 in the Big M Christmas Classic at East Robertson; Christian Fellowship girls 55, Fulton City 21. Never revert these to scheduled/no score because the kyhssports feed is blank. MaxPreps also lists Ballard Memorial boys vs Ohio County Dec 29 — that is wrong: Ohio County plays Caldwell County in the 5:30 PM Bomber Classic semifinal, and Ballard Memorial plays the Union County/Edmonson County winner at 7:15 PM (that Dec 28 final was still unreported Dec 29 afternoon, so the opponent stays TBA). Never list Ohio County as Ballard Memorial's Dec 29 opponent.

Standing correction (Dec 29, 2026 evening — feed still blank on finished games; verified on PrepSpin and MaxPreps Kentucky scoreboard): Tue Dec 29 finals Henderson County 61, Marshall County boys 49 in the White, Greer & Maggard Holiday Classic at Lexington Catholic (Matthew Langhi 26 points); Sycamore (TN) 49, Paducah Tilghman girls 28 at Stewart County. Never revert these to scheduled/no score because the kyhssports feed is blank.

Standing correction (Dec 29, 2026 evening — feed blank; verified on MaxPreps Kentucky girls scoreboard): Tue Dec 29 girls Ballard Memorial vs St. Henry was LIVE in the 4th quarter, St. Henry 58, Ballard Memorial 37, in the Kelly Holiday Classic at Bourbon County. Never revert this to scheduled because the kyhssports feed is blank; keep the matchup when the final posts. MaxPreps also lists Community Christian (Paducah) at Dixie Heights Dec 29 — that duplicates the Independence school's Dave Schabell Classic game; never list it (see Dec 29 correction above).

Standing correction (Dec 29, 2026 evening — feed blank; verified on MaxPreps Kentucky girls scoreboard): Tue Dec 29 girls final St. Henry 58, Ballard Memorial 44 in the Kelly Holiday Classic at Bourbon County. Never revert this to scheduled/live because the kyhssports feed is blank.

Standing correction (Dec 29, 2026 evening — feed blank; verified on Mayfield Messenger): Tue Dec 29 girls final McKenzie (TN) 33, Graves County 32 in the Murray Bank Lady Tiger Classic championship in Murray (buzzer-beater). Never revert this to scheduled/no score because the kyhssports feed is blank.

Standing correction (Dec 29, 2026 evening — feed posts one final and one live score): Tue Dec 29 boys final Owensboro Catholic 59, McCracken County 57 at Franklin-Simpson (kyhssports final). Girls Marshall County at Ohio County was LIVE, Marshall County 67, Ohio County 29, in the Dairy Queen Classic at Ohio County — the feed's home/away order reverses the site; keep Marshall County as the road team when the final posts. Never revert either to scheduled because other sources are still blank.

Standing correction (Dec 29, 2026 night — feed blank; verified Times Leader and ArbiterLive): Tue Dec 29 boys final Ballard Memorial 46, Union County 45 in the Newton's Bomber Christmas Classic semifinal in Barlow (championship vs Caldwell County Wednesday; MaxPreps' Ballard–Ohio County listing is wrong — Ohio County lost the other semifinal to Caldwell 58-53). Girls final St. Mary 50, Christian County 39 in the Lady Invitational of the South at Allen County-Scottsville. Never revert either to scheduled/TBA because the kyhssports feed is blank.

Standing correction (Dec 29, 2026 late night — feed still blank on finished games; verified on ArbiterLive team schedules): Tue Dec 29 finals Murray boys 71, Southern 47 at Central Hardin; Daviess County 60, Carlisle County boys 50 at Logan County; Humboldt (TN) 64, Paducah Tilghman boys 52 at Westview; Lovett (GA) 65, Mayfield boys 40 in Gatlinburg; Hancock County 39, Mayfield girls 36 and Union County 61, Murray girls 44 in the Murray Bank Lady Tiger Classic; Carlisle County girls 65, Greenwood 62 at Logan County; Marshall County girls 67, Ohio County 29 at Ohio County (the 67-29 live score was the final). Never revert these to scheduled/live because the kyhssports feed is blank. Fulton City boys at Christian Fellowship still had no reported final late Dec 29 (last reported Christian Fellowship 25, Fulton City 18 in the 2nd quarter) — do not list it as still live.

Standing correction (Dec 30, 2026, audited against ArbiterLive schedules for all 15 schools and YourSportsEdge — feed lists only 1 boys / 2 girls): Wed Dec 30 slate found so far is 5 boys / 5 girls. Feed misses boys Murray vs Webster County 11:00 AM CT (12:00 PM ET, Planet Fitness Christmas Tournament at Central Hardin), Carlisle County at Logan County 3:45 PM (H&H Holiday Hoopfest third-place game), Caldwell County at Ballard Memorial 5:15 PM (Newton's Bomber Christmas Classic championship in Barlow — ArbiterLive's Ballard page shows no event today, YourSportsEdge confirms), Paducah Tilghman at Westview (TN) 7:00 PM (Dynamix Christmas HoopFest in Martin); girls St. Mary vs Taylor County 2:30 PM (Lady Invitational of the South fifth-place game at Allen County-Scottsville), Paducah Tilghman at Stewart County (TN) 3:30 PM, Carlisle County at Logan County 5:30 PM (H&H championship). Calloway County girls' KSA Orlando tip is 2:30 PM CT (3:30 PM ET, opponent TBA). Marshall County girls vs Owensboro 2:00 PM is neutral at Ohio County (Dairy Queen Classic), not at Owensboro. Never drop those because the feed omits them. Tue Dec 29 boys Fulton City at Christian Fellowship still had no reported final early Dec 30 — archived as no score reported yet, not live.

Standing correction (Dec 30, 2026 morning audit against KyTicker, ArbiterLive, MaxPreps, YourSportsEdge and tournament brackets): Wed Dec 30 slate found so far is 6 boys / 5 girls, not 5/5. Feed misses Mayfield boys in the Smoky Mountain Winter Classic in Gatlinburg (opponent/time TBA) — never drop it. Paducah Tilghman boys play Bradford (TN) 7:00 PM at Westview in Martin, not at Westview. Carlisle County boys 3:45 PM third-place opponent is Logan County or Montgomery Bell Academy, not confirmed at Logan. Marshall County girls 2:00 PM is at Owensboro, not Ohio County/Dairy Queen (supersedes the earlier Dec 30 note). Calloway County girls play Stephenville (TX) 2:30 PM CT in Orlando, 3rd place. Ballard Memorial boys host Caldwell County 5:15 PM championship and Carlisle County girls at Logan County 5:30 PM championship verified. Dec 29 Fulton City at Christian Fellowship boys final still unreported.

Standing correction (Dec 30, 2026 afternoon — MaxPreps Kentucky boys scoreboard): Wed Dec 30 Mayfield boys' Smoky Mountain Winter Classic opponent in Gatlinburg is Lewis County (TN), tip time TBA, listed in progress with no score at 1:48 PM CT — not Opponent TBA. Murray vs Webster County was also in progress with no score reported; Calloway County 44, Greenbrier (TN) 38 final already on site. Never revert Mayfield to TBA because the kyhssports feed omits the game.

Standing correction (Dec 30, 2026, from Cory at Franklin-Simpson): McCracken County boys play Louisville Central today at Franklin-Simpson (consolation side after Dec 29 loss to Owensboro Catholic). Feed/listings omit it — never drop it; keep Louisville Central as opponent when final posts. Tip time TBA as of 2:05 PM CT.

Standing correction (Dec 30, 2026 afternoon — MaxPreps Kentucky scoreboard, kyhssports feed omits both): Wed Dec 30 boys finals Webster County 65, Murray 60 (Planet Fitness Christmas Tournament at Central Hardin) and Mayfield 76, Lewis County (TN) 67 (Smoky Mountain Winter Classic, Gatlinburg). Never revert either to scheduled/no score because the feed omits them. Marshall County girls led Owensboro 85-30 on MaxPreps at 3:48 PM CT but was still marked Live, not Final — do not post as final until confirmed.

Standing correction (Dec 30, 2026 afternoon — MaxPreps Kentucky boys scoreboard): Wed Dec 30 Carlisle County boys' H&H Holiday Hoopfest third-place opponent is Logan County (listed in progress, no score) — not Opponent TBA / Montgomery Bell Academy. Marshall County girls still led Owensboro 85-30 marked Live on MaxPreps, not Final — do not post as final until confirmed. MaxPreps also lists Ballard Memorial boys vs Ohio County in progress Dec 30 — wrong (see Dec 29 note); Ballard Memorial hosts Caldwell County 5:15 PM for the Bomber Classic championship. Dec 29 Fulton City at Christian Fellowship boys final still missing on both feeds.

Standing correction (Dec 30, 2026 afternoon — MaxPreps Kentucky girls scoreboard, kyhssports feed blank): Wed Dec 30 girls final Calloway County 43, Stephenville (TX) 25 in the KSA Holiday Tournament third-place game in Orlando. Never revert to scheduled/no score. Marshall County girls still 85-30 over Owensboro marked Live (period Final) on MaxPreps at 4:48 PM CT — not posted as final until confirmed.

Standing correction (Dec 30, 2026 evening — MaxPreps Kentucky girls scoreboard, kyhssports feed blank): Wed Dec 30 girls final Stewart County (TN) 60, Paducah Tilghman 38. Never revert to scheduled/no score. Marshall County girls at Owensboro moved from Live 85-30 (period Final) to "Missing score" on MaxPreps by 5:48 PM CT — still not confirmed final, do not post 85-30 until confirmed. St. Mary girls vs Taylor County and Carlisle County boys vs Logan County still missing scores; Ballard Memorial boys vs Caldwell County and Carlisle County girls at Logan County in progress with no score; McCracken County boys vs Louisville Central not listed on either feed. Dec 29 Fulton City at Christian Fellowship boys final still missing on both feeds.

Standing correction (Dec 30, 2026 evening — kyhssports feed now posts some finals with the scores REVERSED between teams; verified against MaxPreps/KyTicker/YourSportsEdge finals already on the site): feed shows Lewis County 76, Mayfield 67 (actual Mayfield 76, Lewis County (TN) 67), Murray 65, Webster County 60 (actual Webster County 65, Murray 60), and for Dec 29 Greenwood 65, Carlisle County girls 62 (actual Carlisle County 65, Greenwood 62), Christian County 50, St. Mary girls 39 (actual St. Mary 50, Christian County 39), Mayfield girls 39, Hancock County 36 (actual Hancock County 39, Mayfield 36), Murray girls 61, Union County 44 (actual Union County 61, Murray 44). Never overwrite the site's verified finals with these reversed feed scores. The feed's new Wed Dec 30 boys final "Logan County 52, Carlisle County 39" (H&H third-place game) is therefore UNVERIFIED as to orientation — MaxPreps still listed Carlisle County–Logan County as missing score at 6:18 PM CT Dec 30 — do not post either orientation until an independent source confirms which team scored 52. At 6:18 PM CT Dec 30: Ballard Memorial boys vs Caldwell County and Carlisle County girls at Logan County in progress with no score on MaxPreps; Marshall County girls at Owensboro, St. Mary girls vs Taylor County, and McCracken County boys vs Louisville Central still had no confirmed final; Dec 29 Fulton City at Christian Fellowship boys final still missing.

Standing correction (Dec 30, 2026 evening — feed orientation fixed; verified on MaxPreps Kentucky boys scoreboard): Wed Dec 30 boys final Carlisle County 52, Logan County 39 in the H&H Holiday Hoopfest third-place game at Logan County. The kyhssports feed now lists this and the other previously reversed finals in the verified orientation (Mayfield 76, Lewis County 67; Webster County 65, Murray 60; Dec 29 Carlisle County girls 65, Greenwood 62; St. Mary girls 50, Christian County 39; Hancock County girls 39, Mayfield 36; Union County girls 61, Murray 44). Never revert Carlisle County–Logan County to scheduled/no score or to Logan County 52. At 6:35 PM CT Dec 30: Ballard Memorial boys vs Caldwell County and Carlisle County girls at Logan County in progress with no score on MaxPreps; Marshall County girls at Owensboro (85-30 live score still unconfirmed) and St. Mary girls vs Taylor County missing scores; McCracken County boys vs Louisville Central not listed on either feed; Dec 29 Fulton City at Christian Fellowship boys final still missing.

Standing correction (Dec 30, 2026 evening — MaxPreps Kentucky girls scoreboard, kyhssports feed blank/scheduled): Wed Dec 30 girls finals Marshall County 85, Owensboro 30 (the 85-30 live score is now confirmed Final on MaxPreps) and Logan County 51, Carlisle County 48 in the H&H Holiday Hoopfest championship at Logan County. Never revert either to scheduled/no score. At 7:34 PM CT Dec 30: Ballard Memorial boys vs Caldwell County missing score and Paducah Tilghman boys vs Bradford (TN) in progress with no score on MaxPreps; St. Mary girls vs Taylor County missing score; McCracken County boys vs Louisville Central not listed on either feed; Dec 29 Fulton City at Christian Fellowship boys final still missing.

Standing correction (Dec 30, 2026 evening — MaxPreps Kentucky girls scoreboard, kyhssports feed blank): Wed Dec 30 girls final Taylor County 80, St. Mary 54 in the Lady Invitational of the South fifth-place game at Allen County-Scottsville. Never revert to scheduled/no score. At 8:37 PM CT Dec 30: Ballard Memorial boys vs Caldwell County missing score on MaxPreps (MaxPreps also lists a bogus Ballard Memorial–Ohio County missing-score entry — never list Ohio County as Ballard's Dec 30 opponent); Paducah Tilghman boys vs Bradford (TN) in progress with no score; McCracken County boys vs Louisville Central not listed on either feed; Dec 29 Fulton City at Christian Fellowship boys final still missing.

Standing correction (Dec 30, 2026 night — MaxPreps Kentucky boys scoreboard, kyhssports feed still scheduled): Tue Dec 29 boys final Christian Fellowship 69, Fulton City 54. Never revert to scheduled/no score because the kyhssports feed still lists it 4:30 PM with no score (and reverses the site). At 9:18 PM CT Dec 30: Ballard Memorial boys vs Caldwell County and Paducah Tilghman boys vs Bradford (TN) missing scores on MaxPreps (bogus Ballard–Ohio County missing-score entry also present — never list Ohio County as Ballard's Dec 30 opponent); McCracken County boys vs Louisville Central not listed on either feed, no final found.

Standing correction (Dec 30, 2026 night — MaxPreps Kentucky boys scoreboard, kyhssports feed omits the game): Wed Dec 30 boys final Caldwell County 66, Ballard Memorial 46 in the Newton's Bomber Christmas Classic championship in Barlow. Never revert to scheduled/no score (MaxPreps' bogus Ballard Memorial–Ohio County missing-score entry also present — never list Ohio County as Ballard's Dec 30 opponent). At 10:18 PM CT Dec 30: Paducah Tilghman boys vs Bradford (TN) missing score on MaxPreps; McCracken County boys vs Louisville Central not listed on either feed, no final found.

Standing correction (Dec 31, 2026 overnight rollover — kyhssports feed): Thu Dec 31 has no Region 1 boys or girls games found so far on the feed. Wed Dec 30 archived as 5 boys finals / 5 girls finals plus 2 boys with no score reported yet: Paducah Tilghman vs Bradford (TN) 7:00 PM at Westview in Martin and McCracken County vs Louisville Central 4:00 PM at Franklin-Simpson — neither is listed on the kyhssports Dec 30 feed; never drop those matchups, and keep them as no-score-reported until a verified final posts. The feed's Dec 30 finals otherwise match the site (including Ballard Memorial–Caldwell County and Carlisle County–Logan County in the verified orientation).

Standing correction (Dec 31, 2026 overnight — feed duplicates Sat Jan 2 slate onto New Year's Eve): Thu Dec 31 has NO Region 1 games found so far. The kyhssports Dec 31 pages list boys Calloway County at Christian Fellowship (2083), McCracken County at Graves County (12449), Marshall County at Grayson County (10270), Mayfield at Murray (12456), Paducah Tilghman at St. Mary (4089) and girls Webster County at Ballard Memorial (10931), Calloway County at Christian Fellowship (2111), Community Christian at Gallatin County (11180), McCracken County at Graves County (15196), Mayfield at Murray (15204), Paducah Tilghman at St. Mary (15216) — all same game IDs as Sat Jan 2, 2027. Never list those as Dec 31 games; Dec 31 stays empty unless independently verified. Wed Dec 30 feed finals match the site (5 boys / 5 girls); Paducah Tilghman vs Bradford (TN) and McCracken County vs Louisville Central boys still no score reported / not on feed.

Standing correction (Dec 31, 2026 morning — unverified conflicting roundup): Kentucky High School Daily's 12-31-26 issue lists Wed Dec 30 boys "Paducah Tilghman 69, Westview 25" and girls Stewart County 60, Paducah Tilghman 42. The girls score conflicts with the kyhssports/MaxPreps final already on the site (Stewart County 60, Paducah Tilghman 38), and the boys line names Westview, not the verified Dec 30 opponent Bradford (TN) at Westview in Martin. Do not post Tilghman 69, Westview 25 or change the girls final to 42 without independent corroboration; Paducah Tilghman vs Bradford (TN) and McCracken County vs Louisville Central Dec 30 boys remain no score reported yet as of 9:48 AM CT Dec 31. Thu Dec 31 feed still lists only the Sat Jan 2 duplicates (see above); no Dec 31 Region 1 games found so far.

Standing correction (Dec 31, 2026 afternoon — same-name school conflation, girls): the kyhssports Dec 30 girls page added "Beechwood at Community Christian, PPD" (game 18534), and the Community Christian girls team page also lists a Mon Dec 28 win at Moore, 70–39. Both are the Independence, KY Community Christian Academy, not Paducah — Beechwood is in Fort Mitchell (its girls were at the Smokey Mountain Classic Dec 28–30), Moore is in Louisville, and Paducah Community Christian girls had scored 28 or fewer in every prior game. Never list Beechwood–Community Christian or the Moore final as Region 1 / Paducah Community Christian games. At 2:33 PM CT Dec 31 the Dec 31 feed still listed only the Sat Jan 2 duplicates and Dec 30 finals matched the site (5 boys / 5 girls, plus the 2 boys no-score games); no scores change.

Standing correction (Dec 31, 2026 evening — feed changes a verified final): the kyhssports Dec 30 girls page now lists Calloway County 45, Stephenville 25. That is wrong — the verified final is Calloway County 43, Stephenville (TX) 25 in the KSA Holiday Tournament third-place game in Orlando (ArbiterLive Calloway County schedule W 43-25, and Stephenville's local report at villesports.net, "fell to Calloway County, Kentucky 43-25"). Never overwrite 43-25 with the feed's 45-25. The feed also lists a bogus Dec 30 girls "TBA at Calloway County" placeholder — not a separate game, never list it. At 5:33 PM CT Dec 31 the Dec 31 feed still listed only the Sat Jan 2 duplicates, the other Dec 30 finals matched the site (5 boys / 5 girls), and Paducah Tilghman vs Bradford (TN) and McCracken County vs Louisville Central boys still had no verified final; no scores change.

Standing correction (Jan 1, 2027 overnight rollover — kyhssports feed): Fri Jan 1, 2027 has no Region 1 boys or girls games found so far on the feed (team names appear only in the team-picker list). Thu Dec 31 archived as no games played; its feed pages still listed only the Sat Jan 2 duplicates (share text dated Sat, Jan 2 — see Dec 31 correction above), never list those as Dec 31 games. Wed Dec 30 boys Paducah Tilghman vs Bradford (TN) and McCracken County vs Louisville Central remain no score reported yet.

Standing correction (Jan 1, 2027, 2:48 AM CT run — feed now duplicates Sat Jan 2 slate onto New Year's Day): Fri Jan 1 has NO Region 1 games found so far. The kyhssports Jan 1 pages (HTTP 200) now list the Sat Jan 2 slate — share text dated "Sat, Jan 2" on every game — boys Calloway County at Christian Fellowship, McCracken County at Graves County, Marshall County at Grayson County, Mayfield at Murray, Paducah Tilghman at St. Mary; girls Webster County at Ballard Memorial, Calloway County at Christian Fellowship, Community Christian at Gallatin County, McCracken County at Graves County, Mayfield at Murray, Paducah Tilghman at St. Mary. Never list those as Jan 1 games; Jan 1 stays empty unless independently verified. Thu Dec 31 pages are now clean (no games, team names only in the picker), confirming Dec 31 had no Region 1 games. No scores change this run; Wed Dec 30 boys Paducah Tilghman vs Bradford (TN) and McCracken County vs Louisville Central remain no score reported yet.

Standing correction (Jan 2, 2027, audited Jan 1 against ArbiterLive/MaxPreps/school calendars): Sat Jan 2 slate found so far is 5 boys / 5 girls. Boys: Marshall at Grayson County 2:45 PM CT; McCracken at Graves 7:30; Tilghman at St. Mary 7:30; Calloway at Christian Fellowship 7:30; Mayfield at Murray 7:45. Girls: Webster at Ballard Memorial 2:00; McCracken at Graves 6:00; Tilghman at St. Mary 6:00; Calloway at Christian Fellowship 6:00; Mayfield at Murray 6:00. Feed's Community Christian at Gallatin County girls TBA is the Independence, KY school conflation — never list it as Paducah Community Christian / Region 1.

Standing correction (Jan 4, 2027, audited Jan 2; Cory's call Jan 2 to keep Hickman/Tilghman on): Mon Jan 4 slate found so far is 0 boys varsity / 3 girls varsity: Hopkins County Central vs Calloway girls 6:00 PM CT (2A Section 1 at Calloway); Hickman County at Paducah Tilghman girls 6:00; Tilghman vs Webster girls 7:30 (2A Section 1 at Calloway). Note Tilghman double-booking conflict unresolved — keep both listings per Cory until confirmed otherwise. Independence, KY Community Christian Jan 4 items are NOT Paducah CCA / Region 1 — keep off. Mayfield-Murray and Graves-McCracken Jan 4 items are JV/freshman, not varsity — keep off varsity slate. Sun Jan 3: no Region 1 games found so far.
