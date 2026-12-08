// ============================================================================
// MONTE SPORTS — Main Application Controller & Hash Router (js/app.js)
// Zero emojis — crisp SVG icons, MONTE logo branding, and Dark/Light toggle.
// ============================================================================

import { APP_CONFIG, getSupabaseConfig } from './config.js';
import {
  SPORTS_CATALOG,
  LEAGUES,
  NEWS_FEED,
  POPULAR_SIGNUP_TEAMS,
  TEAMS
} from './data.js';
import { supabaseEngine } from './supabase.js';
import { sportsApi } from './api.js';
import { notifications } from './notifications.js';
import { icon, sportIcon } from './icons.js';
import {
  renderHeroBanner,
  renderSportStrip,
  renderKenyaSpotlightBar,
  renderFilterToolbar,
  renderMatchCard,
  renderMatchCenter,
  renderLeaguesView,
  renderTeamProfileView,
  renderPlayerProfileView,
  renderSquadPredictionsView,
  renderNewsView,
  renderSportsDirectoryGrid,
  resolveTeamProfile,
  resolvePlayerProfile,
  escapeHtml
} from './ui.js';
import {
  renderReporterConsole,
  executeReporterTapAction,
  createReporterFixtureFromForm
} from './reporter.js';

const DEFAULT_PREFS = {
  starredMatches: ['ms-fkf-001', 'ms-rugby-002'],
  favoriteSports: ['football', 'rugby', 'athletics', 'basketball'],
  favoriteTeams: ['gor-mahia', 'kenya-shujaa', 'arsenal'],
  favoriteLeagues: ['fkf-pl', 'hsbc-svns', 'epl'],
  notifications: {
    goals: true,
    kickoff: true,
    fulltime: true,
    kenyaNews: true
  }
};

class MonteSportsApp {
  constructor() {
    this.theme = localStorage.getItem(APP_CONFIG.storageKeys.THEME) || 'dark';
    this.prefs = this._loadPrefs();
    this.matches = [];

    this.currentView = 'home';
    this.viewHistory = [];
    this._isHandlingHash = false;

    this.activeSport = 'all';
    this.dateFilter = 'all';
    this.statusFilter = 'all';
    this.starredOnly = false;
    this.kenyaOnly = false;
    this.leagueFilter = '';
    this.searchQuery = '';

    this.activeMatchId = 'ms-fkf-001';
    this.matchCenterTab = 'overview';
    this.selectedLeagueId = 'fkf-pl';
    this.leagueSubTab = 'standings';
    this.activeTeamProfile = null;
    this.activePlayerProfile = null;
    this.activeSquadId = '';
    this.reporterSelectedMatchId = 'ms-fkf-001';

    this.authTab = 'signin'; // 'signin' | 'signup' | 'forgot'
    this.signupSports = new Set(['football', 'rugby']);
    this.signupTeams = new Set(['gor-mahia', 'kenya-shujaa']);
    this.authError = '';
    this.authSuccess = '';
    this.authDraftEmail = '';
  }

  async init() {
    this._applyTheme(this.theme);
    this._bindStaticShellEvents();

    await supabaseEngine.init();
    this.matches = await sportsApi.fetchMatches();

    supabaseEngine.onAuthChange(async (user) => {
      if (user) {
        const cloudPrefs = await supabaseEngine.pullCloudPreferences();
        if (cloudPrefs) {
          this.prefs.starredMatches = Array.from(new Set([...this.prefs.starredMatches, ...(cloudPrefs.starredMatches || [])]));
          this.prefs.favoriteSports = Array.from(new Set([...this.prefs.favoriteSports, ...(cloudPrefs.favoriteSports || [])]));
          this.prefs.favoriteTeams = Array.from(new Set([...this.prefs.favoriteTeams, ...(cloudPrefs.favoriteTeams || [])]));
          this._savePrefs(false);
        }
        await supabaseEngine.syncPreferencesToCloud(this.prefs);
      }
      this._updateHeaderAuthUI();
    });

    supabaseEngine.onRealtime(async ({ type, payload }) => {
      if (type === 'reporter_update' || type === 'match_db_update' || type === 'match_event_insert') {
        this.matches = await sportsApi.fetchMatches();
        if (payload?.event?.type === 'goal' && payload?.match) {
          const m = payload.match;
          const isWatched =
            this.prefs.starredMatches.includes(m.id) ||
            this.prefs.favoriteTeams.includes(m.homeTeam?.id) ||
            this.prefs.favoriteTeams.includes(m.awayTeam?.id);
          if (isWatched) {
            notifications.pushMatchAlert({
              type: 'goal',
              title: `LIVE UPDATE: ${m.homeTeam.short} ${m.homeScore} - ${m.awayScore} ${m.awayTeam.short}`,
              body: `${payload.event.player}: ${payload.event.detail}`,
              matchId: m.id,
              prefs: this.prefs.notifications
            });
          }
        }
        this.render();
      } else if (type === 'chat_message' && payload) {
        sportsApi.appendIncomingChat(payload);
        if (this.currentView === 'match' && this.matchCenterTab === 'fanzone') {
          this.render();
          this._scrollChatToBottom();
        }
      }
    });

    notifications.subscribe(() => {
      this._updateNotificationBadge();
      const panel = document.getElementById('notif-dropdown-panel');
      if (panel && !panel.classList.contains('hidden')) {
        this._renderNotificationDropdown();
      }
    });

    // Hash Router: initial deep-link parse + browser Back/Forward support
    window.addEventListener('hashchange', () => this._applyRouteFromHash());
    if (window.location.hash && window.location.hash !== '#') {
      this._applyRouteFromHash();
    } else {
      this._syncHashFromState(true);
    }

    this._updateHeaderAuthUI();
    this._updateNotificationBadge();
    this.render();

    setInterval(() => this._tickLiveMatchClocks(), APP_CONFIG.liveSimulationIntervalMs);
  }

  // ==========================================================================
  // HASH ROUTER (#live, #standings, #squads, #news, #reporter, #match/<id>)
  // ==========================================================================
  _computeHashForState() {
    if (this.currentView === 'match') {
      return `#match/${encodeURIComponent(this.activeMatchId)}`;
    }
    if (this.currentView === 'leagues') {
      return this.selectedLeagueId && this.selectedLeagueId !== 'fkf-pl'
        ? `#standings/${encodeURIComponent(this.selectedLeagueId)}`
        : '#standings';
    }
    if (this.currentView === 'predictions') return '#squads';
    if (this.currentView === 'news') return '#news';
    if (this.currentView === 'reporter') return '#reporter';
    if (this.currentView === 'starred') return '#starred';
    if (this.currentView === 'team' && this.activeTeamProfile) {
      return `#team/${encodeURIComponent(this.activeTeamProfile.id)}`;
    }
    if (this.currentView === 'player' && this.activePlayerProfile) {
      return `#player/${encodeURIComponent(this.activePlayerProfile.id || this.activePlayerProfile.name)}`;
    }
    return '#live';
  }

  _syncHashFromState(replace = false) {
    if (this._isHandlingHash) return;
    const targetHash = this._computeHashForState();
    if (window.location.hash === targetHash) return;
    if (replace && window.history?.replaceState) {
      window.history.replaceState(null, '', targetHash);
    } else {
      window.location.hash = targetHash;
    }
  }

  _applyRouteFromHash() {
    // Skip when the hash already reflects current in-memory state (avoids losing team context / double render)
    if (window.location.hash && window.location.hash === this._computeHashForState() && this._hasRenderedOnce) {
      return;
    }
    this._hasRenderedOnce = true;
    const raw = (window.location.hash || '').replace(/^#\/?/, '').trim();
    this._isHandlingHash = true;

    try {
      if (!raw || raw === 'live' || raw === 'home') {
        this.currentView = 'home';
      } else if (raw === 'live-now') {
        this.currentView = 'home';
        this.statusFilter = 'live';
      } else if (raw === 'standings' || raw === 'leagues' || raw.startsWith('standings/')) {
        const parts = raw.split('/');
        if (parts[1]) {
          const decodedLeague = decodeURIComponent(parts[1]);
          if (LEAGUES.some((l) => l.id === decodedLeague)) {
            this.selectedLeagueId = decodedLeague;
          }
        }
        this.currentView = 'leagues';
      } else if (raw === 'squads' || raw === 'predictions') {
        this.currentView = 'predictions';
      } else if (raw === 'news') {
        this.currentView = 'news';
      } else if (raw === 'reporter') {
        this.currentView = 'reporter';
      } else if (raw === 'starred') {
        this.currentView = 'starred';
      } else if (raw.startsWith('match/')) {
        const matchId = decodeURIComponent(raw.slice('match/'.length));
        if (matchId) {
          this.activeMatchId = matchId;
          this.matchCenterTab = 'overview';
          this.currentView = 'match';
        }
      } else if (raw.startsWith('team/')) {
        const teamId = decodeURIComponent(raw.slice('team/'.length));
        if (teamId) {
          this.activeTeamProfile = resolveTeamProfile(teamId, teamId);
          this.currentView = 'team';
        }
      } else if (raw.startsWith('player/')) {
        const playerKey = decodeURIComponent(raw.slice('player/'.length));
        if (playerKey) {
          this.activePlayerProfile = resolvePlayerProfile(playerKey);
          this.currentView = 'player';
        }
      }
    } finally {
      this._isHandlingHash = false;
    }

    this.render();
  }

  _loadPrefs() {
    try {
      const raw = localStorage.getItem(APP_CONFIG.storageKeys.PREFS);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          ...DEFAULT_PREFS,
          ...parsed,
          notifications: { ...DEFAULT_PREFS.notifications, ...(parsed.notifications || {}) }
        };
      }
    } catch (_) {
      // fallback
    }
    return JSON.parse(JSON.stringify(DEFAULT_PREFS));
  }

  _savePrefs(syncCloud = true) {
    try {
      localStorage.setItem(APP_CONFIG.storageKeys.PREFS, JSON.stringify(this.prefs));
    } catch (_) {
      // ignore
    }
    if (syncCloud && supabaseEngine.currentUser) {
      supabaseEngine.syncPreferencesToCloud(this.prefs);
    }
  }

  _applyTheme(themeName) {
    this.theme = themeName === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', this.theme);
    localStorage.setItem(APP_CONFIG.storageKeys.THEME, this.theme);

    const iconBox = document.getElementById('theme-toggle-icon');
    const labelBox = document.getElementById('theme-toggle-label');
    if (iconBox) {
      iconBox.innerHTML = this.theme === 'dark' ? icon('sun', 'w-3.5 h-3.5 text-[#5BA4D9]') : icon('moon', 'w-3.5 h-3.5 text-[#0C5DA5]');
    }
    if (labelBox) {
      labelBox.textContent = this.theme === 'dark' ? 'Light' : 'Dark';
    }

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', this.theme === 'dark' ? '#05070A' : '#EEF2F6');
    }
  }

  _updateHeaderAuthUI() {
    const pill = document.getElementById('member-status-pill');
    const btn = document.getElementById('header-auth-btn');
    const user = supabaseEngine.currentUser;

    if (pill) {
      if (user) {
        pill.innerHTML = `<span class="h-2 w-2 rounded-full bg-emerald-400"></span><span>Member | ${escapeHtml(user.displayName.split(' ')[0])}</span>`;
      } else {
        pill.innerHTML = `<span class="h-2 w-2 rounded-full bg-[#5BA4D9]"></span><span>Guest Mode</span>`;
      }
    }

    if (btn) {
      btn.textContent = user ? 'Account' : 'Sign In';
    }
  }

  _updateNotificationBadge() {
    const count = notifications.getUnreadCount();
    const badge = document.getElementById('notif-unread-badge');
    if (!badge) return;
    if (count > 0) {
      badge.textContent = count > 9 ? '9+' : String(count);
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  _updateMobileBadges() {
    const liveCount = this.matches.filter((m) => m.status === 'live').length;
    const liveBadge = document.getElementById('mobile-live-count');
    if (liveBadge) liveBadge.textContent = String(liveCount);

    const starCount = this.prefs.starredMatches.length;
    const starBadge = document.getElementById('mobile-starred-count');
    if (starBadge) {
      if (starCount > 0) {
        starBadge.textContent = String(starCount);
        starBadge.classList.remove('hidden');
      } else {
        starBadge.classList.add('hidden');
      }
    }

    document.querySelectorAll('[data-mobile-tab]').forEach((el) => {
      const tab = el.getAttribute('data-mobile-tab');
      const active =
        (tab === 'home' && ((this.currentView === 'home' && this.statusFilter !== 'live') || this.currentView === 'match')) ||
        (tab === 'live' && this.currentView === 'home' && this.statusFilter === 'live') ||
        (tab === 'starred' && this.currentView === 'starred');
      el.classList.toggle('text-sky-theme', active);
      el.classList.toggle('text-muted-theme', !active);
    });

    // Keep 'Live Hub' highlighted when viewing either Dashboard ('home') or Match Center ('match')
    document.querySelectorAll('.nav-top-link').forEach((el) => {
      const v = el.getAttribute('data-nav-view');
      const isActive =
        v === 'home'
          ? this.currentView === 'home' || this.currentView === 'match'
          : this.currentView === v;
      el.classList.toggle('bg-[#0C5DA5]/20', isActive);
      el.classList.toggle('text-sky-theme', isActive);
    });
  }

  navigateTo(view, pushHistory = true) {
    if (pushHistory) {
      this.viewHistory.push(this.currentView);
    }
    this.currentView = view;
    this._syncHashFromState(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.render();
  }

  navigateBack() {
    if (this.viewHistory.length > 0 && window.history.length > 1) {
      this.viewHistory.pop();
      window.history.back();
      return;
    }
    this.currentView = 'home';
    this._syncHashFromState(false);
    this.render();
  }

  _clearAndCloseSearch() {
    const desktopInput = document.getElementById('global-search-input');
    const desktopDropdown = document.getElementById('global-search-dropdown');
    const mobileInput = document.getElementById('mobile-global-search-input');
    const mobileResults = document.getElementById('mobile-search-results');
    const mobileBar = document.getElementById('mobile-search-bar');

    if (desktopInput) desktopInput.value = '';
    if (desktopDropdown) {
      desktopDropdown.innerHTML = '';
      desktopDropdown.classList.add('hidden');
    }
    if (mobileInput) mobileInput.value = '';
    if (mobileResults) mobileResults.innerHTML = '';
    if (mobileBar) mobileBar.classList.add('hidden');
  }

  getFilteredMatches() {
    const q = this.searchQuery.trim().toLowerCase();
    return this.matches.filter((m) => {
      if (this.activeSport !== 'all' && m.sport !== this.activeSport) return false;
      if (this.kenyaOnly && !m.isKenya) return false;
      if (this.leagueFilter && m.leagueId !== this.leagueFilter) return false;
      if (this.starredOnly && !this.prefs.starredMatches.includes(m.id)) return false;
      if (this.dateFilter !== 'all' && m.kickoffDate !== this.dateFilter) return false;
      if (this.statusFilter !== 'all' && m.status !== this.statusFilter) return false;
      if (q) {
        const hay = `${m.homeTeam.name} ${m.awayTeam.name} ${m.leagueName} ${m.venue} ${m.city} ${m.sport}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  render() {
    const main = document.getElementById('app-main');
    if (!main) return;

    this._updateMobileBadges();

    if (this.currentView === 'match') {
      const match = this.matches.find((m) => m.id === this.activeMatchId) || this.matches[0];
      main.innerHTML = renderMatchCenter(match, this.matchCenterTab, this.prefs.starredMatches);
      if (this.matchCenterTab === 'fanzone') this._scrollChatToBottom();
      return;
    }

    if (this.currentView === 'leagues') {
      main.innerHTML = renderLeaguesView({
        selectedLeagueId: this.selectedLeagueId,
        subTab: this.leagueSubTab,
        allMatches: this.matches,
        starredIds: this.prefs.starredMatches
      });
      return;
    }

    if (this.currentView === 'team' && this.activeTeamProfile) {
      main.innerHTML = renderTeamProfileView({
        team: this.activeTeamProfile,
        allMatches: this.matches,
        favoriteTeams: this.prefs.favoriteTeams,
        starredIds: this.prefs.starredMatches
      });
      return;
    }

    if (this.currentView === 'player' && this.activePlayerProfile) {
      main.innerHTML = renderPlayerProfileView(this.activePlayerProfile);
      return;
    }

    if (this.currentView === 'predictions') {
      main.innerHTML = renderSquadPredictionsView(this.matches, this.activeSquadId);
      return;
    }

    if (this.currentView === 'news') {
      main.innerHTML = renderNewsView(NEWS_FEED, this.activeSport);
      return;
    }

    if (this.currentView === 'reporter') {
      main.innerHTML = renderReporterConsole(this.matches, this.reporterSelectedMatchId);
      return;
    }

    if (this.currentView === 'starred') {
      main.innerHTML = this._renderStarredMyFeedView();
      return;
    }

    main.innerHTML = this._renderDashboardView();
  }

  _renderDashboardView() {
    const filtered = this.getFilteredMatches();
    const liveCount = this.matches.filter((m) => m.status === 'live').length;
    const fkfLeague = LEAGUES.find((l) => l.id === 'fkf-pl');
    const eplLeague = LEAGUES.find((l) => l.id === 'epl');

    const sorted = [...filtered].sort((a, b) => {
      const statusWeight = { live: 0, upcoming: 1, finished: 2 };
      if (statusWeight[a.status] !== statusWeight[b.status]) {
        return statusWeight[a.status] - statusWeight[b.status];
      }
      if (a.isKenya !== b.isKenya) return a.isKenya ? -1 : 1;
      return 0;
    });

    return `
      ${renderHeroBanner({
        allMatches: this.matches,
        starredIds: this.prefs.starredMatches,
        activeSport: this.activeSport
      })}

      ${renderSportStrip(this.activeSport, this.matches)}

      ${renderKenyaSpotlightBar(this.kenyaOnly, this.leagueFilter)}

      ${renderFilterToolbar({
        dateFilter: this.dateFilter,
        statusFilter: this.statusFilter,
        starredOnly: this.starredOnly,
        searchQuery: this.searchQuery,
        liveCount
      })}

      <section class="mb-10">
        <div class="flex items-center justify-between mb-3.5">
          <h2 class="text-base sm:text-lg font-black flex items-center gap-2">
            ${this.statusFilter === 'live' ? '<span class="live-dot"></span><span>Live Arena Action</span>' : `${icon('shield', 'w-5 h-5 text-sky-theme')}<span>Live &amp; Matchday Scoreboard</span>`}
            <span class="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-500/15 text-muted-theme">${sorted.length}</span>
          </h2>
          ${
            this.activeSport !== 'all' || this.kenyaOnly || this.leagueFilter || this.starredOnly || this.dateFilter !== 'all' || this.statusFilter !== 'all' || this.searchQuery
              ? `<button type="button" id="reset-all-filters" class="text-xs font-extrabold text-sky-theme hover:underline">Reset Filters</button>`
              : ''
          }
        </div>

        ${
          sorted.length === 0
            ? `
          <div class="card-3d p-8 text-center space-y-3">
            <div class="mx-auto h-12 w-12 rounded-2xl bg-[#0C5DA5]/15 flex items-center justify-center text-sky-theme">${icon('search', 'w-6 h-6')}</div>
            <h3 class="text-base font-extrabold">No fixtures match your active filters</h3>
            <p class="text-xs text-muted-theme max-w-md mx-auto">Clear your active date or status filter to browse all 14 world sports.</p>
            <button type="button" id="reset-all-filters" class="btn-3d-primary px-4 py-2 text-xs">Show All Matches</button>
          </div>`
            : `
          <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            ${sorted.map((m) => renderMatchCard(m, this.prefs.starredMatches)).join('')}
          </div>`
        }
      </section>

      <section class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-5 space-y-4">
          <div class="card-3d p-5">
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-sm font-black flex items-center gap-2"><span class="region-badge">KE</span> FKF Premier League Top 5</h3>
              <button type="button" data-open-league="fkf-pl" class="text-xs font-bold text-sky-theme hover:underline inline-flex items-center gap-1"><span>Full Table</span>${icon('arrowRight', 'w-3 h-3')}</button>
            </div>
            <div class="space-y-2">
              ${(fkfLeague?.standings || []).slice(0, 5).map((r) => `
                <button type="button" data-open-team="${r.teamId}" data-team-name="${escapeHtml(r.team)}" data-team-color="${r.color}" class="w-full surface-3d-sm px-3 py-2 flex items-center justify-between text-xs hover:border-[#5BA4D9] transition">
                  <div class="flex items-center gap-2.5">
                    <span class="font-black text-muted-theme w-4">${r.pos}</span>
                    <span class="team-crest h-6 w-6 text-[9px] text-white" style="background:${r.color}">${escapeHtml(r.short)}</span>
                    <span class="font-extrabold">${escapeHtml(r.team)}</span>
                  </div>
                  <div class="flex items-center gap-3">
                    <span class="text-muted-theme">${r.p}P</span>
                    <span class="font-black text-sm">${r.pts}</span>
                  </div>
                </button>
              `).join('')}
            </div>
          </div>

          <div class="card-3d p-5">
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-sm font-black flex items-center gap-2"><span class="region-badge">ENG</span> Premier League Top 4</h3>
              <button type="button" data-open-league="epl" class="text-xs font-bold text-sky-theme hover:underline inline-flex items-center gap-1"><span>Full Table</span>${icon('arrowRight', 'w-3 h-3')}</button>
            </div>
            <div class="space-y-2">
              ${(eplLeague?.standings || []).slice(0, 4).map((r) => `
                <button type="button" data-open-team="${r.teamId}" data-team-name="${escapeHtml(r.team)}" data-team-color="${r.color}" class="w-full surface-3d-sm px-3 py-2 flex items-center justify-between text-xs hover:border-[#5BA4D9] transition">
                  <div class="flex items-center gap-2.5">
                    <span class="font-black text-muted-theme w-4">${r.pos}</span>
                    <span class="team-crest h-6 w-6 text-[9px] text-white" style="background:${r.color}">${escapeHtml(r.short)}</span>
                    <span class="font-extrabold">${escapeHtml(r.team)}</span>
                  </div>
                  <div class="flex items-center gap-3">
                    <span class="text-muted-theme">${r.p}P</span>
                    <span class="font-black text-sm">${r.pts}</span>
                  </div>
                </button>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="lg:col-span-7 card-3d p-5 space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-black flex items-center gap-2">${icon('news', 'w-4 h-4 text-sky-theme')} Latest Sports News &amp; Highlights</h3>
            <button type="button" data-nav-view="news" class="text-xs font-bold text-sky-theme hover:underline inline-flex items-center gap-1"><span>All Stories</span>${icon('arrowRight', 'w-3 h-3')}</button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${NEWS_FEED.slice(0, 4).map((n) => `
              <div data-open-news="${n.id}" class="surface-3d-sm overflow-hidden cursor-pointer hover:border-[#5BA4D9] transition group">
                <div class="relative h-32 bg-black overflow-hidden">
                  <img src="${n.image}" alt="${escapeHtml(n.title)}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" loading="lazy" />
                  ${n.hasVideo ? `<span class="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-[#0C5DA5] text-white text-[10px] font-black inline-flex items-center gap-1">${icon('play', 'w-2.5 h-2.5')}<span>${n.videoDuration}</span></span>` : ''}
                </div>
                <div class="p-3">
                  <p class="text-[10px] font-extrabold text-sky-theme uppercase">${escapeHtml(n.category)}</p>
                  <h4 class="text-xs font-extrabold line-clamp-2 mt-1 leading-snug">${escapeHtml(n.title)}</h4>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>
    `;
  }

  _renderStarredMyFeedView() {
    const starredMatches = this.matches.filter((m) => this.prefs.starredMatches.includes(m.id));
    const followedTeamMatches = this.matches.filter(
      (m) =>
        !this.prefs.starredMatches.includes(m.id) &&
        (this.prefs.favoriteTeams.includes(m.homeTeam.id) || this.prefs.favoriteTeams.includes(m.awayTeam.id))
    );

    return `
      <div class="space-y-6 animate-enter">
        <div class="card-3d p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span class="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#0C5DA5]/20 text-sky-theme">Personalized My Feed</span>
            <h1 class="text-xl sm:text-2xl font-black mt-1 flex items-center gap-2">${icon('starFilled', 'w-5 h-5 text-sky-theme')} Starred Matches &amp; Followed Clubs</h1>
            <p class="text-xs text-muted-theme mt-0.5">
              ${supabaseEngine.currentUser ? 'Synced live with your Monte Member profile.' : 'Saved locally in Guest Mode — sign in anytime to sync across devices.'}
            </p>
          </div>
          ${
            !supabaseEngine.currentUser
              ? `<button type="button" data-open-auth="signup" class="btn-3d-primary px-4 py-2.5 text-xs">Sync to Account</button>`
              : ''
          }
        </div>

        <div class="card-3d p-4 space-y-3">
          <p class="text-xs font-extrabold uppercase tracking-wider text-muted-theme">Your Pinned Teams &amp; Sports</p>
          <div class="flex flex-wrap gap-2">
            ${this.prefs.favoriteTeams
              .map((tid) => {
                const t = resolveTeamProfile(tid, tid);
                return `<button type="button" data-open-team="${t.id}" data-team-name="${escapeHtml(t.name)}" class="px-3 py-1.5 rounded-xl text-xs font-extrabold surface-3d-sm hover:border-[#5BA4D9] inline-flex items-center gap-1.5">${icon('heartFilled', 'w-3 h-3 text-sky-theme')} ${escapeHtml(t.name)}</button>`;
              })
              .join('')}
            ${this.prefs.favoriteSports
              .map((sid) => {
                const s = SPORTS_CATALOG.find((x) => x.id === sid);
                return s ? `<button type="button" data-select-sport="${s.id}" class="px-3 py-1.5 rounded-xl text-xs font-bold surface-3d-sm inline-flex items-center gap-1.5">${sportIcon(s.id, 'w-3.5 h-3.5 text-sky-theme')} ${escapeHtml(s.short)}</button>` : '';
              })
              .join('')}
          </div>
        </div>

        <div class="space-y-3">
          <h2 class="text-base font-black">Starred Matches (${starredMatches.length})</h2>
          ${
            starredMatches.length === 0
              ? `<div class="card-3d p-6 text-xs text-muted-theme">Select the Star icon on any match card to receive live goal, kickoff and full-time notifications.</div>`
              : `<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  ${starredMatches.map((m) => renderMatchCard(m, this.prefs.starredMatches)).join('')}
                </div>`
          }
        </div>

        ${
          followedTeamMatches.length > 0
            ? `
          <div class="space-y-3">
            <h2 class="text-base font-black">More From Your Favorite Teams</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              ${followedTeamMatches.map((m) => renderMatchCard(m, this.prefs.starredMatches)).join('')}
            </div>
          </div>`
            : ''
        }
      </div>
    `;
  }

  openAuthModal(initialTab = 'signin') {
    this.authTab = initialTab;
    this.authError = '';
    this.authSuccess = '';
    const backdrop = document.getElementById('auth-modal-backdrop');
    if (!backdrop) return;
    backdrop.classList.remove('hidden');
    this._renderAuthStageRight();
  }

  closeAuthModal() {
    document.getElementById('auth-modal-backdrop')?.classList.add('hidden');
  }

  _renderAuthStageRight() {
    const container = document.getElementById('auth-stage-right');
    if (!container) return;

    if (this.authTab === 'forgot') {
      container.innerHTML = `
        <div class="space-y-5 pr-8 sm:pr-6">
          <div class="flex items-center justify-between">
            <button
              type="button"
              data-auth-tab="signin"
              class="text-xs font-extrabold text-sky-theme hover:underline inline-flex items-center gap-1.5"
            >
              ${icon('arrowLeft', 'w-3.5 h-3.5')}<span>Back to Sign In</span>
            </button>
          </div>

          <div>
            <h3 class="text-lg sm:text-xl font-black">Reset Your Password</h3>
            <p class="text-xs text-muted-theme mt-1">
              Enter the email address linked to your Monte Sports account and we will send you a password reset link.
            </p>
          </div>

          ${
            this.authError
              ? `<div class="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs font-semibold text-rose-400">${escapeHtml(this.authError)}</div>`
              : ''
          }
          ${
            this.authSuccess
              ? `<div class="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs font-semibold text-emerald-400">${escapeHtml(this.authSuccess)}</div>`
              : ''
          }

          <form id="auth-forgot-form" class="space-y-4">
            <div>
              <label class="block text-xs font-bold text-sub mb-1">Email Address</label>
              <input
                name="resetEmail"
                type="email"
                value="${escapeHtml(this.authDraftEmail)}"
                placeholder="fan@montesports.ke"
                required
                class="w-full rounded-xl bg-input border border-crisp px-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:border-[#5BA4D9]"
              />
            </div>

            <button type="submit" class="w-full btn-3d-primary py-3 text-xs uppercase tracking-wider font-extrabold">
              Send Password Reset Link
            </button>
          </form>

          <button
            type="button"
            data-close-auth="true"
            class="w-full py-2 text-xs font-bold text-muted-theme hover:text-main"
          >
            Continue as Guest (No Sign-In Required)
          </button>
        </div>
      `;
      return;
    }

    const isSignup = this.authTab === 'signup';
    const all14Sports = SPORTS_CATALOG.filter((s) => s.id !== 'all');

    container.innerHTML = `
      <div class="space-y-5">
        <div class="flex items-center justify-between pr-10">
          <div class="inline-flex p-1 rounded-xl bg-elevated border border-theme">
            <button
              type="button"
              data-auth-tab="signin"
              class="px-4 py-1.5 rounded-lg text-xs font-extrabold transition ${!isSignup ? 'bg-[#0C5DA5] text-white shadow' : 'text-muted-theme'}"
            >
              Sign In
            </button>
            <button
              type="button"
              data-auth-tab="signup"
              class="px-4 py-1.5 rounded-lg text-xs font-extrabold transition ${isSignup ? 'bg-[#0C5DA5] text-white shadow' : 'text-muted-theme'}"
            >
              Create Account
            </button>
          </div>
          <button type="button" data-close-auth="true" class="hidden sm:inline-flex text-xs font-bold text-muted-theme hover:text-main items-center gap-1">
            <span>Continue as Guest</span>${icon('arrowRight', 'w-3.5 h-3.5')}
          </button>
        </div>

        <div>
          <h3 class="text-lg sm:text-xl font-black">${isSignup ? 'Create Your Monte Sports Profile' : 'Welcome Back to Monte Sports'}</h3>
          <p class="text-xs text-muted-theme mt-0.5">
            ${isSignup ? 'Pick your favorite sports and clubs — your Guest starred matches sync automatically.' : 'Sign in to sync your starred fixtures, predictions, and live alerts.'}
          </p>
        </div>

        ${
          this.authError
            ? `<div class="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs font-semibold text-rose-400">${escapeHtml(this.authError)}</div>`
            : ''
        }

        <button
          type="button"
          id="auth-google-btn"
          class="w-full btn-3d-secondary py-2.5 px-4 text-xs flex items-center justify-center gap-2.5"
        >
          <svg class="h-4 w-4" viewBox="0 0 24 24">
            <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"/>
            <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"/>
            <path fill="#FBBC05" d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 7C.9 8.6.5 10.4.5 12.3s.4 3.7 1.1 5.3l3.7-2.8z"/>
            <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 20.4 7.4 23 12 23z"/>
          </svg>
          <span>Continue with Google</span>
        </button>

        <div class="flex items-center gap-3 text-[11px] text-muted-theme">
          <div class="flex-1 border-t border-theme"></div>
          <span>OR EMAIL &amp; PASSWORD</span>
          <div class="flex-1 border-t border-theme"></div>
        </div>

        <form id="auth-email-form" class="space-y-3.5">
          ${
            isSignup
              ? `
            <div>
              <label class="block text-xs font-bold text-sub mb-1">Display Name</label>
              <input name="displayName" type="text" placeholder="e.g. Kevin Kiprop" required class="w-full rounded-xl bg-input border border-crisp px-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:border-[#5BA4D9]" />
            </div>`
              : ''
          }

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold text-sub mb-1">Email Address</label>
              <input id="auth-email-input" name="email" type="email" value="${escapeHtml(this.authDraftEmail)}" placeholder="fan@montesports.ke" required class="w-full rounded-xl bg-input border border-crisp px-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:border-[#5BA4D9]" />
            </div>
            <div>
              <div class="flex items-center justify-between mb-1">
                <label class="block text-xs font-bold text-sub">Password</label>
                ${
                  !isSignup
                    ? `<button type="button" data-auth-tab="forgot" class="text-[11px] font-bold text-sky-theme hover:underline">Forgot password?</button>`
                    : ''
                }
              </div>
              <input name="password" type="password" minlength="6" placeholder="Minimum 6 characters" required class="w-full rounded-xl bg-input border border-crisp px-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:border-[#5BA4D9]" />
            </div>
          </div>

          ${
            isSignup
              ? `
            <div class="pt-1">
              <label class="block text-xs font-extrabold text-sub mb-1.5">Pick Favorite Sports (All 14 Sports)</label>
              <div class="flex flex-wrap gap-1.5">
                ${all14Sports
                  .map((sp) => {
                    const active = this.signupSports.has(sp.id);
                    return `
                      <button
                        type="button"
                        data-signup-sport="${sp.id}"
                        class="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition inline-flex items-center gap-1 ${
                          active ? 'bg-[#0C5DA5] text-white border-[#5BA4D9]' : 'bg-elevated text-sub border-theme'
                        }"
                      >
                        ${sportIcon(sp.id, 'w-3 h-3')}<span>${escapeHtml(sp.short)}</span>
                      </button>`;
                  })
                  .join('')}
              </div>
            </div>

            <div>
              <label class="block text-xs font-extrabold text-sub mb-1.5">Pick Favorite Teams (Kenya &amp; Global)</label>
              <div class="flex flex-wrap gap-1.5">
                ${POPULAR_SIGNUP_TEAMS.map((tm) => {
                  const active = this.signupTeams.has(tm.id);
                  return `
                    <button
                      type="button"
                      data-signup-team="${tm.id}"
                      class="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition inline-flex items-center gap-1 ${
                        active ? 'bg-[#1D78C1] text-white border-[#5BA4D9]' : 'bg-elevated text-sub border-theme'
                      }"
                    >
                      ${active ? icon('check', 'w-3 h-3') : ''}<span>${escapeHtml(tm.name)}</span>
                    </button>`;
                }).join('')}
              </div>
            </div>
          `
              : ''
          }

          <button type="submit" class="w-full btn-3d-primary py-3 text-xs uppercase tracking-wider font-extrabold">
            ${isSignup ? 'Create Account & Sync Favorites' : 'Sign In to Monte Sports'}
          </button>
        </form>

        <button
          type="button"
          data-close-auth="true"
          class="w-full py-2 text-xs font-bold text-muted-theme hover:text-main"
        >
          Continue as Guest (No Sign-In Required)
        </button>
      </div>
    `;
  }

  openMoreDrawer() {
    const backdrop = document.getElementById('more-drawer-backdrop');
    if (!backdrop) return;
    backdrop.classList.remove('hidden');
    this._renderMoreDrawerContent();
  }

  closeMoreDrawer() {
    document.getElementById('more-drawer-backdrop')?.classList.add('hidden');
  }

  _renderMoreDrawerContent() {
    const box = document.getElementById('more-drawer-content');
    if (!box) return;
    const user = supabaseEngine.currentUser;
    const sbCfg = getSupabaseConfig();

    box.innerHTML = `
      <div class="space-y-5">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <span class="monte-logo-frame h-10 w-10 block">
              <img src="./assets/monte-logo.jpg" alt="MONTE Logo" class="h-full w-full object-cover" />
            </span>
            <div>
              <h3 class="text-base font-black">Profile, Alerts &amp; More</h3>
              <p class="text-[11px] text-muted-theme">MONTE SPORTS v${APP_CONFIG.version}</p>
            </div>
          </div>
          <button type="button" id="close-more-drawer" class="h-8 w-8 rounded-xl btn-3d-secondary flex items-center justify-center text-base font-black leading-none">&times;</button>
        </div>

        <div class="surface-3d-sm p-4 flex items-center justify-between gap-3">
          ${
            user
              ? `
            <div>
              <span class="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#0C5DA5]/25 text-sky-theme">Synced Member</span>
              <p class="text-sm font-black mt-1">${escapeHtml(user.displayName)}</p>
              <p class="text-xs text-muted-theme">${escapeHtml(user.email || '')}</p>
            </div>
            <button type="button" id="drawer-signout-btn" class="btn-3d-secondary px-3.5 py-2 text-xs text-rose-400">Sign Out</button>`
              : `
            <div>
              <span class="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-slate-500/20 text-sub">Guest Mode</span>
              <p class="text-xs text-sub mt-1">Sign in to sync ${this.prefs.starredMatches.length} starred matches and squad points.</p>
            </div>
            <button type="button" data-open-auth="signin" class="btn-3d-primary px-4 py-2 text-xs flex-shrink-0">Sign In</button>`
          }
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          <button type="button" data-drawer-nav="leagues" class="surface-3d-sm p-3 text-left hover:border-[#5BA4D9] transition">
            <span class="text-sky-theme">${icon('trophy', 'w-5 h-5')}</span>
            <p class="text-xs font-extrabold mt-1.5">Standings &amp; Brackets</p>
            <p class="text-[10px] text-muted-theme">FKF PL, EPL, UCL, SVNS</p>
          </button>
          <button type="button" data-drawer-nav="predictions" class="surface-3d-sm p-3 text-left hover:border-[#5BA4D9] transition">
            <span class="text-sky-theme">${icon('target', 'w-5 h-5')}</span>
            <p class="text-xs font-extrabold mt-1.5">Squad Predictions</p>
            <p class="text-[10px] text-muted-theme">Free Friend Leagues</p>
          </button>
          <button type="button" data-drawer-nav="news" class="surface-3d-sm p-3 text-left hover:border-[#5BA4D9] transition">
            <span class="text-sky-theme">${icon('news', 'w-5 h-5')}</span>
            <p class="text-xs font-extrabold mt-1.5">News &amp; Highlights</p>
            <p class="text-[10px] text-muted-theme">Stories &amp; Match Videos</p>
          </button>
          <button type="button" data-drawer-nav="reporter" class="surface-3d-sm p-3 text-left border-[#1D78C1]/40 hover:border-[#5BA4D9] transition">
            <span class="text-sky-theme">${icon('broadcast', 'w-5 h-5')}</span>
            <p class="text-xs font-extrabold mt-1.5 text-sky-theme">Reporter Console</p>
            <p class="text-[10px] text-muted-theme">1-Tap Kenya Live Desk</p>
          </button>
        </div>

        <div class="surface-3d-sm p-3.5 flex items-center justify-between">
          <div>
            <p class="text-xs font-extrabold">Dark &amp; Light Theme</p>
            <p class="text-[11px] text-muted-theme">${this.theme === 'dark' ? 'Monte Obsidian Dark (#05070A)' : 'Monte Ice Light (#EEF2F6)'}</p>
          </div>
          <button type="button" id="drawer-theme-btn" class="btn-3d-secondary px-3.5 py-2 text-xs inline-flex items-center gap-1.5">
            ${this.theme === 'dark' ? `${icon('sun', 'w-3.5 h-3.5 text-[#5BA4D9]')}<span>Switch to Light</span>` : `${icon('moon', 'w-3.5 h-3.5 text-[#0C5DA5]')}<span>Switch to Dark</span>`}
          </button>
        </div>

        <div class="surface-3d-sm p-4 space-y-2.5">
          <div class="flex items-center justify-between">
            <p class="text-xs font-extrabold uppercase tracking-wider text-muted-theme">Alert Preferences</p>
            <button type="button" id="enable-browser-push-btn" class="text-[11px] font-bold text-sky-theme hover:underline">Enable Browser Push</button>
          </div>
          ${[
            { key: 'goals', label: 'Live Goal, Try & Score Alerts' },
            { key: 'kickoff', label: '15-Min Kickoff Reminders' },
            { key: 'fulltime', label: 'Halftime & Full-Time Results' }
          ]
            .map(
              (item) => `
            <label class="flex items-center justify-between text-xs font-semibold cursor-pointer py-1">
              <span>${item.label}</span>
              <input type="checkbox" data-notif-pref="${item.key}" ${this.prefs.notifications[item.key] ? 'checked' : ''} class="h-4 w-4 rounded accent-[#0C5DA5]" />
            </label>`
            )
            .join('')}
        </div>

        <details class="surface-3d-sm p-3.5 text-xs">
          <summary class="font-extrabold cursor-pointer flex items-center justify-between">
            <span>Supabase Cloud Connection</span>
            <span class="text-[10px] px-2 py-0.5 rounded-full bg-[#0C5DA5]/20 text-sky-theme">
              ${supabaseEngine.isCloudConnected ? 'Cloud Connected' : 'Local + Tab Realtime'}
            </span>
          </summary>
          <form id="supabase-cfg-form" class="mt-3 space-y-2.5">
            <input name="sbUrl" type="url" value="${escapeHtml(sbCfg.url)}" placeholder="https://your-project.supabase.co" class="w-full rounded-lg bg-input border border-crisp px-3 py-1.5 text-xs" />
            <input name="sbKey" type="text" value="${escapeHtml(sbCfg.anonKey)}" placeholder="Supabase public anon key" class="w-full rounded-lg bg-input border border-crisp px-3 py-1.5 text-xs" />
            <div class="flex gap-2">
              <button type="submit" class="btn-3d-primary px-3 py-1.5 text-xs flex-1">Connect Supabase</button>
              ${sbCfg.isConfigured ? `<button type="button" id="clear-sb-cfg" class="btn-3d-secondary px-3 py-1.5 text-xs">Disconnect</button>` : ''}
            </div>
          </form>
        </details>
      </div>
    `;
  }

  _renderNotificationDropdown() {
    const panel = document.getElementById('notif-dropdown-panel');
    if (!panel) return;
    const list = notifications.getAll();

    panel.innerHTML = `
      <div class="flex items-center justify-between pb-2 border-b border-theme">
        <h3 class="text-xs font-black uppercase tracking-wider flex items-center gap-1.5">${icon('bell', 'w-3.5 h-3.5 text-sky-theme')} Match &amp; Score Alerts</h3>
        <div class="flex items-center gap-2">
          <button type="button" id="simulate-goal-alert" class="text-[11px] font-bold text-sky-theme hover:underline">+ Test Alert</button>
          <button type="button" id="mark-all-notifs-read" class="text-[11px] font-bold text-muted-theme hover:text-main">Mark read</button>
        </div>
      </div>

      <div class="max-h-72 overflow-y-auto space-y-2 pr-1">
        ${list
          .slice(0, 12)
          .map(
            (n) => `
          <div
            data-notif-item="${n.id}"
            data-open-match="${n.matchId || ''}"
            class="surface-3d-sm p-2.5 text-xs cursor-pointer hover:border-[#5BA4D9] transition ${!n.read ? 'border-l-4 border-l-[#1D78C1]' : 'opacity-80'}"
          >
            <div class="flex items-center justify-between gap-2">
              <p class="font-extrabold truncate">${escapeHtml(n.title)}</p>
              <span class="text-[10px] text-muted-theme flex-shrink-0">${escapeHtml(n.timeLabel)}</span>
            </div>
            <p class="text-[11px] text-muted-theme mt-0.5 line-clamp-2">${escapeHtml(n.body)}</p>
          </div>`
          )
          .join('')}
      </div>
    `;
  }

  _buildSearchResultsHtml(rawQuery) {
    const q = (rawQuery || '').trim().toLowerCase();
    if (!q) return '';

    const results = [];

    SPORTS_CATALOG.filter((s) => s.id !== 'all' && s.name.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((sp) => {
        results.push(`
          <button type="button" data-search-result="true" data-search-pick-sport="${sp.id}" class="w-full p-2 rounded-xl hover:bg-slate-500/15 flex items-center justify-between gap-2 text-xs text-left">
            <span class="font-extrabold inline-flex items-center gap-2 truncate">${sportIcon(sp.id, 'w-3.5 h-3.5 text-sky-theme')} ${escapeHtml(sp.name)}</span>
            <span class="text-[10px] px-2 py-0.5 rounded bg-[#0C5DA5]/20 text-sky-theme whitespace-nowrap flex-shrink-0">Sport Hub</span>
          </button>
        `);
      });

    LEAGUES.filter((l) => `${l.name} ${l.shortName} ${l.country}`.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((lg) => {
        results.push(`
          <button type="button" data-search-result="true" data-open-league="${lg.id}" class="w-full p-2 rounded-xl hover:bg-slate-500/15 flex items-center justify-between gap-2 text-xs text-left">
            <span class="font-extrabold inline-flex items-center gap-2 truncate"><span class="region-badge">${escapeHtml(lg.regionCode)}</span> ${escapeHtml(lg.name)}</span>
            <span class="text-[10px] px-2 py-0.5 rounded bg-[#0C5DA5]/20 text-sky-theme whitespace-nowrap flex-shrink-0">League</span>
          </button>
        `);
      });

    this.matches
      .filter((m) => `${m.homeTeam.name} ${m.awayTeam.name} ${m.venue} ${m.leagueName}`.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach((m) => {
        results.push(`
          <button type="button" data-search-result="true" data-open-match="${m.id}" class="w-full p-2 rounded-xl hover:bg-slate-500/15 flex items-center justify-between gap-3 text-xs text-left">
            <div class="min-w-0 flex-1">
              <p class="font-extrabold truncate">${escapeHtml(m.homeTeam.name)} vs ${escapeHtml(m.awayTeam.name)}</p>
              <p class="text-[10px] text-muted-theme truncate">${escapeHtml(m.shortLeague || m.leagueName)} | ${escapeHtml(m.shortVenue || m.venue)}</p>
            </div>
            <span class="text-[10px] font-black px-2 py-0.5 rounded whitespace-nowrap flex-shrink-0 ${m.status === 'live' ? 'badge-live' : 'bg-slate-500/20'}">${escapeHtml(m.liveClock)}</span>
          </button>
        `);
      });

    const seenPlayers = new Set();
    Object.values(TEAMS).forEach((tm) => {
      tm.squad.forEach((pl) => {
        if (pl.name.toLowerCase().includes(q) && !seenPlayers.has(pl.name)) {
          seenPlayers.add(pl.name);
          results.push(`
            <button type="button" data-search-result="true" data-open-player="${escapeHtml(pl.name)}" data-player-team="${escapeHtml(tm.name)}" class="w-full p-2 rounded-xl hover:bg-slate-500/15 flex items-center justify-between gap-2 text-xs text-left">
              <span class="font-extrabold truncate">${escapeHtml(pl.name)} <span class="text-muted-theme font-normal">(${escapeHtml(tm.name)})</span></span>
              <span class="text-[10px] px-2 py-0.5 rounded bg-[#0C5DA5]/20 text-sky-theme whitespace-nowrap flex-shrink-0">Player</span>
            </button>
          `);
        }
      });
    });

    if (results.length === 0) {
      return `<p class="p-3 text-xs text-muted-theme text-center">No exact matches for "${escapeHtml(rawQuery)}"</p>`;
    }
    return results.slice(0, 10).join('');
  }

  openSportsDirectory() {
    const backdrop = document.getElementById('sports-dir-backdrop');
    const grid = document.getElementById('sports-dir-grid');
    if (!backdrop || !grid) return;
    grid.innerHTML = renderSportsDirectoryGrid(this.matches, this.prefs.favoriteSports);
    backdrop.classList.remove('hidden');
  }

  closeSportsDirectory() {
    document.getElementById('sports-dir-backdrop')?.classList.add('hidden');
  }

  openNewsModal(newsId) {
    const item = NEWS_FEED.find((n) => n.id === newsId);
    const backdrop = document.getElementById('news-modal-backdrop');
    const body = document.getElementById('news-modal-body');
    if (!item || !backdrop || !body) return;

    body.innerHTML = `
      <div class="relative h-56 sm:h-64 bg-black">
        <img src="${item.image}" alt="${escapeHtml(item.title)}" class="w-full h-full object-cover" />
        <div class="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
        <button type="button" id="close-news-modal" class="absolute top-3 right-3 h-9 w-9 rounded-xl bg-black/80 text-white flex items-center justify-center text-lg font-black leading-none">&times;</button>
        <div class="absolute bottom-4 left-5 right-5 text-white">
          <span class="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#0C5DA5]">${escapeHtml(item.category)}</span>
          <h2 class="text-lg sm:text-xl font-black mt-2 leading-snug">${escapeHtml(item.title)}</h2>
        </div>
      </div>
      <div class="p-5 sm:p-6 space-y-4">
        <div class="flex items-center justify-between text-xs text-muted-theme border-b border-theme pb-3">
          <span>By <strong>${escapeHtml(item.author)}</strong></span>
          <span>${escapeHtml(item.timeAgo)}</span>
        </div>
        <p class="text-sm font-bold text-main leading-relaxed">${escapeHtml(item.summary)}</p>
        <p class="text-xs sm:text-sm text-sub leading-relaxed">${escapeHtml(item.body)}</p>
        ${
          item.hasVideo && item.videoUrl
            ? `<div class="pt-2">
                <a href="${escapeHtml(item.videoUrl)}" target="_blank" rel="noopener noreferrer" class="btn-3d-primary px-4 py-2.5 text-xs inline-flex items-center gap-2">
                  ${icon('play', 'w-3.5 h-3.5')}<span>Watch Match Highlight Video (${escapeHtml(item.videoDuration)})</span>
                </a>
              </div>`
            : ''
        }
      </div>
    `;
    backdrop.classList.remove('hidden');
  }

  _tickLiveMatchClocks() {
    let changed = false;
    this.matches.forEach((m) => {
      if (m.status === 'live' && m.sport === 'football' && /^\d+'$/.test(m.liveClock)) {
        const mins = parseInt(m.liveClock, 10);
        if (mins < 90) {
          m.liveClock = `${mins + 1}'`;
          changed = true;
        }
      }
    });
    if (changed && (this.currentView === 'home' || this.currentView === 'match')) {
      const activeTag = document.activeElement?.tagName;
      if (activeTag !== 'INPUT' && activeTag !== 'TEXTAREA' && activeTag !== 'SELECT') {
        this.render();
      }
    }
  }

  _scrollChatToBottom() {
    const sc = document.getElementById('match-chat-scroll');
    if (sc) sc.scrollTop = sc.scrollHeight;
  }

  _bindStaticShellEvents() {
    document.getElementById('theme-toggle-btn')?.addEventListener('click', () => {
      this._applyTheme(this.theme === 'dark' ? 'light' : 'dark');
    });

    document.getElementById('header-auth-btn')?.addEventListener('click', () => {
      if (supabaseEngine.currentUser) {
        this.openMoreDrawer();
      } else {
        this.openAuthModal('signin');
      }
    });

    // Global Escape Key Handler for Modals, Drawers & Dropdowns
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closeAuthModal();
        this.closeSportsDirectory();
        this.closeMoreDrawer();
        document.getElementById('news-modal-backdrop')?.classList.add('hidden');
        document.getElementById('notif-dropdown-panel')?.classList.add('hidden');
        document.getElementById('global-search-dropdown')?.classList.add('hidden');
      }
    });

    document.getElementById('notif-bell-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const panel = document.getElementById('notif-dropdown-panel');
      if (!panel) return;
      const opening = panel.classList.contains('hidden');
      if (opening) {
        this._renderNotificationDropdown();
        panel.classList.remove('hidden');
      } else {
        panel.classList.add('hidden');
      }
    });

    const desktopSearch = document.getElementById('global-search-input');
    const desktopDropdown = document.getElementById('global-search-dropdown');
    desktopSearch?.addEventListener('input', (e) => {
      const val = e.target.value;
      if (!desktopDropdown) return;
      if (!val.trim()) {
        desktopDropdown.classList.add('hidden');
        return;
      }
      desktopDropdown.innerHTML = this._buildSearchResultsHtml(val);
      desktopDropdown.classList.remove('hidden');
    });

    document.getElementById('mobile-search-toggle')?.addEventListener('click', () => {
      const bar = document.getElementById('mobile-search-bar');
      bar?.classList.toggle('hidden');
      if (!bar?.classList.contains('hidden')) {
        document.getElementById('mobile-global-search-input')?.focus();
      }
    });

    document.getElementById('mobile-global-search-input')?.addEventListener('input', (e) => {
      const box = document.getElementById('mobile-search-results');
      if (box) box.innerHTML = this._buildSearchResultsHtml(e.target.value);
    });

    document.getElementById('close-sports-dir')?.addEventListener('click', () => this.closeSportsDirectory());

    document.addEventListener('click', async (e) => {
      const target = e.target;

      if (!target.closest('#notif-dropdown-panel') && !target.closest('#notif-bell-btn')) {
        document.getElementById('notif-dropdown-panel')?.classList.add('hidden');
      }
      if (!target.closest('#global-search-dropdown') && !target.closest('#global-search-input')) {
        document.getElementById('global-search-dropdown')?.classList.add('hidden');
      }

      if (target.id === 'more-drawer-backdrop' || target.closest('#close-more-drawer')) {
        this.closeMoreDrawer();
        return;
      }
      if (target.id === 'auth-modal-backdrop' || target.closest('[data-close-auth]')) {
        this.closeAuthModal();
        return;
      }
      if (target.id === 'sports-dir-backdrop') {
        this.closeSportsDirectory();
        return;
      }
      if (target.id === 'news-modal-backdrop' || target.closest('#close-news-modal')) {
        document.getElementById('news-modal-backdrop')?.classList.add('hidden');
        return;
      }

      // Desktop Sport Strip Chevron Scroll Buttons
      const sportScrollBtn = target.closest('[data-sport-scroll]');
      if (sportScrollBtn) {
        const dir = Number(sportScrollBtn.getAttribute('data-sport-scroll')) || 1;
        const scroller = document.getElementById('sport-strip-scroller');
        scroller?.scrollBy({ left: dir * 300, behavior: 'smooth' });
        return;
      }

      // Clear search input & close dropdown automatically whenever any search result item is clicked
      if (target.closest('[data-search-result]')) {
        this._clearAndCloseSearch();
      }

      const starBtn = target.closest('[data-toggle-star]');
      if (starBtn) {
        e.stopPropagation();
        const matchId = starBtn.getAttribute('data-toggle-star');
        const idx = this.prefs.starredMatches.indexOf(matchId);
        if (idx >= 0) {
          this.prefs.starredMatches.splice(idx, 1);
          notifications.showToast('Removed from Starred', 'Match alerts paused for this fixture.', 'info');
        } else {
          this.prefs.starredMatches.push(matchId);
          notifications.showToast('Match Starred', 'Live goal, kickoff and full-time alerts enabled.', 'success', matchId);
        }
        this._savePrefs();
        this.render();
        return;
      }

      const leagueBtn = target.closest('[data-open-league]');
      if (leagueBtn) {
        e.stopPropagation();
        this.selectedLeagueId = leagueBtn.getAttribute('data-open-league') || 'fkf-pl';
        this.leagueSubTab = 'standings';
        this._clearAndCloseSearch();
        this.navigateTo('leagues');
        return;
      }

      const teamBtn = target.closest('[data-open-team]');
      if (teamBtn) {
        e.stopPropagation();
        const tid = teamBtn.getAttribute('data-open-team');
        const tname = teamBtn.getAttribute('data-team-name') || 'Club';
        const tcolor = teamBtn.getAttribute('data-team-color') || '#0C5DA5';
        const tsport = teamBtn.getAttribute('data-team-sport') || 'football';
        this.activeTeamProfile = resolveTeamProfile(tid, tname, tcolor, tsport);
        this.navigateTo('team');
        return;
      }

      const favTeamBtn = target.closest('[data-toggle-fav-team]');
      if (favTeamBtn) {
        const tid = favTeamBtn.getAttribute('data-toggle-fav-team');
        const i = this.prefs.favoriteTeams.indexOf(tid);
        if (i >= 0) {
          this.prefs.favoriteTeams.splice(i, 1);
        } else {
          this.prefs.favoriteTeams.push(tid);
          notifications.showToast('Following Team', 'Added to your personalized My Feed and alerts.', 'success');
        }
        this._savePrefs();
        this.render();
        return;
      }

      const playerBtn = target.closest('[data-open-player]');
      if (playerBtn) {
        e.stopPropagation();
        const pname = playerBtn.getAttribute('data-open-player');
        const pteam = playerBtn.getAttribute('data-player-team') || '';
        this.activePlayerProfile = resolvePlayerProfile(pname, pteam);
        this._clearAndCloseSearch();
        this.navigateTo('player');
        return;
      }

      const matchTrigger = target.closest('[data-open-match]');
      if (matchTrigger) {
        const mid = matchTrigger.getAttribute('data-open-match');
        if (mid) {
          this.activeMatchId = mid;
          this.matchCenterTab = 'overview';
          document.getElementById('notif-dropdown-panel')?.classList.add('hidden');
          this._clearAndCloseSearch();
          this.navigateTo('match');
          return;
        }
      }

      const navViewBtn = target.closest('[data-nav-view]');
      if (navViewBtn) {
        const v = navViewBtn.getAttribute('data-nav-view');
        if (v === 'home') {
          this.statusFilter = 'all';
        }
        this.navigateTo(v);
        return;
      }

      const mobileTabBtn = target.closest('[data-mobile-tab]');
      if (mobileTabBtn) {
        const tab = mobileTabBtn.getAttribute('data-mobile-tab');
        if (tab === 'home') {
          this.statusFilter = 'all';
          this.starredOnly = false;
          this.navigateTo('home');
        } else if (tab === 'live') {
          this.statusFilter = 'live';
          this.dateFilter = 'all';
          this.starredOnly = false;
          this.navigateTo('home');
        } else if (tab === 'sports') {
          this.openSportsDirectory();
        } else if (tab === 'starred') {
          this.navigateTo('starred');
        } else if (tab === 'more') {
          this.openMoreDrawer();
        }
        return;
      }

      const drawerNav = target.closest('[data-drawer-nav]');
      if (drawerNav) {
        const dest = drawerNav.getAttribute('data-drawer-nav');
        this.closeMoreDrawer();
        this.navigateTo(dest);
        return;
      }

      if (target.closest('[data-nav-back]')) {
        this.navigateBack();
        return;
      }

      const sportBtn = target.closest('[data-select-sport]');
      if (sportBtn) {
        this.activeSport = sportBtn.getAttribute('data-select-sport');
        this.leagueFilter = '';
        if (this.currentView !== 'home' && this.currentView !== 'news') {
          this.navigateTo('home');
        } else {
          this.render();
        }
        return;
      }

      const searchSport = target.closest('[data-search-pick-sport]');
      if (searchSport) {
        this.activeSport = searchSport.getAttribute('data-search-pick-sport');
        this._clearAndCloseSearch();
        this.navigateTo('home');
        return;
      }

      if (target.closest('[data-open-sports-dir]')) {
        this.openSportsDirectory();
        return;
      }

      const dirPick = target.closest('[data-pick-directory-sport]');
      if (dirPick) {
        this.activeSport = dirPick.getAttribute('data-pick-directory-sport');
        this.leagueFilter = '';
        this.kenyaOnly = false;
        this.closeSportsDirectory();
        this.navigateTo('home');
        return;
      }

      const favSportBtn = target.closest('[data-toggle-fav-sport]');
      if (favSportBtn) {
        const sid = favSportBtn.getAttribute('data-toggle-fav-sport');
        const idx = this.prefs.favoriteSports.indexOf(sid);
        if (idx >= 0) this.prefs.favoriteSports.splice(idx, 1);
        else this.prefs.favoriteSports.push(sid);
        this._savePrefs();
        this.openSportsDirectory();
        return;
      }

      if (target.closest('[data-toggle-kenya-only]')) {
        this.kenyaOnly = !this.kenyaOnly;
        if (!this.kenyaOnly) this.leagueFilter = '';
        this.render();
        return;
      }

      const keChip = target.closest('[data-kenya-chip]');
      if (keChip) {
        const id = keChip.getAttribute('data-kenya-chip');
        const lid = keChip.getAttribute('data-league-id');
        const q = keChip.getAttribute('data-chip-query');
        this.activeSport = 'all';
        this.dateFilter = 'all';
        this.statusFilter = 'all';
        if (id === 'all-ke') {
          this.kenyaOnly = true;
          this.leagueFilter = '';
          this.searchQuery = '';
        } else if (q) {
          this.kenyaOnly = true;
          this.leagueFilter = '';
          this.searchQuery = q;
        } else {
          this.kenyaOnly = true;
          this.leagueFilter = this.leagueFilter === lid ? '' : lid;
          this.searchQuery = '';
        }
        this.render();
        return;
      }

      const dateBtn = target.closest('[data-date-filter]');
      if (dateBtn) {
        this.dateFilter = dateBtn.getAttribute('data-date-filter');
        this.render();
        return;
      }

      const statusBtn = target.closest('[data-status-filter]');
      if (statusBtn) {
        this.statusFilter = statusBtn.getAttribute('data-status-filter');
        this.render();
        return;
      }

      if (target.closest('[data-toggle-starred-only]')) {
        this.starredOnly = !this.starredOnly;
        this.render();
        return;
      }

      if (target.closest('#reset-all-filters')) {
        this.activeSport = 'all';
        this.dateFilter = 'all';
        this.statusFilter = 'all';
        this.starredOnly = false;
        this.kenyaOnly = false;
        this.leagueFilter = '';
        this.searchQuery = '';
        this.render();
        return;
      }

      const mcTabBtn = target.closest('[data-mc-tab]');
      if (mcTabBtn) {
        this.matchCenterTab = mcTabBtn.getAttribute('data-mc-tab');
        this.render();
        return;
      }

      const voteBtn = target.closest('[data-cast-vote]');
      if (voteBtn) {
        const mid = voteBtn.getAttribute('data-cast-vote');
        const pick = voteBtn.getAttribute('data-vote-pick');
        await sportsApi.castMatchVote(mid, pick);
        notifications.showToast('Vote Recorded', 'Live fan prediction percentages updated.', 'success');
        this.render();
        return;
      }

      const motmBtn = target.closest('[data-cast-motm]');
      if (motmBtn) {
        const mid = motmBtn.getAttribute('data-cast-motm');
        const player = motmBtn.getAttribute('data-motm-player');
        await sportsApi.castMotmVote(mid, player);
        notifications.showToast('MOTM Vote Cast', `You voted for ${player}.`, 'success');
        this.render();
        return;
      }

      const selLeaguePage = target.closest('[data-select-league-page]');
      if (selLeaguePage) {
        this.selectedLeagueId = selLeaguePage.getAttribute('data-select-league-page');
        this._syncHashFromState(true);
        this.render();
        return;
      }

      const leagueSub = target.closest('[data-league-subtab]');
      if (leagueSub) {
        this.leagueSubTab = leagueSub.getAttribute('data-league-subtab');
        this.render();
        return;
      }

      const selSquad = target.closest('[data-select-squad]');
      if (selSquad) {
        this.activeSquadId = selSquad.getAttribute('data-select-squad');
        this.render();
        return;
      }

      const copyCodeBtn = target.closest('[data-copy-code]');
      if (copyCodeBtn) {
        const code = copyCodeBtn.getAttribute('data-copy-code');
        try {
          await navigator.clipboard.writeText(code);
        } catch (_) {
          // fallback
        }
        notifications.showToast('Invite Code Copied', `Share code ${code} with your squad.`, 'success');
        return;
      }

      const newsCard = target.closest('[data-open-news]');
      if (newsCard) {
        this.openNewsModal(newsCard.getAttribute('data-open-news'));
        return;
      }

      const repActionBtn = target.closest('[data-rep-action]');
      if (repActionBtn) {
        const action = repActionBtn.getAttribute('data-rep-action');
        const match = this.matches.find((m) => m.id === this.reporterSelectedMatchId) || this.matches[0];
        const clockInput = document.getElementById('rep-clock')?.value || '';
        const playerInput = document.getElementById('rep-player')?.value || '';
        const detailInput = document.getElementById('rep-detail')?.value || '';
        await executeReporterTapAction({
          match,
          action,
          clockInput,
          playerInput,
          detailInput,
          userPrefs: this.prefs
        });
        this.matches = await sportsApi.fetchMatches();
        this.render();
        return;
      }

      if (target.closest('#mark-all-notifs-read')) {
        notifications.markAllRead();
        return;
      }

      if (target.closest('#simulate-goal-alert')) {
        const liveM = this.matches.find((m) => m.status === 'live') || this.matches[0];
        notifications.pushMatchAlert({
          type: 'goal',
          title: `LIVE GOAL ALERT: ${liveM.homeTeam.short} ${liveM.homeScore + 1} - ${liveM.awayScore} ${liveM.awayTeam.short}`,
          body: `Late action at ${liveM.venue}. Select to open Match Center.`,
          matchId: liveM.id,
          force: true
        });
        return;
      }

      const openAuth = target.closest('[data-open-auth]');
      if (openAuth) {
        this.closeMoreDrawer();
        this.openAuthModal(openAuth.getAttribute('data-open-auth') || 'signin');
        return;
      }

      const authTabBtn = target.closest('[data-auth-tab]');
      if (authTabBtn) {
        const typedEmail = document.getElementById('auth-email-input')?.value;
        if (typedEmail) this.authDraftEmail = typedEmail;
        this.authTab = authTabBtn.getAttribute('data-auth-tab');
        this.authError = '';
        this.authSuccess = '';
        this._renderAuthStageRight();
        return;
      }

      const suSport = target.closest('[data-signup-sport]');
      if (suSport) {
        const id = suSport.getAttribute('data-signup-sport');
        if (this.signupSports.has(id)) this.signupSports.delete(id);
        else this.signupSports.add(id);
        this._renderAuthStageRight();
        return;
      }

      const suTeam = target.closest('[data-signup-team]');
      if (suTeam) {
        const id = suTeam.getAttribute('data-signup-team');
        if (this.signupTeams.has(id)) this.signupTeams.delete(id);
        else this.signupTeams.add(id);
        this._renderAuthStageRight();
        return;
      }

      if (target.closest('#auth-google-btn')) {
        try {
          const res = await supabaseEngine.signInWithGoogle();
          if (!res?.redirected) {
            this.closeAuthModal();
            notifications.showToast('Signed in with Google', 'Your starred matches and favorites are now synced.', 'success');
            this.render();
          }
        } catch (err) {
          this.authError = err?.message || 'Google OAuth failed. Check Supabase Google Provider settings.';
          this._renderAuthStageRight();
        }
        return;
      }

      if (target.closest('#drawer-signout-btn')) {
        await supabaseEngine.signOut();
        this.closeMoreDrawer();
        notifications.showToast('Signed Out', 'Switched back to Guest Mode.', 'info');
        this.render();
        return;
      }

      if (target.closest('#drawer-theme-btn')) {
        this._applyTheme(this.theme === 'dark' ? 'light' : 'dark');
        this._renderMoreDrawerContent();
        return;
      }

      if (target.closest('#enable-browser-push-btn')) {
        await notifications.requestBrowserPermission();
        return;
      }

      if (target.closest('#clear-sb-cfg')) {
        await supabaseEngine.reconnectWithCredentials('', '');
        this._renderMoreDrawerContent();
        notifications.showToast('Disconnected Cloud', 'Running on built-in Local and Tab Realtime engine.', 'info');
      }
    });

    document.addEventListener('input', (e) => {
      if (e.target.id === 'inline-match-filter') {
        this.searchQuery = e.target.value;
        const pos = e.target.selectionStart;
        this.render();
        const restored = document.getElementById('inline-match-filter');
        if (restored) {
          restored.focus();
          restored.setSelectionRange(pos, pos);
        }
      } else if (e.target.id === 'auth-email-input') {
        this.authDraftEmail = e.target.value;
      }
    });

    document.addEventListener('change', (e) => {
      const target = e.target;
      if (target.id === 'dashboard-date-picker' && target.value) {
        this.dateFilter = target.value;
        this.render();
      } else if (target.id === 'reporter-match-select') {
        this.reporterSelectedMatchId = target.value;
        this.render();
      } else if (target.hasAttribute('data-notif-pref')) {
        const key = target.getAttribute('data-notif-pref');
        this.prefs.notifications[key] = target.checked;
        this._savePrefs();
      }
    });

    document.addEventListener('submit', async (e) => {
      const form = e.target;

      if (form.id === 'auth-forgot-form') {
        e.preventDefault();
        const fd = new FormData(form);
        const resetEmail = String(fd.get('resetEmail') || '').trim();
        this.authDraftEmail = resetEmail;
        try {
          await supabaseEngine.resetPasswordForEmail(resetEmail);
          this.authError = '';
          this.authSuccess = `Password reset instructions have been sent to ${resetEmail}. Check your inbox to set a new password.`;
          notifications.showToast('Reset Link Sent', `Check ${resetEmail} for password reset instructions.`, 'success');
          this._renderAuthStageRight();
        } catch (err) {
          this.authSuccess = '';
          this.authError = err?.message || 'Unable to send reset email right now.';
          this._renderAuthStageRight();
        }
        return;
      }

      if (form.id === 'auth-email-form') {
        e.preventDefault();
        const fd = new FormData(form);
        try {
          if (this.authTab === 'signup') {
            const { mergedPrefs } = await supabaseEngine.signUpWithEmail({
              email: fd.get('email'),
              password: fd.get('password'),
              displayName: fd.get('displayName'),
              favoriteSports: Array.from(this.signupSports),
              favoriteTeams: Array.from(this.signupTeams),
              localPrefs: this.prefs
            });
            this.prefs = { ...this.prefs, ...mergedPrefs };
            this._savePrefs(false);
            notifications.showToast('Welcome to Monte Sports', 'Account created and Guest favorites synced.', 'success');
          } else {
            await supabaseEngine.signInWithEmail(fd.get('email'), fd.get('password'), this.prefs);
            notifications.showToast('Signed In', 'Your starred matches and predictions are synced.', 'success');
          }
          this.closeAuthModal();
          this.render();
        } catch (err) {
          this.authError = err?.message || 'Authentication failed. Please verify your details.';
          this._renderAuthStageRight();
        }
        return;
      }

      if (form.id === 'match-chat-form') {
        e.preventDefault();
        const matchId = form.getAttribute('data-match-id');
        const fd = new FormData(form);
        const text = fd.get('chatMessage');
        await sportsApi.postMatchChat(matchId, text);
        this.render();
        this._scrollChatToBottom();
        return;
      }

      if (form.id === 'create-squad-form') {
        e.preventDefault();
        const fd = new FormData(form);
        try {
          const created = sportsApi.createSquadLeague(fd.get('leagueName'));
          this.activeSquadId = created.id;
          notifications.showToast('Squad Created', `Share invite code ${created.inviteCode} with friends.`, 'success');
          this.render();
        } catch (err) {
          notifications.showToast('Squad Error', err.message, 'warn');
        }
        return;
      }

      if (form.id === 'join-squad-form') {
        e.preventDefault();
        const fd = new FormData(form);
        try {
          const joined = sportsApi.joinSquadLeagueByCode(fd.get('inviteCode'));
          this.activeSquadId = joined.id;
          notifications.showToast('Joined Squad', `Welcome to ${joined.name}.`, 'success');
          this.render();
        } catch (err) {
          notifications.showToast('Invalid Code', err.message, 'warn');
        }
        return;
      }

      if (form.hasAttribute('data-save-prediction')) {
        e.preventDefault();
        const mid = form.getAttribute('data-save-prediction');
        const fd = new FormData(form);
        sportsApi.saveMatchPrediction(mid, fd.get('homePred'), fd.get('awayPred'));
        notifications.showToast('Prediction Locked', 'Leaderboard updates automatically as goals go in.', 'success');
        this.render();
        return;
      }

      if (form.id === 'reporter-pin-form') {
        e.preventDefault();
        const fd = new FormData(form);
        if (supabaseEngine.grantReporterSandboxSession(fd.get('pin'))) {
          notifications.showToast('Press Accreditation Verified', '1-Tap Live Match Reporter Console unlocked.', 'success');
          this.render();
        } else {
          notifications.showToast('Invalid PIN', 'Use Press Desk PIN 2540 or sign in as a Reporter.', 'warn');
        }
        return;
      }

      if (form.id === 'reporter-create-fixture-form') {
        e.preventDefault();
        const fd = new FormData(form);
        const created = await createReporterFixtureFromForm(fd);
        this.matches = await sportsApi.fetchMatches();
        this.reporterSelectedMatchId = created.id;
        this.render();
        return;
      }

      if (form.id === 'supabase-cfg-form') {
        e.preventDefault();
        const fd = new FormData(form);
        const ok = await supabaseEngine.reconnectWithCredentials(fd.get('sbUrl'), fd.get('sbKey'));
        this.matches = await sportsApi.fetchMatches();
        this._renderMoreDrawerContent();
        if (ok) {
          notifications.showToast('Supabase Cloud Connected', 'Live Auth, Database and Realtime active.', 'success');
        } else {
          notifications.showToast('Check Credentials', 'Could not reach Supabase URL; keeping Local Realtime active.', 'warn');
        }
        this.render();
      }
    });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const app = new MonteSportsApp();
  app.init();
});
