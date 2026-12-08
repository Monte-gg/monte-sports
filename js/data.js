// ============================================================================
// MONTE SPORTS — Comprehensive 14+ World Sports & Kenya Spotlight Data Catalog
// Zero emojis — clean ISO region tags, SVG sport icons, and verified assets.
// ============================================================================

export function getOffsetDateISO(offsetDays = 0) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function formatMatchScore(match, side = 'home') {
  if (!match) return '0';
  const explicit = side === 'home' ? match.homeScoreDisplay : match.awayScoreDisplay;
  if (explicit && match.sport === 'athletics') {
    return String(explicit);
  }
  const val = side === 'home' ? match.homeScore : match.awayScore;
  if (match.sport === 'athletics' && typeof val === 'number') {
    const secs = val > 100 ? (val / 100).toFixed(2) : Number(val).toFixed(2);
    return `${secs}s`;
  }
  return String(val ?? 0);
}

export const STADIUM_PHOTOS = {
  heroMain: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1600&q=80',
  authStage: './assets/auth-stadium.jpg',
  football: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80',
  rugby: './assets/rugby-stadium.jpg',
  basketball: 'https://images.unsplash.com/photo-1504450758481-7338eba7524a?auto=format&fit=crop&w=1200&q=80',
  athletics: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80',
  tennis: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=1200&q=80',
  motorsport: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=80',
  cricket: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1200&q=80',
  volleyball: 'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&w=1200&q=80',
  combat: 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?auto=format&fit=crop&w=1200&q=80',
  swimming: 'https://images.unsplash.com/photo-1519315901367-f34ff9154487?auto=format&fit=crop&w=1200&q=80',
  cycling: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1200&q=80',
  table_tennis: 'https://images.unsplash.com/photo-1534158914592-062992fbe900?auto=format&fit=crop&w=1200&q=80',
  american_football: 'https://images.unsplash.com/photo-1566577739112-5180d4bf9390?auto=format&fit=crop&w=1200&q=80',
  esports: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80'
};

// 14 World Sports + All view
export const SPORTS_CATALOG = [
  { id: 'all', name: 'All Sports', short: 'All', code: 'ALL', scoreUnit: 'Score', hasDraws: true, photo: STADIUM_PHOTOS.heroMain, desc: 'Every live game across Kenya and the globe' },
  { id: 'football', name: 'Football', short: 'Football', code: 'FTB', scoreUnit: 'Goal', hasDraws: true, photo: STADIUM_PHOTOS.football, desc: 'FKF PL, NSL, EPL, UCL, La Liga and CAF' },
  { id: 'rugby', name: 'Rugby (15s & 7s)', short: 'Rugby', code: 'RUG', scoreUnit: 'Try/Pts', hasDraws: true, photo: STADIUM_PHOTOS.rugby, desc: 'Kenya Shujaa HSBC SVNS, Kenya Cup and Six Nations' },
  { id: 'basketball', name: 'Basketball', short: 'Basketball', code: 'BKB', scoreUnit: 'Points', hasDraws: false, photo: STADIUM_PHOTOS.basketball, desc: 'NBA, BAL Africa, KBF and KUSA University Hoops' },
  { id: 'athletics', name: 'Athletics', short: 'Athletics', code: 'ATH', scoreUnit: 'Time', hasDraws: false, photo: STADIUM_PHOTOS.athletics, desc: 'Kip Keino Classic, Diamond League and World Marathons' },
  { id: 'tennis', name: 'Tennis', short: 'Tennis', code: 'TEN', scoreUnit: 'Sets', hasDraws: false, photo: STADIUM_PHOTOS.tennis, desc: 'ATP, WTA, Grand Slams and Billie Jean King Cup' },
  { id: 'motorsport', name: 'Motorsport', short: 'Motorsport', code: 'MTR', scoreUnit: 'Pts/Pos', hasDraws: false, photo: STADIUM_PHOTOS.motorsport, desc: 'WRC Safari Rally Kenya, Formula 1 and MotoGP' },
  { id: 'cricket', name: 'Cricket', short: 'Cricket', code: 'CRC', scoreUnit: 'Runs', hasDraws: false, photo: STADIUM_PHOTOS.cricket, desc: 'ICC T20, IPL and East Africa T20 Trophy' },
  { id: 'volleyball', name: 'Volleyball', short: 'Volleyball', code: 'VLB', scoreUnit: 'Sets', hasDraws: false, photo: STADIUM_PHOTOS.volleyball, desc: 'KVF National League, Malkia Strikers and VNL' },
  { id: 'combat', name: 'Boxing & MMA', short: 'Boxing/MMA', code: 'MMA', scoreUnit: 'Rounds', hasDraws: true, photo: STADIUM_PHOTOS.combat, desc: 'UFC Fight Nights, Heavyweight Boxing and Nairobi Pro Boxing' },
  { id: 'swimming', name: 'Swimming', short: 'Swimming', code: 'SWM', scoreUnit: 'Points', hasDraws: false, photo: STADIUM_PHOTOS.swimming, desc: 'World Aquatics Championships and CANA Zone III' },
  { id: 'cycling', name: 'Cycling', short: 'Cycling', code: 'CYC', scoreUnit: 'Stage Pts', hasDraws: false, photo: STADIUM_PHOTOS.cycling, desc: 'UCI WorldTour, Tour de France and Migration Gravel Race' },
  { id: 'table_tennis', name: 'Table Tennis', short: 'Table Tennis', code: 'TTN', scoreUnit: 'Games', hasDraws: false, photo: STADIUM_PHOTOS.table_tennis, desc: 'WTT Champions, ITTF Africa Cup and KTTA Open' },
  { id: 'american_football', name: 'American Football', short: 'NFL', code: 'NFL', scoreUnit: 'TD/Pts', hasDraws: false, photo: STADIUM_PHOTOS.american_football, desc: 'NFL Regular Season, Playoffs and Kenya Flag Football' },
  { id: 'esports', name: 'Esports', short: 'Esports', code: 'ESP', scoreUnit: 'Maps', hasDraws: false, photo: STADIUM_PHOTOS.esports, desc: 'EA FC Kenya Pro Open, CS2 Majors and Valorant Champions' }
];

// Featured Kenyan & Global Competitions
export const LEAGUES = [
  {
    id: 'fkf-pl',
    name: 'FKF Premier League',
    shortName: 'FKF PL',
    sport: 'football',
    country: 'Kenya',
    regionCode: 'KE',
    isKenya: true,
    season: '2026/27',
    tierBadge: 'Kenya Top Flight',
    zones: { top: 1, topLabel: 'CAF Champions League', secondary: 2, secLabel: 'CAF Confederation Cup', relegationStart: 9, relLabel: 'Relegation / Playoff' },
    standings: [
      { pos: 1, teamId: 'gor-mahia', team: 'Gor Mahia FC', short: 'GOR', color: '#0C5DA5', p: 18, w: 12, d: 4, l: 2, gf: 31, ga: 11, gd: 20, pts: 40, form: ['W', 'W', 'D', 'W', 'W'] },
      { pos: 2, teamId: 'kenya-police', team: 'Kenya Police FC', short: 'POL', color: '#1D78C1', p: 18, w: 11, d: 4, l: 3, gf: 26, ga: 12, gd: 14, pts: 37, form: ['W', 'D', 'W', 'W', 'L'] },
      { pos: 3, teamId: 'tusker-fc', team: 'Tusker FC', short: 'TUS', color: '#475569', p: 18, w: 10, d: 5, l: 3, gf: 25, ga: 14, gd: 11, pts: 35, form: ['D', 'W', 'W', 'D', 'W'] },
      { pos: 4, teamId: 'afc-leopards', team: 'AFC Leopards', short: 'AFC', color: '#094A84', p: 18, w: 9, d: 5, l: 4, gf: 22, ga: 14, gd: 8, pts: 32, form: ['W', 'L', 'W', 'D', 'W'] },
      { pos: 5, teamId: 'bandari-fc', team: 'Bandari FC', short: 'BAN', color: '#0284C7', p: 18, w: 8, d: 6, l: 4, gf: 20, ga: 15, gd: 5, pts: 30, form: ['D', 'W', 'L', 'W', 'D'] },
      { pos: 6, teamId: 'kcb-fc', team: 'KCB FC', short: 'KCB', color: '#1E293B', p: 18, w: 8, d: 5, l: 5, gf: 21, ga: 17, gd: 4, pts: 29, form: ['L', 'W', 'D', 'W', 'D'] },
      { pos: 7, teamId: 'shabana-fc', team: 'Shabana FC', short: 'SHA', color: '#334155', p: 18, w: 7, d: 5, l: 6, gf: 19, ga: 18, gd: 1, pts: 26, form: ['W', 'W', 'L', 'D', 'W'] },
      { pos: 8, teamId: 'kakamega-hb', team: 'Kakamega Homeboyz', short: 'KKH', color: '#1E3A5F', p: 18, w: 6, d: 5, l: 7, gf: 17, ga: 19, gd: -2, pts: 23, form: ['L', 'D', 'W', 'L', 'D'] },
      { pos: 9, teamId: 'city-stars', team: 'Nairobi City Stars', short: 'NCS', color: '#0F172A', p: 18, w: 4, d: 5, l: 9, gf: 14, ga: 24, gd: -10, pts: 17, form: ['L', 'L', 'D', 'W', 'L'] },
      { pos: 10, teamId: 'talanta-fc', team: 'FC Talanta', short: 'TAL', color: '#3B4859', p: 18, w: 3, d: 4, l: 11, gf: 12, ga: 28, gd: -16, pts: 13, form: ['L', 'D', 'L', 'L', 'L'] }
    ],
    bracketTitle: 'Mozzart Bet FKF Cup - Knockout Stage',
    bracket: {
      quarterfinals: [
        { home: 'Gor Mahia FC', away: 'KCB FC', homeScore: 2, awayScore: 0, status: 'FT' },
        { home: 'Shabana FC', away: 'Bandari FC', homeScore: 1, awayScore: 0, status: 'FT' },
        { home: 'Kenya Police FC', away: 'Tusker FC', homeScore: 2, awayScore: 1, status: 'FT' },
        { home: 'AFC Leopards', away: 'Kakamega Homeboyz', homeScore: 3, awayScore: 1, status: 'FT' }
      ],
      semifinals: [
        { home: 'Gor Mahia FC', away: 'Shabana FC', homeScore: 2, awayScore: 1, status: 'FT' },
        { home: 'Kenya Police FC', away: 'AFC Leopards', homeScore: 1, awayScore: 2, status: 'FT' }
      ],
      final: { home: 'Gor Mahia FC', away: 'AFC Leopards', homeScore: null, awayScore: null, status: 'MIS Kasarani - Cup Final' }
    },
    scorers: [
      { rank: 1, playerId: 'austine-odhiambo', name: 'Austine Odhiambo', team: 'Gor Mahia FC', value: 12, extra: '18 apps' },
      { rank: 2, playerId: 'ryan-ogam', name: 'Ryan Ogam', team: 'Tusker FC', value: 11, extra: '17 apps' },
      { rank: 3, playerId: 'benson-omalla', name: 'Benson Omalla', team: 'Gor Mahia FC', value: 10, extra: '16 apps' },
      { rank: 4, playerId: 'sydney-lokale', name: 'Sydney Lokale', team: 'AFC Leopards', value: 9, extra: '18 apps' },
      { rank: 5, playerId: 'brian-michira', name: 'Brian Michira', team: 'Shabana FC', value: 8, extra: '18 apps' }
    ],
    assists: [
      { rank: 1, playerId: 'austine-odhiambo', name: 'Austine Odhiambo', team: 'Gor Mahia FC', value: 8, extra: 'Playmaker' },
      { rank: 2, playerId: 'kenneth-muguna', name: 'Kenneth Muguna', team: 'Kenya Police FC', value: 7, extra: 'Midfielder' },
      { rank: 3, playerId: 'clifton-miheso', name: 'Clifton Miheso', team: 'AFC Leopards', value: 6, extra: 'Winger' },
      { rank: 4, playerId: 'shaphan-oyugi', name: 'Shaphan Oyugi', team: 'Tusker FC', value: 6, extra: 'Midfielder' }
    ],
    discipline: [
      { rank: 1, playerId: 'musa-mohammed', name: 'Musa Mohammed', team: 'Kenya Police FC', value: '6 YC / 0 RC', extra: 'Defender' },
      { rank: 2, playerId: 'kennedy-onyango', name: 'Kennedy Onyango', team: 'AFC Leopards', value: '5 YC / 1 RC', extra: 'Centre-Back' },
      { rank: 3, playerId: 'ernest-wendo', name: 'Ernest Wendo', team: 'Gor Mahia FC', value: '5 YC / 0 RC', extra: 'DM' }
    ]
  },
  {
    id: 'nsl-ke',
    name: 'National Super League (NSL)',
    shortName: 'Kenya NSL',
    sport: 'football',
    country: 'Kenya',
    regionCode: 'KE',
    isKenya: true,
    season: '2026/27',
    tierBadge: 'FKF Division 2',
    zones: { top: 2, topLabel: 'Automatic FKF-PL Promotion', secondary: 3, secLabel: 'Promotion Playoff', relegationStart: 7, relLabel: 'Division One Drop' },
    standings: [
      { pos: 1, teamId: 'nairobi-utd', team: 'Nairobi United', short: 'NBU', color: '#0C5DA5', p: 17, w: 12, d: 3, l: 2, gf: 29, ga: 11, gd: 18, pts: 39, form: ['W', 'W', 'W', 'D', 'W'] },
      { pos: 2, teamId: 'naivas-fc', team: 'Naivas FC', short: 'NAI', color: '#1D78C1', p: 17, w: 10, d: 5, l: 2, gf: 25, ga: 12, gd: 13, pts: 35, form: ['W', 'D', 'W', 'W', 'D'] },
      { pos: 3, teamId: 'kibera-bs', team: 'Kibera Black Stars', short: 'KBS', color: '#0F172A', p: 17, w: 9, d: 5, l: 3, gf: 22, ga: 13, gd: 9, pts: 32, form: ['W', 'W', 'L', 'D', 'W'] },
      { pos: 4, teamId: 'fortune-sacco', team: 'Fortune Sacco', short: 'FSC', color: '#1E3A5F', p: 17, w: 8, d: 5, l: 4, gf: 19, ga: 14, gd: 5, pts: 29, form: ['D', 'W', 'L', 'W', 'D'] },
      { pos: 5, teamId: 'kisumu-allstars', team: 'Kisumu Allstars', short: 'KSM', color: '#0284C7', p: 17, w: 7, d: 4, l: 6, gf: 18, ga: 16, gd: 2, pts: 25, form: ['W', 'L', 'W', 'D', 'L'] },
      { pos: 6, teamId: 'darajani-gogo', team: 'Darajani Gogo FC', short: 'GOG', color: '#334155', p: 17, w: 6, d: 5, l: 6, gf: 16, ga: 17, gd: -1, pts: 23, form: ['D', 'D', 'W', 'L', 'W'] },
      { pos: 7, teamId: 'mombasa-elite', team: 'Mombasa Elite', short: 'MBE', color: '#475569', p: 17, w: 3, d: 4, l: 10, gf: 11, ga: 26, gd: -15, pts: 13, form: ['L', 'L', 'D', 'L', 'L'] }
    ],
    bracketTitle: 'NSL Promotion Playoff Ladder',
    bracket: {
      quarterfinals: [
        { home: 'Kibera Black Stars', away: 'Darajani Gogo FC', homeScore: 2, awayScore: 1, status: 'Leg 1' },
        { home: 'Fortune Sacco', away: 'Kisumu Allstars', homeScore: 1, awayScore: 1, status: 'Leg 1' }
      ],
      semifinals: [
        { home: 'Kibera Black Stars', away: 'Fortune Sacco', homeScore: null, awayScore: null, status: 'NSL Final Qualifier' }
      ],
      final: { home: 'NSL 3rd Place', away: 'FKF-PL 16th Place', homeScore: null, awayScore: null, status: 'Dandora Stadium' }
    },
    scorers: [
      { rank: 1, playerId: 'isaac-omondi', name: 'Isaac Omondi', team: 'Nairobi United', value: 11, extra: '17 apps' },
      { rank: 2, playerId: 'kelvin-luganji', name: 'Kelvin Luganji', team: 'Naivas FC', value: 9, extra: '16 apps' },
      { rank: 3, playerId: 'felix-ouma', name: 'Felix Ouma', team: 'Kibera Black Stars', value: 8, extra: '17 apps' }
    ],
    assists: [
      { rank: 1, playerId: 'enock-machaka', name: 'Enock Machaka', team: 'Nairobi United', value: 7, extra: 'Winger' },
      { rank: 2, playerId: 'felix-ouma', name: 'Felix Ouma', team: 'Kibera Black Stars', value: 5, extra: 'Attacking Mid' }
    ],
    discipline: [
      { rank: 1, playerId: 'david-otieno', name: 'David Otieno', team: 'Kisumu Allstars', value: '5 YC / 0 RC', extra: 'Centre-Back' }
    ]
  },
  {
    id: 'hsbc-svns',
    name: 'HSBC SVNS Series (Kenya Shujaa)',
    shortName: 'HSBC SVNS',
    sport: 'rugby',
    country: 'Kenya / World',
    regionCode: 'KE',
    isKenya: true,
    season: '2026/27',
    tierBadge: 'World Rugby Sevens',
    zones: { top: 4, topLabel: 'Grand Final Championship Top 4', secondary: 8, secLabel: 'Core Series Safe', relegationStart: 9, relLabel: 'Playoff Zone' },
    standings: [
      { pos: 1, teamId: 'fiji-7s', team: 'Fiji 7s', short: 'FIJ', color: '#0F172A', p: 4, w: 18, d: 0, l: 4, gf: 482, ga: 295, gd: 187, pts: 72, form: ['W', 'W', 'W', 'L', 'W'] },
      { pos: 2, teamId: 'argentina-7s', team: 'Argentina 7s', short: 'ARG', color: '#1D78C1', p: 4, w: 17, d: 0, l: 5, gf: 465, ga: 304, gd: 161, pts: 68, form: ['W', 'W', 'L', 'W', 'W'] },
      { pos: 3, teamId: 'kenya-shujaa', team: 'Kenya Shujaa 7s', short: 'KEN', color: '#0C5DA5', p: 4, w: 15, d: 0, l: 7, gf: 418, ga: 332, gd: 86, pts: 60, form: ['W', 'W', 'W', 'L', 'W'] },
      { pos: 4, teamId: 'sa-blitzboks', team: 'South Africa 7s', short: 'RSA', color: '#1E293B', p: 4, w: 14, d: 0, l: 8, gf: 405, ga: 340, gd: 65, pts: 58, form: ['L', 'W', 'W', 'W', 'L'] },
      { pos: 5, teamId: 'france-7s', team: 'France 7s', short: 'FRA', color: '#094A84', p: 4, w: 13, d: 0, l: 9, gf: 388, ga: 356, gd: 32, pts: 52, form: ['W', 'L', 'W', 'W', 'L'] },
      { pos: 6, teamId: 'nz-7s', team: 'New Zealand 7s', short: 'NZL', color: '#111827', p: 4, w: 12, d: 0, l: 10, gf: 390, ga: 360, gd: 30, pts: 48, form: ['W', 'L', 'L', 'W', 'W'] }
    ],
    bracketTitle: 'HSBC SVNS Cup Knockout',
    bracket: {
      quarterfinals: [
        { home: 'Kenya Shujaa 7s', away: 'New Zealand 7s', homeScore: 21, awayScore: 14, status: 'FT' },
        { home: 'Fiji 7s', away: 'France 7s', homeScore: 24, awayScore: 17, status: 'FT' },
        { home: 'Argentina 7s', away: 'Australia 7s', homeScore: 26, awayScore: 12, status: 'FT' },
        { home: 'South Africa 7s', away: 'Spain 7s', homeScore: 19, awayScore: 14, status: 'FT' }
      ],
      semifinals: [
        { home: 'Kenya Shujaa 7s', away: 'Fiji 7s', homeScore: 19, awayScore: 14, status: 'LIVE 2nd Half' },
        { home: 'Argentina 7s', away: 'South Africa 7s', homeScore: null, awayScore: null, status: '18:40 EAT' }
      ],
      final: { home: 'Winner SF 1', away: 'Winner SF 2', homeScore: null, awayScore: null, status: 'Cup Gold Final' }
    },
    scorers: [
      { rank: 1, playerId: 'patrick-odongo', name: 'Patrick Odongo', team: 'Kenya Shujaa 7s', value: 24, extra: 'Tries' },
      { rank: 2, playerId: 'marcos-moneta', name: 'Marcos Moneta', team: 'Argentina 7s', value: 22, extra: 'Tries' },
      { rank: 3, playerId: 'kevin-wekesa', name: 'Kevin Wekesa', team: 'Kenya Shujaa 7s', value: 16, extra: 'Tries' }
    ],
    assists: [
      { rank: 1, playerId: 'samuel-asati', name: 'Samuel Asati', team: 'Kenya Shujaa 7s', value: 19, extra: 'Try Assists' },
      { rank: 2, playerId: 'george-ooro', name: 'George Ooro Angeyo', team: 'Kenya Shujaa 7s', value: 14, extra: 'Offloads' }
    ],
    discipline: [
      { rank: 1, playerId: 'kevin-wekesa', name: 'Kevin Wekesa', team: 'Kenya Shujaa 7s', value: '2 Sin Bins', extra: 'Forward' }
    ]
  },
  {
    id: 'kvf-ke',
    name: 'KVF National Volleyball League',
    shortName: 'KVF League',
    sport: 'volleyball',
    country: 'Kenya',
    regionCode: 'KE',
    isKenya: true,
    season: '2026/27',
    tierBadge: 'Kenya Volleyball Federation',
    zones: { top: 4, topLabel: 'National Playoff Semi-Finals', secondary: 4, secLabel: 'CAVB Club Championship', relegationStart: 6, relLabel: 'Eliminated' },
    standings: [
      { pos: 1, teamId: 'kenya-pipeline', team: 'Kenya Pipeline VC', short: 'KPC', color: '#0C5DA5', p: 10, w: 9, d: 0, l: 1, gf: 28, ga: 6, gd: 22, pts: 27, form: ['W', 'W', 'W', 'W', 'L'] },
      { pos: 2, teamId: 'kcb-volleyball', team: 'KCB Women VC', short: 'KCB', color: '#1D78C1', p: 10, w: 9, d: 0, l: 1, gf: 27, ga: 7, gd: 20, pts: 26, form: ['W', 'W', 'W', 'W', 'W'] },
      { pos: 3, teamId: 'kenya-prisons', team: 'Kenya Prisons VC', short: 'PRI', color: '#1E293B', p: 10, w: 7, d: 0, l: 3, gf: 23, ga: 12, gd: 11, pts: 21, form: ['W', 'L', 'W', 'W', 'L'] },
      { pos: 4, teamId: 'dci-volleyball', team: 'DCI Volleyball', short: 'DCI', color: '#094A84', p: 10, w: 6, d: 0, l: 4, gf: 20, ga: 15, gd: 5, pts: 18, form: ['W', 'W', 'L', 'W', 'L'] },
      { pos: 5, teamId: 'kdf-volleyball', team: 'KDF Volleyball', short: 'KDF', color: '#334155', p: 10, w: 4, d: 0, l: 6, gf: 14, ga: 21, gd: -7, pts: 12, form: ['L', 'W', 'L', 'L', 'W'] }
    ],
    bracketTitle: 'KVF Kasarani Indoor Arena - Championship Playoffs',
    bracket: {
      quarterfinals: [],
      semifinals: [
        { home: 'Kenya Pipeline VC', away: 'DCI Volleyball', homeScore: 3, awayScore: 1, status: 'Sets FT' },
        { home: 'KCB Women VC', away: 'Kenya Prisons VC', homeScore: 3, awayScore: 2, status: 'Sets FT' }
      ],
      final: { home: 'Kenya Pipeline VC', away: 'KCB Women VC', homeScore: 2, awayScore: 1, status: 'LIVE Set 4' }
    },
    scorers: [
      { rank: 1, playerId: 'pamela-adhis', name: 'Pamela Adhiambo', team: 'Kenya Pipeline VC', value: 184, extra: 'Spikes/Pts' },
      { rank: 2, playerId: 'juliana-namutira', name: 'Juliana Namutira', team: 'KCB Women VC', value: 172, extra: 'Outside Hitter' }
    ],
    assists: [
      { rank: 1, playerId: 'emmily-chemtai', name: 'Emmily Chemtai', team: 'KCB Women VC', value: 248, extra: 'Running Sets' }
    ],
    discipline: []
  },
  {
    id: 'kusa-county',
    name: 'KUSA University & County Leagues',
    shortName: 'KUSA / County',
    sport: 'basketball',
    country: 'Kenya',
    regionCode: 'KE',
    isKenya: true,
    season: '2026/27',
    tierBadge: 'Campus & Grassroots Kenya',
    zones: { top: 4, topLabel: 'National Varsity Final Four', secondary: 4, secLabel: 'Playoffs', relegationStart: 6, relLabel: 'Conference' },
    standings: [
      { pos: 1, teamId: 'uon-terror', team: 'UoN Terror', short: 'UON', color: '#0C5DA5', p: 12, w: 11, d: 0, l: 1, gf: 912, ga: 745, gd: 167, pts: 23, form: ['W', 'W', 'W', 'W', 'W'] },
      { pos: 2, teamId: 'strathmore-blades', team: 'Strathmore Blades', short: 'STR', color: '#1E293B', p: 12, w: 10, d: 0, l: 2, gf: 884, ga: 760, gd: 124, pts: 22, form: ['W', 'W', 'L', 'W', 'W'] },
      { pos: 3, teamId: 'usiu-tigers', team: 'USIU-A Tigers', short: 'USI', color: '#1D78C1', p: 12, w: 8, d: 0, l: 4, gf: 840, ga: 798, gd: 42, pts: 20, form: ['W', 'L', 'W', 'W', 'L'] },
      { pos: 4, teamId: 'zetech-sparks', team: 'Zetech Titans', short: 'ZET', color: '#0284C7', p: 12, w: 7, d: 0, l: 5, gf: 806, ga: 790, gd: 16, pts: 19, form: ['L', 'W', 'W', 'L', 'W'] },
      { pos: 5, teamId: 'ku-pirates', team: 'KU Pirates', short: 'KUP', color: '#334155', p: 12, w: 5, d: 0, l: 7, gf: 760, ga: 810, gd: -50, pts: 17, form: ['L', 'W', 'L', 'L', 'W'] }
    ],
    bracketTitle: 'KUSA National Varsity Final Four',
    bracket: {
      quarterfinals: [],
      semifinals: [
        { home: 'UoN Terror', away: 'Zetech Titans', homeScore: 78, awayScore: 66, status: 'FT' },
        { home: 'Strathmore Blades', away: 'USIU-A Tigers', homeScore: 74, awayScore: 71, status: 'FT' }
      ],
      final: { home: 'UoN Terror', away: 'Strathmore Blades', homeScore: null, awayScore: null, status: 'Nyayo Gymnasium' }
    },
    scorers: [
      { rank: 1, playerId: 'eugene-adera', name: 'Eugene Adera', team: 'UoN Terror', value: '21.4 PPG', extra: 'Point Guard' },
      { rank: 2, playerId: 'garang-diing', name: 'Garang Diing', team: 'Strathmore Blades', value: '19.8 PPG', extra: 'Forward' }
    ],
    assists: [
      { rank: 1, playerId: 'eugene-adera', name: 'Eugene Adera', team: 'UoN Terror', value: '7.6 APG', extra: '12 games' }
    ],
    discipline: []
  },
  {
    id: 'epl',
    name: 'English Premier League',
    shortName: 'Premier League',
    sport: 'football',
    country: 'England',
    regionCode: 'ENG',
    isKenya: false,
    season: '2026/27',
    tierBadge: 'Global Top Flight',
    zones: { top: 4, topLabel: 'UEFA Champions League', secondary: 6, secLabel: 'UEFA Europa League', relegationStart: 9, relLabel: 'Relegation Zone' },
    standings: [
      { pos: 1, teamId: 'arsenal', team: 'Arsenal', short: 'ARS', color: '#0C5DA5', p: 16, w: 12, d: 3, l: 1, gf: 36, ga: 12, gd: 24, pts: 39, form: ['W', 'W', 'W', 'D', 'W'] },
      { pos: 2, teamId: 'liverpool', team: 'Liverpool', short: 'LIV', color: '#1E293B', p: 16, w: 11, d: 4, l: 1, gf: 34, ga: 13, gd: 21, pts: 37, form: ['W', 'D', 'W', 'W', 'W'] },
      { pos: 3, teamId: 'man-city', team: 'Manchester City', short: 'MCI', color: '#1D78C1', p: 16, w: 11, d: 2, l: 3, gf: 35, ga: 17, gd: 18, pts: 35, form: ['W', 'L', 'W', 'W', 'W'] },
      { pos: 4, teamId: 'chelsea', team: 'Chelsea', short: 'CHE', color: '#094A84', p: 16, w: 9, d: 4, l: 3, gf: 31, ga: 19, gd: 12, pts: 31, form: ['W', 'W', 'D', 'L', 'W'] },
      { pos: 5, teamId: 'aston-villa', team: 'Aston Villa', short: 'AVL', color: '#334155', p: 16, w: 8, d: 4, l: 4, gf: 25, ga: 20, gd: 5, pts: 28, form: ['D', 'W', 'L', 'W', 'D'] },
      { pos: 6, teamId: 'newcastle', team: 'Newcastle United', short: 'NEW', color: '#0F172A', p: 16, w: 7, d: 5, l: 4, gf: 24, ga: 18, gd: 6, pts: 26, form: ['W', 'D', 'W', 'L', 'D'] },
      { pos: 7, teamId: 'tottenham', team: 'Tottenham Hotspur', short: 'TOT', color: '#1E3A5F', p: 16, w: 7, d: 3, l: 6, gf: 30, ga: 22, gd: 8, pts: 24, form: ['L', 'W', 'L', 'W', 'W'] },
      { pos: 8, teamId: 'man-utd', team: 'Manchester United', short: 'MUN', color: '#475569', p: 16, w: 6, d: 5, l: 5, gf: 21, ga: 19, gd: 2, pts: 23, form: ['D', 'W', 'D', 'L', 'W'] }
    ],
    bracketTitle: 'EFL League Cup - Semi-Final Draw',
    bracket: {
      quarterfinals: [
        { home: 'Arsenal', away: 'Crystal Palace', homeScore: 3, awayScore: 1, status: 'FT' },
        { home: 'Liverpool', away: 'Southampton', homeScore: 2, awayScore: 1, status: 'FT' },
        { home: 'Newcastle United', away: 'Brentford', homeScore: 3, awayScore: 1, status: 'FT' },
        { home: 'Chelsea', away: 'Tottenham Hotspur', homeScore: 2, awayScore: 1, status: 'FT' }
      ],
      semifinals: [
        { home: 'Arsenal', away: 'Newcastle United', homeScore: 2, awayScore: 0, status: '1st Leg' },
        { home: 'Liverpool', away: 'Chelsea', homeScore: 1, awayScore: 1, status: '1st Leg' }
      ],
      final: { home: 'Winner SF 1', away: 'Winner SF 2', homeScore: null, awayScore: null, status: 'Wembley Stadium' }
    },
    scorers: [
      { rank: 1, playerId: 'erling-haaland', name: 'Erling Haaland', team: 'Manchester City', value: 15, extra: '16 apps' },
      { rank: 2, playerId: 'mohamed-salah', name: 'Mohamed Salah', team: 'Liverpool', value: 14, extra: '16 apps' },
      { rank: 3, playerId: 'bukayo-saka', name: 'Bukayo Saka', team: 'Arsenal', value: 11, extra: '16 apps' },
      { rank: 4, playerId: 'cole-palmer', name: 'Cole Palmer', team: 'Chelsea', value: 11, extra: '16 apps' }
    ],
    assists: [
      { rank: 1, playerId: 'bukayo-saka', name: 'Bukayo Saka', team: 'Arsenal', value: 10, extra: 'Right Wing' },
      { rank: 2, playerId: 'mohamed-salah', name: 'Mohamed Salah', team: 'Liverpool', value: 9, extra: 'Right Wing' },
      { rank: 3, playerId: 'martin-odegaard', name: 'Martin Odegaard', team: 'Arsenal', value: 7, extra: 'Captain' }
    ],
    discipline: [
      { rank: 1, playerId: 'bruno-guimaraes', name: 'Bruno Guimaraes', team: 'Newcastle United', value: '6 YC / 0 RC', extra: 'Midfielder' }
    ]
  },
  {
    id: 'ucl',
    name: 'UEFA Champions League',
    shortName: 'UCL',
    sport: 'football',
    country: 'Europe',
    regionCode: 'EUR',
    isKenya: false,
    season: '2026/27',
    tierBadge: 'European Elite',
    zones: { top: 4, topLabel: 'Direct Round of 16 Seed', secondary: 6, secLabel: 'Knockout Play-Offs', relegationStart: 8, relLabel: 'Eliminated' },
    standings: [
      { pos: 1, teamId: 'liverpool', team: 'Liverpool', short: 'LIV', color: '#0C5DA5', p: 6, w: 6, d: 0, l: 0, gf: 15, ga: 2, gd: 13, pts: 18, form: ['W', 'W', 'W', 'W', 'W'] },
      { pos: 2, teamId: 'barcelona', team: 'FC Barcelona', short: 'BAR', color: '#1D78C1', p: 6, w: 5, d: 0, l: 1, gf: 21, ga: 7, gd: 14, pts: 15, form: ['W', 'W', 'W', 'W', 'W'] },
      { pos: 3, teamId: 'arsenal', team: 'Arsenal', short: 'ARS', color: '#094A84', p: 6, w: 4, d: 1, l: 1, gf: 11, ga: 2, gd: 9, pts: 13, form: ['W', 'D', 'W', 'L', 'W'] },
      { pos: 4, teamId: 'inter-milan', team: 'Inter Milan', short: 'INT', color: '#1E3A5F', p: 6, w: 4, d: 1, l: 1, gf: 7, ga: 1, gd: 6, pts: 13, form: ['W', 'W', 'W', 'W', 'L'] },
      { pos: 5, teamId: 'bayern', team: 'Bayern Munich', short: 'BAY', color: '#1E293B', p: 6, w: 4, d: 0, l: 2, gf: 17, ga: 8, gd: 9, pts: 12, form: ['L', 'W', 'W', 'W', 'W'] },
      { pos: 6, teamId: 'real-madrid', team: 'Real Madrid', short: 'RMA', color: '#334155', p: 6, w: 3, d: 1, l: 2, gf: 13, ga: 9, gd: 4, pts: 10, form: ['W', 'L', 'L', 'W', 'D'] }
    ],
    bracketTitle: 'UEFA Champions League - Knockout Bracket',
    bracket: {
      quarterfinals: [
        { home: 'Real Madrid', away: 'Bayern Munich', homeScore: 2, awayScore: 1, status: 'Agg' },
        { home: 'Arsenal', away: 'Inter Milan', homeScore: 3, awayScore: 2, status: 'Agg' },
        { home: 'Liverpool', away: 'PSG', homeScore: 4, awayScore: 2, status: 'Agg' },
        { home: 'FC Barcelona', away: 'Borussia Dortmund', homeScore: 3, awayScore: 1, status: 'Agg' }
      ],
      semifinals: [
        { home: 'Real Madrid', away: 'Arsenal', homeScore: null, awayScore: null, status: 'Semi-Final 1' },
        { home: 'Liverpool', away: 'FC Barcelona', homeScore: null, awayScore: null, status: 'Semi-Final 2' }
      ],
      final: { home: 'Winner SF 1', away: 'Winner SF 2', homeScore: null, awayScore: null, status: 'Championship Final' }
    },
    scorers: [
      { rank: 1, playerId: 'robert-lewandowski', name: 'Robert Lewandowski', team: 'FC Barcelona', value: 7, extra: '6 apps' },
      { rank: 2, playerId: 'kylian-mbappe', name: 'Kylian Mbappe', team: 'Real Madrid', value: 6, extra: '6 apps' },
      { rank: 3, playerId: 'vinicius-jr', name: 'Vinicius Junior', team: 'Real Madrid', value: 5, extra: '6 apps' }
    ],
    assists: [
      { rank: 1, playerId: 'lamine-yamal', name: 'Lamine Yamal', team: 'FC Barcelona', value: 5, extra: 'Winger' }
    ],
    discipline: []
  },
  {
    id: 'nba',
    name: 'NBA Regular Season & Cup',
    shortName: 'NBA',
    sport: 'basketball',
    country: 'USA',
    regionCode: 'USA',
    isKenya: false,
    season: '2026/27',
    tierBadge: 'Global Basketball',
    zones: { top: 4, topLabel: 'Home-Court Playoff Seed', secondary: 6, secLabel: 'Play-In Tournament', relegationStart: 8, relLabel: 'Lottery' },
    standings: [
      { pos: 1, teamId: 'celtics', team: 'Boston Celtics', short: 'BOS', color: '#0C5DA5', p: 24, w: 19, d: 0, l: 5, gf: 2880, ga: 2630, gd: 250, pts: 19, form: ['W', 'W', 'W', 'L', 'W'] },
      { pos: 2, teamId: 'thunder', team: 'OKC Thunder', short: 'OKC', color: '#1D78C1', p: 24, w: 18, d: 0, l: 6, gf: 2810, ga: 2545, gd: 265, pts: 18, form: ['W', 'W', 'W', 'W', 'L'] },
      { pos: 3, teamId: 'lakers', team: 'LA Lakers', short: 'LAL', color: '#1E293B', p: 24, w: 15, d: 0, l: 9, gf: 2765, ga: 2710, gd: 55, pts: 15, form: ['W', 'L', 'W', 'W', 'L'] },
      { pos: 4, teamId: 'warriors', team: 'Golden State Warriors', short: 'GSW', color: '#094A84', p: 24, w: 14, d: 0, l: 10, gf: 2740, ga: 2690, gd: 50, pts: 14, form: ['L', 'W', 'W', 'L', 'W'] },
      { pos: 5, teamId: 'nuggets', team: 'Denver Nuggets', short: 'DEN', color: '#334155', p: 24, w: 14, d: 0, l: 10, gf: 2790, ga: 2735, gd: 55, pts: 14, form: ['W', 'W', 'L', 'W', 'L'] }
    ],
    bracketTitle: 'NBA Cup - Knockout Rounds',
    bracket: {
      quarterfinals: [
        { home: 'Boston Celtics', away: 'Milwaukee Bucks', homeScore: 118, awayScore: 111, status: 'FT' },
        { home: 'OKC Thunder', away: 'Dallas Mavericks', homeScore: 114, awayScore: 104, status: 'FT' }
      ],
      semifinals: [
        { home: 'Boston Celtics', away: 'LA Lakers', homeScore: 98, awayScore: 101, status: 'LIVE Q4' },
        { home: 'OKC Thunder', away: 'Golden State Warriors', homeScore: null, awayScore: null, status: 'Las Vegas' }
      ],
      final: { home: 'East/West Winner 1', away: 'West Winner 2', homeScore: null, awayScore: null, status: 'T-Mobile Arena' }
    },
    scorers: [
      { rank: 1, playerId: 'nikola-jokic', name: 'Nikola Jokic', team: 'Denver Nuggets', value: '30.4 PPG', extra: '12.8 RPG' },
      { rank: 2, playerId: 'shai-ga', name: 'Shai Gilgeous-Alexander', team: 'OKC Thunder', value: '29.8 PPG', extra: '6.3 APG' },
      { rank: 3, playerId: 'jayson-tatum', name: 'Jayson Tatum', team: 'Boston Celtics', value: '28.5 PPG', extra: '8.6 RPG' },
      { rank: 4, playerId: 'lebron-james', name: 'LeBron James', team: 'LA Lakers', value: '24.2 PPG', extra: '9.1 APG' }
    ],
    assists: [
      { rank: 1, playerId: 'nikola-jokic', name: 'Nikola Jokic', team: 'Denver Nuggets', value: '10.2 APG', extra: 'Center' },
      { rank: 2, playerId: 'lebron-james', name: 'LeBron James', team: 'LA Lakers', value: '9.1 APG', extra: 'Forward' }
    ],
    discipline: []
  },
  {
    id: 'wrc-safari',
    name: 'WRC Safari Rally Kenya & F1 World',
    shortName: 'WRC / F1',
    sport: 'motorsport',
    country: 'Kenya / Global',
    regionCode: 'KE',
    isKenya: true,
    season: '2026',
    tierBadge: 'FIA World Championship',
    zones: { top: 3, topLabel: 'Podium Finish', secondary: 5, secLabel: 'Championship Points', relegationStart: 9, relLabel: 'Out of Points' },
    standings: [
      { pos: 1, teamId: 'toyota-gazoo', team: 'Kalle Rovanpera (Toyota GR)', short: 'ROV', color: '#0C5DA5', p: 18, w: 9, d: 0, l: 0, gf: 215, ga: 0, gd: 215, pts: 215, form: ['W', 'W', 'W', 'D', 'W'] },
      { pos: 2, teamId: 'hyundai-shell', team: 'Thierry Neuville (Hyundai)', short: 'NEU', color: '#1D78C1', p: 18, w: 7, d: 0, l: 0, gf: 198, ga: 0, gd: 198, pts: 198, form: ['W', 'D', 'W', 'W', 'W'] },
      { pos: 3, teamId: 'karan-patel', team: 'Karan Patel (ARC Kenya Champ)', short: 'PAT', color: '#1E293B', p: 18, w: 6, d: 0, l: 0, gf: 164, ga: 0, gd: 164, pts: 164, form: ['W', 'W', 'W', 'W', 'D'] },
      { pos: 4, teamId: 'carl-tundo', team: 'Carl Tundo (Kenya)', short: 'TUN', color: '#334155', p: 18, w: 4, d: 0, l: 0, gf: 132, ga: 0, gd: 132, pts: 132, form: ['W', 'D', 'W', 'L', 'W'] }
    ],
    bracketTitle: "Naivasha Hell's Gate Power Stage Shootout",
    bracket: {
      quarterfinals: [],
      semifinals: [
        { home: 'Kalle Rovanpera', away: 'Thierry Neuville', homeScore: 1, awayScore: 2, status: '-4.2s Split' },
        { home: 'Karan Patel (KEN)', away: 'Carl Tundo (KEN)', homeScore: 1, awayScore: 2, status: 'WRC2 / KNRC Lead' }
      ],
      final: { home: "Hell's Gate Wolf Power Stage", away: 'Naivasha Service Park', homeScore: null, awayScore: null, status: 'LIVE Stage 18' }
    },
    scorers: [
      { rank: 1, playerId: 'kalle-rovanpera', name: 'Kalle Rovanpera', team: 'Toyota Gazoo Racing', value: '9 Stage Wins', extra: 'Naivasha Leader' },
      { rank: 2, playerId: 'karan-patel', name: 'Karan Patel (KEN)', team: 'Skoda Fabia R5 Kenya', value: 'ARC1 Leader', extra: 'Top Kenyan Crew' }
    ],
    assists: [],
    discipline: []
  }
];

// Featured Teams Dictionary
export const TEAMS = {
  'gor-mahia': {
    id: 'gor-mahia',
    name: 'Gor Mahia FC',
    nickname: "K'Ogalo",
    short: 'GOR',
    color: '#0C5DA5',
    sport: 'football',
    leagueId: 'fkf-pl',
    leagueName: 'FKF Premier League',
    country: 'Kenya (KE)',
    founded: 1968,
    stadium: 'MIS Kasarani / Nyayo National Stadium',
    capacity: '60,000',
    coach: 'Zedekiah Otieno',
    trophies: ['21x FKF Premier League Champions', '11x FKF Cup Winners', '1x CAF Mandela Cup Winner (1987)', '5x CECAFA Club Cup'],
    squad: [
      { id: 'kevin-omondi-gk', name: 'Kevin Omondi', number: 16, pos: 'GK', age: 27, nat: 'KEN', goals: 0, assists: 0, rating: 7.6 },
      { id: 'rooney-onyango', name: 'Rooney Onyango', number: 2, pos: 'DEF', age: 23, nat: 'KEN', goals: 3, assists: 6, rating: 7.9 },
      { id: 'sylvester-owino', name: 'Sylvester Owino', number: 4, pos: 'DEF', age: 23, nat: 'KEN', goals: 2, assists: 1, rating: 7.5 },
      { id: 'ernest-wendo', name: 'Ernest Wendo', number: 20, pos: 'MID', age: 32, nat: 'KEN', goals: 1, assists: 3, rating: 7.3 },
      { id: 'alpha-onyango', name: 'Alpha Onyango', number: 8, pos: 'MID', age: 24, nat: 'KEN', goals: 4, assists: 5, rating: 7.7 },
      { id: 'austine-odhiambo', name: 'Austine Odhiambo', number: 10, pos: 'MID', age: 25, nat: 'KEN', goals: 12, assists: 8, rating: 8.6 },
      { id: 'shariff-musa', name: 'Shariff Musa', number: 17, pos: 'FWD', age: 22, nat: 'KEN', goals: 5, assists: 6, rating: 7.8 },
      { id: 'benson-omalla', name: 'Benson Omalla', number: 9, pos: 'FWD', age: 23, nat: 'KEN', goals: 10, assists: 3, rating: 8.2 }
    ]
  },
  'afc-leopards': {
    id: 'afc-leopards',
    name: 'AFC Leopards SC',
    nickname: 'Ingwe',
    short: 'AFC',
    color: '#1D78C1',
    sport: 'football',
    leagueId: 'fkf-pl',
    leagueName: 'FKF Premier League',
    country: 'Kenya (KE)',
    founded: 1964,
    stadium: 'Nyayo National Stadium, Nairobi',
    capacity: '30,000',
    coach: 'Fred Ambani',
    trophies: ['12x Kenyan Premier League', '10x FKF Cup Winners', '5x CECAFA Club Champions'],
    squad: [
      { id: 'lewis-bandi', name: 'Lewis Bandi', number: 15, pos: 'DEF', age: 22, nat: 'KEN', goals: 1, assists: 4, rating: 7.5 },
      { id: 'kennedy-onyango', name: 'Kennedy Onyango', number: 5, pos: 'DEF', age: 28, nat: 'KEN', goals: 2, assists: 0, rating: 7.3 },
      { id: 'clifton-miheso', name: 'Clifton Miheso', number: 11, pos: 'MID', age: 31, nat: 'KEN', goals: 5, assists: 6, rating: 7.7 },
      { id: 'victor-omune', name: 'Victor Omune', number: 10, pos: 'FWD', age: 27, nat: 'KEN', goals: 6, assists: 4, rating: 7.6 },
      { id: 'sydney-lokale', name: 'Sydney Lokale', number: 9, pos: 'FWD', age: 24, nat: 'KEN', goals: 9, assists: 2, rating: 7.9 }
    ]
  },
  'kenya-shujaa': {
    id: 'kenya-shujaa',
    name: 'Kenya Shujaa 7s',
    nickname: 'Shujaa',
    short: 'KEN',
    color: '#0C5DA5',
    sport: 'rugby',
    leagueId: 'hsbc-svns',
    leagueName: 'HSBC SVNS World Series',
    country: 'Kenya (KE)',
    founded: 1999,
    stadium: 'RFUEA Ground / Nyayo Stadium',
    capacity: '15,000',
    coach: 'Kevin Wambua',
    trophies: ['2016 Singapore Sevens Champions', '2x Africa Sevens Gold', 'Madrid SVNS Core Promotion Winners'],
    squad: [
      { id: 'patrick-odongo', name: 'Patrick Odongo', number: 11, pos: 'Winger', age: 22, nat: 'KEN', goals: 24, assists: 6, rating: 8.9 },
      { id: 'kevin-wekesa', name: 'Kevin Wekesa', number: 4, pos: 'Forward', age: 24, nat: 'KEN', goals: 16, assists: 8, rating: 8.5 },
      { id: 'samuel-asati', name: 'Samuel Asati', number: 9, pos: 'Scrum-Half', age: 25, nat: 'KEN', goals: 11, assists: 19, rating: 8.4 },
      { id: 'george-ooro', name: 'George Ooro Angeyo', number: 7, pos: 'Co-Captain', age: 24, nat: 'KEN', goals: 13, assists: 14, rating: 8.3 }
    ]
  },
  'arsenal': {
    id: 'arsenal',
    name: 'Arsenal FC',
    nickname: 'The Gunners',
    short: 'ARS',
    color: '#0C5DA5',
    sport: 'football',
    leagueId: 'epl',
    leagueName: 'English Premier League',
    country: 'England (ENG)',
    founded: 1886,
    stadium: 'Emirates Stadium, London',
    capacity: '60,704',
    coach: 'Mikel Arteta',
    trophies: ['13x English League Titles', '14x FA Cup Winners', '17x FA Community Shield'],
    squad: [
      { id: 'david-raya', name: 'David Raya', number: 22, pos: 'GK', age: 29, nat: 'ESP', goals: 0, assists: 0, rating: 7.8 },
      { id: 'william-saliba', name: 'William Saliba', number: 2, pos: 'DEF', age: 24, nat: 'FRA', goals: 2, assists: 1, rating: 8.2 },
      { id: 'declan-rice', name: 'Declan Rice', number: 41, pos: 'MID', age: 26, nat: 'ENG', goals: 4, assists: 6, rating: 8.1 },
      { id: 'martin-odegaard', name: 'Martin Odegaard', number: 8, pos: 'MID', age: 26, nat: 'NOR', goals: 5, assists: 7, rating: 8.4 },
      { id: 'bukayo-saka', name: 'Bukayo Saka', number: 7, pos: 'FWD', age: 24, nat: 'ENG', goals: 11, assists: 10, rating: 8.7 }
    ]
  },
  'liverpool': {
    id: 'liverpool',
    name: 'Liverpool FC',
    nickname: 'The Reds',
    short: 'LIV',
    color: '#1E293B',
    sport: 'football',
    leagueId: 'epl',
    leagueName: 'English Premier League',
    country: 'England (ENG)',
    founded: 1892,
    stadium: 'Anfield, Liverpool',
    capacity: '61,276',
    coach: 'Arne Slot',
    trophies: ['19x English League Champions', '6x UEFA Champions League', '8x FA Cup'],
    squad: [
      { id: 'virgil-vandijk', name: 'Virgil van Dijk', number: 4, pos: 'DEF', age: 33, nat: 'NED', goals: 3, assists: 1, rating: 8.3 },
      { id: 'alexis-macallister', name: 'Alexis Mac Allister', number: 10, pos: 'MID', age: 26, nat: 'ARG', goals: 4, assists: 5, rating: 8.0 },
      { id: 'mohamed-salah', name: 'Mohamed Salah', number: 11, pos: 'FWD', age: 32, nat: 'EGY', goals: 14, assists: 9, rating: 8.8 }
    ]
  }
};

export const POPULAR_SIGNUP_TEAMS = [
  { id: 'gor-mahia', name: 'Gor Mahia FC (KE)', short: 'GOR', color: '#0C5DA5' },
  { id: 'afc-leopards', name: 'AFC Leopards (KE)', short: 'AFC', color: '#1D78C1' },
  { id: 'kenya-shujaa', name: 'Kenya Shujaa 7s (KE)', short: 'KEN', color: '#094A84' },
  { id: 'shabana-fc', name: 'Shabana FC (KE)', short: 'SHA', color: '#1E293B' },
  { id: 'tusker-fc', name: 'Tusker FC (KE)', short: 'TUS', color: '#334155' },
  { id: 'arsenal', name: 'Arsenal', short: 'ARS', color: '#0C5DA5' },
  { id: 'liverpool', name: 'Liverpool', short: 'LIV', color: '#1E293B' },
  { id: 'real-madrid', name: 'Real Madrid', short: 'RMA', color: '#334155' },
  { id: 'lakers', name: 'LA Lakers', short: 'LAL', color: '#1D78C1' },
  { id: 'celtics', name: 'Boston Celtics', short: 'BOS', color: '#0C5DA5' }
];

export const NEWS_FEED = [
  {
    id: 'news-1',
    sport: 'football',
    isKenya: true,
    category: 'Mashemeji Derby | FKF PL',
    title: 'Electric Mashemeji Derby Lights Up Kasarani as Gor Mahia and Ingwe Battle for Top Honors',
    summary: 'Over 48,000 fans packed Moi International Sports Centre Kasarani as Austine Odhiambo and Sydney Lokale traded first-half goals in a thrilling Kenyan top-flight spectacle.',
    body: "Nairobi came to a standstill as Kenya's biggest club rivalry delivered end-to-end intensity. Gor Mahia controlled early midfield phases through Alpha Onyango and Austine Odhiambo, before AFC Leopards responded on a razor-sharp counterattack down Clifton Miheso's flank. Both technical benches confirmed full-strength squads ahead of next month's CAF and Mozzart Bet FKF Cup deciders.",
    image: STADIUM_PHOTOS.football,
    author: 'Brian Otieno | Nairobi Desk',
    timeAgo: '18m ago',
    hasVideo: true,
    videoDuration: '04:18',
    videoUrl: 'https://www.youtube.com/results?search_query=Mashemeji+Derby+Gor+Mahia+AFC+Leopards+Highlights'
  },
  {
    id: 'news-2',
    sport: 'rugby',
    isKenya: true,
    category: 'HSBC SVNS | Kenya Shujaa',
    title: 'Patrick Odongo Brace Fires Kenya Shujaa Into HSBC SVNS Cup Semi-Final Showdown Against Fiji',
    summary: 'Speedster Patrick Odongo clocked 36.8 km/h on a coast-to-coast winner against New Zealand 7s to keep Kenya firmly inside the World Series Championship Top 4.',
    body: 'Coach Kevin Wambua praised Shujaa defensive breakdown discipline after overturning a 7-14 halftime deficit. Co-captains Samuel Asati and George Ooro orchestrated clinical restarts that starved the All Blacks Sevens of possession in the closing three minutes.',
    image: STADIUM_PHOTOS.rugby,
    author: 'Mercy Wanjiku | Rugby Correspondent',
    timeAgo: '42m ago',
    hasVideo: true,
    videoDuration: '03:45',
    videoUrl: 'https://www.youtube.com/results?search_query=Kenya+Shujaa+7s+HSBC+SVNS+Highlights'
  },
  {
    id: 'news-3',
    sport: 'athletics',
    isKenya: true,
    category: 'Kip Keino Classic | Athletics',
    title: 'Omanyala, Faith Kipyegon and Wanyonyi Headline Sold-Out Kip Keino Classic Continental Tour Gold',
    summary: 'High-altitude world leads are on alert in Nairobi as Ferdinand Omanyala targets a sub-9.85 clocking on home Mondo track.',
    body: 'Athletics Kenya confirmed international sprint and middle-distance stars from 34 nations have checked into Nairobi. Track gates open at 11:00 EAT with live free-to-air coverage across KBC Channel 1 and World Athletics digital streams.',
    image: STADIUM_PHOTOS.athletics,
    author: 'Athletics Desk | Nairobi',
    timeAgo: '1h ago',
    hasVideo: false,
    videoDuration: '',
    videoUrl: ''
  },
  {
    id: 'news-4',
    sport: 'football',
    isKenya: false,
    category: 'Transfer & Injury Watch | EPL',
    title: 'Title Race Showdown at the Emirates: Saka Passes Late Fitness Test Against League Rivals Liverpool',
    summary: 'Mikel Arteta and Arne Slot name attacking starting XIs as first meets second under the North London floodlights.',
    body: 'Bukayo Saka and Martin Odegaard both start in a high-pressing 4-3-3, while Mohamed Salah chases his 15th league goal of the campaign at the opposite end. Tactical analysts point to the midfield duel between Declan Rice and Alexis Mac Allister as the decisive zone.',
    image: STADIUM_PHOTOS.heroMain,
    author: 'Global Football Desk',
    timeAgo: '2h ago',
    hasVideo: true,
    videoDuration: '05:12',
    videoUrl: 'https://www.youtube.com/results?search_query=Arsenal+vs+Liverpool+Premier+League+Highlights'
  },
  {
    id: 'news-5',
    sport: 'motorsport',
    isKenya: true,
    category: 'WRC Safari Rally Kenya',
    title: "Naivasha Dust and Drama: Rovanpera Holds Slim Lead Entering Hell's Gate Power Stage; Karan Patel Tops Kenyan Crew",
    summary: 'Fesh-fesh sand traps in Kedong tested suspension setups to the limit while African Rally Champion Karan Patel surged clear in KNRC honors.',
    body: 'Tens of thousands of motorsport fans lined the Rift Valley escarpment at sunrise. Toyota Gazoo Racing mechanics completed an 18-minute gearbox service turnaround ahead of the decisive Wolf Power Stage.',
    image: STADIUM_PHOTOS.motorsport,
    author: 'Naivasha Rally HQ',
    timeAgo: '3h ago',
    hasVideo: true,
    videoDuration: '06:04',
    videoUrl: 'https://www.youtube.com/results?search_query=WRC+Safari+Rally+Kenya+Highlights'
  },
  {
    id: 'news-6',
    sport: 'basketball',
    isKenya: false,
    category: 'NBA Cup Spotlight',
    title: 'Lakers vs Celtics Classic Goes Down to the Fourth-Quarter Wire as Campus Hoops Heat Up in KUSA',
    summary: 'LeBron James and Jayson Tatum trade clutch three-pointers while UoN Terror book a KUSA Final date with Strathmore Blades.',
    body: 'Basketball fans are enjoying a doubleheader feast from Boston parquet floor to Nyayo Gymnasium in Nairobi, where university attendance hit a season record this weekend.',
    image: STADIUM_PHOTOS.basketball,
    author: 'Hoops Wire',
    timeAgo: '4h ago',
    hasVideo: true,
    videoDuration: '04:50',
    videoUrl: 'https://www.youtube.com/results?search_query=Lakers+vs+Celtics+Full+Game+Highlights'
  }
];

export function getSeedMatches() {
  const yesterday = getOffsetDateISO(-1);
  const today = getOffsetDateISO(0);
  const tomorrow = getOffsetDateISO(1);

  return [
    {
      id: 'ms-fkf-001',
      sport: 'football',
      leagueId: 'fkf-pl',
      leagueName: 'FKF Premier League',
      shortLeague: 'FKF Premier League',
      country: 'Kenya',
      regionCode: 'KE',
      isKenya: true,
      isFeatured: true,
      featuredTag: 'MASHEMEJI DERBY | LIVE SPOTLIGHT',
      status: 'live',
      liveClock: "68'",
      periodDetail: 'HT 1 - 1 | 2nd Half',
      kickoffDate: today,
      kickoffTime: '15:00',
      homeTeam: { id: 'gor-mahia', name: 'Gor Mahia FC', short: 'GOR', color: '#0C5DA5', formation: '4-3-3' },
      awayTeam: { id: 'afc-leopards', name: 'AFC Leopards', short: 'AFC', color: '#1D78C1', formation: '4-2-3-1' },
      homeScore: 2,
      awayScore: 1,
      venue: 'MIS Kasarani Stadium',
      shortVenue: 'Kasarani Stadium',
      city: 'Nairobi, Kenya',
      referee: 'Peter Waweru Kamaku (FIFA)',
      weather: '23C | Clear Afternoon',
      broadcast: ['KBC Channel 1', 'Azam Sports 1 HD', 'FKF Live Stream'],
      ticketUrl: 'https://tikiti.co.ke',
      votes: { home: 614, draw: 182, away: 479 },
      events: [
        { id: 'e1', minute: "64'", type: 'goal', side: 'home', player: 'Austine Odhiambo', assist: 'Rooney Onyango', detail: 'Curled top-corner finish from edge of box', score: '2 - 1' },
        { id: 'e2', minute: "56'", type: 'yellow_card', side: 'away', player: 'Kennedy Onyango', assist: '', detail: 'Tactical foul on Benson Omalla', score: '1 - 1' },
        { id: 'e3', minute: "46'", type: 'sub', side: 'home', player: 'Shariff Musa', assist: 'Bryson Wangai', detail: 'Tactical wing substitution', score: '1 - 1' },
        { id: 'e4', minute: "45+2'", type: 'period_break', side: 'neutral', player: 'Half Time', assist: '', detail: 'Level at the interval in Kasarani', score: '1 - 1' },
        { id: 'e5', minute: "37'", type: 'goal', side: 'away', player: 'Sydney Lokale', assist: 'Clifton Miheso', detail: 'Bullet header at the near post', score: '1 - 1' },
        { id: 'e6', minute: "19'", type: 'goal', side: 'home', player: 'Benson Omalla', assist: 'Austine Odhiambo', detail: 'Low clinical strike across the keeper', score: '1 - 0' },
        { id: 'e7', minute: "1'", type: 'kickoff', side: 'neutral', player: 'Kickoff', assist: '', detail: '96th Mashemeji Derby underway', score: '0 - 0' }
      ],
      stats: [
        { label: 'Ball Possession', home: 57, away: 43, unit: '%' },
        { label: 'Expected Goals (xG)', home: 1.94, away: 1.21, unit: '' },
        { label: 'Total Shots', home: 14, away: 9, unit: '' },
        { label: 'Shots on Target', home: 6, away: 4, unit: '' },
        { label: 'Corner Kicks', home: 7, away: 4, unit: '' },
        { label: 'Fouls Committed', home: 10, away: 13, unit: '' }
      ],
      lineups: {
        homeXI: [
          { num: 16, name: 'Kevin Omondi', pos: 'GK', x: 50, y: 88 },
          { num: 2, name: 'Rooney Onyango', pos: 'RB', x: 82, y: 70 },
          { num: 4, name: 'Sylvester Owino', pos: 'CB', x: 62, y: 73 },
          { num: 5, name: 'Joshua Onyango', pos: 'CB', x: 38, y: 73 },
          { num: 3, name: 'Geoffrey Ochieng', pos: 'LB', x: 18, y: 70 },
          { num: 20, name: 'Ernest Wendo', pos: 'CDM', x: 50, y: 54 },
          { num: 8, name: 'Alpha Onyango', pos: 'CM', x: 30, y: 45 },
          { num: 10, name: 'Austine Odhiambo', pos: 'CAM', x: 70, y: 43 },
          { num: 17, name: 'Shariff Musa', pos: 'RW', x: 78, y: 24 },
          { num: 9, name: 'Benson Omalla', pos: 'ST', x: 50, y: 18 },
          { num: 7, name: 'Levin Odhiambo', pos: 'LW', x: 22, y: 24 }
        ],
        awayXI: [
          { num: 1, name: 'Levis Opiyo', pos: 'GK' },
          { num: 15, name: 'Lewis Bandi', pos: 'RB' },
          { num: 5, name: 'Kennedy Onyango', pos: 'CB' },
          { num: 4, name: 'Randall Ovella', pos: 'CB' },
          { num: 3, name: 'Vincent Mahiga', pos: 'LB' },
          { num: 6, name: 'Mousa Oundo', pos: 'CDM' },
          { num: 8, name: 'Boniface Munyendo', pos: 'CM' },
          { num: 11, name: 'Clifton Miheso', pos: 'RW' },
          { num: 10, name: 'Victor Omune', pos: 'CAM' },
          { num: 7, name: 'Hassan Beja', pos: 'LW' },
          { num: 9, name: 'Sydney Lokale', pos: 'ST' }
        ],
        bench: ['Gad Mathews (GK)', 'Philemon Otieno', 'Lawrence Juma', 'Ovella Ochieng', 'Arthur Gitego'],
        injuries: ['Paul Ochuoga (Hamstring - Doubtful)', 'Kayci Odhiambo (Match Fitness)']
      },
      h2h: {
        homeWins: 3,
        draws: 1,
        awayWins: 1,
        homeForm: ['W', 'W', 'D', 'W', 'W'],
        awayForm: ['W', 'L', 'W', 'D', 'W'],
        meetings: [
          { date: 'Apr 2026', comp: 'FKF PL', home: 'Gor Mahia', away: 'AFC Leopards', score: '1 - 0' },
          { date: 'Oct 2025', comp: 'FKF PL', home: 'AFC Leopards', away: 'Gor Mahia', score: '0 - 2' },
          { date: 'May 2025', comp: 'FKF PL', home: 'AFC Leopards', away: 'Gor Mahia', score: '2 - 1' },
          { date: 'Jan 2025', comp: 'Mashemeji Cup', home: 'Gor Mahia', away: 'AFC Leopards', score: '1 - 1' },
          { date: 'Aug 2024', comp: 'FKF PL', home: 'Gor Mahia', away: 'AFC Leopards', score: '2 - 0' }
        ]
      }
    },

    {
      id: 'ms-rugby-002',
      sport: 'rugby',
      leagueId: 'hsbc-svns',
      leagueName: 'HSBC SVNS World Series',
      shortLeague: 'HSBC SVNS Series',
      country: 'Kenya / World',
      regionCode: 'KE',
      isKenya: true,
      status: 'live',
      liveClock: "11' 2H",
      periodDetail: 'HT 12 - 7 | Cup Semi-Final',
      kickoffDate: today,
      kickoffTime: '16:20',
      homeTeam: { id: 'kenya-shujaa', name: 'Kenya Shujaa 7s', short: 'KEN', color: '#0C5DA5', formation: 'Sevens 3-4' },
      awayTeam: { id: 'fiji-7s', name: 'Fiji Airways 7s', short: 'FIJ', color: '#1E293B', formation: 'Sevens 3-4' },
      homeScore: 19,
      awayScore: 14,
      venue: 'DHL Stadium / RFUEA Fan Park',
      shortVenue: 'DHL Stadium',
      city: 'Cape Town & Nairobi',
      referee: 'AJ Jacobs',
      weather: '21C | Breezy',
      broadcast: ['SuperSport Rugby', 'RugbyPass TV', 'KBC Sport'],
      ticketUrl: 'https://www.svns.com',
      votes: { home: 512, draw: 29, away: 340 },
      events: [
        { id: 'r1', minute: "10'", type: 'try', side: 'home', player: 'Patrick Odongo', assist: 'Samuel Asati', detail: '80m sprint try down the touchline plus conversion', score: '19 - 14' },
        { id: 'r2', minute: "8'", type: 'try', side: 'away', player: 'Joji Nasova', assist: 'Jerry Tuwai', detail: 'Offload finish under the posts', score: '12 - 14' },
        { id: 'r3', minute: "6'", type: 'try', side: 'home', player: 'Kevin Wekesa', assist: 'George Ooro', detail: 'Powerhouse fend and dive in corner', score: '12 - 7' },
        { id: 'r4', minute: "2'", type: 'try', side: 'home', player: 'Patrick Odongo', assist: 'Tony Omondi', detail: 'Opening try converted by Omondi', score: '7 - 0' }
      ],
      stats: [
        { label: 'Territory', home: 54, away: 46, unit: '%' },
        { label: 'Clean Line Breaks', home: 5, away: 4, unit: '' },
        { label: 'Tackles Completed', home: 18, away: 14, unit: '' },
        { label: 'Offloads', home: 6, away: 9, unit: '' },
        { label: 'Restarts Retained', home: 4, away: 2, unit: '' }
      ],
      lineups: {
        homeXI: [
          { num: 4, name: 'Kevin Wekesa', pos: 'Prop', x: 26, y: 65 },
          { num: 7, name: 'George Ooro', pos: 'Hooker', x: 50, y: 65 },
          { num: 2, name: 'Vincent Onyala', pos: 'Prop', x: 74, y: 65 },
          { num: 9, name: 'Samuel Asati', pos: 'SH', x: 38, y: 45 },
          { num: 10, name: 'Tony Omondi', pos: 'FH', x: 62, y: 42 },
          { num: 12, name: 'Nygel Amaitsa', pos: 'Centre', x: 32, y: 24 },
          { num: 11, name: 'Patrick Odongo', pos: 'Wing', x: 74, y: 20 }
        ],
        awayXI: [
          { num: 1, name: 'Joseva Talacolo', pos: 'Forward' },
          { num: 3, name: 'Jeremaia Matana', pos: 'Forward' },
          { num: 6, name: 'Jerry Tuwai', pos: 'Playmaker' },
          { num: 9, name: 'Terio Tamani', pos: 'Halfback' },
          { num: 11, name: 'Joji Nasova', pos: 'Wing' },
          { num: 12, name: 'Vuiviawa Naduvalo', pos: 'Rover' },
          { num: 7, name: 'Filipe Sauturaga', pos: 'Centre' }
        ],
        bench: ['Chrissant Ojwang', 'Denis Abukuse', 'Festus Shiasi', 'William Mwanji'],
        injuries: ['John Okoth (Knee rehab)']
      },
      h2h: {
        homeWins: 2,
        draws: 0,
        awayWins: 3,
        homeForm: ['W', 'W', 'W', 'L', 'W'],
        awayForm: ['W', 'W', 'W', 'L', 'W'],
        meetings: [
          { date: 'Nov 2026', comp: 'Dubai SVNS', home: 'Fiji 7s', away: 'Kenya Shujaa', score: '19 - 21' },
          { date: 'Jul 2026', comp: 'Sevens Series', home: 'Kenya Shujaa', away: 'Fiji 7s', score: '12 - 24' },
          { date: 'Apr 2026', comp: 'Singapore 7s', home: 'Kenya Shujaa', away: 'Fiji 7s', score: '22 - 17' }
        ]
      }
    },

    {
      id: 'ms-epl-003',
      sport: 'football',
      leagueId: 'epl',
      leagueName: 'English Premier League',
      shortLeague: 'Premier League',
      country: 'England',
      regionCode: 'ENG',
      isKenya: false,
      status: 'live',
      liveClock: "74'",
      periodDetail: 'HT 1 - 1 | 2nd Half',
      kickoffDate: today,
      kickoffTime: '19:30',
      homeTeam: { id: 'arsenal', name: 'Arsenal', short: 'ARS', color: '#0C5DA5', formation: '4-3-3' },
      awayTeam: { id: 'liverpool', name: 'Liverpool', short: 'LIV', color: '#1E293B', formation: '4-2-3-1' },
      homeScore: 2,
      awayScore: 2,
      venue: 'Emirates Stadium',
      shortVenue: 'Emirates Stadium',
      city: 'London, UK',
      referee: 'Anthony Taylor',
      weather: '9C | Floodlit Evening',
      broadcast: ['SuperSport Premier League', 'Sky Sports Main Event', 'Showmax'],
      ticketUrl: '',
      votes: { home: 840, draw: 310, away: 795 },
      events: [
        { id: 'ep1', minute: "71'", type: 'goal', side: 'away', player: 'Mohamed Salah', assist: 'Trent Alexander-Arnold', detail: 'Counterattack finish into bottom left corner', score: '2 - 2' },
        { id: 'ep2', minute: "52'", type: 'goal', side: 'home', player: 'Gabriel Magalhaes', assist: 'Declan Rice', detail: 'Towering header from in-swinging corner', score: '2 - 1' },
        { id: 'ep3', minute: "28'", type: 'goal', side: 'away', player: 'Virgil van Dijk', assist: 'Luis Diaz', detail: 'Near-post flicked header', score: '1 - 1' },
        { id: 'ep4', minute: "11'", type: 'goal', side: 'home', player: 'Bukayo Saka', assist: 'Martin Odegaard', detail: 'Cut inside and rifled inside near post', score: '1 - 0' }
      ],
      stats: [
        { label: 'Ball Possession', home: 53, away: 47, unit: '%' },
        { label: 'Expected Goals (xG)', home: 1.82, away: 1.65, unit: '' },
        { label: 'Total Shots', home: 13, away: 12, unit: '' },
        { label: 'Shots on Target', home: 5, away: 5, unit: '' },
        { label: 'Corners', home: 6, away: 5, unit: '' }
      ],
      lineups: {
        homeXI: [
          { num: 22, name: 'David Raya', pos: 'GK', x: 50, y: 88 },
          { num: 4, name: 'Ben White', pos: 'RB', x: 82, y: 70 },
          { num: 2, name: 'William Saliba', pos: 'CB', x: 62, y: 73 },
          { num: 6, name: 'Gabriel', pos: 'CB', x: 38, y: 73 },
          { num: 12, name: 'Jurrien Timber', pos: 'LB', x: 18, y: 70 },
          { num: 5, name: 'Thomas Partey', pos: 'CDM', x: 50, y: 54 },
          { num: 41, name: 'Declan Rice', pos: 'CM', x: 30, y: 44 },
          { num: 8, name: 'Martin Odegaard', pos: 'CAM', x: 70, y: 42 },
          { num: 7, name: 'Bukayo Saka', pos: 'RW', x: 79, y: 22 },
          { num: 29, name: 'Kai Havertz', pos: 'ST', x: 50, y: 18 },
          { num: 11, name: 'Gabriel Martinelli', pos: 'LW', x: 21, y: 22 }
        ],
        awayXI: [
          { num: 62, name: 'Caoimhin Kelleher', pos: 'GK' },
          { num: 66, name: 'Alexander-Arnold', pos: 'RB' },
          { num: 5, name: 'Ibrahima Konate', pos: 'CB' },
          { num: 4, name: 'Virgil van Dijk', pos: 'CB' },
          { num: 26, name: 'Andy Robertson', pos: 'LB' },
          { num: 38, name: 'Ryan Gravenberch', pos: 'CDM' },
          { num: 10, name: 'Alexis Mac Allister', pos: 'CM' },
          { num: 11, name: 'Mohamed Salah', pos: 'RW' },
          { num: 8, name: 'Dominik Szoboszlai', pos: 'CAM' },
          { num: 7, name: 'Luis Diaz', pos: 'LW' },
          { num: 9, name: 'Darwin Nunez', pos: 'ST' }
        ],
        bench: ['Leandro Trossard', 'Mikel Merino', 'Ethan Nwaneri', 'Cody Gakpo', 'Curtis Jones'],
        injuries: ['Takehiro Tomiyasu (Knee)', 'Alisson Becker (Hamstring)']
      },
      h2h: {
        homeWins: 2,
        draws: 2,
        awayWins: 1,
        homeForm: ['W', 'W', 'W', 'D', 'W'],
        awayForm: ['W', 'D', 'W', 'W', 'W'],
        meetings: [
          { date: 'Oct 2025', comp: 'EPL', home: 'Arsenal', away: 'Liverpool', score: '2 - 2' },
          { date: 'Feb 2025', comp: 'EPL', home: 'Arsenal', away: 'Liverpool', score: '3 - 1' },
          { date: 'Dec 2024', comp: 'EPL', home: 'Liverpool', away: 'Arsenal', score: '1 - 1' }
        ]
      }
    },

    {
      id: 'ms-nba-004',
      sport: 'basketball',
      leagueId: 'nba',
      leagueName: 'NBA Cup',
      shortLeague: 'NBA Cup',
      country: 'USA',
      regionCode: 'USA',
      isKenya: false,
      status: 'live',
      liveClock: 'Q4 03:42',
      periodDetail: 'Q1 28-25 | Q2 27-30 | Q3 29-26',
      kickoffDate: today,
      kickoffTime: '03:30',
      homeTeam: { id: 'celtics', name: 'Boston Celtics', short: 'BOS', color: '#0C5DA5', formation: 'Starting 5' },
      awayTeam: { id: 'lakers', name: 'LA Lakers', short: 'LAL', color: '#1D78C1', formation: 'Starting 5' },
      homeScore: 104,
      awayScore: 106,
      venue: 'TD Garden',
      shortVenue: 'TD Garden',
      city: 'Boston, MA',
      referee: 'Scott Foster Crew',
      weather: 'Indoor Arena',
      broadcast: ['ESPN', 'NBA League Pass', 'Canal+ Sport'],
      ticketUrl: '',
      votes: { home: 488, draw: 0, away: 534 },
      events: [
        { id: 'b1', minute: 'Q4 03:55', type: 'point', side: 'away', player: 'LeBron James', assist: 'Austin Reaves', detail: 'Step-back 3-pointer from top of the arc', score: '104 - 106' },
        { id: 'b2', minute: 'Q4 04:30', type: 'point', side: 'home', player: 'Jayson Tatum', assist: 'Jrue Holiday', detail: 'Baseline drive and two-hand dunk', score: '104 - 103' },
        { id: 'b3', minute: 'Q3 00:02', type: 'point', side: 'away', player: 'Anthony Davis', assist: 'LeBron James', detail: 'Alley-oop buzzer beater to end Q3', score: '84 - 81' }
      ],
      stats: [
        { label: 'Field Goal %', home: 48, away: 51, unit: '%' },
        { label: '3-Point %', home: 39, away: 41, unit: '%' },
        { label: 'Total Rebounds', home: 38, away: 42, unit: '' },
        { label: 'Assists', home: 25, away: 27, unit: '' },
        { label: 'Turnovers', home: 9, away: 11, unit: '' }
      ],
      lineups: {
        homeXI: [
          { num: 4, name: 'Jrue Holiday', pos: 'PG', x: 50, y: 72 },
          { num: 9, name: 'Derrick White', pos: 'SG', x: 80, y: 58 },
          { num: 7, name: 'Jaylen Brown', pos: 'SF', x: 20, y: 58 },
          { num: 0, name: 'Jayson Tatum', pos: 'PF', x: 72, y: 30 },
          { num: 8, name: 'Kristaps Porzingis', pos: 'C', x: 35, y: 24 }
        ],
        awayXI: [
          { num: 15, name: 'Austin Reaves', pos: 'PG' },
          { num: 4, name: 'Dalton Knecht', pos: 'SG' },
          { num: 28, name: 'Rui Hachimura', pos: 'SF' },
          { num: 23, name: 'LeBron James', pos: 'PF' },
          { num: 3, name: 'Anthony Davis', pos: 'C' }
        ],
        bench: ['Payton Pritchard', 'Al Horford', "D'Angelo Russell", 'Max Christie'],
        injuries: []
      },
      h2h: {
        homeWins: 3,
        draws: 0,
        awayWins: 2,
        homeForm: ['W', 'W', 'W', 'L', 'W'],
        awayForm: ['W', 'L', 'W', 'W', 'L'],
        meetings: [
          { date: 'Feb 2026', comp: 'NBA', home: 'Celtics', away: 'Lakers', score: '114 - 109' },
          { date: 'Dec 2025', comp: 'NBA', home: 'Lakers', away: 'Celtics', score: '117 - 112' }
        ]
      }
    },

    {
      id: 'ms-kvf-005',
      sport: 'volleyball',
      leagueId: 'kvf-ke',
      leagueName: 'KVF National Volleyball League',
      shortLeague: 'KVF National League',
      country: 'Kenya',
      regionCode: 'KE',
      isKenya: true,
      status: 'live',
      liveClock: 'SET 4 | 18-16',
      periodDetail: 'Sets: 25-22, 21-25, 25-19',
      kickoffDate: today,
      kickoffTime: '14:00',
      homeTeam: { id: 'kenya-pipeline', name: 'Kenya Pipeline VC', short: 'KPC', color: '#0C5DA5', formation: 'Rotation 1' },
      awayTeam: { id: 'kcb-volleyball', name: 'KCB Women VC', short: 'KCB', color: '#1D78C1', formation: 'Rotation 3' },
      homeScore: 2,
      awayScore: 1,
      venue: 'Kasarani Indoor Arena',
      shortVenue: 'Kasarani Indoor',
      city: 'Nairobi, Kenya',
      referee: 'KVF National Panel',
      weather: 'Indoor Court',
      broadcast: ['KBC Channel 1', 'KVF Live Stream'],
      ticketUrl: 'https://tikiti.co.ke',
      votes: { home: 265, draw: 0, away: 241 },
      events: [
        { id: 'v1', minute: 'Set 4', type: 'point', side: 'home', player: 'Pamela Adhiambo', assist: 'Rose Magoi', detail: 'Cross-court spike makes it 18-16', score: '2 - 1 (18-16)' },
        { id: 'v2', minute: 'Set 3', type: 'period_break', side: 'home', player: 'Trizah Atuka', assist: '', detail: 'Solo block seals Set 3 (25-19)', score: '2 - 1' }
      ],
      stats: [
        { label: 'Attack Kills', home: 52, away: 47, unit: '' },
        { label: 'Stuff Blocks', home: 11, away: 9, unit: '' },
        { label: 'Service Aces', home: 7, away: 6, unit: '' },
        { label: 'Reception Efficiency', home: 68, away: 64, unit: '%' }
      ],
      lineups: {
        homeXI: [
          { num: 4, name: 'Trizah Atuka (C)', pos: 'MB' },
          { num: 9, name: 'Pamela Adhiambo', pos: 'OH' },
          { num: 7, name: 'Rose Magoi', pos: 'Setter' },
          { num: 12, name: 'Gladys Ekaru', pos: 'MB' },
          { num: 14, name: 'Agripina Kundu', pos: 'Libero' },
          { num: 11, name: 'Noel Murambi', pos: 'OPP' }
        ],
        awayXI: [
          { num: 8, name: 'Edith Wisa (C)', pos: 'MB' },
          { num: 10, name: 'Juliana Namutira', pos: 'OH' },
          { num: 3, name: 'Emmily Chemtai', pos: 'Setter' },
          { num: 15, name: 'Mercy Moim', pos: 'OH' },
          { num: 5, name: 'Sharon Chepchumba', pos: 'OPP' },
          { num: 1, name: 'Lincy Jeruto', pos: 'Libero' }
        ],
        bench: ['Belinda Barasa', 'Veronica Adhiambo'],
        injuries: []
      },
      h2h: {
        homeWins: 3,
        draws: 0,
        awayWins: 2,
        homeForm: ['W', 'W', 'W', 'W', 'L'],
        awayForm: ['W', 'W', 'W', 'W', 'W'],
        meetings: [
          { date: 'Jul 2026', comp: 'KVF Playoffs', home: 'KCB Women', away: 'Kenya Pipeline', score: '2 - 3' },
          { date: 'May 2026', comp: 'CAVB Africa Clubs', home: 'Kenya Pipeline', away: 'KCB Women', score: '3 - 1' }
        ]
      }
    },

    {
      id: 'ms-ath-006',
      sport: 'athletics',
      leagueId: 'wrc-safari',
      leagueName: 'Kip Keino Classic (Continental Tour Gold)',
      shortLeague: 'Kip Keino Classic',
      country: 'Kenya',
      regionCode: 'KE',
      isKenya: true,
      status: 'live',
      liveClock: 'FINAL',
      periodDetail: "Men's 100m Final | +0.8 m/s",
      kickoffDate: today,
      kickoffTime: '17:15',
      homeTeam: { id: 'omanyala', name: 'Ferdinand Omanyala (KEN)', short: 'OMA', color: '#0C5DA5', formation: 'Lane 4' },
      awayTeam: { id: 'tebogo', name: 'Letsile Tebogo (BOT)', short: 'TEB', color: '#1D78C1', formation: 'Lane 5' },
      homeScore: 9.84,
      awayScore: 9.88,
      homeScoreDisplay: '9.84s',
      awayScoreDisplay: '9.88s',
      venue: 'Nyayo National Stadium Track',
      shortVenue: 'Nyayo Stadium',
      city: 'Nairobi, Kenya',
      referee: 'World Athletics Gold Starter',
      weather: '22C | 1,795m Altitude',
      broadcast: ['KBC Channel 1', 'World Athletics Stream', 'SuperSport Variety'],
      ticketUrl: 'https://kipkeinoclassic.co.ke',
      votes: { home: 712, draw: 0, away: 294 },
      events: [
        { id: 'a1', minute: '9.84s', type: 'goal', side: 'home', player: 'Ferdinand Omanyala', assist: 'WL / MR', detail: '9.84s World Lead in final 30m drive at Nyayo', score: '1st (9.84s)' },
        { id: 'a2', minute: '9.88s', type: 'point', side: 'away', player: 'Letsile Tebogo', assist: 'SB', detail: '9.88s Season Best closing hard in Lane 5', score: '2nd (9.88s)' },
        { id: 'a3', minute: '3:51.8', type: 'goal', side: 'home', player: 'Faith Kipyegon (KEN)', assist: '1500m', detail: "Dominant solo victory in Women's 1500m Showcase", score: '1st' }
      ],
      stats: [
        { label: 'Reaction Time (ms)', home: 134, away: 142, unit: 'ms' },
        { label: '60m Split Speed (km/h)', home: 43, away: 42, unit: '' },
        { label: 'Season Wins', home: 7, away: 6, unit: '' }
      ],
      lineups: {
        homeXI: [
          { num: 4, name: 'Ferdinand Omanyala (KEN) - 9.84s', pos: 'Lane 4' },
          { num: 5, name: 'Letsile Tebogo (BOT) - 9.88s', pos: 'Lane 5' },
          { num: 6, name: 'Kenneth Bednarek (USA) - 9.94s', pos: 'Lane 6' },
          { num: 3, name: 'Akani Simbine (RSA) - 9.96s', pos: 'Lane 3' }
        ],
        awayXI: [
          { num: 7, name: 'Mark Otieno (KEN) - 10.08s', pos: 'Lane 7' },
          { num: 2, name: 'Emmanuel Matadi (LBR) - 10.05s', pos: 'Lane 2' }
        ],
        bench: ['Emmanuel Wanyonyi (800m Winner)', 'Mary Moraa (800m Winner)'],
        injuries: []
      },
      h2h: {
        homeWins: 3,
        draws: 0,
        awayWins: 3,
        homeForm: ['W', 'W', 'W', 'L', 'W'],
        awayForm: ['W', 'W', 'L', 'W', 'W'],
        meetings: [
          { date: 'Jul 2026', comp: 'Monaco Diamond League', home: 'Omanyala', away: 'Tebogo', score: '9.89s vs 9.87s' },
          { date: 'May 2026', comp: 'Atlanta City Games', home: 'Omanyala', away: 'Tebogo', score: '9.86s vs 9.91s' }
        ]
      }
    },

    {
      id: 'ms-wrc-007',
      sport: 'motorsport',
      leagueId: 'wrc-safari',
      leagueName: 'WRC Safari Rally Kenya',
      shortLeague: 'WRC Safari Rally',
      country: 'Kenya',
      regionCode: 'KE',
      isKenya: true,
      status: 'live',
      liveClock: 'SS18 LIVE',
      periodDetail: "Hell's Gate Power Stage",
      kickoffDate: today,
      kickoffTime: '14:15',
      homeTeam: { id: 'toyota-gazoo', name: 'K. Rovanpera (Toyota GR)', short: 'ROV', color: '#0C5DA5', formation: 'GR Yaris Rally1' },
      awayTeam: { id: 'hyundai-shell', name: 'T. Neuville (Hyundai i20)', short: 'NEU', color: '#1D78C1', formation: 'i20 N Rally1' },
      homeScore: 25,
      awayScore: 21,
      venue: "Hell's Gate Gorge, Naivasha",
      shortVenue: "Hell's Gate",
      city: 'Naivasha, Kenya',
      referee: 'FIA Clerk of the Course',
      weather: '27C | Dry Gravel',
      broadcast: ['KBC Channel 1', 'Rally.TV', 'SuperSport Motorsport'],
      ticketUrl: 'https://www.wrc.com',
      votes: { home: 390, draw: 0, away: 260 },
      events: [
        { id: 'm1', minute: 'SS18 Split 2', type: 'goal', side: 'home', player: 'Kalle Rovanpera', assist: 'Jonne Halttunen', detail: '4.1s faster through Naivasha cliff hairpin', score: '-4.1s' },
        { id: 'm2', minute: 'SS17', type: 'point', side: 'home', player: 'Karan Patel (KEN)', assist: 'Tauseef Khan', detail: 'Extends African Rally and Top Kenyan Crew lead by +1m 42s', score: 'P1 KNRC' }
      ],
      stats: [
        { label: 'Stage Wins', home: 9, away: 6, unit: '' },
        { label: 'Top Speed (km/h)', home: 194, away: 191, unit: '' },
        { label: 'Power Stage Bonus Pts', home: 5, away: 3, unit: '' }
      ],
      lineups: {
        homeXI: [{ num: 69, name: 'Kalle Rovanpera / Jonne Halttunen', pos: 'Toyota GR Yaris' }],
        awayXI: [{ num: 11, name: 'Thierry Neuville / Martijn Wydaeghe', pos: 'Hyundai i20 N' }],
        bench: ['Karan Patel (1st KNRC)', 'Carl Tundo (KEN)', 'Hamza Anwar (KEN)'],
        injuries: []
      },
      h2h: {
        homeWins: 4,
        draws: 0,
        awayWins: 1,
        homeForm: ['W', 'W', 'W', 'D', 'W'],
        awayForm: ['W', 'D', 'W', 'W', 'L'],
        meetings: [
          { date: 'Mar 2025', comp: 'Safari Rally Kenya', home: 'Toyota Gazoo', away: 'Hyundai', score: '1st vs 2nd' }
        ]
      }
    },

    {
      id: 'ms-ten-008',
      sport: 'tennis',
      leagueId: 'epl',
      leagueName: 'ATP Finals Showcase',
      shortLeague: 'ATP Finals',
      country: 'Global',
      regionCode: 'ATP',
      isKenya: false,
      status: 'live',
      liveClock: 'SET 3 | 5-4',
      periodDetail: '6-4, 4-6, 5-4 (30-15)',
      kickoffDate: today,
      kickoffTime: '18:00',
      homeTeam: { id: 'alcaraz', name: 'Carlos Alcaraz (ESP)', short: 'ALC', color: '#0C5DA5', formation: 'ATP #2' },
      awayTeam: { id: 'sinner', name: 'Jannik Sinner (ITA)', short: 'SIN', color: '#1D78C1', formation: 'ATP #1' },
      homeScore: 1,
      awayScore: 1,
      venue: 'Inalpi Center Court',
      shortVenue: 'Inalpi Arena',
      city: 'Turin, Italy',
      referee: 'Mohamed Lahyani (Chair)',
      weather: 'Indoor Hard Court',
      broadcast: ['Tennis TV', 'SuperSport Tennis'],
      ticketUrl: '',
      votes: { home: 410, draw: 0, away: 425 },
      events: [
        { id: 't1', minute: 'Set 3 | 5-4', type: 'point', side: 'home', player: 'Carlos Alcaraz', assist: '', detail: 'Forehand drop-shot winner to hold for 5-4', score: '5-4' },
        { id: 't2', minute: 'Set 2 | 4-6', type: 'period_break', side: 'away', player: 'Jannik Sinner', assist: '', detail: '131 mph service ace levels the match at one set all', score: '1-1 Sets' }
      ],
      stats: [
        { label: 'Aces', home: 9, away: 12, unit: '' },
        { label: '1st Serve Points Won', home: 76, away: 79, unit: '%' },
        { label: 'Winners', home: 34, away: 31, unit: '' },
        { label: 'Break Points Saved', home: 4, away: 5, unit: '' }
      ],
      lineups: {
        homeXI: [{ num: 2, name: 'Carlos Alcaraz (ESP)', pos: 'Right-Handed' }],
        awayXI: [{ num: 1, name: 'Jannik Sinner (ITA)', pos: 'Right-Handed' }],
        bench: ['Kenya Spotlight: Angela Okutoyi (KEN) - WTA Tour Winner 6-3, 6-2'],
        injuries: []
      },
      h2h: {
        homeWins: 6,
        draws: 0,
        awayWins: 4,
        homeForm: ['W', 'W', 'W', 'L', 'W'],
        awayForm: ['W', 'W', 'W', 'W', 'W'],
        meetings: [
          { date: 'Oct 2026', comp: 'Beijing Open Final', home: 'Alcaraz', away: 'Sinner', score: '6-7, 6-4, 7-6' }
        ]
      }
    },

    {
      id: 'ms-nsl-009',
      sport: 'football',
      leagueId: 'nsl-ke',
      leagueName: 'National Super League (NSL)',
      shortLeague: 'Kenya NSL',
      country: 'Kenya',
      regionCode: 'KE',
      isKenya: true,
      status: 'upcoming',
      liveClock: '20:00',
      periodDetail: 'Promotion Six-Pointer',
      kickoffDate: today,
      kickoffTime: '20:00',
      homeTeam: { id: 'nairobi-utd', name: 'Nairobi United', short: 'NBU', color: '#0C5DA5', formation: '4-3-3' },
      awayTeam: { id: 'kibera-bs', name: 'Kibera Black Stars', short: 'KBS', color: '#1E293B', formation: '4-4-2' },
      homeScore: 0,
      awayScore: 0,
      venue: 'Dandora Stadium',
      shortVenue: 'Dandora Stadium',
      city: 'Nairobi, Kenya',
      referee: 'Dickens Mimisa',
      weather: '20C | Floodlit Turf',
      broadcast: ['FKF NSL Digital Stream'],
      ticketUrl: 'https://tikiti.co.ke',
      votes: { home: 224, draw: 95, away: 198 },
      events: [],
      stats: [
        { label: 'Season Win Rate', home: 71, away: 53, unit: '%' },
        { label: 'Goals Per Match', home: 1.7, away: 1.3, unit: '' }
      ],
      lineups: {
        homeXI: [{ num: 9, name: 'Isaac Omondi', pos: 'ST' }, { num: 7, name: 'Enock Machaka', pos: 'RW' }],
        awayXI: [{ num: 10, name: 'Felix Ouma', pos: 'CAM' }],
        bench: ['Confirmed lineups 45m before kickoff'],
        injuries: []
      },
      h2h: {
        homeWins: 2,
        draws: 1,
        awayWins: 1,
        homeForm: ['W', 'W', 'W', 'D', 'W'],
        awayForm: ['W', 'W', 'L', 'D', 'W'],
        meetings: [{ date: 'May 2026', comp: 'NSL', home: 'Kibera Black Stars', away: 'Nairobi United', score: '1 - 1' }]
      }
    },

    {
      id: 'ms-kusa-010',
      sport: 'basketball',
      leagueId: 'kusa-county',
      leagueName: 'KUSA University & County Leagues',
      shortLeague: 'KUSA Varsity',
      country: 'Kenya',
      regionCode: 'KE',
      isKenya: true,
      status: 'upcoming',
      liveClock: '20:30',
      periodDetail: 'Varsity Final',
      kickoffDate: today,
      kickoffTime: '20:30',
      homeTeam: { id: 'uon-terror', name: 'UoN Terror', short: 'UON', color: '#0C5DA5', formation: 'Starting 5' },
      awayTeam: { id: 'strathmore-blades', name: 'Strathmore Blades', short: 'STR', color: '#1E293B', formation: 'Starting 5' },
      homeScore: 0,
      awayScore: 0,
      venue: 'Nyayo National Gymnasium',
      shortVenue: 'Nyayo Gym',
      city: 'Nairobi, Kenya',
      referee: 'KBF Crew',
      weather: 'Indoor Hardwood',
      broadcast: ['KTN Sports', 'Monte Campus Stream'],
      ticketUrl: 'https://mookh.com',
      votes: { home: 318, draw: 0, away: 289 },
      events: [],
      stats: [
        { label: 'Points Per Game', home: 76, away: 74, unit: '' },
        { label: 'Rebounds Per Game', home: 41, away: 39, unit: '' }
      ],
      lineups: {
        homeXI: [{ num: 1, name: 'Eugene Adera', pos: 'PG' }],
        awayXI: [{ num: 12, name: 'Garang Diing', pos: 'PF' }],
        bench: [],
        injuries: []
      },
      h2h: {
        homeWins: 3,
        draws: 0,
        awayWins: 2,
        homeForm: ['W', 'W', 'W', 'W', 'W'],
        awayForm: ['W', 'W', 'L', 'W', 'W'],
        meetings: [{ date: 'Sep 2026', comp: 'KUSA Conf', home: 'UoN Terror', away: 'Strathmore Blades', score: '72 - 68' }]
      }
    },

    {
      id: 'ms-crc-011',
      sport: 'cricket',
      leagueId: 'epl',
      leagueName: 'ICC T20 Africa Qualifier',
      shortLeague: 'ICC T20 Africa',
      country: 'Kenya',
      regionCode: 'KE',
      isKenya: true,
      status: 'finished',
      liveClock: 'FT',
      periodDetail: 'Kenya won by 24 runs',
      kickoffDate: today,
      kickoffTime: '10:30',
      homeTeam: { id: 'kenya-cricket', name: 'Kenya Cricket XI', short: 'KEN', color: '#0C5DA5', formation: '178/5 (20)' },
      awayTeam: { id: 'uganda-cricket', name: 'Uganda Cricket Cranes', short: 'UGA', color: '#334155', formation: '154/9 (20)' },
      homeScore: 178,
      awayScore: 154,
      venue: 'Nairobi Gymkhana Club',
      shortVenue: 'Nairobi Gymkhana',
      city: 'Nairobi, Kenya',
      referee: 'ICC Africa Panel',
      weather: '24C | Clear',
      broadcast: ['ICC.tv', 'KBC Sport'],
      ticketUrl: '',
      votes: { home: 342, draw: 0, away: 278 },
      events: [
        { id: 'c1', minute: '19.4 ov', type: 'fulltime', side: 'home', player: 'Shem Ngoche', assist: '', detail: '3-wicket haul seals East Africa derby win for Kenya', score: '178/5 - 154/9' },
        { id: 'c2', minute: '14.2 ov', type: 'goal', side: 'home', player: 'Rakep Patel', assist: '', detail: '64 not out off 36 balls (5 fours, 4 sixes)', score: '178/5' }
      ],
      stats: [
        { label: 'Run Rate (RPO)', home: 8.9, away: 7.7, unit: '' },
        { label: 'Sixes Hit', home: 9, away: 5, unit: '' },
        { label: 'Dot Ball %', home: 32, away: 44, unit: '%' }
      ],
      lineups: {
        homeXI: [{ num: 17, name: 'Rakep Patel (C)', pos: 'All-Rounder' }, { num: 10, name: 'Collins Obuya', pos: 'Batter' }],
        awayXI: [{ num: 8, name: 'Brian Masaba', pos: 'Captain' }],
        bench: [],
        injuries: []
      },
      h2h: {
        homeWins: 3,
        draws: 0,
        awayWins: 2,
        homeForm: ['W', 'W', 'L', 'W', 'W'],
        awayForm: ['L', 'W', 'W', 'W', 'L'],
        meetings: [{ date: 'Jun 2026', comp: 'Continent Cup', home: 'Kenya', away: 'Uganda', score: '165/6 - 161/8' }]
      }
    },

    {
      id: 'ms-mma-012',
      sport: 'combat',
      leagueId: 'epl',
      leagueName: 'UFC Championship / Africa Fight Night',
      shortLeague: 'UFC Fight Night',
      country: 'Global',
      regionCode: 'UFC',
      isKenya: false,
      status: 'upcoming',
      liveClock: '23:00',
      periodDetail: '5 Rounds | Middleweight',
      kickoffDate: tomorrow,
      kickoffTime: '23:00',
      homeTeam: { id: 'du-plessis', name: 'Dricus Du Plessis (RSA)', short: 'DDP', color: '#0C5DA5', formation: '22-2-0' },
      awayTeam: { id: 'adesanya', name: 'Israel Adesanya (NGA)', short: 'ADE', color: '#1E293B', formation: '24-4-0' },
      homeScore: 0,
      awayScore: 0,
      venue: 'T-Mobile Arena',
      shortVenue: 'T-Mobile Arena',
      city: 'Las Vegas, NV',
      referee: 'Herb Dean',
      weather: 'Octagon Indoor',
      broadcast: ['SuperSport Action', 'UFC Fight Pass'],
      ticketUrl: '',
      votes: { home: 412, draw: 14, away: 489 },
      events: [],
      stats: [
        { label: 'Significant Strikes / Min', home: 6.2, away: 4.1, unit: '' },
        { label: 'Takedown Accuracy', home: 51, away: 38, unit: '%' }
      ],
      lineups: {
        homeXI: [{ num: 1, name: 'Dricus Du Plessis (Champion)', pos: '185 lbs' }],
        awayXI: [{ num: 2, name: 'Israel Adesanya (Challenger)', pos: '184.5 lbs' }],
        bench: ['Undercard Spotlight: Rayton Okwiri (KEN) - Middleweight Pro Boxing Co-Feature'],
        injuries: []
      },
      h2h: {
        homeWins: 1,
        draws: 0,
        awayWins: 0,
        homeForm: ['W', 'W', 'W', 'W', 'W'],
        awayForm: ['L', 'L', 'W', 'L', 'W'],
        meetings: [{ date: 'Aug 2025', comp: 'UFC 305', home: 'Du Plessis', away: 'Adesanya', score: 'SUB R4' }]
      }
    },

    {
      id: 'ms-swm-013',
      sport: 'swimming',
      leagueId: 'wrc-safari',
      leagueName: 'Africa Aquatics Zone III Championships',
      shortLeague: 'Africa Aquatics',
      country: 'Kenya',
      regionCode: 'KE',
      isKenya: true,
      status: 'finished',
      liveClock: 'FINAL',
      periodDetail: '100m Freestyle Gold',
      kickoffDate: yesterday,
      kickoffTime: '15:30',
      homeTeam: { id: 'kenya-aquatics', name: 'Team Kenya Aquatics', short: 'KEN', color: '#0C5DA5', formation: '248 Pts' },
      awayTeam: { id: 'sa-aquatics', name: 'South Africa Swim', short: 'RSA', color: '#1D78C1', formation: '236 Pts' },
      homeScore: 248,
      awayScore: 236,
      venue: 'Kasarani Aquatic Stadium',
      shortVenue: 'Kasarani Aquatics',
      city: 'Nairobi, Kenya',
      referee: 'World Aquatics Officials',
      weather: '26C | Olympic Pool',
      broadcast: ['KBC Sport', 'Kenya Aquatics Live'],
      ticketUrl: '',
      votes: { home: 195, draw: 0, away: 160 },
      events: [
        { id: 'sw1', minute: 'Event 18', type: 'goal', side: 'home', player: 'Ridhwan Abubakar (KEN)', assist: '', detail: "50.12s Championship Record in Men's 100m Freestyle", score: '1st' }
      ],
      stats: [
        { label: 'Gold Medals', home: 11, away: 9, unit: '' },
        { label: 'Relay Podiums', home: 4, away: 4, unit: '' }
      ],
      lineups: {
        homeXI: [{ num: 1, name: 'Ridhwan Abubakar (KEN)', pos: 'Freestyle' }, { num: 2, name: 'Maria Brunlehner (KEN)', pos: 'Sprint' }],
        awayXI: [{ num: 3, name: 'Pieter Coetze (RSA)', pos: 'Backstroke' }],
        bench: [],
        injuries: []
      },
      h2h: { homeWins: 1, draws: 0, awayWins: 2, homeForm: ['W', 'W', 'L', 'W', 'W'], awayForm: ['W', 'W', 'W', 'L', 'W'], meetings: [] }
    },

    {
      id: 'ms-cyc-014',
      sport: 'cycling',
      leagueId: 'wrc-safari',
      leagueName: 'Migration Gravel Race | Maasai Mara',
      shortLeague: 'Migration Gravel',
      country: 'Kenya',
      regionCode: 'KE',
      isKenya: true,
      status: 'live',
      liveClock: 'KM 142/168',
      periodDetail: 'Stage 3 Queen Stage',
      kickoffDate: today,
      kickoffTime: '08:00',
      homeTeam: { id: 'safari-simbaz', name: 'Jordan Schleck (Safari Simbaz)', short: 'SIM', color: '#0C5DA5', formation: 'Breakaway' },
      awayTeam: { id: 'uci-pro', name: 'Lachlan Morton (EF Pro)', short: 'EF', color: '#1D78C1', formation: 'Lead Duo' },
      homeScore: 142,
      awayScore: 141,
      venue: 'Maasai Mara Conservancy Trails',
      shortVenue: 'Maasai Mara',
      city: 'Narok, Kenya',
      referee: 'UCI Gravel Commissaire',
      weather: '25C | Dry Savannah Wind',
      broadcast: ['GCN Highlights', 'SuperSport Blitz'],
      ticketUrl: '',
      votes: { home: 175, draw: 0, away: 184 },
      events: [
        { id: 'cy1', minute: 'KM 138', type: 'goal', side: 'home', player: 'Safari Simbaz Lead', assist: '', detail: 'Attack on Aitong escarpment opens +18s gap', score: '+18s' }
      ],
      stats: [
        { label: 'Avg Speed (km/h)', home: 34, away: 34, unit: '' },
        { label: 'Elevation Gain (m)', home: 2140, away: 2140, unit: 'm' }
      ],
      lineups: { homeXI: [{ num: 11, name: 'Safari Simbaz Elite (EA)', pos: 'GC Leader' }], awayXI: [{ num: 1, name: 'Lachlan Morton (AUS)', pos: 'EF Education' }], bench: [], injuries: [] },
      h2h: { homeWins: 1, draws: 0, awayWins: 1, homeForm: ['W', 'W', 'D', 'W', 'W'], awayForm: ['W', 'W', 'W', 'L', 'W'], meetings: [] }
    },

    {
      id: 'ms-tt-015',
      sport: 'table_tennis',
      leagueId: 'epl',
      leagueName: 'ITTF-Africa Cup & WTT Showcase',
      shortLeague: 'ITTF-Africa Cup',
      country: 'Kenya / Africa',
      regionCode: 'KE',
      isKenya: true,
      status: 'finished',
      liveClock: 'FT',
      periodDetail: '11-8, 9-11, 11-7, 11-9, 11-8',
      kickoffDate: yesterday,
      kickoffTime: '17:00',
      homeTeam: { id: 'quadri-aruna', name: 'Quadri Aruna (NGA)', short: 'ARU', color: '#0C5DA5', formation: 'Seed #1' },
      awayTeam: { id: 'omar-assar', name: 'Omar Assar (EGY)', short: 'ASS', color: '#1E293B', formation: 'Seed #2' },
      homeScore: 4,
      awayScore: 1,
      venue: 'Kasarani Indoor Gymnasium',
      shortVenue: 'Kasarani Gym',
      city: 'Nairobi, Kenya',
      referee: 'ITTF Umpire',
      weather: 'Indoor Table 1',
      broadcast: ['WTT Live Stream', 'KBC Sport'],
      ticketUrl: '',
      votes: { home: 230, draw: 0, away: 205 },
      events: [
        { id: 'tt1', minute: 'Game 5', type: 'fulltime', side: 'home', player: 'Quadri Aruna', assist: '', detail: 'Forehand topspin winner clinches title 11-8', score: '4 - 1' }
      ],
      stats: [
        { label: 'Service Points Won', home: 64, away: 55, unit: '%' },
        { label: 'Max Rally Shots', home: 21, away: 21, unit: '' }
      ],
      lineups: { homeXI: [{ num: 1, name: 'Quadri Aruna', pos: 'Forehand Attacker' }], awayXI: [{ num: 2, name: 'Omar Assar', pos: 'All-Round' }], bench: ['Brian Mutua (KEN) - Quarterfinalist'], injuries: [] },
      h2h: { homeWins: 5, draws: 0, awayWins: 5, homeForm: ['W', 'W', 'W', 'L', 'W'], awayForm: ['L', 'W', 'W', 'W', 'W'], meetings: [] }
    },

    {
      id: 'ms-nfl-016',
      sport: 'american_football',
      leagueId: 'nba',
      leagueName: 'NFL Sunday Night Football',
      shortLeague: 'NFL Primetime',
      country: 'USA',
      regionCode: 'USA',
      isKenya: false,
      status: 'upcoming',
      liveClock: '00:25',
      periodDetail: 'AFC Blockbuster',
      kickoffDate: tomorrow,
      kickoffTime: '00:25',
      homeTeam: { id: 'chiefs', name: 'Kansas City Chiefs', short: 'KC', color: '#0C5DA5', formation: '11-1' },
      awayTeam: { id: 'bills', name: 'Buffalo Bills', short: 'BUF', color: '#1D78C1', formation: '10-2' },
      homeScore: 0,
      awayScore: 0,
      venue: 'Arrowhead Stadium',
      shortVenue: 'Arrowhead',
      city: 'Kansas City, MO',
      referee: 'Bill Vinovich',
      weather: '3C | Clear Night',
      broadcast: ['ESPN Africa', 'NFL Game Pass / DAZN'],
      ticketUrl: '',
      votes: { home: 360, draw: 0, away: 344 },
      events: [],
      stats: [
        { label: 'Passing Yards / Game', home: 256, away: 248, unit: 'yds' },
        { label: '3rd Down Efficiency', home: 49, away: 46, unit: '%' }
      ],
      lineups: { homeXI: [{ num: 15, name: 'Patrick Mahomes', pos: 'QB' }, { num: 87, name: 'Travis Kelce', pos: 'TE' }], awayXI: [{ num: 17, name: 'Josh Allen', pos: 'QB' }], bench: [], injuries: [] },
      h2h: { homeWins: 3, draws: 0, awayWins: 2, homeForm: ['W', 'W', 'W', 'L', 'W'], awayForm: ['W', 'W', 'W', 'W', 'W'], meetings: [{ date: 'Jan 2026', comp: 'AFC Playoffs', home: 'Bills', away: 'Chiefs', score: '24 - 27' }] }
    },

    {
      id: 'ms-esp-017',
      sport: 'esports',
      leagueId: 'kusa-county',
      leagueName: 'Nairobi Esports Major | EA FC & CS2',
      shortLeague: 'Nairobi Esports Major',
      country: 'Kenya',
      regionCode: 'KE',
      isKenya: true,
      status: 'live',
      liveClock: 'MAP 3 LIVE',
      periodDetail: 'Bo3 Grand Final (1 - 1)',
      kickoffDate: today,
      kickoffTime: '18:30',
      homeTeam: { id: 'viboyo-gaming', name: 'Nairobi 254 Esports', short: 'N254', color: '#0C5DA5', formation: '5v5 Roster' },
      awayTeam: { id: 'joburg-titans', name: 'Joburg Pulse Gaming', short: 'JPG', color: '#1E293B', formation: '5v5 Roster' },
      homeScore: 1,
      awayScore: 1,
      venue: 'Sarit Expo Arena',
      shortVenue: 'Sarit Arena',
      city: 'Westlands, Nairobi',
      referee: 'ESK Tournament Admin',
      weather: 'LAN Stage',
      broadcast: ['Twitch EsportsKenya', 'YouTube Gaming Live'],
      ticketUrl: 'https://mookh.com',
      votes: { home: 290, draw: 0, away: 175 },
      events: [
        { id: 'es1', minute: 'Round 18', type: 'goal', side: 'home', player: 'KiptooFPS', assist: 'ShujaaAce', detail: '1v3 clutch defuse puts Nairobi 254 ahead 10-8 on Decider Map', score: '1-1 (10-8)' }
      ],
      stats: [
        { label: 'Headshot / Precision %', home: 58, away: 52, unit: '%' },
        { label: 'Opening Duels Won', home: 13, away: 9, unit: '' }
      ],
      lineups: { homeXI: [{ num: 1, name: 'KiptooFPS (IGL)', pos: 'Captain' }, { num: 2, name: 'ShujaaAce', pos: 'AWPer' }], awayXI: [{ num: 1, name: 'Jozi Frost', pos: 'Entry' }], bench: [], injuries: [] },
      h2h: { homeWins: 2, draws: 0, awayWins: 1, homeForm: ['W', 'W', 'W', 'W', 'L'], awayForm: ['W', 'L', 'W', 'W', 'W'], meetings: [] }
    },

    {
      id: 'ms-ucl-018',
      sport: 'football',
      leagueId: 'ucl',
      leagueName: 'UEFA Champions League',
      shortLeague: 'Champions League',
      country: 'Europe',
      regionCode: 'EUR',
      isKenya: false,
      status: 'upcoming',
      liveClock: '23:00',
      periodDetail: 'Matchday 7',
      kickoffDate: tomorrow,
      kickoffTime: '23:00',
      homeTeam: { id: 'real-madrid', name: 'Real Madrid', short: 'RMA', color: '#1E293B', formation: '4-3-3' },
      awayTeam: { id: 'barcelona', name: 'FC Barcelona', short: 'BAR', color: '#0C5DA5', formation: '4-2-3-1' },
      homeScore: 0,
      awayScore: 0,
      venue: 'Estadio Santiago Bernabeu',
      shortVenue: 'Bernabeu',
      city: 'Madrid, Spain',
      referee: 'Szymon Marciniak',
      weather: '11C | Roof Closed',
      broadcast: ['SuperSport Grandstand', 'Canal+ Champions'],
      ticketUrl: '',
      votes: { home: 710, draw: 245, away: 735 },
      events: [],
      stats: [
        { label: 'UCL Goals Scored', home: 13, away: 21, unit: '' },
        { label: 'Avg Possession', home: 55, away: 61, unit: '%' }
      ],
      lineups: {
        homeXI: [{ num: 9, name: 'Kylian Mbappe', pos: 'ST' }, { num: 7, name: 'Vinicius Junior', pos: 'LW' }, { num: 5, name: 'Jude Bellingham', pos: 'CAM' }],
        awayXI: [{ num: 9, name: 'Robert Lewandowski', pos: 'ST' }, { num: 19, name: 'Lamine Yamal', pos: 'RW' }, { num: 8, name: 'Pedri', pos: 'CM' }],
        bench: [],
        injuries: []
      },
      h2h: {
        homeWins: 3,
        draws: 0,
        awayWins: 2,
        homeForm: ['W', 'L', 'W', 'W', 'D'],
        awayForm: ['W', 'W', 'W', 'W', 'W'],
        meetings: [{ date: 'Oct 2026', comp: 'La Liga', home: 'Real Madrid', away: 'FC Barcelona', score: '0 - 4' }]
      }
    },

    {
      id: 'ms-fkf-019',
      sport: 'football',
      leagueId: 'fkf-pl',
      leagueName: 'FKF Premier League',
      shortLeague: 'FKF Premier League',
      country: 'Kenya',
      regionCode: 'KE',
      isKenya: true,
      status: 'finished',
      liveClock: 'FT',
      periodDetail: 'HT 1 - 0 | Full Time',
      kickoffDate: yesterday,
      kickoffTime: '15:00',
      homeTeam: { id: 'shabana-fc', name: 'Shabana FC', short: 'SHA', color: '#0C5DA5', formation: '4-4-2' },
      awayTeam: { id: 'tusker-fc', name: 'Tusker FC', short: 'TUS', color: '#334155', formation: '4-2-3-1' },
      homeScore: 2,
      awayScore: 1,
      venue: 'Gusii Stadium',
      shortVenue: 'Gusii Stadium',
      city: 'Kisii, Kenya',
      referee: 'Brooke Philip',
      weather: '22C | Full Gusii Stand',
      broadcast: ['Azam Sports 2 HD', 'KBC Radio Taifa'],
      ticketUrl: '',
      votes: { home: 430, draw: 112, away: 280 },
      events: [
        { id: 'sh1', minute: "90+4'", type: 'fulltime', side: 'neutral', player: 'Full Time', assist: '', detail: 'Shabana claim all 3 points in front of Gusii fans', score: '2 - 1' },
        { id: 'sh2', minute: "79'", type: 'goal', side: 'home', player: 'Brian Michira', assist: 'Mathew Tegisi', detail: '25-yard free-kick strike', score: '2 - 1' },
        { id: 'sh3', minute: "61'", type: 'goal', side: 'away', player: 'Ryan Ogam', assist: 'Shaphan Oyugi', detail: 'Close-range finish inside six-yard box', score: '1 - 1' },
        { id: 'sh4', minute: "24'", type: 'goal', side: 'home', player: 'Mathew Tegisi', assist: 'Brian Michira', detail: 'Quick transition strike', score: '1 - 0' }
      ],
      stats: [
        { label: 'Ball Possession', home: 48, away: 52, unit: '%' },
        { label: 'Total Shots', home: 12, away: 10, unit: '' },
        { label: 'Shots on Target', home: 5, away: 4, unit: '' }
      ],
      lineups: {
        homeXI: [{ num: 10, name: 'Brian Michira', pos: 'CAM' }, { num: 9, name: 'Mathew Tegisi', pos: 'ST' }],
        awayXI: [{ num: 14, name: 'Ryan Ogam', pos: 'ST' }, { num: 8, name: 'Shaphan Oyugi', pos: 'CM' }],
        bench: [],
        injuries: []
      },
      h2h: {
        homeWins: 2,
        draws: 1,
        awayWins: 2,
        homeForm: ['W', 'W', 'L', 'D', 'W'],
        awayForm: ['D', 'W', 'W', 'D', 'L'],
        meetings: [{ date: 'Apr 2026', comp: 'FKF PL', home: 'Tusker FC', away: 'Shabana FC', score: '0 - 1' }]
      }
    }
  ];
}

export function resolveTeamProfile(teamId, fallbackName = 'Sports Club', fallbackColor = '#0C5DA5', sport = 'football') {
  if (TEAMS[teamId]) return TEAMS[teamId];

  let foundLeague = LEAGUES[0];
  let row = null;
  for (const lg of LEAGUES) {
    const matchRow = lg.standings.find((s) => s.teamId === teamId || s.team.toLowerCase() === fallbackName.toLowerCase());
    if (matchRow) {
      row = matchRow;
      foundLeague = lg;
      break;
    }
  }

  const name = row ? row.team : fallbackName;
  const short = row ? row.short : name.slice(0, 3).toUpperCase();
  const color = row ? row.color : fallbackColor;

  return {
    id: teamId || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name,
    nickname: `${foundLeague.country} Contenders`,
    short,
    color,
    sport: foundLeague.sport || sport,
    leagueId: foundLeague.id,
    leagueName: foundLeague.name,
    country: `${foundLeague.country} (${foundLeague.regionCode})`,
    founded: 1978,
    stadium: foundLeague.isKenya ? 'Nyayo / Kasarani Complex' : 'Main Championship Arena',
    capacity: '35,000',
    coach: 'Head Technical Director',
    trophies: [`${foundLeague.shortName} Championship Contender`, 'National Cup Finalist'],
    squad: [
      { id: `${teamId}-cap`, name: `${short} Captain #10`, number: 10, pos: 'Playmaker', age: 25, nat: foundLeague.regionCode, goals: 9, assists: 7, rating: 8.1 },
      { id: `${teamId}-str`, name: `${short} Lead Striker #9`, number: 9, pos: 'Forward', age: 23, nat: foundLeague.regionCode, goals: 11, assists: 3, rating: 7.9 },
      { id: `${teamId}-mid`, name: `${short} Engine #8`, number: 8, pos: 'Midfield', age: 24, nat: foundLeague.regionCode, goals: 4, assists: 6, rating: 7.6 },
      { id: `${teamId}-def`, name: `${short} Defender #4`, number: 4, pos: 'Defender', age: 27, nat: foundLeague.regionCode, goals: 2, assists: 1, rating: 7.5 },
      { id: `${teamId}-gk`, name: `${short} Keeper #1`, number: 1, pos: 'Keeper', age: 28, nat: foundLeague.regionCode, goals: 0, assists: 0, rating: 7.7 }
    ]
  };
}

export function resolvePlayerProfile(playerNameOrId, hintTeamName = '') {
  const needle = (playerNameOrId || '').toLowerCase();
  for (const team of Object.values(TEAMS)) {
    const found = team.squad.find(
      (p) => p.id.toLowerCase() === needle || p.name.toLowerCase() === needle
    );
    if (found) {
      return {
        ...found,
        teamId: team.id,
        teamName: team.name,
        teamColor: team.color,
        leagueName: team.leagueName,
        appearances: 18,
        minutes: 1520,
        recentRatings: [7.8, 8.4, 7.6, 8.9, found.rating]
      };
    }
  }

  for (const lg of LEAGUES) {
    const sc = [...(lg.scorers || []), ...(lg.assists || [])].find(
      (s) => s.playerId === needle || s.name.toLowerCase() === needle
    );
    if (sc) {
      return {
        id: sc.playerId,
        name: sc.name,
        number: 10,
        pos: sc.extra || 'Starter',
        age: 24,
        nat: `${lg.regionCode} | ${lg.country}`,
        goals: typeof sc.value === 'number' ? sc.value : 14,
        assists: 6,
        rating: 8.3,
        teamId: sc.team.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        teamName: sc.team,
        teamColor: '#0C5DA5',
        leagueName: lg.name,
        appearances: 17,
        minutes: 1460,
        recentRatings: [7.9, 8.2, 8.5, 7.7, 8.4]
      };
    }
  }

  const cleanName = playerNameOrId || 'Featured Athlete';
  return {
    id: cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name: cleanName,
    number: 7,
    pos: 'First-Team Starter',
    age: 24,
    nat: 'PRO',
    goals: 7,
    assists: 5,
    rating: 7.9,
    teamId: (hintTeamName || 'club').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    teamName: hintTeamName || 'Monte All-Stars',
    teamColor: '#0C5DA5',
    leagueName: 'Championship Division',
    appearances: 16,
    minutes: 1340,
    recentRatings: [7.5, 7.8, 8.1, 7.7, 8.0]
  };
}
