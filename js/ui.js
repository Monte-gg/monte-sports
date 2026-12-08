// ============================================================================
// MONTE SPORTS — Elevated 3D UI Component Renderers (js/ui.js)
// Zero emojis — crisp vector SVG icons, official MONTE ink-blue palette.
// ============================================================================

import {
  SPORTS_CATALOG,
  LEAGUES,
  STADIUM_PHOTOS,
  resolveTeamProfile,
  resolvePlayerProfile,
  getOffsetDateISO,
  formatMatchScore
} from './data.js';
import { sportsApi } from './api.js';
import { icon, sportIcon } from './icons.js';

export function escapeHtml(val = '') {
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function getSportMeta(sportId) {
  return SPORTS_CATALOG.find((s) => s.id === sportId) || SPORTS_CATALOG[0];
}

// 1. PHOTOGRAPHIC STADIUM HERO CARD
export function renderHeroBanner({ allMatches, starredIds, activeSport }) {
  const liveMatches = allMatches.filter((m) => m.status === 'live');
  const activeSportsCount = new Set(allMatches.map((m) => m.sport)).size;
  const featured =
    allMatches.find((m) => m.isFeatured && (activeSport === 'all' || m.sport === activeSport)) ||
    liveMatches.find((m) => activeSport === 'all' || m.sport === activeSport) ||
    allMatches[0];

  const sportMeta = getSportMeta(activeSport === 'all' ? (featured?.sport || 'football') : activeSport);
  const heroImg = activeSport === 'all' ? STADIUM_PHOTOS.heroMain : sportMeta.photo;
  const isStarred = featured && starredIds.includes(featured.id);

  return `
    <section class="stadium-hero p-5 sm:p-7 mb-6">
      <img src="${heroImg}" alt="Monte Sports Stadium Arena" class="stadium-hero-bg" loading="eager" />
      <div class="stadium-hero-overlay"></div>

      <div class="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <!-- Left Hero Overview & Live Metrics -->
        <div class="lg:col-span-7 space-y-4">
          <div class="inline-flex flex-wrap items-center gap-2">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-rose-500/20 text-rose-300 border border-rose-400/40">
              <span class="live-dot"></span> ${liveMatches.length} LIVE NOW
            </span>
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#0C5DA5]/35 text-[#78BCEB] border border-[#5BA4D9]/40">
              ${icon('globe', 'w-3.5 h-3.5')} ${activeSportsCount} Active Sports
            </span>
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-slate-200 border border-white/20">
              ${icon('starFilled', 'w-3.5 h-3.5 text-[#5BA4D9]')} ${starredIds.length} Starred
            </span>
          </div>

          <div class="flex items-start gap-3.5">
            <div class="monte-logo-frame h-14 w-14 hidden sm:block">
              <img src="./assets/monte-logo.jpg" alt="MONTE Logo" class="h-full w-full object-cover" />
            </div>
            <div>
              <h1 class="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white leading-tight">
                Every Score. Every Sport.<br class="hidden sm:inline" />
                <span class="text-[#5BA4D9]">Kenya Spotlight &amp; Global Arenas.</span>
              </h1>
              <p class="text-xs sm:text-sm text-slate-300 mt-2 max-w-xl leading-relaxed">
                Real-time Mashemeji &amp; FKF Premier League updates, HSBC SVNS Kenya Shujaa, Kip Keino Classic, WRC Safari Rally, EPL, UCL, NBA &amp; 14+ world sports in one elevated hub.
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2.5 pt-1">
            <button type="button" data-nav-view="leagues" class="btn-3d-primary px-4 py-2.5 text-xs sm:text-sm inline-flex items-center gap-2">
              ${icon('trophy', 'w-4 h-4')}<span>Standings &amp; Brackets</span>
            </button>
            <button type="button" data-nav-view="predictions" class="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition inline-flex items-center gap-2">
              ${icon('target', 'w-4 h-4 text-[#5BA4D9]')}<span>Squad Predictions</span>
            </button>
            <button type="button" data-open-sports-dir="true" class="px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-black/70 hover:bg-black/90 text-[#78BCEB] border border-[#5BA4D9]/35 transition inline-flex items-center gap-2">
              ${icon('grid', 'w-4 h-4')}<span>14 Sports Directory</span>
            </button>
          </div>
        </div>

        <!-- Right Featured Match / Derby Spotlight Card -->
        ${
          featured
            ? `
          <div class="lg:col-span-5">
            <div class="rounded-2xl bg-[#070A0F]/85 backdrop-blur-md border border-[#5BA4D9]/25 p-4 sm:p-5 shadow-2xl">
              <div class="flex items-center justify-between gap-2 mb-3">
                <span class="text-[11px] font-extrabold uppercase tracking-wider text-[#5BA4D9]">
                  ${escapeHtml(featured.featuredTag || `${featured.regionCode || 'LIVE'} | FEATURED SPOTLIGHT`)}
                </span>
                <button
                  type="button"
                  data-toggle-star="${featured.id}"
                  class="h-8 w-8 rounded-lg flex items-center justify-center border ${isStarred ? 'bg-[#0C5DA5]/35 border-[#5BA4D9] text-[#5BA4D9]' : 'bg-white/5 border-white/15 text-slate-300 hover:text-white'}"
                  title="Star Match for Goal Alerts"
                >
                  ${icon(isStarred ? 'starFilled' : 'star', 'w-4 h-4')}
                </button>
              </div>

              <div data-open-match="${featured.id}" class="cursor-pointer group">
                <div class="grid grid-cols-3 items-center gap-2 py-2">
                  <div class="text-center">
                    <div class="team-crest h-12 w-12 mx-auto text-white text-sm mb-1.5 group-hover:scale-105 transition" style="background:${featured.homeTeam.color}">
                      ${escapeHtml(featured.homeTeam.short)}
                    </div>
                    <p class="text-xs sm:text-sm font-extrabold text-white truncate">${escapeHtml(featured.homeTeam.name)}</p>
                  </div>

                  <div class="text-center">
                    <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${featured.status === 'live' ? 'bg-rose-500/25 text-rose-300 border border-rose-400/40' : 'bg-slate-800 text-slate-300'} mb-1">
                      ${featured.status === 'live' ? '<span class="live-dot"></span>' : ''} ${escapeHtml(featured.liveClock)}
                    </span>
                    <div class="text-2xl sm:text-3xl font-black text-white tracking-tight">
                      ${featured.status === 'upcoming' ? 'VS' : `${formatMatchScore(featured, 'home')} - ${formatMatchScore(featured, 'away')}`}
                    </div>
                    <p class="text-[10px] text-slate-400 mt-0.5 truncate">${escapeHtml(featured.periodDetail)}</p>
                  </div>

                  <div class="text-center">
                    <div class="team-crest h-12 w-12 mx-auto text-white text-sm mb-1.5 group-hover:scale-105 transition" style="background:${featured.awayTeam.color}">
                      ${escapeHtml(featured.awayTeam.short)}
                    </div>
                    <p class="text-xs sm:text-sm font-extrabold text-white truncate">${escapeHtml(featured.awayTeam.name)}</p>
                  </div>
                </div>

                <div class="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300">
                  <span class="truncate inline-flex items-center gap-1.5">${icon('mapPin', 'w-3.5 h-3.5 text-[#5BA4D9]')} ${escapeHtml(featured.venue)}</span>
                  <span class="font-extrabold text-[#5BA4D9] group-hover:translate-x-0.5 transition flex-shrink-0 inline-flex items-center gap-1">Match Center ${icon('arrowRight', 'w-3.5 h-3.5')}</span>
                </div>
              </div>
            </div>
          </div>
        `
            : ''
        }
      </div>
    </section>
  `;
}

// 2. 14+ WORLD SPORTS HORIZONTAL STRIP
export function renderSportStrip(activeSport, allMatches) {
  const counts = {};
  allMatches.forEach((m) => {
    counts[m.sport] = (counts[m.sport] || 0) + 1;
  });

  const pills = SPORTS_CATALOG.map((sp) => {
    const count = sp.id === 'all' ? allMatches.length : counts[sp.id] || 0;
    const isActive = activeSport === sp.id;
    return `
      <button
        type="button"
        data-select-sport="${sp.id}"
        class="sport-pill ${isActive ? 'active' : ''}"
      >
        ${sportIcon(sp.id, 'w-4 h-4')}
        <span>${escapeHtml(sp.short)}</span>
        <span class="text-[11px] px-1.5 py-0.2 rounded-full ${isActive ? 'bg-white/25 text-white' : 'bg-slate-500/15 text-muted-theme'}">${count}</span>
      </button>
    `;
  }).join('');

  return `
    <div class="sport-strip-shell mb-4">
      <button
        type="button"
        data-sport-scroll="-1"
        class="sport-scroll-btn"
        aria-label="Scroll sports left"
        title="Scroll sports left"
      >
        ${icon('chevronLeft', 'w-4 h-4')}
      </button>

      <div id="sport-strip-scroller" class="flex-1 flex items-center gap-2 overflow-x-auto no-scrollbar sport-strip-fade-right py-1 pr-4">
        ${pills}
        <button
          type="button"
          data-open-sports-dir="true"
          class="sport-pill flex-shrink-0 border-dashed"
          title="Browse All 14 World Sports Directory"
        >
          ${icon('grid', 'w-4 h-4')}
          <span>Directory</span>
        </button>
      </div>

      <button
        type="button"
        data-sport-scroll="1"
        class="sport-scroll-btn"
        aria-label="Scroll sports right"
        title="More sports"
      >
        ${icon('chevronRight', 'w-4 h-4')}
      </button>
    </div>
  `;
}

// 3. KENYA & EAST AFRICA PRIORITY SPOTLIGHT BAR
export function renderKenyaSpotlightBar(kenyaOnly, activeLeagueFilter) {
  const kenyaItems = [
    { id: 'all-ke', label: 'All Kenya Spotlight', leagueId: '' },
    { id: 'fkf-pl', label: 'FKF Premier League', leagueId: 'fkf-pl' },
    { id: 'nsl-ke', label: 'National Super League', leagueId: 'nsl-ke' },
    { id: 'hsbc-svns', label: 'Kenya Shujaa (SVNS)', leagueId: 'hsbc-svns' },
    { id: 'kip-keino', label: 'Kip Keino Classic', query: 'Kip Keino' },
    { id: 'wrc-safari', label: 'WRC Safari Rally', leagueId: 'wrc-safari' },
    { id: 'kvf-ke', label: 'KVF Volleyball', leagueId: 'kvf-ke' },
    { id: 'kusa-county', label: 'KUSA & County Leagues', leagueId: 'kusa-county' }
  ];

  return `
    <section class="card-3d p-4 mb-5">
      <div class="monte-ink-ribbon mb-3"></div>
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div class="flex items-center gap-2.5">
          <span class="region-badge">KE</span>
          <div>
            <h2 class="text-xs sm:text-sm font-black uppercase tracking-wider">Kenya &amp; East Africa Spotlight</h2>
            <p class="text-[11px] text-muted-theme">Priority coverage from Kasarani, Nyayo, Naivasha &amp; County stadiums</p>
          </div>
        </div>
        <button
          type="button"
          data-toggle-kenya-only="true"
          class="px-3 py-1.5 rounded-xl text-xs font-extrabold border transition inline-flex items-center gap-1.5 ${
            kenyaOnly
              ? 'bg-[#0C5DA5] text-white border-[#5BA4D9] shadow-lg'
              : 'bg-elevated text-sub border-crisp hover:border-[#5BA4D9]'
          }"
        >
          ${kenyaOnly ? `${icon('check', 'w-3.5 h-3.5')} <span>Showing Kenya Only</span>` : '<span>Filter: Kenya Only</span>'}
        </button>
      </div>

      <div class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        ${kenyaItems
          .map((item) => {
            const active =
              (item.id === 'all-ke' && kenyaOnly && !activeLeagueFilter) ||
              (item.leagueId && activeLeagueFilter === item.leagueId);
            return `
              <button
                type="button"
                data-kenya-chip="${item.id}"
                data-league-id="${item.leagueId || ''}"
                data-chip-query="${item.query || ''}"
                class="px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap border transition ${
                  active
                    ? 'bg-[#0C5DA5] text-white border-[#5BA4D9]'
                    : 'surface-3d-sm text-sub hover:border-[#5BA4D9]'
                }"
              >
                ${escapeHtml(item.label)}
              </button>
            `;
          })
          .join('')}
      </div>
    </section>
  `;
}

// 4. DATE & STATUS FILTER CONTROLS
export function renderFilterToolbar({ dateFilter, statusFilter, starredOnly, searchQuery, liveCount }) {
  const yesterday = getOffsetDateISO(-1);
  const today = getOffsetDateISO(0);
  const tomorrow = getOffsetDateISO(1);

  const dateTabs = [
    { key: 'all', label: 'All Dates' },
    { key: yesterday, label: 'Yesterday' },
    { key: today, label: 'Today' },
    { key: tomorrow, label: 'Tomorrow' }
  ];

  const statusTabs = [
    { key: 'all', label: 'All' },
    { key: 'live', label: `Live Now (${liveCount})`, isLive: true },
    { key: 'upcoming', label: 'Upcoming' },
    { key: 'finished', label: 'Results' }
  ];

  const isCustomDate = !['all', yesterday, today, tomorrow].includes(dateFilter);

  return `
    <div class="card-3d p-3.5 sm:p-4 mb-5 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <!-- Date Strip + Calendar Picker -->
        <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          ${dateTabs
            .map(
              (d) => `
            <button
              type="button"
              data-date-filter="${d.key}"
              class="px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                dateFilter === d.key
                  ? 'bg-[#0C5DA5] text-white shadow'
                  : 'bg-elevated text-sub hover:text-main'
              }"
            >
              ${d.label}
            </button>`
            )
            .join('')}
          <label class="relative inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer border ${isCustomDate ? 'bg-[#0C5DA5] text-white border-[#5BA4D9]' : 'bg-elevated text-sub border-crisp'}">
            ${icon('calendar', 'w-3.5 h-3.5')}
            <span>${isCustomDate ? dateFilter : 'Calendar'}</span>
            <input
              id="dashboard-date-picker"
              type="date"
              value="${isCustomDate ? dateFilter : today}"
              class="sr-only"
            />
          </label>
        </div>

        <!-- Starred Toggle -->
        <div class="flex items-center gap-2">
          <button
            type="button"
            data-toggle-starred-only="true"
            class="px-3 py-1.5 rounded-xl text-xs font-extrabold border transition inline-flex items-center gap-1.5 ${
              starredOnly
                ? 'bg-[#0C5DA5] text-white border-[#5BA4D9]'
                : 'bg-elevated text-sub border-crisp hover:border-[#5BA4D9]'
            }"
          >
            ${icon(starredOnly ? 'starFilled' : 'star', 'w-3.5 h-3.5')}
            <span>Starred Only</span>
          </button>
        </div>
      </div>

      <!-- Status Tabs + Instant Filter Input -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-theme">
        <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          ${statusTabs
            .map(
              (st) => `
            <button
              type="button"
              data-status-filter="${st.key}"
              class="px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap inline-flex items-center gap-1.5 transition ${
                statusFilter === st.key
                  ? st.isLive
                    ? 'bg-rose-600 text-white shadow'
                    : 'bg-[#0C5DA5]/20 text-sky-theme border border-[#5BA4D9]/50'
                  : 'text-muted-theme hover:text-main hover:bg-slate-500/10'
              }"
            >
              ${st.isLive ? '<span class="live-dot"></span>' : ''}
              <span>${st.label}</span>
            </button>`
            )
            .join('')}
        </div>

        <div class="relative sm:w-64">
          <input
            id="inline-match-filter"
            type="search"
            value="${escapeHtml(searchQuery)}"
            placeholder="Filter team, venue, league..."
            class="w-full rounded-xl bg-input border border-crisp pl-8 pr-3 py-1.5 text-xs font-semibold focus:outline-none focus:border-[#5BA4D9]"
          />
          <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-theme pointer-events-none">${icon('search', 'w-3.5 h-3.5')}</span>
        </div>
      </div>
    </div>
  `;
}

// 5. ELEVATED 3D MATCH CARD
export function renderMatchCard(match, starredIds = []) {
  const sport = getSportMeta(match.sport);
  const isStarred = starredIds.includes(match.id);
  const isLive = match.status === 'live';
  const isUpcoming = match.status === 'upcoming';
  const cardLeague = match.shortLeague || match.leagueName;
  const cardVenue = match.shortVenue || match.venue;
  const homeFormatted = formatMatchScore(match, 'home');
  const awayFormatted = formatMatchScore(match, 'away');

  return `
    <article
      data-open-match="${match.id}"
      class="card-3d card-3d-interactive p-4 flex flex-col justify-between gap-3 relative"
    >
      <!-- Top Row: Sport Icon + Region + Short League + Pulsing Live Badge + Star -->
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-1.5 min-w-0">
          <span class="text-sky-theme flex-shrink-0" title="${escapeHtml(sport.name)}">${sportIcon(match.sport, 'w-3.5 h-3.5')}</span>
          <span class="region-badge flex-shrink-0">${escapeHtml(match.regionCode || (match.isKenya ? 'KE' : 'INTL'))}</span>
          <button
            type="button"
            data-open-league="${match.leagueId}"
            title="${escapeHtml(match.leagueName)}"
            class="text-[11px] font-extrabold text-muted-theme hover:text-sky-theme whitespace-nowrap text-left"
          >
            ${escapeHtml(cardLeague)}
          </button>
        </div>

        <div class="flex items-center gap-1.5 flex-shrink-0">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] whitespace-nowrap ${
            isLive
              ? 'badge-live'
              : isUpcoming
              ? 'bg-[#0C5DA5]/15 text-sky-theme font-bold border border-[#5BA4D9]/25'
              : 'bg-slate-500/15 text-muted-theme font-bold'
          }">
            ${isLive ? '<span class="live-dot"></span>' : ''}
            ${escapeHtml(match.liveClock)}
          </span>

          <button
            type="button"
            data-toggle-star="${match.id}"
            class="h-7 w-7 rounded-lg flex items-center justify-center border transition ${
              isStarred
                ? 'bg-[#0C5DA5]/25 border-[#5BA4D9] text-sky-theme'
                : 'bg-elevated border-theme text-muted-theme hover:text-sky-theme'
            }"
            aria-label="Star match"
            title="${isStarred ? 'Remove from Starred' : 'Star for Goal Alerts'}"
          >
            ${icon(isStarred ? 'starFilled' : 'star', 'w-3.5 h-3.5')}
          </button>
        </div>
      </div>

      <!-- Teams & Live Score Rows -->
      <div class="space-y-2.5 my-0.5">
        <div class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="team-crest h-8 w-8 text-[11px] text-white" style="background:${match.homeTeam.color}">
              ${escapeHtml(match.homeTeam.short)}
            </span>
            <span class="text-sm font-extrabold truncate">${escapeHtml(match.homeTeam.name)}</span>
          </div>
          <span class="text-base sm:text-lg font-black tabular-nums whitespace-nowrap ${isLive ? 'text-main' : isUpcoming ? 'text-muted-theme text-xs font-bold' : 'text-main'}">
            ${isUpcoming ? match.kickoffTime : escapeHtml(homeFormatted)}
          </span>
        </div>

        <div class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="team-crest h-8 w-8 text-[11px] text-white" style="background:${match.awayTeam.color}">
              ${escapeHtml(match.awayTeam.short)}
            </span>
            <span class="text-sm font-extrabold truncate">${escapeHtml(match.awayTeam.name)}</span>
          </div>
          <span class="text-base sm:text-lg font-black tabular-nums whitespace-nowrap ${isLive ? 'text-main' : isUpcoming ? 'text-muted-theme text-xs font-bold' : 'text-main'}">
            ${isUpcoming ? 'EAT' : escapeHtml(awayFormatted)}
          </span>
        </div>
      </div>

      <!-- Footer: Short Venue & Match Center Link -->
      <div class="pt-2.5 border-t border-theme flex items-center justify-between gap-2 text-[11px] text-muted-theme">
        <div class="flex items-center gap-1.5 min-w-0 overflow-hidden">
          <span class="font-semibold text-sub whitespace-nowrap">${escapeHtml(cardVenue)}</span>
          ${match.periodDetail ? `<span class="opacity-50">|</span><span class="truncate">${escapeHtml(match.periodDetail)}</span>` : ''}
        </div>
        <span class="font-extrabold text-sky-theme flex-shrink-0 inline-flex items-center gap-0.5">Center ${icon('arrowRight', 'w-3 h-3')}</span>
      </div>
    </article>
  `;
}

// 6. FULL 6-TAB MATCH CENTER VIEW
export function renderMatchCenter(match, activeTab = 'overview', starredIds = []) {
  if (!match) {
    return `<div class="card-3d p-8 text-center text-muted-theme">Match not found.</div>`;
  }

  const sport = getSportMeta(match.sport);
  const isStarred = starredIds.includes(match.id);
  const isLive = match.status === 'live';

  const tabs = [
    { id: 'overview', label: 'Overview & Timeline', iconName: 'bolt' },
    { id: 'stats', label: 'Stats', iconName: 'chart' },
    { id: 'lineups', label: 'Lineups & Pitch', iconName: 'users' },
    { id: 'h2h', label: 'H2H & Form', iconName: 'shield' },
    { id: 'info', label: 'Matchday Info', iconName: 'mapPin' },
    { id: 'fanzone', label: 'Fan Zone & Live Chat', iconName: 'chat' }
  ];

  return `
    <div class="space-y-5 animate-enter">
      <!-- Top Back Bar -->
      <div class="flex items-center justify-between gap-2">
        <button type="button" data-nav-back="true" class="btn-3d-secondary px-3.5 py-2 text-xs inline-flex items-center gap-1.5">
          ${icon('arrowLeft', 'w-3.5 h-3.5')}<span>Back to Scores</span>
        </button>
        <div class="flex items-center gap-2">
          <button
            type="button"
            data-open-league="${match.leagueId}"
            class="btn-3d-secondary px-3 py-2 text-xs inline-flex items-center gap-1.5"
          >
            ${icon('trophy', 'w-3.5 h-3.5 text-sky-theme')}<span>${escapeHtml(match.leagueName)} Table</span>
          </button>
          <button
            type="button"
            data-toggle-star="${match.id}"
            class="btn-3d-secondary px-3.5 py-2 text-xs inline-flex items-center gap-1.5 ${isStarred ? 'text-sky-theme border-[#5BA4D9]' : ''}"
          >
            ${icon(isStarred ? 'starFilled' : 'star', 'w-3.5 h-3.5')}<span>${isStarred ? 'Alerts On' : 'Star Match'}</span>
          </button>
        </div>
      </div>

      <!-- Photographic Scoreboard Header -->
      <div class="stadium-hero p-5 sm:p-7">
        <img src="${sport.photo}" alt="${escapeHtml(sport.name)} Arena" class="stadium-hero-bg" />
        <div class="stadium-hero-overlay"></div>

        <div class="relative z-10 text-center space-y-4">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/75 border border-[#5BA4D9]/30 text-xs font-bold text-slate-200">
            ${sportIcon(match.sport, 'w-3.5 h-3.5 text-[#5BA4D9]')}
            <span>${escapeHtml(match.leagueName)}</span>
            <span>|</span>
            <span>${escapeHtml(match.venue)}</span>
          </div>

          <div class="grid grid-cols-3 items-center gap-3 max-w-2xl mx-auto">
            <button
              type="button"
              data-open-team="${match.homeTeam.id}"
              data-team-name="${escapeHtml(match.homeTeam.name)}"
              data-team-color="${match.homeTeam.color}"
              data-team-sport="${match.sport}"
              class="group text-center focus:outline-none"
            >
              <div class="team-crest h-16 w-16 sm:h-20 sm:w-20 mx-auto text-white text-lg sm:text-xl mb-2 group-hover:scale-105 transition" style="background:${match.homeTeam.color}">
                ${escapeHtml(match.homeTeam.short)}
              </div>
              <p class="text-sm sm:text-base font-black text-white group-hover:text-[#5BA4D9] transition">${escapeHtml(match.homeTeam.name)}</p>
              <p class="text-[11px] text-slate-400">${escapeHtml(match.homeTeam.formation || 'Home')}</p>
            </button>

            <div class="space-y-1.5">
              <div>
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold ${
                  isLive ? 'bg-rose-500/25 text-rose-300 border border-rose-400/40' : 'bg-black/80 text-slate-200'
                }">
                  ${isLive ? '<span class="live-dot"></span>' : ''}
                  ${escapeHtml(match.liveClock)}
                </span>
              </div>
              <div class="${match.sport === 'athletics' ? 'text-2xl sm:text-4xl' : 'text-4xl sm:text-5xl'} font-black text-white tracking-tight tabular-nums whitespace-nowrap">
                ${match.status === 'upcoming' ? 'VS' : `${escapeHtml(formatMatchScore(match, 'home'))} : ${escapeHtml(formatMatchScore(match, 'away'))}`}
              </div>
              <p class="text-xs font-semibold text-[#5BA4D9]">${escapeHtml(match.periodDetail)}</p>
            </div>

            <button
              type="button"
              data-open-team="${match.awayTeam.id}"
              data-team-name="${escapeHtml(match.awayTeam.name)}"
              data-team-color="${match.awayTeam.color}"
              data-team-sport="${match.sport}"
              class="group text-center focus:outline-none"
            >
              <div class="team-crest h-16 w-16 sm:h-20 sm:w-20 mx-auto text-white text-lg sm:text-xl mb-2 group-hover:scale-105 transition" style="background:${match.awayTeam.color}">
                ${escapeHtml(match.awayTeam.short)}
              </div>
              <p class="text-sm sm:text-base font-black text-white group-hover:text-[#5BA4D9] transition">${escapeHtml(match.awayTeam.name)}</p>
              <p class="text-[11px] text-slate-400">${escapeHtml(match.awayTeam.formation || 'Away')}</p>
            </button>
          </div>
        </div>
      </div>

      <!-- Match Center 6-Tab Navigation -->
      <div class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        ${tabs
          .map(
            (t) => `
          <button
            type="button"
            data-mc-tab="${t.id}"
            class="sport-pill ${activeTab === t.id ? 'active' : ''}"
          >
            ${icon(t.iconName, 'w-4 h-4')}
            <span>${t.label}</span>
          </button>`
          )
          .join('')}
      </div>

      <div>
        ${renderMatchCenterTabBody(match, activeTab, sport)}
      </div>
    </div>
  `;
}

function renderMatchCenterTabBody(match, tab, sport) {
  if (tab === 'overview') return renderMcOverview(match);
  if (tab === 'stats') return renderMcStats(match);
  if (tab === 'lineups') return renderMcLineups(match);
  if (tab === 'h2h') return renderMcH2H(match);
  if (tab === 'info') return renderMcInfo(match);
  if (tab === 'fanzone') return renderMcFanZone(match, sport);
  return renderMcOverview(match);
}

function renderMcOverview(match) {
  const events = match.events || [];
  const renderEventIcon = (type) => {
    if (type === 'goal' || type === 'try' || type === 'point') return icon('target', 'w-4 h-4 text-sky-theme');
    if (type === 'yellow_card') return icon('cardYellow', 'w-4 h-4');
    if (type === 'red_card') return icon('cardRed', 'w-4 h-4');
    if (type === 'sub') return icon('refresh', 'w-4 h-4 text-sky-theme');
    if (type === 'period_break') return icon('pause', 'w-4 h-4 text-muted-theme');
    if (type === 'kickoff') return icon('play', 'w-4 h-4 text-emerald-400');
    if (type === 'fulltime') return icon('flag', 'w-4 h-4 text-sky-theme');
    return icon('bolt', 'w-4 h-4 text-sky-theme');
  };

  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div class="lg:col-span-8 card-3d p-5">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-base font-extrabold flex items-center gap-2">${icon('bolt', 'w-4 h-4 text-sky-theme')} Live Match Timeline</h3>
          <span class="text-xs text-muted-theme">${events.length} Key Events</span>
        </div>

        ${
          events.length === 0
            ? `
          <div class="surface-3d-sm p-6 text-center space-y-2">
            <p class="text-sm font-bold">Kickoff Scheduled at ${escapeHtml(match.kickoffTime)} EAT</p>
            <p class="text-xs text-muted-theme">Star this match to receive instant kickoff and live score notifications.</p>
          </div>`
            : `
          <div class="space-y-3">
            ${events
              .map((ev) => {
                const badgeSide =
                  ev.side === 'home'
                    ? 'border-l-4 border-l-[#0C5DA5]'
                    : ev.side === 'away'
                    ? 'border-l-4 border-l-[#5BA4D9]'
                    : 'border-l-4 border-l-slate-500';
                return `
                  <div class="surface-3d-sm p-3.5 flex items-start justify-between gap-3 ${badgeSide}">
                    <div class="flex items-start gap-3">
                      <span class="px-2.5 py-1 rounded-lg bg-slate-500/15 text-xs font-black tabular-nums flex-shrink-0">${escapeHtml(ev.minute)}</span>
                      <span class="mt-0.5">${renderEventIcon(ev.type)}</span>
                      <div>
                        <div class="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            data-open-player="${escapeHtml(ev.player)}"
                            data-player-team="${ev.side === 'home' ? escapeHtml(match.homeTeam.name) : escapeHtml(match.awayTeam.name)}"
                            class="text-sm font-extrabold hover:text-sky-theme text-left"
                          >
                            ${escapeHtml(ev.player)}
                          </button>
                          ${ev.assist ? `<span class="text-xs text-muted-theme">(Assist: ${escapeHtml(ev.assist)})</span>` : ''}
                        </div>
                        <p class="text-xs text-muted-theme mt-0.5">${escapeHtml(ev.detail)}</p>
                      </div>
                    </div>
                    ${ev.score ? `<span class="text-xs font-black px-2 py-1 rounded-lg bg-[#0C5DA5]/20 text-sky-theme flex-shrink-0">${escapeHtml(ev.score)}</span>` : ''}
                  </div>
                `;
              })
              .join('')}
          </div>
        `
        }
      </div>

      <div class="lg:col-span-4 space-y-4">
        <div class="card-3d p-5 space-y-3">
          <h3 class="text-xs font-extrabold uppercase tracking-wider text-muted-theme flex items-center gap-1.5">${icon('tv', 'w-3.5 h-3.5 text-sky-theme')} Broadcast &amp; Venue</h3>
          <p class="text-sm font-bold flex items-center gap-1.5">${icon('mapPin', 'w-4 h-4 text-sky-theme')} ${escapeHtml(match.venue)}, ${escapeHtml(match.city)}</p>
          <div class="flex flex-wrap gap-1.5">
            ${(match.broadcast || ['Monte Live']).map((ch) => `<span class="px-2.5 py-1 rounded-lg text-xs font-bold bg-[#0C5DA5]/15 text-sky-theme border border-[#5BA4D9]/25">${escapeHtml(ch)}</span>`).join('')}
          </div>
          <button type="button" data-mc-tab="fanzone" class="w-full btn-3d-primary py-2.5 text-xs mt-2 inline-flex items-center justify-center gap-1.5">
            <span>Join Fan Zone &amp; Live Chat</span>${icon('arrowRight', 'w-3.5 h-3.5')}
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderMcStats(match) {
  const stats = match.stats || [];
  const homeBarColor = '#06B6D4'; // High-contrast Cyan
  const awayBarColor = '#F59E0B'; // High-contrast Amber

  return `
    <div class="card-3d p-5 sm:p-6 max-w-3xl mx-auto space-y-5">
      <div class="flex items-center justify-between border-b border-theme pb-3">
        <div class="flex items-center gap-2">
          <span class="h-3 w-3 rounded-full flex-shrink-0" style="background:${homeBarColor}"></span>
          <span class="team-crest h-7 w-7 text-[10px] text-white" style="background:${match.homeTeam.color}">${escapeHtml(match.homeTeam.short)}</span>
          <span class="text-xs sm:text-sm font-extrabold">${escapeHtml(match.homeTeam.name)}</span>
        </div>
        <span class="text-xs font-extrabold uppercase tracking-wider text-muted-theme hidden sm:inline">Team Comparison</span>
        <div class="flex items-center gap-2">
          <span class="text-xs sm:text-sm font-extrabold">${escapeHtml(match.awayTeam.name)}</span>
          <span class="team-crest h-7 w-7 text-[10px] text-white" style="background:${match.awayTeam.color}">${escapeHtml(match.awayTeam.short)}</span>
          <span class="h-3 w-3 rounded-full flex-shrink-0" style="background:${awayBarColor}"></span>
        </div>
      </div>

      ${
        stats.length === 0
          ? `<p class="text-sm text-muted-theme text-center py-6">Live telemetry and stats populate immediately after kickoff.</p>`
          : stats
              .map((st) => {
                const total = Number(st.home) + Number(st.away) || 1;
                const homePct = Math.round((Number(st.home) / total) * 100);
                const awayPct = 100 - homePct;
                return `
                  <div class="space-y-1.5">
                    <div class="flex items-center justify-between text-xs sm:text-sm font-extrabold">
                      <span class="text-cyan-500">${st.home}${st.unit || ''}</span>
                      <span class="text-xs font-bold text-muted-theme">${escapeHtml(st.label)}</span>
                      <span class="text-amber-500">${st.away}${st.unit || ''}</span>
                    </div>
                    <div class="h-2.5 w-full rounded-full bg-slate-500/20 overflow-hidden flex gap-1">
                      <div class="h-full rounded-l-full transition-all duration-500" style="width:${homePct}%; background:${homeBarColor}"></div>
                      <div class="h-full rounded-r-full transition-all duration-500" style="width:${awayPct}%; background:${awayBarColor}"></div>
                    </div>
                  </div>
                `;
              })
              .join('')
      }
    </div>
  `;
}

function renderMcLineups(match) {
  const homeXI = match.lineups?.homeXI || [];
  const awayXI = match.lineups?.awayXI || [];
  const hasCoords = homeXI.some((p) => typeof p.x === 'number' && typeof p.y === 'number');
  const isCourt = match.sport === 'basketball' || match.sport === 'volleyball';

  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div class="lg:col-span-6 card-3d p-5">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-sm font-extrabold flex items-center gap-2">${icon('users', 'w-4 h-4 text-sky-theme')} Tactical Formation &amp; Positioning</h3>
          <span class="text-xs font-bold text-sky-theme">${escapeHtml(match.homeTeam.formation || 'Starting Roster')}</span>
        </div>

        <div class="${isCourt ? 'tactical-court' : 'tactical-pitch'} h-[390px] w-full">
          <div class="absolute inset-x-0 top-1/2 border-t border-white/25"></div>
          <div class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-24 w-24 rounded-full border border-white/25"></div>
          <div class="absolute left-1/2 bottom-0 -translate-x-1/2 h-16 w-40 border-t border-x border-white/25"></div>
          <div class="absolute left-1/2 top-0 -translate-x-1/2 h-16 w-40 border-b border-x border-white/25"></div>

          ${
            hasCoords
              ? homeXI
                  .map(
                    (p) => `
                <button
                  type="button"
                  data-open-player="${escapeHtml(p.name)}"
                  data-player-team="${escapeHtml(match.homeTeam.name)}"
                  style="left:${p.x}%; top:${p.y}%;"
                  class="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group focus:outline-none"
                >
                  <span class="h-8 w-8 rounded-full flex items-center justify-center text-xs font-black text-white border-2 border-white shadow-lg group-hover:scale-110 transition" style="background:${match.homeTeam.color}">
                    ${p.num}
                  </span>
                  <span class="mt-1 px-1.5 py-0.5 rounded bg-black/85 text-[10px] font-bold text-white whitespace-nowrap">
                    ${escapeHtml(p.name.split(' ').slice(-1)[0])}
                  </span>
                </button>`
                  )
                  .join('')
              : `
              <div class="h-full flex flex-col items-center justify-center p-6 text-center text-white">
                <p class="text-base font-black">${escapeHtml(match.homeTeam.name)} vs ${escapeHtml(match.awayTeam.name)}</p>
                <p class="text-xs text-white/80 mt-1">Select any athlete on the roster list to inspect their full season profile.</p>
              </div>`
          }
        </div>
      </div>

      <div class="lg:col-span-6 space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="card-3d p-4">
            <h4 class="text-xs font-black uppercase tracking-wider mb-3 flex items-center gap-2">
              <span class="h-3 w-3 rounded-full" style="background:${match.homeTeam.color}"></span>
              ${escapeHtml(match.homeTeam.name)}
            </h4>
            <div class="space-y-2">
              ${
                homeXI.length > 0
                  ? homeXI
                      .map(
                        (p) => `
                  <button type="button" data-open-player="${escapeHtml(p.name)}" data-player-team="${escapeHtml(match.homeTeam.name)}" class="w-full flex items-center justify-between text-left p-2 rounded-xl hover:bg-slate-500/10 transition">
                    <span class="text-xs font-bold"><strong class="text-sky-theme mr-1.5">#${p.num}</strong>${escapeHtml(p.name)}</span>
                    <span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-500/15 text-muted-theme">${escapeHtml(p.pos)}</span>
                  </button>`
                      )
                      .join('')
                  : '<p class="text-xs text-muted-theme">Lineup pending official team sheet.</p>'
              }
            </div>
          </div>

          <div class="card-3d p-4">
            <h4 class="text-xs font-black uppercase tracking-wider mb-3 flex items-center gap-2">
              <span class="h-3 w-3 rounded-full" style="background:${match.awayTeam.color}"></span>
              ${escapeHtml(match.awayTeam.name)}
            </h4>
            <div class="space-y-2">
              ${
                awayXI.length > 0
                  ? awayXI
                      .map(
                        (p) => `
                  <button type="button" data-open-player="${escapeHtml(p.name)}" data-player-team="${escapeHtml(match.awayTeam.name)}" class="w-full flex items-center justify-between text-left p-2 rounded-xl hover:bg-slate-500/10 transition">
                    <span class="text-xs font-bold"><strong class="text-sky-theme mr-1.5">#${p.num}</strong>${escapeHtml(p.name)}</span>
                    <span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-500/15 text-muted-theme">${escapeHtml(p.pos)}</span>
                  </button>`
                      )
                      .join('')
                  : '<p class="text-xs text-muted-theme">Lineup pending official team sheet.</p>'
              }
            </div>
          </div>
        </div>

        <div class="card-3d p-4 space-y-2">
          <h4 class="text-xs font-extrabold uppercase tracking-wider text-muted-theme">Substitutes &amp; Squad Notes</h4>
          <p class="text-xs text-sub">${(match.lineups?.bench || []).join(' | ') || 'Full bench available'}</p>
          ${
            (match.lineups?.injuries || []).length > 0
              ? `<p class="text-xs text-rose-400 pt-1"><strong>Injuries / Suspensions:</strong> ${match.lineups.injuries.join(' | ')}</p>`
              : ''
          }
        </div>
      </div>
    </div>
  `;
}

function renderMcH2H(match) {
  const h2h = match.h2h || { homeWins: 1, draws: 1, awayWins: 1, homeForm: ['W', 'D', 'W'], awayForm: ['W', 'L', 'W'], meetings: [] };

  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div class="lg:col-span-5 card-3d p-5 space-y-4">
        <h3 class="text-sm font-extrabold flex items-center gap-2">${icon('chart', 'w-4 h-4 text-sky-theme')} Recent 5-Match Form</h3>
        <div class="surface-3d-sm p-3.5 flex items-center justify-between">
          <span class="text-xs font-extrabold">${escapeHtml(match.homeTeam.name)}</span>
          <div class="flex gap-1">
            ${(h2h.homeForm || []).map((f) => `<span class="form-pill form-${f}">${f}</span>`).join('')}
          </div>
        </div>
        <div class="surface-3d-sm p-3.5 flex items-center justify-between">
          <span class="text-xs font-extrabold">${escapeHtml(match.awayTeam.name)}</span>
          <div class="flex gap-1">
            ${(h2h.awayForm || []).map((f) => `<span class="form-pill form-${f}">${f}</span>`).join('')}
          </div>
        </div>

        <div class="grid grid-cols-3 gap-2 text-center pt-2">
          <div class="surface-3d-sm p-3">
            <p class="text-xl font-black text-sky-theme">${h2h.homeWins}</p>
            <p class="text-[11px] text-muted-theme">${escapeHtml(match.homeTeam.short)} Wins</p>
          </div>
          <div class="surface-3d-sm p-3">
            <p class="text-xl font-black text-slate-400">${h2h.draws}</p>
            <p class="text-[11px] text-muted-theme">Draws</p>
          </div>
          <div class="surface-3d-sm p-3">
            <p class="text-xl font-black text-[#1D78C1]">${h2h.awayWins}</p>
            <p class="text-[11px] text-muted-theme">${escapeHtml(match.awayTeam.short)} Wins</p>
          </div>
        </div>
      </div>

      <div class="lg:col-span-7 card-3d p-5">
        <h3 class="text-sm font-extrabold mb-3 flex items-center gap-2">${icon('shield', 'w-4 h-4 text-sky-theme')} Head-to-Head Meetings</h3>
        ${
          (h2h.meetings || []).length === 0
            ? `<p class="text-xs text-muted-theme">First recorded championship meeting in the current cycle.</p>`
            : `<div class="space-y-2.5">
                ${h2h.meetings
                  .map(
                    (m) => `
                  <div class="surface-3d-sm p-3 flex items-center justify-between text-xs">
                    <div>
                      <span class="font-bold text-muted-theme">${escapeHtml(m.date)}</span>
                      <span class="mx-1.5">|</span>
                      <span class="text-sky-theme font-bold">${escapeHtml(m.comp)}</span>
                    </div>
                    <div class="font-extrabold">
                      ${escapeHtml(m.home)} <span class="px-2 py-0.5 mx-1 rounded bg-slate-500/20">${escapeHtml(m.score)}</span> ${escapeHtml(m.away)}
                    </div>
                  </div>`
                  )
                  .join('')}
              </div>`
        }
      </div>
    </div>
  `;
}

function renderMcInfo(match) {
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${match.venue} ${match.city}`)}`;

  return `
    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div class="card-3d p-5 space-y-4">
        <h3 class="text-base font-extrabold flex items-center gap-2">${icon('mapPin', 'w-4 h-4 text-sky-theme')} Venue &amp; Matchday Guide</h3>
        <div class="space-y-2 text-xs sm:text-sm">
          <p><strong>Arena / Stadium:</strong> ${escapeHtml(match.venue)}</p>
          <p><strong>City:</strong> ${escapeHtml(match.city)}</p>
          <p><strong>Match Official:</strong> ${escapeHtml(match.referee || 'Appointed Official')}</p>
          <p><strong>Conditions:</strong> ${escapeHtml(match.weather || 'Standard Match Conditions')}</p>
        </div>
        <div class="flex flex-wrap gap-2.5 pt-2">
          <a
            href="${mapsUrl}"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-3d-primary px-4 py-2.5 text-xs inline-flex items-center gap-1.5"
          >
            ${icon('mapPin', 'w-3.5 h-3.5')}<span>Open Stadium in Google Maps</span>
          </a>
          ${
            match.ticketUrl
              ? `<a href="${escapeHtml(match.ticketUrl)}" target="_blank" rel="noopener noreferrer" class="btn-3d-secondary px-4 py-2.5 text-xs inline-flex items-center gap-1.5">
                  ${icon('ticket', 'w-3.5 h-3.5 text-sky-theme')}<span>Match Tickets / Event Pass</span>
                </a>`
              : ''
          }
        </div>
      </div>

      <div class="card-3d p-5 space-y-4">
        <h3 class="text-base font-extrabold flex items-center gap-2">${icon('tv', 'w-4 h-4 text-sky-theme')} Where to Watch (Kenya &amp; Global)</h3>
        <p class="text-xs text-muted-theme">Official TV broadcasters, radio desks, and verified digital streams:</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          ${(match.broadcast || ['KBC Channel 1', 'SuperSport'])
            .map(
              (b) => `
            <div class="surface-3d-sm p-3 flex items-center gap-2.5">
              ${icon('broadcast', 'w-4 h-4 text-sky-theme')}
              <span class="text-xs font-extrabold">${escapeHtml(b)}</span>
            </div>`
            )
            .join('')}
        </div>
      </div>
    </div>
  `;
}

function renderMcFanZone(match, sport) {
  const votes = sportsApi.getMatchVotes(match);
  const totalVotes = votes.home + (sport.hasDraws ? votes.draw : 0) + votes.away || 1;
  const homePct = Math.round((votes.home / totalVotes) * 100);
  const drawPct = sport.hasDraws ? Math.round((votes.draw / totalVotes) * 100) : 0;
  const awayPct = Math.max(0, 100 - homePct - drawPct);

  const motm = sportsApi.getMotmState(match);
  const chatMessages = sportsApi.getMatchChat(match.id);

  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div class="lg:col-span-6 space-y-5">
        <div class="card-3d p-5 space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-extrabold flex items-center gap-2">${icon('target', 'w-4 h-4 text-sky-theme')} Who Wins? Live Fan Poll</h3>
            <span class="text-xs text-muted-theme">${totalVotes.toLocaleString()} votes</span>
          </div>

          <div class="grid ${sport.hasDraws ? 'grid-cols-3' : 'grid-cols-2'} gap-2.5">
            <button
              type="button"
              data-cast-vote="${match.id}"
              data-vote-pick="home"
              class="p-3 rounded-xl border text-center transition ${
                votes.userPick === 'home'
                  ? 'bg-[#0C5DA5] text-white border-[#5BA4D9] shadow-lg'
                  : 'surface-3d-sm hover:border-[#5BA4D9]'
              }"
            >
              <p class="text-xs font-extrabold truncate">${escapeHtml(match.homeTeam.short)}</p>
              <p class="text-lg font-black mt-0.5">${homePct}%</p>
            </button>

            ${
              sport.hasDraws
                ? `
              <button
                type="button"
                data-cast-vote="${match.id}"
                data-vote-pick="draw"
                class="p-3 rounded-xl border text-center transition ${
                  votes.userPick === 'draw'
                    ? 'bg-[#0C5DA5] text-white border-[#5BA4D9] shadow-lg'
                    : 'surface-3d-sm hover:border-[#5BA4D9]'
                }"
              >
                <p class="text-xs font-extrabold">DRAW</p>
                <p class="text-lg font-black mt-0.5">${drawPct}%</p>
              </button>`
                : ''
            }

            <button
              type="button"
              data-cast-vote="${match.id}"
              data-vote-pick="away"
              class="p-3 rounded-xl border text-center transition ${
                votes.userPick === 'away'
                  ? 'bg-[#0C5DA5] text-white border-[#5BA4D9] shadow-lg'
                  : 'surface-3d-sm hover:border-[#5BA4D9]'
              }"
            >
              <p class="text-xs font-extrabold truncate">${escapeHtml(match.awayTeam.short)}</p>
              <p class="text-lg font-black mt-0.5">${awayPct}%</p>
            </button>
          </div>

          <div class="h-2.5 rounded-full overflow-hidden flex gap-0.5 bg-slate-500/20">
            <div style="width:${homePct}%; background:#06B6D4"></div>
            ${sport.hasDraws ? `<div style="width:${drawPct}%; background:#64748B"></div>` : ''}
            <div style="width:${awayPct}%; background:#F59E0B"></div>
          </div>
        </div>

        <div class="card-3d p-5 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-extrabold flex items-center gap-2">${icon('starFilled', 'w-4 h-4 text-sky-theme')} Man of the Match Vote</h3>
            <span class="text-xs text-muted-theme">${motm.total} fan votes</span>
          </div>
          <div class="space-y-2">
            ${motm.candidates
              .map((c) => {
                const pct = Math.round((c.votes / motm.total) * 100);
                const selected = motm.userPick === c.name;
                return `
                  <button
                    type="button"
                    data-cast-motm="${match.id}"
                    data-motm-player="${escapeHtml(c.name)}"
                    class="w-full p-3 rounded-xl border text-left transition ${
                      selected ? 'border-[#5BA4D9] bg-[#0C5DA5]/20' : 'surface-3d-sm hover:border-[#5BA4D9]'
                    }"
                  >
                    <div class="flex items-center justify-between text-xs font-extrabold mb-1">
                      <span class="inline-flex items-center gap-1.5">${selected ? icon('check', 'w-3.5 h-3.5 text-sky-theme') : ''}${escapeHtml(c.name)} <span class="text-muted-theme">(${escapeHtml(c.team)})</span></span>
                      <span>${pct}%</span>
                    </div>
                    <div class="h-1.5 rounded-full bg-slate-500/20 overflow-hidden">
                      <div class="h-full bg-[#1D78C1] rounded-full" style="width:${pct}%"></div>
                    </div>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      </div>

      <div class="lg:col-span-6 card-3d p-5 flex flex-col h-[470px]">
        <div class="flex items-center justify-between pb-3 border-b border-theme">
          <div class="flex items-center gap-2">
            <span class="live-dot"></span>
            <h3 class="text-sm font-extrabold flex items-center gap-1.5">${icon('chat', 'w-4 h-4 text-sky-theme')} Live Match Banter</h3>
          </div>
          <span class="text-[11px] text-sky-theme font-bold">Supabase Realtime</span>
        </div>

        <div id="match-chat-scroll" class="flex-1 overflow-y-auto space-y-2.5 py-3 pr-1">
          ${chatMessages
            .map(
              (msg) => `
            <div class="surface-3d-sm p-2.5 text-xs">
              <div class="flex items-center justify-between gap-2 mb-0.5">
                <div class="flex items-center gap-1.5">
                  <span class="font-extrabold text-sky-theme">${escapeHtml(msg.author)}</span>
                  <span class="text-[10px] font-black px-1.5 py-0.2 rounded bg-[#0C5DA5]/25 text-[#78BCEB]">${escapeHtml(msg.team)}</span>
                </div>
                <span class="text-[10px] text-muted-theme">${escapeHtml(msg.time)}</span>
              </div>
              <p class="text-sub leading-relaxed">${escapeHtml(msg.text)}</p>
            </div>`
            )
            .join('')}
        </div>

        <form id="match-chat-form" data-match-id="${match.id}" class="pt-3 border-t border-theme flex gap-2">
          <input
            type="text"
            name="chatMessage"
            maxlength="280"
            placeholder="Share your live match analysis..."
            class="flex-1 rounded-xl bg-input border border-crisp px-3.5 py-2 text-xs font-semibold focus:outline-none focus:border-[#5BA4D9]"
            required
          />
          <button type="submit" class="btn-3d-primary px-4 py-2 text-xs">Send</button>
        </form>
      </div>
    </div>
  `;
}

// 7. LEAGUES, STANDINGS, KNOCKOUT BRACKETS & LEADERBOARDS VIEW
export function renderLeaguesView({ selectedLeagueId, subTab = 'standings', allMatches = [], starredIds = [] }) {
  const league = LEAGUES.find((l) => l.id === selectedLeagueId) || LEAGUES[0];
  const leagueMatches = allMatches.filter((m) => m.leagueId === league.id);

  return `
    <div class="space-y-5 animate-enter">
      <div class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        ${LEAGUES.map(
          (lg) => `
          <button
            type="button"
            data-select-league-page="${lg.id}"
            class="sport-pill ${lg.id === league.id ? 'active' : ''}"
          >
            <span class="region-badge">${escapeHtml(lg.regionCode)}</span>
            <span>${escapeHtml(lg.shortName)}</span>
          </button>`
        ).join('')}
      </div>

      <div class="card-3d p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-2">
            <span class="region-badge">${escapeHtml(league.regionCode)}</span>
            <span class="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#0C5DA5]/15 text-sky-theme">${escapeHtml(league.tierBadge)}</span>
            <span class="text-xs text-muted-theme">Season ${escapeHtml(league.season)}</span>
          </div>
          <h1 class="text-xl sm:text-2xl font-black mt-1">${escapeHtml(league.name)}</h1>
        </div>

        <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          ${[
            { id: 'standings', label: 'Standings', ic: 'chart' },
            { id: 'bracket', label: 'Knockout Bracket', ic: 'trophy' },
            { id: 'fixtures', label: 'Fixtures', ic: 'calendar' },
            { id: 'leaders', label: 'Scorers & Discipline', ic: 'users' }
          ]
            .map(
              (t) => `
            <button
              type="button"
              data-league-subtab="${t.id}"
              class="px-3.5 py-2 rounded-xl text-xs font-extrabold transition inline-flex items-center gap-1.5 whitespace-nowrap ${
                subTab === t.id ? 'bg-[#0C5DA5] text-white shadow' : 'bg-elevated text-sub hover:text-main'
              }"
            >
              ${icon(t.ic, 'w-3.5 h-3.5')}<span>${t.label}</span>
            </button>`
            )
            .join('')}
        </div>
      </div>

      ${
        subTab === 'standings'
          ? renderStandingsTable(league)
          : subTab === 'bracket'
          ? renderKnockoutBracket(league)
          : subTab === 'fixtures'
          ? `<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              ${
                leagueMatches.length > 0
                  ? leagueMatches.map((m) => renderMatchCard(m, starredIds)).join('')
                  : `<div class="card-3d p-6 text-sm text-muted-theme col-span-full">All upcoming ${escapeHtml(league.name)} matchweek fixtures sync automatically.</div>`
              }
            </div>`
          : renderLeagueLeaderboards(league)
      }
    </div>
  `;
}

function renderStandingsTable(league) {
  const z = league.zones;
  return `
    <div class="card-3d overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr class="border-b border-theme text-[11px] uppercase tracking-wider text-muted-theme bg-elevated">
              <th class="py-3.5 px-3">Pos</th>
              <th class="py-3.5 px-3">Team</th>
              <th class="py-3.5 px-2 text-center">P</th>
              <th class="py-3.5 px-2 text-center">W</th>
              <th class="py-3.5 px-2 text-center">D</th>
              <th class="py-3.5 px-2 text-center">L</th>
              <th class="py-3.5 px-2 text-center">GD</th>
              <th class="py-3.5 px-3 text-center font-black text-main">Pts</th>
              <th class="py-3.5 px-3 hidden sm:table-cell">Last 5</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-500/10">
            ${league.standings
              .map((row) => {
                let zoneBar = 'border-l-4 border-l-transparent';
                if (row.pos <= z.top) zoneBar = 'border-l-4 border-l-[#1D78C1]';
                else if (row.pos <= z.secondary) zoneBar = 'border-l-4 border-l-[#5BA4D9]';
                else if (row.pos >= z.relegationStart) zoneBar = 'border-l-4 border-l-rose-500';

                return `
                  <tr class="hover:bg-slate-500/10 transition ${zoneBar}">
                    <td class="py-3 px-3 font-extrabold">${row.pos}</td>
                    <td class="py-3 px-3">
                      <button
                        type="button"
                        data-open-team="${row.teamId}"
                        data-team-name="${escapeHtml(row.team)}"
                        data-team-color="${row.color}"
                        data-team-sport="${league.sport}"
                        class="flex items-center gap-2.5 font-extrabold hover:text-sky-theme text-left"
                      >
                        <span class="team-crest h-7 w-7 text-[10px] text-white" style="background:${row.color}">${escapeHtml(row.short)}</span>
                        <span>${escapeHtml(row.team)}</span>
                      </button>
                    </td>
                    <td class="py-3 px-2 text-center text-sub">${row.p}</td>
                    <td class="py-3 px-2 text-center text-sub">${row.w}</td>
                    <td class="py-3 px-2 text-center text-sub">${row.d}</td>
                    <td class="py-3 px-2 text-center text-sub">${row.l}</td>
                    <td class="py-3 px-2 text-center font-semibold ${row.gd >= 0 ? 'text-sky-theme' : 'text-rose-400'}">${row.gd > 0 ? `+${row.gd}` : row.gd}</td>
                    <td class="py-3 px-3 text-center font-black text-base">${row.pts}</td>
                    <td class="py-3 px-3 hidden sm:table-cell">
                      <div class="flex gap-1">
                        ${(row.form || []).map((f) => `<span class="form-pill form-${f}">${f}</span>`).join('')}
                      </div>
                    </td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      </div>

      <div class="p-4 border-t border-theme flex flex-wrap items-center gap-4 text-xs text-muted-theme bg-elevated">
        <span class="inline-flex items-center gap-1.5"><span class="h-3 w-3 rounded-sm bg-[#1D78C1]"></span> ${escapeHtml(z.topLabel)}</span>
        <span class="inline-flex items-center gap-1.5"><span class="h-3 w-3 rounded-sm bg-[#5BA4D9]"></span> ${escapeHtml(z.secLabel)}</span>
        <span class="inline-flex items-center gap-1.5"><span class="h-3 w-3 rounded-sm bg-rose-500"></span> ${escapeHtml(z.relLabel)}</span>
      </div>
    </div>
  `;
}

function renderKnockoutBracket(league) {
  const b = league.bracket || { quarterfinals: [], semifinals: [], final: null };
  const renderTie = (tie) => `
    <div class="surface-3d-sm p-3.5 space-y-2">
      <div class="flex items-center justify-between text-xs font-extrabold">
        <span>${escapeHtml(tie.home)}</span>
        <span class="px-2 py-0.5 rounded bg-slate-500/20">${tie.homeScore ?? '-'}</span>
      </div>
      <div class="flex items-center justify-between text-xs font-extrabold">
        <span>${escapeHtml(tie.away)}</span>
        <span class="px-2 py-0.5 rounded bg-slate-500/20">${tie.awayScore ?? '-'}</span>
      </div>
      <p class="text-[10px] font-bold text-sky-theme uppercase tracking-wider">${escapeHtml(tie.status)}</p>
    </div>
  `;

  return `
    <div class="card-3d p-5 sm:p-6 space-y-5">
      <h3 class="text-base font-extrabold flex items-center gap-2">${icon('trophy', 'w-4 h-4 text-sky-theme')} ${escapeHtml(league.bracketTitle || 'Tournament Knockout Stage')}</h3>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        ${
          (b.quarterfinals || []).length > 0
            ? `<div class="space-y-3">
                <p class="text-xs font-black uppercase tracking-wider text-muted-theme">Quarter-Finals</p>
                ${b.quarterfinals.map(renderTie).join('')}
              </div>`
            : ''
        }
        <div class="space-y-3">
          <p class="text-xs font-black uppercase tracking-wider text-muted-theme">Semi-Finals</p>
          ${(b.semifinals || []).map(renderTie).join('')}
        </div>
        <div class="space-y-3">
          <p class="text-xs font-black uppercase tracking-wider text-sky-theme">Championship Final</p>
          ${b.final ? renderTie(b.final) : ''}
        </div>
      </div>
    </div>
  `;
}

function renderLeagueLeaderboards(league) {
  const renderBoard = (title, iconName, list) => `
    <div class="card-3d p-5 space-y-3">
      <h3 class="text-sm font-extrabold flex items-center gap-2">${icon(iconName, 'w-4 h-4 text-sky-theme')} ${title}</h3>
      ${
        !list || list.length === 0
          ? `<p class="text-xs text-muted-theme">Updated at conclusion of matchweek.</p>`
          : `<div class="space-y-2">
              ${list
                .map(
                  (item) => `
                <button
                  type="button"
                  data-open-player="${escapeHtml(item.name)}"
                  data-player-team="${escapeHtml(item.team)}"
                  class="w-full surface-3d-sm p-3 flex items-center justify-between text-left hover:border-[#5BA4D9] transition"
                >
                  <div>
                    <p class="text-xs sm:text-sm font-extrabold"><span class="text-muted-theme mr-1.5">#${item.rank}</span>${escapeHtml(item.name)}</p>
                    <p class="text-[11px] text-muted-theme">${escapeHtml(item.team)} | ${escapeHtml(item.extra)}</p>
                  </div>
                  <span class="text-sm font-black text-sky-theme">${escapeHtml(item.value)}</span>
                </button>`
                )
                .join('')}
            </div>`
      }
    </div>
  `;

  return `
    <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
      ${renderBoard('Top Scorers / Leaders', 'trophy', league.scorers)}
      ${renderBoard('Top Assists / Playmakers', 'target', league.assists)}
      ${renderBoard('Discipline Watch', 'shield', league.discipline)}
    </div>
  `;
}

// 8. TEAM & PLAYER DEDICATED PROFILE VIEWS
export function renderTeamProfileView({ team, allMatches, favoriteTeams = [], starredIds = [] }) {
  const isFav = favoriteTeams.includes(team.id);
  const teamMatches = allMatches.filter(
    (m) =>
      m.homeTeam.id === team.id ||
      m.awayTeam.id === team.id ||
      m.homeTeam.name.toLowerCase() === team.name.toLowerCase() ||
      m.awayTeam.name.toLowerCase() === team.name.toLowerCase()
  );

  return `
    <div class="space-y-6 animate-enter">
      <button type="button" data-nav-back="true" class="btn-3d-secondary px-3.5 py-2 text-xs inline-flex items-center gap-1.5">
        ${icon('arrowLeft', 'w-3.5 h-3.5')}<span>Back</span>
      </button>

      <div class="card-3d p-6 flex flex-wrap items-center justify-between gap-5">
        <div class="flex items-center gap-4">
          <div class="team-crest h-20 w-20 text-2xl text-white" style="background:${team.color}">${escapeHtml(team.short)}</div>
          <div>
            <span class="text-xs font-bold text-sky-theme">${escapeHtml(team.country)} | Est. ${team.founded}</span>
            <h1 class="text-2xl sm:text-3xl font-black">${escapeHtml(team.name)}</h1>
            <p class="text-xs text-muted-theme mt-0.5">${escapeHtml(team.nickname)} | ${escapeHtml(team.stadium)} (${escapeHtml(team.capacity)})</p>
            <p class="text-xs text-sub mt-1">Head Coach: <strong>${escapeHtml(team.coach)}</strong></p>
          </div>
        </div>

        <div class="flex items-center gap-2.5">
          <button
            type="button"
            data-toggle-fav-team="${team.id}"
            class="${isFav ? 'btn-3d-primary' : 'btn-3d-secondary'} px-4 py-2.5 text-xs inline-flex items-center gap-1.5"
          >
            ${icon(isFav ? 'heartFilled' : 'heart', 'w-3.5 h-3.5')}<span>${isFav ? 'Following Team' : 'Follow Team'}</span>
          </button>
          <button type="button" data-open-league="${team.leagueId}" class="btn-3d-secondary px-4 py-2.5 text-xs">
            League Standings
          </button>
        </div>
      </div>

      <div class="card-3d p-5">
        <h3 class="text-sm font-extrabold mb-3 flex items-center gap-2">${icon('trophy', 'w-4 h-4 text-sky-theme')} Honours &amp; Trophy Cabinet</h3>
        <div class="flex flex-wrap gap-2">
          ${team.trophies.map((tr) => `<span class="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#0C5DA5]/15 text-sky-theme border border-[#5BA4D9]/30">${escapeHtml(tr)}</span>`).join('')}
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-7 card-3d p-5">
          <h3 class="text-base font-extrabold mb-3 flex items-center gap-2">${icon('users', 'w-4 h-4 text-sky-theme')} First-Team Squad</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            ${team.squad
              .map(
                (p) => `
              <button
                type="button"
                data-open-player="${escapeHtml(p.name)}"
                data-player-team="${escapeHtml(team.name)}"
                class="surface-3d-sm p-3 flex items-center justify-between text-left hover:border-[#5BA4D9] transition"
              >
                <div>
                  <p class="text-xs sm:text-sm font-extrabold"><span class="text-sky-theme mr-1">#${p.number}</span> ${escapeHtml(p.name)}</p>
                  <p class="text-[11px] text-muted-theme">${escapeHtml(p.pos)} | Age ${p.age} | ${escapeHtml(p.nat)}</p>
                </div>
                <span class="px-2 py-0.5 rounded-lg bg-[#0C5DA5]/20 text-sky-theme text-xs font-black">${p.rating}</span>
              </button>`
              )
              .join('')}
          </div>
        </div>

        <div class="lg:col-span-5 space-y-3">
          <h3 class="text-base font-extrabold flex items-center gap-2">${icon('calendar', 'w-4 h-4 text-sky-theme')} Fixtures &amp; Recent Results</h3>
          ${
            teamMatches.length > 0
              ? teamMatches.map((m) => renderMatchCard(m, starredIds)).join('')
              : `<div class="card-3d p-5 text-xs text-muted-theme">Next scheduled matchweek fixtures appear here automatically.</div>`
          }
        </div>
      </div>
    </div>
  `;
}

export function renderPlayerProfileView(player) {
  return `
    <div class="max-w-3xl mx-auto space-y-5 animate-enter">
      <button type="button" data-nav-back="true" class="btn-3d-secondary px-3.5 py-2 text-xs inline-flex items-center gap-1.5">
        ${icon('arrowLeft', 'w-3.5 h-3.5')}<span>Back</span>
      </button>

      <div class="card-3d p-6 flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          <div class="team-crest h-20 w-20 text-2xl text-white" style="background:${player.teamColor}">
            #${player.number}
          </div>
          <div>
            <span class="text-xs font-bold text-sky-theme">${escapeHtml(player.nat)} | ${escapeHtml(player.pos)}</span>
            <h1 class="text-2xl sm:text-3xl font-black">${escapeHtml(player.name)}</h1>
            <button
              type="button"
              data-open-team="${player.teamId}"
              data-team-name="${escapeHtml(player.teamName)}"
              class="text-xs font-extrabold text-sub hover:text-sky-theme mt-1 inline-flex items-center gap-1"
            >
              <span>${escapeHtml(player.teamName)} | ${escapeHtml(player.leagueName)}</span>${icon('arrowRight', 'w-3.5 h-3.5')}
            </button>
          </div>
        </div>
        <div class="surface-3d-sm px-4 py-3 text-center">
          <p class="text-2xl font-black text-sky-theme">${player.rating}</p>
          <p class="text-[10px] uppercase font-bold text-muted-theme">Monte Season Rating</p>
        </div>
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div class="card-3d p-4 text-center">
          <p class="text-2xl font-black">${player.appearances}</p>
          <p class="text-xs text-muted-theme">Appearances</p>
        </div>
        <div class="card-3d p-4 text-center">
          <p class="text-2xl font-black text-sky-theme">${player.goals}</p>
          <p class="text-xs text-muted-theme">Goals / Tries / Wins</p>
        </div>
        <div class="card-3d p-4 text-center">
          <p class="text-2xl font-black text-[#1D78C1]">${player.assists}</p>
          <p class="text-xs text-muted-theme">Assists / Key Plays</p>
        </div>
        <div class="card-3d p-4 text-center">
          <p class="text-2xl font-black">${player.minutes}'</p>
          <p class="text-xs text-muted-theme">Minutes / Action</p>
        </div>
      </div>

      <div class="card-3d p-5 space-y-3">
        <h3 class="text-sm font-extrabold flex items-center gap-2">${icon('chart', 'w-4 h-4 text-sky-theme')} Last 5 Match Ratings</h3>
        <div class="grid grid-cols-5 gap-3 pt-2">
          ${(player.recentRatings || [7.5, 7.9, 8.2, 8.0, 8.4])
            .map(
              (rt, i) => `
            <div class="surface-3d-sm p-3 text-center">
              <p class="text-base font-black text-sky-theme">${rt}</p>
              <p class="text-[10px] text-muted-theme mt-0.5">GW -${5 - i}</p>
            </div>`
            )
            .join('')}
        </div>
      </div>
    </div>
  `;
}

// 9. FREE SQUAD PREDICTION LEAGUES VIEW
export function renderSquadPredictionsView(allMatches, activeSquadId = '') {
  const leagues = sportsApi.getSquadLeagues();
  const activeLeague = leagues.find((l) => l.id === activeSquadId) || leagues[0];
  const preds = sportsApi.getUserPredictions();
  const predictableMatches = allMatches.filter((m) => m.sport === 'football' || m.sport === 'rugby').slice(0, 6);

  return `
    <div class="space-y-6 animate-enter">
      <div class="card-3d p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span class="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#0C5DA5]/20 text-sky-theme">100% Free Friend Leagues</span>
          <h1 class="text-xl sm:text-2xl font-black mt-1 flex items-center gap-2">${icon('target', 'w-6 h-6 text-sky-theme')} Squad Prediction Leagues</h1>
          <p class="text-xs text-muted-theme mt-0.5">Predict exact scores (3 pts) or match outcomes (1 pt) and climb your private friend leaderboard.</p>
        </div>

        <div class="flex flex-wrap gap-2">
          <form id="join-squad-form" class="flex gap-1.5">
            <input name="inviteCode" type="text" placeholder="Invite Code (e.g. EA254)" class="w-40 rounded-xl bg-input border border-crisp px-3 py-2 text-xs font-bold uppercase" required />
            <button type="submit" class="btn-3d-secondary px-3.5 py-2 text-xs">Join Code</button>
          </form>
          <form id="create-squad-form" class="flex gap-1.5">
            <input name="leagueName" type="text" placeholder="New Squad Name..." class="w-40 rounded-xl bg-input border border-crisp px-3 py-2 text-xs font-semibold" required />
            <button type="submit" class="btn-3d-primary px-3.5 py-2 text-xs inline-flex items-center gap-1">${icon('plus', 'w-3.5 h-3.5')}<span>Create Squad</span></button>
          </form>
        </div>
      </div>

      <div class="flex items-center gap-2 overflow-x-auto no-scrollbar">
        ${leagues
          .map(
            (lg) => `
          <button
            type="button"
            data-select-squad="${lg.id}"
            class="sport-pill ${lg.id === activeLeague.id ? 'active' : ''}"
          >
            ${icon('trophy', 'w-3.5 h-3.5')}
            <span>${escapeHtml(lg.name)}</span>
            <span class="text-[10px] px-1.5 py-0.5 rounded bg-black/25 font-mono">${escapeHtml(lg.inviteCode)}</span>
          </button>`
          )
          .join('')}
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-5 card-3d p-5 space-y-4">
          <div class="flex items-center justify-between">
            <div>
              <h2 class="text-base font-extrabold">${escapeHtml(activeLeague.name)}</h2>
              <p class="text-xs text-muted-theme">Invite Friends Code: <strong class="text-sky-theme font-mono">${escapeHtml(activeLeague.inviteCode)}</strong></p>
            </div>
            <button
              type="button"
              data-copy-code="${escapeHtml(activeLeague.inviteCode)}"
              class="btn-3d-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
            >
              ${icon('copy', 'w-3.5 h-3.5')}<span>Copy Code</span>
            </button>
          </div>

          <div class="space-y-2">
            ${activeLeague.members
              .map(
                (m, idx) => `
              <div class="surface-3d-sm p-3 flex items-center justify-between ${m.isCurrentUser ? 'border-[#5BA4D9] bg-[#0C5DA5]/15' : ''}">
                <div class="flex items-center gap-2.5">
                  <span class="h-7 w-7 rounded-lg flex items-center justify-center text-xs font-black ${idx === 0 ? 'bg-[#0C5DA5] text-white' : 'bg-slate-500/20'}">${idx + 1}</span>
                  <div>
                    <p class="text-xs sm:text-sm font-extrabold">${escapeHtml(m.name)}</p>
                    <p class="text-[10px] text-muted-theme">${m.exactHits} Exact | ${m.outcomeHits} Result</p>
                  </div>
                </div>
                <span class="text-base font-black text-sky-theme">${m.points} pts</span>
              </div>`
              )
              .join('')}
          </div>
        </div>

        <div class="lg:col-span-7 card-3d p-5 space-y-4">
          <h2 class="text-base font-extrabold">Your Matchweek Score Predictions</h2>
          <div class="space-y-3">
            ${predictableMatches
              .map((m) => {
                const saved = preds[m.id];
                return `
                  <form data-save-prediction="${m.id}" class="surface-3d-sm p-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div class="min-w-0 flex-1">
                      <p class="text-[10px] font-bold text-muted-theme">${escapeHtml(m.regionCode || 'KE')} | ${escapeHtml(m.leagueName)} | ${escapeHtml(m.liveClock)}</p>
                      <p class="text-xs sm:text-sm font-extrabold truncate mt-0.5">${escapeHtml(m.homeTeam.name)} vs ${escapeHtml(m.awayTeam.name)}</p>
                    </div>
                    <div class="flex items-center gap-2">
                      <input
                        type="number"
                        name="homePred"
                        min="0"
                        max="99"
                        value="${saved ? saved.home : m.homeScore}"
                        class="w-12 text-center rounded-lg bg-input border border-crisp py-1.5 text-sm font-black"
                      />
                      <span class="font-bold text-muted-theme">-</span>
                      <input
                        type="number"
                        name="awayPred"
                        min="0"
                        max="99"
                        value="${saved ? saved.away : m.awayScore}"
                        class="w-12 text-center rounded-lg bg-input border border-crisp py-1.5 text-sm font-black"
                      />
                      <button type="submit" class="${saved ? 'btn-3d-secondary text-sky-theme' : 'btn-3d-primary'} px-3 py-1.5 text-xs inline-flex items-center gap-1">
                        ${saved ? `${icon('check', 'w-3.5 h-3.5')}<span>Saved</span>` : '<span>Lock</span>'}
                      </button>
                    </div>
                  </form>
                `;
              })
              .join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

// 10. SPORTS NEWS & VIDEO HIGHLIGHTS VIEW
export function renderNewsView(newsList, activeSport = 'all') {
  const filtered = activeSport === 'all' ? newsList : newsList.filter((n) => n.sport === activeSport);
  const items = filtered.length > 0 ? filtered : newsList;

  return `
    <div class="space-y-5 animate-enter">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-xl sm:text-2xl font-black flex items-center gap-2">${icon('news', 'w-6 h-6 text-sky-theme')} Breaking Sports News &amp; Video Highlights</h1>
          <p class="text-xs text-muted-theme">Curated Kenyan sports desk reports, transfer watch &amp; match highlights</p>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        ${items
          .map(
            (item) => `
          <article class="card-3d card-3d-interactive overflow-hidden flex flex-col justify-between" data-open-news="${item.id}">
            <div>
              <div class="relative h-44 w-full overflow-hidden bg-black">
                <img src="${item.image}" alt="${escapeHtml(item.title)}" class="h-full w-full object-cover" loading="lazy" />
                <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent"></div>
                <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-black/85 text-[#78BCEB] border border-[#5BA4D9]/30">
                  ${item.isKenya ? 'KE | ' : ''}${escapeHtml(item.category)}
                </span>
                ${
                  item.hasVideo
                    ? `<span class="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-[#0C5DA5] text-white shadow inline-flex items-center gap-1">${icon('play', 'w-3 h-3')}<span>Highlight ${escapeHtml(item.videoDuration)}</span></span>`
                    : ''
                }
              </div>
              <div class="p-4 space-y-2">
                <h3 class="text-sm sm:text-base font-extrabold leading-snug line-clamp-2">${escapeHtml(item.title)}</h3>
                <p class="text-xs text-muted-theme line-clamp-3 leading-relaxed">${escapeHtml(item.summary)}</p>
              </div>
            </div>
            <div class="px-4 pb-4 pt-2 flex items-center justify-between text-[11px] text-muted-theme">
              <span>${escapeHtml(item.author)}</span>
              <span>${escapeHtml(item.timeAgo)}</span>
            </div>
          </article>`
          )
          .join('')}
      </div>
    </div>
  `;
}

// 11. ALL 14 WORLD SPORTS DIRECTORY MODAL GRID
export function renderSportsDirectoryGrid(allMatches, favoriteSports = []) {
  const counts = {};
  allMatches.forEach((m) => {
    counts[m.sport] = (counts[m.sport] || 0) + 1;
  });

  return SPORTS_CATALOG.filter((s) => s.id !== 'all')
    .map((sp) => {
      const isFav = favoriteSports.includes(sp.id);
      return `
        <div class="card-3d overflow-hidden flex flex-col justify-between">
          <div data-pick-directory-sport="${sp.id}" class="cursor-pointer group">
            <div class="relative h-28 overflow-hidden bg-black">
              <img src="${sp.photo}" alt="${escapeHtml(sp.name)}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" loading="lazy" />
              <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
              <div class="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white">
                <span class="text-sm font-black inline-flex items-center gap-1.5">${sportIcon(sp.id, 'w-4 h-4 text-[#5BA4D9]')} ${escapeHtml(sp.name)}</span>
                <span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#0C5DA5]">${counts[sp.id] || 0} Events</span>
              </div>
            </div>
            <p class="p-3 text-xs text-muted-theme">${escapeHtml(sp.desc)}</p>
          </div>
          <div class="px-3 pb-3 flex items-center justify-between">
            <button type="button" data-pick-directory-sport="${sp.id}" class="text-xs font-extrabold text-sky-theme hover:underline inline-flex items-center gap-1"><span>Browse Hub</span>${icon('arrowRight', 'w-3 h-3')}</button>
            <button type="button" data-toggle-fav-sport="${sp.id}" class="text-xs font-bold px-2.5 py-1 rounded-lg border inline-flex items-center gap-1 ${isFav ? 'border-[#5BA4D9] text-sky-theme bg-[#0C5DA5]/15' : 'border-theme text-muted-theme'}">
              ${icon(isFav ? 'starFilled' : 'star', 'w-3 h-3')}<span>${isFav ? 'Pinned' : 'Pin'}</span>
            </button>
          </div>
        </div>
      `;
    })
    .join('');
}

export { resolveTeamProfile, resolvePlayerProfile };
