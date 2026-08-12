import appConfig from './appConfig.json';

// ─── Service Registry & Config loaded from appConfig.json ────────────────────
export const DEFAULT_BASE_URL  = appConfig.baseUrl || '/api-gw';
export const DEFAULT_SECRET    = appConfig.secret  || 'captainamerica';
export const DEFAULT_URL_MODE  = appConfig.urlMode || 'gateway'; // 'gateway' | 'port'
export const SERVICES          = appConfig.services || [];

export const OBSERVABILITY_PATH = '/observability';

export const LOG_LEVELS = ['error', 'warn', 'info', 'debug'];

export const THEMES = [
  { id: 'midnight',  label: '🌑 Midnight Indigo', accent: '#6366f1' },
  { id: 'cyberpunk', label: '⚡ Cyberpunk Cyan',  accent: '#06b6d4' },
  { id: 'dracula',   label: '🔮 Dracula Purple',  accent: '#cba6f7' },
  { id: 'light',     label: '☀️ Light Clean',     accent: '#4f46e5' },
];
