// ══════════════════════════════════════════════════════════════════
// STUDIO AGNES INTÉGRAL — configuration commune
// Protocoles repris des codes sources (Cinéma Studio 68b448, NewsReel Studio v2,
// Style Studio 618dc3, Style Forge v5 — versions corrigées « Maia »)
// ══════════════════════════════════════════════════════════════════
const STUDIO_VERSION = '1.0 — décembre 2026';
const API_BASE = 'https://apihub.agnes-ai.com/v1';
const POLL_BASE = 'https://apihub.agnes-ai.com/agnesapi';
const TEXT_MODELS = ['agnes-2.5-flash','agnes-3.0-flash'];
const IMAGE_MODELS = ['agnes-image-2.5-flash','agnes-image-2.1-flash'];
// agnes-video-v2.0 n'existe plus depuis le 10/10/2026 (readme Maia) → 2.5-flash, mode keyframe
const MODEL_VIDEO = 'agnes-video-2.5-flash';
const VIDEO_RATIO = '9:16';
const VIDEO_SIZE = '720P';
const VIDEO_FIRST_POLL_DELAY_SEC = 60;
const VIDEO_POLL_INTERVALS = [8, 8, 12, 12, 20, 20, 25];
const VIDEO_MAX_POLL_ATTEMPTS = 100;
const VIDEO_INTERVAL_PER_KEY_MS = 75000;
const IMAGE_PARALLEL = 3;
const IMAGE_INTERVAL_MS = 3400;

// Stockage : noms propres à ce studio (conseil Maia : ne jamais réutiliser ceux d'un autre outil)
const API_KEYS_STORAGE = 'agnes_studio_integral_keys_v1';
const LEGACY_KEY_STORAGES = ['jt861_api_keys_v1','cinema_studio_api_keys_v5'];
const LEGACY_SINGLE_KEY = 'agnes_api_key';
const PROJECT_STORAGE = 'agnes_studio_integral_project_v1';
const TIMING_STORAGE = 'agnes_studio_integral_timing_v1';
const DEFAULT_TOPIC = 'actualité France';
const DEBUG_MAX = 800;

const state = {
  keyPool: [],
  isRunning: false,
  stopRequested: false,
  runningMode: null,
  workingPollUrlBuilder: null,
  textModelIdx: 0,
  imageModelIdx: 0,
  waiter: null,
  isPlayingFilm: false,
  playRAF: null,
  voiceEnabled: true,
  mode: 'catalogue',
  media: [],          // journal des médias {kind,url,label,t}
  lastPrompts: [],    // inspecteur de prompts
  timings: {image:[],video:[],text:[]}
};
