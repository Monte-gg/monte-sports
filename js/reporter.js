// ============================================================================
// MONTE SPORTS — Role-Protected 1-Tap Match Reporter Console (js/reporter.js)
// Zero emojis — crisp vector SVG icons & Monte Cobalt palette.
// ============================================================================

import { getOffsetDateISO, LEAGUES, SPORTS_CATALOG, formatMatchScore } from './data.js';
import { sportsApi } from './api.js';
import { supabaseEngine } from './supabase.js';
import { notifications } from './notifications.js';
import { icon } from './icons.js';

export function renderReporterConsole(matches, selectedMatchId) {
  const isAuthorized = supabaseEngine.isAuthorizedReporter();
  const userRole = supabaseEngine.currentUser?.role || (isAuthorized ? 'reporter (Accredited)' : 'guest/fan');

  if (!isAuthorized) {
    return `
      <div class="max-w-xl mx-auto card-3d p-6 sm:p-8 animate-enter">
        <div class="flex items-center gap-3 mb-4">
          <div class="h-12 w-12 rounded-2xl bg-[#0C5DA5]/20 border border-[#5BA4D9]/40 flex items-center justify-center text-sky-theme">
            ${icon('broadcast', 'w-6 h-6')}
          </div>
          <div>
            <span class="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-400/30">Role-Protected Console</span>
            <h2 class="text-xl font-black mt-1">Match Reporter &amp; Admin Desk</h2>
          </div>
        </div>
        <p class="text-sm text-sub leading-relaxed mb-5">
          Authorized FKF, NSL, KVF, KUSA, and County accredited match reporters can create local fixtures and broadcast <strong>1-Tap Live Goals, Cards, Period Breaks, and Full-Time</strong> updates directly to all connected fans via Supabase Realtime.
        </p>

        <div class="surface-3d-sm p-4 mb-5 text-xs text-sub space-y-1.5">
          <p class="font-bold text-main">How Reporter Authorization Works:</p>
          <p>- <strong>Supabase Cloud:</strong> Sign in with an account where <code class="px-1.5 py-0.5 rounded bg-slate-800 text-sky-300">profiles.role IN ('reporter', 'admin')</code> (or sign in using an email containing <code class="px-1.5 py-0.5 rounded bg-slate-800 text-sky-300">reporter@</code>).</p>
          <p>- <strong>Instant Sandbox Accreditation:</strong> Enter Press Desk PIN <code class="px-1.5 py-0.5 rounded bg-slate-800 text-[#5BA4D9] font-bold">2540</code> below to test live 1-tap broadcasting right now.</p>
        </div>

        <form id="reporter-pin-form" class="space-y-3">
          <label class="block text-xs font-bold uppercase tracking-wider text-muted-theme">Press Accreditation PIN</label>
          <div class="flex gap-2">
            <input
              type="password"
              name="pin"
              placeholder="Enter PIN (2540)"
              value="2540"
              class="flex-1 rounded-xl bg-input border border-crisp px-4 py-2.5 text-sm font-semibold focus:outline-none focus:border-[#5BA4D9]"
              required
            />
            <button type="submit" class="btn-3d-primary px-5 py-2.5 text-sm">Unlock Console</button>
          </div>
        </form>
      </div>
    `;
  }

  const activeMatch = matches.find((m) => m.id === selectedMatchId) || matches[0];
  const sportsOptions = SPORTS_CATALOG.filter((s) => s.id !== 'all')
    .map((s) => `<option value="${s.id}">[${s.code}] ${s.name}</option>`)
    .join('');

  const matchOptions = matches
    .map(
      (m) => `
      <option value="${m.id}" ${activeMatch?.id === m.id ? 'selected' : ''}>
        [${m.status.toUpperCase()}] ${m.homeTeam.name} ${formatMatchScore(m, 'home')}-${formatMatchScore(m, 'away')} ${m.awayTeam.name} (${m.shortLeague || m.leagueName})
      </option>`
    )
    .join('');

  return `
    <div class="space-y-6 animate-enter">
      <!-- Reporter Header Banner -->
      <div class="card-3d p-5 flex flex-wrap items-center justify-between gap-4 border-l-4 border-l-[#1D78C1]">
        <div class="flex items-center gap-3">
          <div class="h-11 w-11 rounded-2xl bg-[#0C5DA5]/20 border border-[#5BA4D9]/40 flex items-center justify-center text-sky-theme">
            ${icon('broadcast', 'w-5 h-5')}
          </div>
          <div>
            <div class="flex items-center gap-2">
              <span class="live-dot"></span>
              <span class="text-xs font-extrabold uppercase tracking-wider text-sky-theme">Live Broadcast Engine Ready</span>
              <span class="text-[11px] px-2 py-0.5 rounded-full bg-[#0C5DA5]/20 text-sky-theme font-bold">${supabaseEngine.isCloudConnected ? 'Supabase Realtime + Tab Sync' : 'Local Realtime + Multi-Tab Sync'}</span>
            </div>
            <h1 class="text-lg sm:text-xl font-black mt-0.5">1-Tap Match Reporter Console</h1>
          </div>
        </div>
        <div class="text-xs text-muted-theme">
          Operator: <strong class="text-main">${supabaseEngine.currentUser?.displayName || 'Press Desk #254'}</strong> (${userRole})
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- LEFT: 1-TAP LIVE CONTROLLER -->
        <div class="lg:col-span-7 card-3d p-5 sm:p-6 space-y-5">
          <div class="flex items-center justify-between gap-2">
            <h2 class="text-base font-extrabold flex items-center gap-2">${icon('bolt', 'w-4 h-4 text-sky-theme')} 1-Tap Live Match Controller</h2>
            ${activeMatch ? `<button type="button" data-open-match="${activeMatch.id}" class="text-xs font-bold text-sky-theme hover:underline inline-flex items-center gap-1"><span>Open Match Center</span>${icon('arrowRight', 'w-3.5 h-3.5')}</button>` : ''}
          </div>

          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-muted-theme mb-1.5">Select Active Fixture</label>
            <select id="reporter-match-select" class="w-full rounded-xl bg-input border border-crisp px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:border-[#5BA4D9]">
              ${matchOptions}
            </select>
          </div>

          ${
            activeMatch
              ? `
            <!-- Live Scoreboard Monitor -->
            <div class="surface-3d-sm p-4 text-center space-y-2">
              <div class="flex items-center justify-center gap-2 text-xs font-bold text-muted-theme">
                <span class="region-badge">${activeMatch.regionCode || 'KE'}</span>
                <span>${activeMatch.leagueName}</span>
                <span>|</span>
                <span class="px-2 py-0.5 rounded-full ${activeMatch.status === 'live' ? 'badge-live' : 'bg-slate-700/50 text-slate-300'}">${activeMatch.liveClock}</span>
              </div>
              <div class="grid grid-cols-3 items-center gap-2 py-2">
                <div>
                  <div class="team-crest h-11 w-11 mx-auto text-white text-xs mb-1" style="background:${activeMatch.homeTeam.color}">${activeMatch.homeTeam.short}</div>
                  <p class="text-xs sm:text-sm font-extrabold truncate">${activeMatch.homeTeam.name}</p>
                </div>
                <div class="text-2xl sm:text-4xl font-black tracking-tight">
                  ${formatMatchScore(activeMatch, 'home')} <span class="text-muted-theme text-xl">:</span> ${formatMatchScore(activeMatch, 'away')}
                </div>
                <div>
                  <div class="team-crest h-11 w-11 mx-auto text-white text-xs mb-1" style="background:${activeMatch.awayTeam.color}">${activeMatch.awayTeam.short}</div>
                  <p class="text-xs sm:text-sm font-extrabold truncate">${activeMatch.awayTeam.name}</p>
                </div>
              </div>
              <p class="text-[11px] text-muted-theme">${activeMatch.periodDetail || activeMatch.venue}</p>
            </div>

            <!-- Optional Event Metadata Inputs -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label class="block text-[11px] font-bold text-muted-theme mb-1">Minute / Clock</label>
                <input id="rep-clock" type="text" value="${activeMatch.status === 'live' ? activeMatch.liveClock : "1'"}" placeholder="e.g. 72' or Q4" class="w-full rounded-xl bg-input border border-crisp px-3 py-2 text-xs font-semibold" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-muted-theme mb-1">Player Name (Optional)</label>
                <input id="rep-player" type="text" placeholder="e.g. Benson Omalla" class="w-full rounded-xl bg-input border border-crisp px-3 py-2 text-xs font-semibold" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-muted-theme mb-1">Assist / Note (Optional)</label>
                <input id="rep-detail" type="text" placeholder="e.g. Header / Penalty" class="w-full rounded-xl bg-input border border-crisp px-3 py-2 text-xs font-semibold" />
              </div>
            </div>

            <!-- 1-TAP ACTION BUTTONS GRID -->
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              <button type="button" data-rep-action="kickoff" class="btn-3d-secondary py-3 px-3 text-xs flex flex-col items-center gap-1.5 border-[#1D78C1]/50 hover:border-[#5BA4D9]">
                ${icon('play', 'w-4 h-4 text-emerald-400')}
                <span>Kickoff / Live</span>
              </button>
              <button type="button" data-rep-action="home_goal" class="btn-3d-primary py-3 px-3 text-xs flex flex-col items-center gap-1.5">
                ${icon('plus', 'w-4 h-4')}
                <span>+1 ${activeMatch.homeTeam.short} Score</span>
              </button>
              <button type="button" data-rep-action="away_goal" class="btn-3d-primary py-3 px-3 text-xs flex flex-col items-center gap-1.5">
                ${icon('plus', 'w-4 h-4')}
                <span>+1 ${activeMatch.awayTeam.short} Score</span>
              </button>
              <button type="button" data-rep-action="period_break" class="btn-3d-secondary py-3 px-3 text-xs flex flex-col items-center gap-1.5">
                ${icon('pause', 'w-4 h-4 text-sky-theme')}
                <span>Period / HT</span>
              </button>
              <button type="button" data-rep-action="home_yellow" class="btn-3d-secondary py-2.5 px-3 text-xs flex items-center justify-center gap-1.5">
                ${icon('cardYellow', 'w-3.5 h-3.5')}<span>${activeMatch.homeTeam.short} Card</span>
              </button>
              <button type="button" data-rep-action="away_yellow" class="btn-3d-secondary py-2.5 px-3 text-xs flex items-center justify-center gap-1.5">
                ${icon('cardYellow', 'w-3.5 h-3.5')}<span>${activeMatch.awayTeam.short} Card</span>
              </button>
              <button type="button" data-rep-action="red_card" class="btn-3d-secondary py-2.5 px-3 text-xs flex items-center justify-center gap-1.5 text-rose-400">
                ${icon('cardRed', 'w-3.5 h-3.5')}<span>Red Card</span>
              </button>
              <button type="button" data-rep-action="fulltime" class="btn-3d-secondary py-2.5 px-3 text-xs flex items-center justify-center gap-1.5 border-[#5BA4D9]/40">
                ${icon('flag', 'w-3.5 h-3.5 text-sky-theme')}<span>Full Time</span>
              </button>
            </div>
          `
              : ''
          }
        </div>

        <!-- RIGHT: CREATE NEW KENYAN / LOCAL FIXTURE -->
        <div class="lg:col-span-5 card-3d p-5 sm:p-6">
          <h2 class="text-base font-extrabold mb-1 flex items-center gap-2">${icon('plus', 'w-4 h-4 text-sky-theme')} Create Local / Kenyan Fixture</h2>
          <p class="text-xs text-muted-theme mb-4">Add grassroots, County, KUSA, NSL, or FKF games not covered by global feeds.</p>

          <form id="reporter-create-fixture-form" class="space-y-3">
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-[11px] font-bold text-muted-theme mb-1">Sport</label>
                <select name="sport" class="w-full rounded-xl bg-input border border-crisp px-3 py-2 text-xs font-semibold">
                  ${sportsOptions}
                </select>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-muted-theme mb-1">Competition</label>
                <input name="leagueName" type="text" value="FKF Premier League" required class="w-full rounded-xl bg-input border border-crisp px-3 py-2 text-xs font-semibold" />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-[11px] font-bold text-muted-theme mb-1">Home Team</label>
                <input name="homeName" type="text" placeholder="e.g. Kenya Police FC" required class="w-full rounded-xl bg-input border border-crisp px-3 py-2 text-xs font-semibold" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-muted-theme mb-1">Away Team</label>
                <input name="awayName" type="text" placeholder="e.g. Bandari FC" required class="w-full rounded-xl bg-input border border-crisp px-3 py-2 text-xs font-semibold" />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-[11px] font-bold text-muted-theme mb-1">Stadium / Venue</label>
                <input name="venue" type="text" value="Police Sacco Stadium, Nairobi" required class="w-full rounded-xl bg-input border border-crisp px-3 py-2 text-xs font-semibold" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-muted-theme mb-1">Kickoff Time (EAT)</label>
                <input name="kickoffTime" type="time" value="15:00" required class="w-full rounded-xl bg-input border border-crisp px-3 py-2 text-xs font-semibold" />
              </div>
            </div>

            <div>
              <label class="block text-[11px] font-bold text-muted-theme mb-1">Where to Watch (Comma separated)</label>
              <input name="broadcast" type="text" value="KBC Channel 1, Azam Sports HD" class="w-full rounded-xl bg-input border border-crisp px-3 py-2 text-xs font-semibold" />
            </div>

            <label class="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer pt-1">
              <input type="checkbox" name="isKenya" checked class="rounded accent-[#0C5DA5]" />
              <span>Pin to Kenya &amp; East Africa Spotlight (KE)</span>
            </label>

            <button type="submit" class="w-full btn-3d-primary py-2.5 text-xs uppercase tracking-wider font-extrabold mt-2">
              Publish Live Fixture
            </button>
          </form>
        </div>
      </div>
    </div>
  `;
}

export async function executeReporterTapAction({ match, action, clockInput, playerInput, detailInput, userPrefs }) {
  if (!match) return null;

  const updated = JSON.parse(JSON.stringify(match));
  updated.events = Array.isArray(updated.events) ? updated.events : [];
  const clock = (clockInput || updated.liveClock || "45'").trim();
  let newEvent = null;
  let alertPayload = null;

  if (action === 'kickoff') {
    updated.status = 'live';
    updated.liveClock = clock === 'FT' || clock.includes(':') ? "1'" : clock;
    updated.periodDetail = 'Live | 1st Period';
    newEvent = {
      id: `ev-${Date.now()}`,
      minute: updated.liveClock,
      type: 'kickoff',
      side: 'neutral',
      player: 'Kickoff',
      assist: '',
      detail: detailInput || `Live coverage underway at ${updated.venue}`,
      score: `${updated.homeScore} - ${updated.awayScore}`
    };
    alertPayload = {
      type: 'kickoff',
      title: `KICKOFF: ${updated.homeTeam.name} vs ${updated.awayTeam.name}`,
      body: `Match is now LIVE at ${updated.venue} (${updated.leagueName}).`
    };
  } else if (action === 'home_goal' || action === 'away_goal') {
    const isHome = action === 'home_goal';
    updated.status = 'live';
    if (isHome) updated.homeScore += 1;
    else updated.awayScore += 1;
    updated.liveClock = clock;
    const team = isHome ? updated.homeTeam : updated.awayTeam;
    const scorer = playerInput || `${team.short} Scorer`;
    newEvent = {
      id: `ev-${Date.now()}`,
      minute: clock,
      type: 'goal',
      side: isHome ? 'home' : 'away',
      player: scorer,
      assist: '',
      detail: detailInput || `Live score update for ${team.name}`,
      score: `${updated.homeScore} - ${updated.awayScore}`
    };
    alertPayload = {
      type: 'goal',
      title: `SCORE UPDATE: ${updated.homeTeam.short} ${updated.homeScore} - ${updated.awayScore} ${updated.awayTeam.short} (${clock})`,
      body: `${scorer} scores for ${team.name} in ${updated.leagueName}.`
    };
  } else if (action === 'home_yellow' || action === 'away_yellow' || action === 'red_card') {
    const isRed = action === 'red_card';
    const side = action === 'away_yellow' ? 'away' : 'home';
    const team = side === 'home' ? updated.homeTeam : updated.awayTeam;
    updated.liveClock = clock;
    newEvent = {
      id: `ev-${Date.now()}`,
      minute: clock,
      type: isRed ? 'red_card' : 'yellow_card',
      side,
      player: playerInput || `${team.short} Player`,
      assist: '',
      detail: detailInput || (isRed ? 'Direct Red Card issued' : 'Caution / Yellow Card'),
      score: `${updated.homeScore} - ${updated.awayScore}`
    };
  } else if (action === 'period_break') {
    updated.status = 'live';
    updated.liveClock = 'HT';
    updated.periodDetail = `HT ${updated.homeScore} - ${updated.awayScore} | Interval`;
    newEvent = {
      id: `ev-${Date.now()}`,
      minute: 'HT',
      type: 'period_break',
      side: 'neutral',
      player: 'Period Break',
      assist: '',
      detail: detailInput || `Interval score: ${updated.homeScore} - ${updated.awayScore}`,
      score: `${updated.homeScore} - ${updated.awayScore}`
    };
  } else if (action === 'fulltime') {
    updated.status = 'finished';
    updated.liveClock = 'FT';
    updated.periodDetail = `Full Time | ${updated.homeScore} - ${updated.awayScore}`;
    newEvent = {
      id: `ev-${Date.now()}`,
      minute: 'FT',
      type: 'fulltime',
      side: 'neutral',
      player: 'Full Time',
      assist: '',
      detail: detailInput || `Final whistle at ${updated.venue}`,
      score: `${updated.homeScore} - ${updated.awayScore}`
    };
    alertPayload = {
      type: 'fulltime',
      title: `FULL TIME: ${updated.homeTeam.name} ${updated.homeScore} - ${updated.awayScore} ${updated.awayTeam.name}`,
      body: `Final result confirmed in ${updated.leagueName}.`
    };
  }

  if (newEvent) {
    updated.events = [newEvent, ...updated.events];
  }

  await sportsApi.applyReporterUpdate(updated, newEvent);

  if (alertPayload) {
    notifications.pushMatchAlert({
      ...alertPayload,
      matchId: updated.id,
      prefs: userPrefs?.notifications,
      force: true
    });
  } else {
    notifications.showToast('Broadcast Sent', `${updated.homeTeam.short} ${updated.homeScore}-${updated.awayScore} ${updated.awayTeam.short} updated live.`, 'success', updated.id);
  }

  return updated;
}

export async function createReporterFixtureFromForm(formData) {
  const sport = formData.get('sport') || 'football';
  const leagueName = (formData.get('leagueName') || 'FKF Premier League').trim();
  const homeName = (formData.get('homeName') || 'Home Club').trim();
  const awayName = (formData.get('awayName') || 'Away Club').trim();
  const venue = (formData.get('venue') || 'Nyayo National Stadium').trim();
  const kickoffTime = formData.get('kickoffTime') || '15:00';
  const broadcastRaw = (formData.get('broadcast') || 'KBC Channel 1').trim();
  const isKenya = formData.get('isKenya') === 'on';

  const matchedLeague = LEAGUES.find((l) => l.name.toLowerCase() === leagueName.toLowerCase());
  const palette = ['#0C5DA5', '#1D78C1', '#094A84', '#1E293B', '#334155', '#1E3A5F'];
  const homeColor = palette[Math.floor(Math.random() * 3)];
  const awayColor = palette[3 + Math.floor(Math.random() * 3)];

  const fixture = {
    id: `ms-rep-${Date.now().toString().slice(-6)}`,
    sport,
    leagueId: matchedLeague?.id || 'fkf-pl',
    leagueName,
    shortLeague: leagueName.length > 22 ? leagueName.slice(0, 20).trim() : leagueName,
    country: isKenya ? 'Kenya' : 'International',
    regionCode: isKenya ? 'KE' : 'INTL',
    isKenya,
    status: 'upcoming',
    liveClock: kickoffTime,
    periodDetail: 'Reporter Accredited Fixture',
    kickoffDate: getOffsetDateISO(0),
    kickoffTime,
    homeTeam: {
      id: homeName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: homeName,
      short: homeName.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'HOM',
      color: homeColor,
      formation: '4-3-3'
    },
    awayTeam: {
      id: awayName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: awayName,
      short: awayName.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'AWY',
      color: awayColor,
      formation: '4-3-3'
    },
    homeScore: 0,
    awayScore: 0,
    venue,
    shortVenue: venue.split(',')[0].trim(),
    city: isKenya ? 'Kenya' : 'Main Arena',
    referee: 'Official Match Referee',
    weather: '23C | Matchday Conditions',
    broadcast: broadcastRaw.split(',').map((b) => b.trim()).filter(Boolean),
    ticketUrl: 'https://tikiti.co.ke',
    votes: { home: 25, draw: 10, away: 24 },
    events: [],
    stats: [
      { label: 'Possession / Control', home: 50, away: 50, unit: '%' },
      { label: 'Total Attempts', home: 0, away: 0, unit: '' }
    ],
    lineups: { homeXI: [], awayXI: [], bench: ['Official team sheets uploaded at venue'], injuries: [] },
    h2h: { homeWins: 1, draws: 1, awayWins: 1, homeForm: ['W', 'D', 'W', 'W', 'D'], awayForm: ['W', 'W', 'L', 'D', 'W'], meetings: [] }
  };

  await sportsApi.saveCustomFixture(fixture);
  notifications.showToast('Fixture Published Live', `${homeName} vs ${awayName} is now on the live hub.`, 'success', fixture.id);
  return fixture;
}
