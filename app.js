var currentDist = 'all';

/* --- Rankings toggle / team search (same behavior as the original page) --- */
function showRank(which){
  document.getElementById('rank-boys').classList.toggle('hidden', which!=='boys');
  document.getElementById('rank-girls').classList.toggle('hidden', which!=='girls');
  document.getElementById('btn-boys').classList.toggle('active', which==='boys');
  document.getElementById('btn-girls').classList.toggle('active', which==='girls');
}
function setDist(btn){
  currentDist = btn.getAttribute('data-dist');
  var chips = document.querySelectorAll('.chip');
  for(var i=0;i<chips.length;i++) chips[i].classList.remove('active');
  btn.classList.add('active');
  filterTeams();
}
function filterTeams(){
  var q = (document.getElementById('teamSearch').value || '').toLowerCase().trim();
  var anyVisible = false;
  var districts = document.querySelectorAll('.district');
  for(var d=0; d<districts.length; d++){
    var dist = districts[d];
    var distMatch = (currentDist==='all' || dist.getAttribute('data-district')===currentDist);
    var teams = dist.querySelectorAll('.team');
    var distVisible = false;
    for(var t=0; t<teams.length; t++){
      var match = distMatch && (!q || teams[t].getAttribute('data-name').indexOf(q) !== -1);
      teams[t].style.display = match ? '' : 'none';
      if(match) distVisible = true;
    }
    dist.style.display = distVisible ? '' : 'none';
    if(distVisible) anyVisible = true;
  }
  document.getElementById('noResults').classList.toggle('hidden', anyVisible);
}

/* --- Scores + slate, rendered from scores.json ---
   The hourly job updates scores by rewriting scores.json only.
   Game fields:
     away, home        team names (away = visitor, home = host)
     connector         "at" (away at home, away listed first, score away–home)
                       or "vs" (finals: winner listed first, score
                       winner–loser; scheduled: home listed first).
                       Use "vs" only when the source lists the teams
                       that way (neutral-site / Hoopfest style games).
     time              "7:30 PM" (or "TBA"); shown in the time chip
     status            "scheduled" (no score yet) or "final"
     away_score, home_score, winner ("away" | "home"), note
   Finals blocks: {type:"group", label, games:[...], note?}
                  {type:"note", text}
   Team links: a team name in a game links to that school's ArbiterLive
   Teams page. The 15 Region 1 schools were verified Dec 8, 2026 via
   the KHSAA member directory; opponent schools below were verified
   Dec 12, 2026 the same way (Kentucky schools) or by opening their
   ArbiterLive schedule (Tennessee schools). Opponents with no
   ArbiterLive page (checked Dec 12, 2026: Dyer County TN, Union City
   TN, Huntsville AL, Triad IL, Charleston MO, Roger Bacon OH,
   Evansville Reitz IN) render as plain text, as does "Opponent TBA".
   Add new opponents here as they appear on the slate. */
var TEAM_LINKS = {
  /* Region 1 */
  'Carlisle County': 3287, 'Fulton City': 8142, 'Fulton County': 8140,
  'Hickman County': 9964, 'Community Christian': 29203,
  'McCracken County': 42966, 'Paducah Tilghman': 17402, 'St. Mary': 20079,
  'Ballard Memorial': 1147, 'Graves County': 8924, 'Mayfield': 14136,
  'Calloway County': 2964, 'Christian Fellowship': 4262,
  'Marshall County': 13948, 'Murray': 15520,
  /* Opponents — Kentucky */
  'Muhlenberg County': 36732, 'Dawson Springs': 5612,
  'Fort Campbell': 7751, 'Trigg County': 23662,
  'Todd County Central': 23498, 'University Heights': 24070,
  'North Hardin': 16217, 'Crittenden County': 5311,
  'Bullitt Central': 2723, 'Lyon County': 13447,
  'Daviess County': 5593, 'McLean County': 14203,
  'Livingston Central': 13082, 'Henderson County': 9810,
  'Madisonville-North Hopkins': 13564,
  /* Opponents — Tennessee */
  'Henry County TN': 9827, 'Lake County (TN)': 12142,
  'Clarksville (TN)': 4430, 'McCallie (TN)': 14172,
  'Obion County Central TN': 16880, 'Obion Co. Central TN': 16880
};
function teamLink(name){
  var id = TEAM_LINKS[name];
  if(!id) return esc(name);
  return '<a class="team-link" href="https://arbiterlive.com/Teams?entityId=' + id + '" target="_blank" rel="noopener">' + esc(name) + '</a>';
}
function esc(s){
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function splitTime(t){
  var parts = String(t).split(' ');
  if(parts.length >= 2) return { b: parts.slice(0, -1).join(' '), small: parts[parts.length - 1] };
  return { b: t, small: 'Time' };
}
function matchupHTML(g){
  /* Display order (matches the original page):
       "at"  -> away first, then "at", then home (score away–home).
       "vs" final -> winner first, then "vs", then loser (score winner–loser).
       "vs" scheduled -> home first, then "vs", then away. */
  var first, second;
  if(g.connector === 'vs' && g.winner){
    first = (g.winner === 'home') ? { name: g.home, side: 'home' } : { name: g.away, side: 'away' };
    second = (g.winner === 'home') ? { name: g.away, side: 'away' } : { name: g.home, side: 'home' };
  } else if(g.connector === 'vs'){
    first = { name: g.home, side: 'home' };
    second = { name: g.away, side: 'away' };
  } else {
    first = { name: g.away, side: 'away' };
    second = { name: g.home, side: 'home' };
  }
  var conn = (g.connector === 'vs') ? 'vs' : 'at';
  function teamHTML(t){
    var cls = (g.winner && g.winner === t.side) ? ' class="winner"' : '';
    return '<span' + cls + '>' + teamLink(t.name) + '</span>';
  }
  return teamHTML(first) + ' <span class="vs">' + conn + '</span> ' + teamHTML(second);
}
function gameCardHTML(g){
  var html = '<div class="game">';
  if(g.time){
    var st = splitTime(g.time);
    html += '<div class="time"><b>' + esc(st.b) + '</b><small>' + esc(st.small) + '</small></div>';
  }
  html += '<div class="game-main"><div class="matchup">' + matchupHTML(g) + '</div>';
  if(g.note) html += '<div class="game-note">' + esc(g.note) + '</div>';
  html += '</div>';
  if(g.status === 'final' || (g.away_score !== undefined && g.home_score !== undefined)){
    var s1, s2;
    if(g.connector === 'vs' && g.winner){
      /* "vs" finals show winner–loser, matching the winner-first order. */
      s1 = (g.winner === 'home') ? g.home_score : g.away_score;
      s2 = (g.winner === 'home') ? g.away_score : g.home_score;
    } else if(g.connector === 'vs'){
      s1 = g.home_score; s2 = g.away_score;
    } else { s1 = g.away_score; s2 = g.home_score; }
    html += '<div class="final-score">' + s1 + '–' + s2 + '<small>Final</small></div>';
  }
  html += '</div>';
  return html;
}
function renderToday(d){
  var el = document.getElementById('today-games');
  if(!el) return;
  var html = '';
  function group(label, games){
    if(!games || !games.length) return;
    html += '<div class="date-label">' + esc(label) + '</div>';
    games.forEach(function(g){ html += gameCardHTML(g); });
  }
  group('Boys', d.today && d.today.boys);
  group('Girls', d.today && d.today.girls);
  el.innerHTML = html;
}
function renderFinals(d){
  var el = document.getElementById('finals-content');
  if(!el) return;
  var html = '';
  (d.finals || []).forEach(function(block){
    if(block.type === 'note'){
      html += '<p class="note">' + esc(block.text) + '</p>';
    } else {
      html += '<div class="date-label">' + esc(block.label) + '</div>';
      (block.games || []).forEach(function(g){ html += gameCardHTML(g); });
      if(block.note) html += '<p class="note">' + esc(block.note) + '</p>';
    }
  });
  el.innerHTML = html;
}
function renderScores(d){
  var pill = document.getElementById('updated-pill');
  if(pill) pill.textContent = 'Updated as of ' + d.updated_as_of;
  var lede = document.getElementById('tonight-lede');
  if(lede) lede.textContent = d.today_lede;
  var flede = document.getElementById('finals-lede');
  if(flede) flede.textContent = d.finals_lede;
  var foot = document.getElementById('footer-updated');
  if(foot) foot.textContent = d.updated_as_of;
  renderToday(d);
  renderFinals(d);
}
fetch('scores.json').then(function(r){
  if(!r.ok) throw new Error('scores.json HTTP ' + r.status);
  return r.json();
}).then(renderScores).catch(function(){
  var el = document.getElementById('today-games');
  if(el) el.innerHTML = '<p class="note">Scores could not load — use the live boards below.</p>';
});
