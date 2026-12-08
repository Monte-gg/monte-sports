# MONTE SPORTS - All-Sports Live Hub (Kenya Spotlight & 14+ World Sports)

**MONTE SPORTS** is a mobile-first, 3D-elevated All-Sports Live Hub web application engineered for static deployment on **GitHub Pages** and native Android packaging via **Capacitor**.

---

## Key Capabilities

1. **Official MONTE Branding, Vector Icons & Dual Themes**
   - Uses the official **MONTE** ink-splash logo (`assets/monte-logo.jpg`) and its exact Obsidian Black (`#05070A`), Charcoal Ink (`#0D131C`), Cobalt Ink Blue (`#0C5DA5` / `#1D78C1`), and Ice Blue (`#5BA4D9`) color system.
   - Pure vector SVG iconography (`js/icons.js`) across all sports, actions, and navigation — zero emojis anywhere.
   - Prominent **Dark / Light Theme Toggle** in the top bar and profile drawer (`localStorage` key: `monte_sports_theme`) switching smoothly between **Monte Obsidian Dark** and **Monte Ice Light**.

2. **Guest-First Dashboard & 3D Split-Stage Auth**
   - Instant **Guest Mode** landing experience with `localStorage` persistence for starred matches, votes, predictions, and alert settings, synced automatically to Supabase upon sign-in.
   - Full **3D Split-Stage Auth Modal** supporting Supabase Email/Password, Google OAuth, interactive **Favorite Sports & Favorite Teams signup picker**, and **Continue as Guest**.

3. **14+ World Sports & Kenya Spotlight**
   - Horizontal sport strip + visual **14 Sports Directory**: Football, Rugby (15s & 7s), Basketball, Athletics, Tennis, Motorsport (F1, WRC, MotoGP), Cricket, Volleyball, Boxing & MMA, Swimming, Cycling, Table Tennis, American Football, and Esports.
   - Dedicated **Kenya & East Africa Priority Section**: **FKF Premier League**, **National Super League (NSL)**, **Kenya Shujaa (HSBC SVNS)**, **Kip Keino Classic**, **WRC Safari Rally Kenya**, **KVF Volleyball**, and **KUSA University / County Leagues** alongside EPL, UCL, NBA, ATP/WTA, F1, and ICC Cricket.

4. **6-Tab Match Center**
   - **Overview & Live Timeline**, **Stats**, **Lineups & Formations** (tactical pitch/court diagram), **Head-to-Head & Form**, **Matchday Info** (Google Maps link, KBC/Azam/SuperSport broadcasters, Match Tickets link), and **Fan Zone** (Win/Draw/Win poll, Man of the Match vote, and Realtime Match Banter chat).

5. **Leagues, Standings, Knockout Brackets, Profiles, Predictions & Reporter Console**
   - Live standings tables, knockout tournament brackets, fixtures, Top Scorers/Assists/Discipline leaderboards, Team and Player profile views, Free Squad Prediction Leagues, Sports News & Video Highlights, and a role-protected **1-Tap Match Reporter Console** (PIN `2540` in local sandbox mode or `reporter`/`admin` role in Supabase).

---

## Local Preview

```bash
node server.mjs
```

Open `http://localhost:8080` in your browser.
