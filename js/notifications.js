// ============================================================================
// MONTE SPORTS — In-App & Browser Push Notification Engine (js/notifications.js)
// Zero emojis — crisp text labels & clean Monte theme styling.
// ============================================================================

import { APP_CONFIG } from './config.js';

const DEFAULT_NOTIFICATIONS = [
  {
    id: 'notif-seed-1',
    type: 'goal',
    title: "GOAL: Gor Mahia 2 - 1 AFC Leopards (64')",
    body: 'Austine Odhiambo curls a top-corner finish at MIS Kasarani.',
    matchId: 'ms-fkf-001',
    timeLabel: '4m ago',
    read: false
  },
  {
    id: 'notif-seed-2',
    type: 'goal',
    title: "TRY: Kenya Shujaa 19 - 14 Fiji 7s (10')",
    body: 'Patrick Odongo sprints 80m down the touchline in the HSBC SVNS Cup Semi-Final.',
    matchId: 'ms-rugby-002',
    timeLabel: '11m ago',
    read: false
  },
  {
    id: 'notif-seed-3',
    type: 'kickoff',
    title: 'KICKOFF REMINDER: Kenya NSL (20:00)',
    body: 'Nairobi United vs Kibera Black Stars kicks off at Dandora Stadium tonight.',
    matchId: 'ms-nsl-009',
    timeLabel: '28m ago',
    read: true
  }
];

class NotificationService {
  constructor() {
    this.items = this._load();
    this.listeners = new Set();
  }

  _load() {
    try {
      const raw = localStorage.getItem(APP_CONFIG.storageKeys.NOTIFICATIONS);
      if (raw) {
        const parsed = JSON.parse(raw);
        // Strip any legacy cached notifications that contained old symbols
        if (Array.isArray(parsed)) {
          return parsed.map((item) => ({
            ...item,
            title: String(item.title || '').replace(/[^\x20-\x7E]/g, '').trim(),
            body: String(item.body || '').replace(/[^\x20-\x7E]/g, '').trim()
          }));
        }
      }
    } catch (_) {
      // fallback
    }
    return [...DEFAULT_NOTIFICATIONS];
  }

  _save() {
    try {
      localStorage.setItem(
        APP_CONFIG.storageKeys.NOTIFICATIONS,
        JSON.stringify(this.items.slice(0, 40))
      );
    } catch (_) {
      // ignore quota errors
    }
    this.listeners.forEach((cb) => cb(this.items));
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  getAll() {
    return this.items;
  }

  getUnreadCount() {
    return this.items.filter((n) => !n.read).length;
  }

  markAllRead() {
    this.items = this.items.map((n) => ({ ...n, read: true }));
    this._save();
  }

  markRead(id) {
    this.items = this.items.map((n) => (n.id === id ? { ...n, read: true } : n));
    this._save();
  }

  async requestBrowserPermission() {
    if (!('Notification' in window)) {
      this.showToast('Browser Push Unavailable', 'In-app live score alerts remain active.', 'info');
      return 'unsupported';
    }
    if (Notification.permission === 'granted') {
      this.showToast('Push Alerts Active', 'You will receive browser goal and kickoff alerts.', 'success');
      return 'granted';
    }
    try {
      const result = await Notification.requestPermission();
      if (result === 'granted') {
        this.showToast('Push Alerts Enabled', 'Live alerts enabled for your starred matches.', 'success');
      } else {
        this.showToast('In-App Alerts Active', 'Browser notifications declined; in-app alerts stay active.', 'info');
      }
      return result;
    } catch (_) {
      return 'default';
    }
  }

  pushMatchAlert({ type = 'goal', title, body, matchId = '', prefs = null, force = false }) {
    if (!force && prefs) {
      if (type === 'goal' && prefs.goals === false) return;
      if (type === 'kickoff' && prefs.kickoff === false) return;
      if (type === 'fulltime' && prefs.fulltime === false) return;
    }

    const entry = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      title,
      body,
      matchId,
      timeLabel: 'Just now',
      read: false
    };

    this.items = [entry, ...this.items].slice(0, 40);
    this._save();

    this.showToast(title, body, type === 'goal' ? 'live' : 'info', matchId);

    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, {
          body,
          icon: './assets/monte-logo.jpg',
          tag: matchId || entry.id
        });
      } catch (_) {
        // Ignore mobile WebView constructor restrictions
      }
    }
  }

  showToast(title, message = '', variant = 'info', matchId = '') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const colors = {
      live: 'border-rose-500/60 bg-[#080C12]/95 text-white',
      success: 'border-[#5BA4D9]/60 bg-[#080C12]/95 text-white',
      info: 'border-[#1D78C1]/60 bg-[#080C12]/95 text-white',
      warn: 'border-amber-500/60 bg-[#080C12]/95 text-white'
    };

    const dotColor = {
      live: 'bg-rose-500',
      success: 'bg-[#5BA4D9]',
      info: 'bg-[#1D78C1]',
      warn: 'bg-amber-400'
    };

    const el = document.createElement('div');
    el.className = `pointer-events-auto w-full max-w-sm rounded-2xl border px-4 py-3 shadow-2xl backdrop-blur-md transition-all duration-300 animate-enter ${colors[variant] || colors.info}`;
    if (matchId) {
      el.style.cursor = 'pointer';
      el.setAttribute('data-open-match', matchId);
    }

    el.innerHTML = `
      <div class="flex items-start gap-3">
        <span class="mt-1.5 h-2.5 w-2.5 rounded-full flex-shrink-0 ${dotColor[variant] || dotColor.info}"></span>
        <div class="flex-1 min-w-0">
          <p class="text-xs font-extrabold tracking-wide">${this._escape(title)}</p>
          ${message ? `<p class="text-xs text-slate-300 mt-0.5 line-clamp-2">${this._escape(message)}</p>` : ''}
        </div>
        <button type="button" class="text-slate-400 hover:text-white text-xs font-bold leading-none px-1" aria-label="Dismiss">X</button>
      </div>
    `;

    const closeBtn = el.querySelector('button');
    closeBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      el.remove();
    });

    container.prepend(el);
    setTimeout(() => {
      if (el.isConnected) {
        el.style.opacity = '0';
        el.style.transform = 'translateY(-6px)';
        setTimeout(() => el.remove(), 240);
      }
    }, 4800);
  }

  _escape(str = '') {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}

export const notifications = new NotificationService();
