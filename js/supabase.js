// ============================================================================
// MONTE SPORTS — Supabase Auth, Profile Sync & Realtime Engine (js/supabase.js)
// Supports Cloud Supabase (Auth + Postgres + Realtime) + Instant Local/Tab Sync
// ============================================================================

import { APP_CONFIG, getSupabaseConfig, saveSupabaseConfig } from './config.js';

class SupabaseEngine {
  constructor() {
    this.client = null;
    this.isCloudConnected = false;
    this.currentUser = null;
    this.currentProfile = null;
    this.realtimeChannel = null;
    this.tabChannel = typeof BroadcastChannel !== 'undefined'
      ? new BroadcastChannel('monte_sports_realtime_v1')
      : null;
    this.eventHandlers = new Set();
    this.authHandlers = new Set();
  }

  async init() {
    // Attach instant cross-tab realtime listener (works offline & online!)
    if (this.tabChannel) {
      this.tabChannel.onmessage = (ev) => {
        if (ev?.data?.type) {
          this._emitRealtime(ev.data.type, ev.data.payload);
        }
      };
    }

    // Restore local member session if present
    const savedLocal = this._loadLocalUser();
    if (savedLocal) {
      this.currentUser = savedLocal;
      this.currentProfile = savedLocal;
    }

    const cfg = getSupabaseConfig();
    if (!cfg.isConfigured) {
      this._notifyAuth();
      return false;
    }

    try {
      // Load @supabase/supabase-js dynamically from ESM CDN when configured
      const mod = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
      if (mod?.createClient) {
        this.client = mod.createClient(cfg.url, cfg.anonKey, {
          auth: {
            persistSession: true,
            autoRefreshToken: true
          }
        });
        this.isCloudConnected = true;

        const { data } = await this.client.auth.getSession();
        if (data?.session?.user) {
          await this._hydrateCloudUser(data.session.user);
        }

        this.client.auth.onAuthStateChange(async (_event, session) => {
          if (session?.user) {
            await this._hydrateCloudUser(session.user);
          } else if (!this._loadLocalUser()) {
            this.currentUser = null;
            this.currentProfile = null;
            this._notifyAuth();
          }
        });

        this._subscribeCloudRealtime();
        this._notifyAuth();
        return true;
      }
    } catch (err) {
      console.warn('[Monte Sports] Running in Local/Offline Engine mode:', err?.message || err);
      this.isCloudConnected = false;
    }

    this._notifyAuth();
    return false;
  }

  async reconnectWithCredentials(url, anonKey) {
    saveSupabaseConfig(url, anonKey);
    if (this.realtimeChannel && this.client) {
      try {
        await this.client.removeChannel(this.realtimeChannel);
      } catch (_) {
        // ignore
      }
    }
    this.client = null;
    this.isCloudConnected = false;
    return this.init();
  }

  onRealtime(handler) {
    this.eventHandlers.add(handler);
    return () => this.eventHandlers.delete(handler);
  }

  onAuthChange(handler) {
    this.authHandlers.add(handler);
    return () => this.authHandlers.delete(handler);
  }

  _emitRealtime(type, payload) {
    this.eventHandlers.forEach((fn) => fn({ type, payload }));
  }

  _notifyAuth() {
    this.authHandlers.forEach((fn) => fn(this.currentUser, this.currentProfile));
  }

  // Broadcast across browser tabs AND Supabase Realtime broadcast channel
  async broadcastEvent(type, payload) {
    if (this.tabChannel) {
      try {
        this.tabChannel.postMessage({ type, payload });
      } catch (_) {
        // ignore
      }
    }
    if (this.isCloudConnected && this.realtimeChannel) {
      try {
        await this.realtimeChannel.send({
          type: 'broadcast',
          event: type,
          payload
        });
      } catch (_) {
        // ignore transient realtime errors
      }
    }
  }

  _subscribeCloudRealtime() {
    if (!this.client) return;

    this.realtimeChannel = this.client
      .channel('monte-live-hub')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'matches' },
        (payload) => this._emitRealtime('match_db_update', payload.new)
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'match_events' },
        (payload) => this._emitRealtime('match_event_insert', payload.new)
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'match_chat' },
        (payload) => this._emitRealtime('chat_message', payload.new)
      )
      .on('broadcast', { event: 'reporter_update' }, ({ payload }) => {
        this._emitRealtime('reporter_update', payload);
      })
      .on('broadcast', { event: 'chat_message' }, ({ payload }) => {
        this._emitRealtime('chat_message', payload);
      })
      .subscribe();
  }

  async _hydrateCloudUser(user) {
    this.currentUser = {
      id: user.id,
      email: user.email,
      displayName:
        user.user_metadata?.full_name ||
        user.user_metadata?.display_name ||
        user.email?.split('@')[0] ||
        'Monte Member',
      mode: 'supabase'
    };

    try {
      const { data: profile } = await this.client
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (profile) {
        this.currentProfile = profile;
        this.currentUser.role = profile.role || 'fan';
        this.currentUser.displayName = profile.display_name || this.currentUser.displayName;
      }
    } catch (_) {
      // profile table may not be migrated yet
    }

    this._notifyAuth();
  }

  // Sign In (Email + Password)
  async signInWithEmail(email, password, localPrefsToSync = null) {
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail || !password) {
      throw new Error('Please enter your email address and password.');
    }

    if (this.isCloudConnected && this.client) {
      const { data, error } = await this.client.auth.signInWithPassword({
        email: cleanEmail,
        password
      });
      if (error) throw error;
      if (data?.user) {
        await this._hydrateCloudUser(data.user);
        if (localPrefsToSync) {
          await this.syncPreferencesToCloud(localPrefsToSync);
        }
      }
      return this.currentUser;
    }

    // Graceful Local Member Mode when Supabase URL/Key aren't configured yet
    const displayName = cleanEmail.split('@')[0].replace(/[._-]+/g, ' ');
    const formattedName = displayName.replace(/\b\w/g, (c) => c.toUpperCase());
    const role = cleanEmail.includes('reporter') || cleanEmail.includes('admin') ? 'reporter' : 'fan';
    const localUser = {
      id: `local-${btoa(cleanEmail).replace(/=/g, '').slice(0, 12)}`,
      email: cleanEmail,
      displayName: formattedName,
      role,
      mode: 'local_member'
    };
    this._saveLocalUser(localUser);
    this.currentUser = localUser;
    this.currentProfile = localUser;
    this._notifyAuth();
    return localUser;
  }

  // Create Account (Email + Password + Favorite Sports & Teams Picker)
  async signUpWithEmail({ email, password, displayName, favoriteSports = [], favoriteTeams = [], localPrefs = null }) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanName = (displayName || '').trim() || cleanEmail.split('@')[0] || 'Sports Fan';

    if (!cleanEmail || !password || password.length < 6) {
      throw new Error('Please provide a valid email and a password of at least 6 characters.');
    }

    const mergedPrefs = {
      ...(localPrefs || {}),
      favoriteSports: Array.from(new Set([...(localPrefs?.favoriteSports || []), ...favoriteSports])),
      favoriteTeams: Array.from(new Set([...(localPrefs?.favoriteTeams || []), ...favoriteTeams]))
    };

    if (this.isCloudConnected && this.client) {
      const { data, error } = await this.client.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            display_name: cleanName,
            full_name: cleanName
          }
        }
      });
      if (error) throw error;

      if (data?.user) {
        await this._hydrateCloudUser(data.user);
        await this.syncPreferencesToCloud(mergedPrefs, cleanName);
      }
      return { user: this.currentUser, mergedPrefs };
    }

    // Local Member Signup fallback
    const role = cleanEmail.includes('reporter') || cleanEmail.includes('admin') ? 'reporter' : 'fan';
    const localUser = {
      id: `local-${btoa(cleanEmail).replace(/=/g, '').slice(0, 12)}`,
      email: cleanEmail,
      displayName: cleanName,
      role,
      mode: 'local_member'
    };
    this._saveLocalUser(localUser);
    this.currentUser = localUser;
    this.currentProfile = localUser;
    this._notifyAuth();
    return { user: localUser, mergedPrefs };
  }

  // Google OAuth Sign-In
  async signInWithGoogle() {
    if (this.isCloudConnected && this.client) {
      const redirectTo = window.location.origin + window.location.pathname;
      const { error } = await this.client.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo }
      });
      if (error) throw error;
      return { redirected: true };
    }

    // Instant one-tap Google Demo Member in Local Sandbox Mode
    const demoGoogleUser = {
      id: 'local-google-254',
      email: 'fan.kenya@gmail.com',
      displayName: 'Nairobi Sports Fan',
      role: 'fan',
      provider: 'google',
      mode: 'local_member'
    };
    this._saveLocalUser(demoGoogleUser);
    this.currentUser = demoGoogleUser;
    this.currentProfile = demoGoogleUser;
    this._notifyAuth();
    return { redirected: false, user: demoGoogleUser };
  }

  // Password Reset (Supabase Cloud + Graceful Local Mode)
  async resetPasswordForEmail(email) {
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      throw new Error('Please enter a valid email address to reset your password.');
    }

    if (this.isCloudConnected && this.client) {
      const redirectTo = window.location.origin + window.location.pathname;
      const { error } = await this.client.auth.resetPasswordForEmail(cleanEmail, { redirectTo });
      if (error) throw error;
      return { mode: 'supabase', email: cleanEmail };
    }

    return { mode: 'local', email: cleanEmail };
  }

  async signOut() {
    localStorage.removeItem(APP_CONFIG.storageKeys.AUTH_LOCAL);
    if (this.isCloudConnected && this.client) {
      try {
        await this.client.auth.signOut();
      } catch (_) {
        // ignore
      }
    }
    this.currentUser = null;
    this.currentProfile = null;
    this._notifyAuth();
  }

  // Sync Guest localStorage Starred Matches & Favorites into Supabase Profile
  async syncPreferencesToCloud(prefs, optionalName = '') {
    if (!this.isCloudConnected || !this.client || !this.currentUser?.id) return null;
    if (String(this.currentUser.id).startsWith('local-')) return null;

    try {
      const payload = {
        id: this.currentUser.id,
        email: this.currentUser.email,
        display_name: optionalName || this.currentUser.displayName || 'Monte Member',
        favorite_sports: prefs.favoriteSports || ['football', 'rugby'],
        favorite_teams: prefs.favoriteTeams || [],
        favorite_leagues: prefs.favoriteLeagues || ['fkf-pl', 'epl'],
        starred_matches: prefs.starredMatches || [],
        notification_prefs: prefs.notifications || { goals: true, kickoff: true, fulltime: true, kenyaNews: true },
        updated_at: new Date().toISOString()
      };

      const { data } = await this.client
        .from('profiles')
        .upsert(payload, { onConflict: 'id' })
        .select()
        .maybeSingle();

      if (data) this.currentProfile = data;
      return data;
    } catch (_) {
      return null;
    }
  }

  async pullCloudPreferences() {
    if (!this.currentProfile) return null;
    if (this.currentProfile.mode === 'local_member') return null;

    return {
      favoriteSports: this.currentProfile.favorite_sports || [],
      favoriteTeams: this.currentProfile.favorite_teams || [],
      favoriteLeagues: this.currentProfile.favorite_leagues || [],
      starredMatches: this.currentProfile.starred_matches || [],
      notifications: this.currentProfile.notification_prefs || null
    };
  }

  isAuthorizedReporter() {
    const role = this.currentUser?.role || this.currentProfile?.role;
    if (role === 'reporter' || role === 'admin') return true;
    return sessionStorage.getItem(APP_CONFIG.storageKeys.REPORTER_SESSION) === 'granted';
  }

  grantReporterSandboxSession(pin) {
    if (String(pin).trim() === APP_CONFIG.reporterSandboxPin) {
      sessionStorage.setItem(APP_CONFIG.storageKeys.REPORTER_SESSION, 'granted');
      return true;
    }
    return false;
  }

  _loadLocalUser() {
    try {
      const raw = localStorage.getItem(APP_CONFIG.storageKeys.AUTH_LOCAL);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  _saveLocalUser(user) {
    try {
      localStorage.setItem(APP_CONFIG.storageKeys.AUTH_LOCAL, JSON.stringify(user));
    } catch (_) {
      // ignore
    }
  }
}

export const supabaseEngine = new SupabaseEngine();
