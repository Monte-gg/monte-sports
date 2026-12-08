// ============================================================================
// MONTE SPORTS — Runtime & Environment Configuration (js/config.js)
// Ready for GitHub Pages static hosting & Capacitor Android builds.
// ============================================================================

const STORAGE_KEYS = {
  THEME: 'monte_sports_theme',
  PREFS: 'monte_sports_prefs_v1',
  AUTH_LOCAL: 'monte_sports_local_user_v1',
  CUSTOM_MATCHES: 'monte_sports_custom_matches_v1',
  MATCH_OVERRIDES: 'monte_sports_match_overrides_v1',
  VOTES: 'monte_sports_votes_v1',
  MOTM_VOTES: 'monte_sports_motm_v1',
  CHAT: 'monte_sports_chat_v1',
  PREDICTIONS: 'monte_sports_predictions_v1',
  SQUAD_LEAGUES: 'monte_sports_squad_leagues_v1',
  NOTIFICATIONS: 'monte_sports_notifications_v1',
  REPORTER_SESSION: 'monte_sports_reporter_session_v1',
  SUPABASE_CFG: 'monte_sports_supabase_cfg'
};

// Default Supabase project placeholders — users can either paste their project
// URL & Anon Key directly below OR configure them live via the App Settings drawer!
const DEFAULT_SUPABASE_URL = '';
const DEFAULT_SUPABASE_ANON_KEY = '';

export function getSupabaseConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SUPABASE_CFG);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.url && parsed?.anonKey) {
        return {
          url: parsed.url.trim(),
          anonKey: parsed.anonKey.trim(),
          isConfigured: true
        };
      }
    }
  } catch (_) {
    // Ignore malformed local storage
  }

  const isConfigured = Boolean(DEFAULT_SUPABASE_URL && DEFAULT_SUPABASE_ANON_KEY);
  return {
    url: DEFAULT_SUPABASE_URL,
    anonKey: DEFAULT_SUPABASE_ANON_KEY,
    isConfigured
  };
}

export function saveSupabaseConfig(url, anonKey) {
  if (!url || !anonKey) {
    localStorage.removeItem(STORAGE_KEYS.SUPABASE_CFG);
    return;
  }
  localStorage.setItem(
    STORAGE_KEYS.SUPABASE_CFG,
    JSON.stringify({ url: url.trim(), anonKey: anonKey.trim() })
  );
}

export const APP_CONFIG = {
  appName: 'MONTE SPORTS',
  tagline: 'All-Sports Live Hub • Kenya & World',
  version: '2.4.0',
  // Optional free public SportsDB lookup toggle (gracefully falls back to seed + Supabase)
  enablePublicSportsApi: false,
  publicSportsApiBase: 'https://www.thesportsdb.com/api/v1/json/3',
  // Demo Reporter Access Code for local/sandbox verification when Supabase role isn't set yet
  reporterSandboxPin: '2540',
  liveSimulationIntervalMs: 25000,
  storageKeys: STORAGE_KEYS
};
