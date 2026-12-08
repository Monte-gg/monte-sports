// ============================================================================
// MONTE SPORTS — Hybrid Sports Data Service Layer (js/api.js)
// Zero emojis — clean ISO codes & text identifiers.
// ============================================================================

import { APP_CONFIG } from './config.js';
import { getSeedMatches, LEAGUES, NEWS_FEED, SPORTS_CATALOG } from './data.js';
import { supabaseEngine } from './supabase.js';

const INITIAL_CHAT_SEED = {
  'ms-fkf-001': [
    { id: 'c-1', author: 'Ochieng_Kogalo', team: 'GOR', text: 'Sirkal! Austine Odhiambo is controlling the midfield right now.', time: '16:12' },
    { id: 'c-2', author: 'Ingwe_254', team: 'AFC', text: 'Watch Clifton Miheso on the counter, this derby is wide open.', time: '16:14' },
    { id: 'c-3', author: 'ShujaaKeFan', team: 'KEN', text: 'Kasarani atmosphere looking electric on KBC Channel 1.', time: '16:16' }
  ],
  'ms-rugby-002': [
    { id: 'c-4', author: 'Rugby254_Ngong', team: 'KEN', text: 'Patrick Odongo pure pace down the touchline! Fiji had no answer.', time: '16:38' },
    { id: 'c-5', author: 'BlingSquad', team: 'KEN', text: 'Hold the restart boys, Cup Final is calling.', time: '16:39' }
  ],
  'ms-epl-003': [
    { id: 'c-6', author: 'NairobiGooner', team: 'ARS', text: 'Set-piece precision again through Gabriel.', time: '20:48' },
    { id: 'c-7', author: 'KopEndKe', team: 'LIV', text: 'Never count out Mohamed Salah in title games.', time: '21:02' }
  ]
};

const DEFAULT_SQUAD_LEAGUES = [
  {
    id: 'squad-ke-open',
    name: 'Monte Kenya Premier Squad',
    inviteCode: 'KE2026',
    ownerName: 'Monte Sports HQ',
    members: [
      { userKey: 'seed-1', name: 'Kevin Kiprop (KE)', exactHits: 5, outcomeHits: 7, points: 22 },
      { userKey: 'seed-2', name: 'Amina Hassan', exactHits: 4, outcomeHits: 8, points: 20 },
      { userKey: 'seed-3', name: 'Brian Oduor', exactHits: 4, outcomeHits: 6, points: 18 },
      { userKey: 'seed-4', name: 'Faith Wambui', exactHits: 3, outcomeHits: 6, points: 15 }
    ]
  }
];

class SportsApiService {
  constructor() {
    this.matchesCache = [];
  }

  _readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  _writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // ignore storage quota errors
    }
  }

  getVoterKey() {
    if (supabaseEngine.currentUser?.id) return supabaseEngine.currentUser.id;
    let anon = localStorage.getItem('monte_sports_anon_id');
    if (!anon) {
      anon = `guest-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem('monte_sports_anon_id', anon);
    }
    return anon;
  }

  async fetchMatches() {
    const baseMatches = getSeedMatches();
    const customMatches = this._readJSON(APP_CONFIG.storageKeys.CUSTOM_MATCHES, []);
    const overrides = this._readJSON(APP_CONFIG.storageKeys.MATCH_OVERRIDES, {});

    const map = new Map();
    [...customMatches, ...baseMatches].forEach((m) => {
      const ov = overrides[m.id];
      if (ov) {
        map.set(m.id, {
          ...m,
          ...ov,
          homeTeam: { ...m.homeTeam, ...(ov.homeTeam || {}) },
          awayTeam: { ...m.awayTeam, ...(ov.awayTeam || {}) },
          events: ov.events || m.events || []
        });
      } else {
        map.set(m.id, m);
      }
    });

    if (supabaseEngine.isCloudConnected && supabaseEngine.client) {
      try {
        const { data: cloudMatches } = await supabaseEngine.client
          .from('matches')
          .select('*')
          .order('updated_at', { ascending: false })
          .limit(50);

        if (Array.isArray(cloudMatches) && cloudMatches.length > 0) {
          const ids = cloudMatches.map((cm) => cm.id);
          const { data: cloudEvents } = await supabaseEngine.client
            .from('match_events')
            .select('*')
            .in('match_id', ids)
            .order('created_at', { ascending: false });

          const eventsByMatch = {};
          (cloudEvents || []).forEach((ev) => {
            if (!eventsByMatch[ev.match_id]) eventsByMatch[ev.match_id] = [];
            eventsByMatch[ev.match_id].push({
              id: ev.id,
              minute: ev.minute_label,
              type: ev.event_type,
              side: ev.team_side,
              player: ev.player_name,
              assist: ev.assist_name,
              detail: ev.detail,
              score: ev.score_snapshot
            });
          });

          cloudMatches.forEach((cm) => {
            const existing = map.get(cm.id);
            const normalized = this._normalizeCloudMatch(cm, existing, eventsByMatch[cm.id]);
            map.set(cm.id, normalized);
          });
        }
      } catch (_) {
        // Fallback gracefully to local + seed matches
      }
    }

    if (APP_CONFIG.enablePublicSportsApi) {
      try {
        const resp = await fetch(`${APP_CONFIG.publicSportsApiBase}/eventsday.php?d=${new Date().toISOString().slice(0, 10)}&s=Soccer`);
        if (resp.ok) {
          const json = await resp.json();
          (json?.events || []).slice(0, 4).forEach((ev) => {
            const id = `tsdb-${ev.idEvent}`;
            if (!map.has(id)) {
              map.set(id, {
                id,
                sport: 'football',
                leagueId: 'epl',
                leagueName: ev.strLeague || 'Global Football',
                country: ev.strCountry || 'International',
                regionCode: 'INTL',
                isKenya: false,
                status: ev.intHomeScore !== null ? 'finished' : 'upcoming',
                liveClock: ev.intHomeScore !== null ? 'FT' : (ev.strTime || '18:00').slice(0, 5),
                periodDetail: ev.strStatus || 'Matchday',
                kickoffDate: ev.dateEvent,
                kickoffTime: (ev.strTime || '18:00').slice(0, 5),
                homeTeam: { id: `t-${ev.idHomeTeam}`, name: ev.strHomeTeam, short: (ev.strHomeTeam || 'HOM').slice(0, 3).toUpperCase(), color: '#0C5DA5' },
                awayTeam: { id: `t-${ev.idAwayTeam}`, name: ev.strAwayTeam, short: (ev.strAwayTeam || 'AWY').slice(0, 3).toUpperCase(), color: '#1E293B' },
                homeScore: Number(ev.intHomeScore || 0),
                awayScore: Number(ev.intAwayScore || 0),
                venue: ev.strVenue || 'Main Stadium',
                city: ev.strCountry || '',
                broadcast: ['International Feed'],
                votes: { home: 50, draw: 20, away: 45 },
                events: [],
                stats: [],
                lineups: { homeXI: [], awayXI: [], bench: [], injuries: [] },
                h2h: { homeWins: 1, draws: 1, awayWins: 1, homeForm: ['W', 'D', 'W'], awayForm: ['D', 'W', 'L'], meetings: [] }
              });
            }
          });
        }
      } catch (_) {
        // Ignore network errors cleanly
      }
    }

    this.matchesCache = Array.from(map.values());
    return this.matchesCache;
  }

  _normalizeCloudMatch(cm, existing, cloudEvents = []) {
    return {
      ...(existing || {}),
      id: cm.id,
      sport: cm.sport,
      leagueId: cm.league_id,
      leagueName: cm.league_name,
      country: cm.country,
      regionCode: cm.is_kenya ? 'KE' : (existing?.regionCode || 'INTL'),
      isKenya: cm.is_kenya,
      status: cm.status,
      liveClock: cm.live_clock,
      periodDetail: cm.period_detail || existing?.periodDetail || '',
      kickoffDate: cm.kickoff_date,
      kickoffTime: cm.kickoff_time,
      homeTeam: {
        ...(existing?.homeTeam || {}),
        id: cm.home_team_id,
        name: cm.home_team_name,
        short: cm.home_team_short,
        color: cm.home_team_color
      },
      awayTeam: {
        ...(existing?.awayTeam || {}),
        id: cm.away_team_id,
        name: cm.away_team_name,
        short: cm.away_team_short,
        color: cm.away_team_color
      },
      homeScore: cm.home_score,
      awayScore: cm.away_score,
      venue: cm.venue,
      city: cm.city,
      broadcast: cm.broadcast || existing?.broadcast || ['Monte Live'],
      ticketUrl: cm.ticket_url || existing?.ticketUrl || '',
      events: cloudEvents.length > 0 ? cloudEvents : (existing?.events || []),
      stats: existing?.stats || [
        { label: 'Possession / Control', home: 50, away: 50, unit: '%' }
      ],
      lineups: existing?.lineups || { homeXI: [], awayXI: [], bench: [], injuries: [] },
      h2h: existing?.h2h || { homeWins: 1, draws: 1, awayWins: 1, homeForm: ['W', 'D', 'W'], awayForm: ['W', 'L', 'D'], meetings: [] },
      votes: existing?.votes || { home: 42, draw: 14, away: 38 }
    };
  }

  async saveCustomFixture(fixture) {
    const custom = this._readJSON(APP_CONFIG.storageKeys.CUSTOM_MATCHES, []);
    const updated = [fixture, ...custom.filter((m) => m.id !== fixture.id)];
    this._writeJSON(APP_CONFIG.storageKeys.CUSTOM_MATCHES, updated);

    if (supabaseEngine.isCloudConnected && supabaseEngine.client) {
      try {
        await supabaseEngine.client.from('matches').upsert({
          id: fixture.id,
          sport: fixture.sport,
          league_id: fixture.leagueId,
          league_name: fixture.leagueName,
          country: fixture.country,
          is_kenya: fixture.isKenya,
          status: fixture.status,
          live_clock: fixture.liveClock,
          period_detail: fixture.periodDetail,
          kickoff_date: fixture.kickoffDate,
          kickoff_time: fixture.kickoffTime,
          home_team_id: fixture.homeTeam.id,
          home_team_name: fixture.homeTeam.name,
          home_team_short: fixture.homeTeam.short,
          home_team_color: fixture.homeTeam.color,
          away_team_id: fixture.awayTeam.id,
          away_team_name: fixture.awayTeam.name,
          away_team_short: fixture.awayTeam.short,
          away_team_color: fixture.awayTeam.color,
          home_score: fixture.homeScore,
          away_score: fixture.awayScore,
          venue: fixture.venue,
          city: fixture.city,
          broadcast: fixture.broadcast,
          ticket_url: fixture.ticketUrl || ''
        });
      } catch (_) {
        // Local persistence still succeeds
      }
    }

    await supabaseEngine.broadcastEvent('reporter_update', { match: fixture, action: 'fixture_created' });
    return fixture;
  }

  async applyReporterUpdate(match, newEvent = null) {
    const overrides = this._readJSON(APP_CONFIG.storageKeys.MATCH_OVERRIDES, {});
    overrides[match.id] = {
      status: match.status,
      liveClock: match.liveClock,
      periodDetail: match.periodDetail,
      homeScore: match.homeScore,
      awayScore: match.awayScore,
      events: match.events
    };
    this._writeJSON(APP_CONFIG.storageKeys.MATCH_OVERRIDES, overrides);

    const custom = this._readJSON(APP_CONFIG.storageKeys.CUSTOM_MATCHES, []);
    const idx = custom.findIndex((c) => c.id === match.id);
    if (idx !== -1) {
      custom[idx] = match;
      this._writeJSON(APP_CONFIG.storageKeys.CUSTOM_MATCHES, custom);
    }

    if (supabaseEngine.isCloudConnected && supabaseEngine.client) {
      try {
        await supabaseEngine.client.from('matches').upsert({
          id: match.id,
          sport: match.sport,
          league_id: match.leagueId,
          league_name: match.leagueName,
          country: match.country,
          is_kenya: match.isKenya,
          status: match.status,
          live_clock: match.liveClock,
          period_detail: match.periodDetail,
          kickoff_date: match.kickoffDate,
          kickoff_time: match.kickoffTime,
          home_team_id: match.homeTeam.id,
          home_team_name: match.homeTeam.name,
          home_team_short: match.homeTeam.short,
          home_team_color: match.homeTeam.color,
          away_team_id: match.awayTeam.id,
          away_team_name: match.awayTeam.name,
          away_team_short: match.awayTeam.short,
          away_team_color: match.awayTeam.color,
          home_score: match.homeScore,
          away_score: match.awayScore,
          venue: match.venue,
          city: match.city,
          broadcast: match.broadcast,
          updated_at: new Date().toISOString()
        });

        if (newEvent) {
          await supabaseEngine.client.from('match_events').insert({
            match_id: match.id,
            event_type: newEvent.type,
            minute_label: newEvent.minute,
            team_side: newEvent.side,
            player_name: newEvent.player,
            assist_name: newEvent.assist || '',
            detail: newEvent.detail || '',
            score_snapshot: newEvent.score || ''
          });
        }
      } catch (_) {
        // Local & BroadcastChannel realtime continue smoothly
      }
    }

    await supabaseEngine.broadcastEvent('reporter_update', { match, event: newEvent });
  }

  getMatchVotes(match) {
    const allVotes = this._readJSON(APP_CONFIG.storageKeys.VOTES, {});
    const userVote = allVotes[match.id]?.userPick || null;
    const base = match.votes || { home: 120, draw: 40, away: 110 };
    const delta = allVotes[match.id]?.counts || { home: 0, draw: 0, away: 0 };
    return {
      userPick: userVote,
      home: base.home + (delta.home || 0),
      draw: base.draw + (delta.draw || 0),
      away: base.away + (delta.away || 0)
    };
  }

  async castMatchVote(matchId, pick) {
    const allVotes = this._readJSON(APP_CONFIG.storageKeys.VOTES, {});
    const prev = allVotes[matchId]?.userPick;
    const counts = allVotes[matchId]?.counts || { home: 0, draw: 0, away: 0 };
    if (prev && counts[prev] > 0) counts[prev] -= 1;
    counts[pick] = (counts[pick] || 0) + 1;

    allVotes[matchId] = { userPick: pick, counts };
    this._writeJSON(APP_CONFIG.storageKeys.VOTES, allVotes);

    if (supabaseEngine.isCloudConnected && supabaseEngine.client) {
      try {
        await supabaseEngine.client.from('match_votes').upsert(
          { match_id: matchId, voter_key: this.getVoterKey(), pick },
          { onConflict: 'match_id,voter_key' }
        );
      } catch (_) {
        // ignore
      }
    }
  }

  getMotmState(match) {
    const saved = this._readJSON(APP_CONFIG.storageKeys.MOTM_VOTES, {});
    const candidates = [
      ...(match.lineups?.homeXI || []).slice(0, 2).map((p) => ({ name: p.name, team: match.homeTeam.short, base: 148 })),
      ...(match.lineups?.awayXI || []).slice(0, 2).map((p) => ({ name: p.name, team: match.awayTeam.short, base: 132 }))
    ];
    if (candidates.length === 0) {
      candidates.push(
        { name: `${match.homeTeam.name} Star`, team: match.homeTeam.short, base: 92 },
        { name: `${match.awayTeam.name} Star`, team: match.awayTeam.short, base: 86 }
      );
    }
    const userPick = saved[match.id]?.pick || null;
    const extra = saved[match.id]?.tally || {};
    const list = candidates.map((c, idx) => ({
      ...c,
      votes: c.base - idx * 17 + (extra[c.name] || 0)
    }));
    const total = list.reduce((acc, c) => acc + c.votes, 0) || 1;
    return { userPick, total, candidates: list };
  }

  async castMotmVote(matchId, playerName) {
    const saved = this._readJSON(APP_CONFIG.storageKeys.MOTM_VOTES, {});
    const prev = saved[matchId]?.pick;
    const tally = saved[matchId]?.tally || {};
    if (prev && tally[prev] > 0) tally[prev] -= 1;
    tally[playerName] = (tally[playerName] || 0) + 1;
    saved[matchId] = { pick: playerName, tally };
    this._writeJSON(APP_CONFIG.storageKeys.MOTM_VOTES, saved);

    if (supabaseEngine.isCloudConnected && supabaseEngine.client) {
      try {
        await supabaseEngine.client.from('motm_votes').upsert(
          { match_id: matchId, voter_key: this.getVoterKey(), player_name: playerName },
          { onConflict: 'match_id,voter_key' }
        );
      } catch (_) {
        // ignore
      }
    }
  }

  getMatchChat(matchId) {
    const allChat = this._readJSON(APP_CONFIG.storageKeys.CHAT, {});
    const seed = INITIAL_CHAT_SEED[matchId] || [
      { id: 'c-welcome', author: 'MonteDesk', team: 'LIVE', text: 'Welcome to Live Match Banter. Keep discussion passionate and respectful.', time: 'Live' }
    ];
    const custom = allChat[matchId] || [];
    return [...seed, ...custom];
  }

  async postMatchChat(matchId, messageText, teamBadge = '') {
    const clean = (messageText || '').trim();
    if (!clean) return null;

    const author = supabaseEngine.currentUser?.displayName || 'Guest Fan';
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const msg = {
      id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      matchId,
      author,
      team: teamBadge || (supabaseEngine.currentUser ? 'MEMBER' : 'GUEST'),
      text: clean,
      time
    };

    const allChat = this._readJSON(APP_CONFIG.storageKeys.CHAT, {});
    allChat[matchId] = [...(allChat[matchId] || []), msg].slice(-60);
    this._writeJSON(APP_CONFIG.storageKeys.CHAT, allChat);

    if (supabaseEngine.isCloudConnected && supabaseEngine.client) {
      try {
        await supabaseEngine.client.from('match_chat').insert({
          match_id: matchId,
          author_name: author,
          author_team: msg.team,
          message: clean
        });
      } catch (_) {
        // ignore
      }
    }

    await supabaseEngine.broadcastEvent('chat_message', msg);
    return msg;
  }

  appendIncomingChat(payload) {
    const matchId = payload.matchId || payload.match_id;
    if (!matchId) return;
    const allChat = this._readJSON(APP_CONFIG.storageKeys.CHAT, {});
    const list = allChat[matchId] || [];
    const id = payload.id || `cloud-${Date.now()}`;
    if (list.some((m) => m.id === id)) return;

    list.push({
      id,
      matchId,
      author: payload.author || payload.author_name || 'Fan',
      team: payload.team || payload.author_team || 'FAN',
      text: payload.text || payload.message || '',
      time: payload.time || 'Now'
    });
    allChat[matchId] = list.slice(-60);
    this._writeJSON(APP_CONFIG.storageKeys.CHAT, allChat);
  }

  getSquadLeagues() {
    const saved = this._readJSON(APP_CONFIG.storageKeys.SQUAD_LEAGUES, null);
    const leagues = Array.isArray(saved) && saved.length > 0 ? saved : DEFAULT_SQUAD_LEAGUES;
    const userPreds = this.getUserPredictions();
    const userName = supabaseEngine.currentUser?.displayName || 'You (Guest)';
    const userKey = this.getVoterKey();

    let exactHits = 0;
    let outcomeHits = 0;
    Object.entries(userPreds).forEach(([matchId, pred]) => {
      const m = this.matchesCache.find((x) => x.id === matchId);
      if (m && (m.status === 'live' || m.status === 'finished')) {
        const h = Number(pred.home);
        const a = Number(pred.away);
        if (h === m.homeScore && a === m.awayScore) {
          exactHits += 1;
        } else if (Math.sign(h - a) === Math.sign(m.homeScore - m.awayScore)) {
          outcomeHits += 1;
        }
      }
    });
    const predCount = Object.keys(userPreds).length;
    const totalPoints = exactHits * 3 + outcomeHits * 1 + Math.min(predCount, 4);

    return leagues.map((lg) => {
      const others = (lg.members || []).filter((m) => m.userKey !== userKey).map((m) => ({
        ...m,
        name: String(m.name || '').replace(/[^\x20-\x7E]/g, '').trim()
      }));
      const userEntry = {
        userKey,
        name: `${userName} [YOU]`,
        isCurrentUser: true,
        exactHits,
        outcomeHits,
        points: totalPoints
      };
      const ranked = [...others, userEntry].sort((a, b) => b.points - a.points);
      return { ...lg, members: ranked };
    });
  }

  createSquadLeague(leagueName) {
    const clean = (leagueName || '').trim();
    if (!clean) throw new Error('Enter a Squad League name.');
    const code = `MNT${Math.random().toString(36).substring(2, 5).toUpperCase()}`;
    const saved = this._readJSON(APP_CONFIG.storageKeys.SQUAD_LEAGUES, DEFAULT_SQUAD_LEAGUES);
    const newLeague = {
      id: `squad-${Date.now()}`,
      name: clean,
      inviteCode: code,
      ownerName: supabaseEngine.currentUser?.displayName || 'You',
      members: [
        { userKey: 'rival-1', name: 'Nairobi Tactician', exactHits: 2, outcomeHits: 4, points: 10 },
        { userKey: 'rival-2', name: 'Mombasa Captain', exactHits: 1, outcomeHits: 4, points: 7 }
      ]
    };
    const next = [newLeague, ...saved];
    this._writeJSON(APP_CONFIG.storageKeys.SQUAD_LEAGUES, next);

    if (supabaseEngine.isCloudConnected && supabaseEngine.client) {
      supabaseEngine.client
        .from('prediction_leagues')
        .insert({ name: clean, invite_code: code, owner_name: newLeague.ownerName })
        .then(() => {})
        .catch(() => {});
    }

    return newLeague;
  }

  joinSquadLeagueByCode(rawCode) {
    const code = (rawCode || '').trim().toUpperCase();
    if (!code) throw new Error('Enter a valid invite code (e.g. KE2026 or EA254).');

    const saved = this._readJSON(APP_CONFIG.storageKeys.SQUAD_LEAGUES, DEFAULT_SQUAD_LEAGUES);
    const existing = saved.find((l) => l.inviteCode.toUpperCase() === code);
    if (existing) return existing;

    const joined = {
      id: `squad-join-${code}`,
      name: code === 'EA254' ? 'East Africa Derby Masters' : `Friend Squad (${code})`,
      inviteCode: code,
      ownerName: 'Squad Commissioner',
      members: [
        { userKey: 'fr-1', name: 'Kamau_254', exactHits: 4, outcomeHits: 5, points: 17 },
        { userKey: 'fr-2', name: 'Otieno_FC', exactHits: 3, outcomeHits: 5, points: 14 },
        { userKey: 'fr-3', name: 'Chebet_Run', exactHits: 2, outcomeHits: 5, points: 11 }
      ]
    };
    this._writeJSON(APP_CONFIG.storageKeys.SQUAD_LEAGUES, [joined, ...saved]);
    return joined;
  }

  getUserPredictions() {
    return this._readJSON(APP_CONFIG.storageKeys.PREDICTIONS, {});
  }

  saveMatchPrediction(matchId, homeScore, awayScore) {
    const h = Math.max(0, parseInt(homeScore, 10) || 0);
    const a = Math.max(0, parseInt(awayScore, 10) || 0);
    const preds = this.getUserPredictions();
    preds[matchId] = { home: h, away: a, savedAt: new Date().toISOString() };
    this._writeJSON(APP_CONFIG.storageKeys.PREDICTIONS, preds);

    if (supabaseEngine.isCloudConnected && supabaseEngine.client) {
      supabaseEngine.client
        .from('match_predictions')
        .upsert(
          { match_id: matchId, user_key: this.getVoterKey(), home_pred: h, away_pred: a },
          { onConflict: 'match_id,user_key' }
        )
        .then(() => {})
        .catch(() => {});
    }
    return preds[matchId];
  }

  getSportsCatalog() {
    return SPORTS_CATALOG;
  }

  getLeagues() {
    return LEAGUES;
  }

  getNewsFeed() {
    return NEWS_FEED;
  }
}

export const sportsApi = new SportsApiService();
