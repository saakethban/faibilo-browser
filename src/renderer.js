const HOME_URL = 'faibilo://start';
const SETTINGS_URL = 'faibilo://settings';
const START_PAGE_URL = new URL('./start.html', window.location.href).href;
const SEARCH_URL = 'https://www.google.com/search?q=';

const TOGGLE_ACTIVE_MEDIA_JS = `
  (() => {
    const mediaElements = [
      ...Array.from(document.querySelectorAll('video')),
      ...Array.from(document.querySelectorAll('audio'))
    ];
    const isValid = (item) => item.readyState >= 1 && (item.tagName === 'AUDIO' || (item.videoWidth > 0 && item.videoHeight > 0));
    let el = mediaElements.find((item) => !item.paused && !item.ended && !item.muted && isValid(item));
    if (!el) el = mediaElements.find((item) => !item.paused && !item.ended && isValid(item));
    if (!el) {
      el = mediaElements.find((item) => item.paused && !item.ended && item.currentTime > 0 && isValid(item));
    }
    if (!el) {
      el = mediaElements.find((item) => item.paused && !item.ended && isValid(item));
    }
    if (!el) return null;
    if (el.paused) {
      const playResult = el.play();
      if (playResult && typeof playResult.catch === 'function') playResult.catch(() => {});
    } else {
      el.pause();
    }
    return !el.paused;
  })()
`;
const INITIAL_URL = new URLSearchParams(window.location.search).get('url');
const IS_INCOGNITO = new URLSearchParams(window.location.search).get('incognito') === 'true';
const SETTINGS_TAB_ID = 'settings-tab';
const STORAGE_KEYS = {
  bookmarks: 'faibilo.bookmarks',
  history: 'faibilo.history',
  downloads: 'faibilo.downloads',
  settings: 'faibilo.settings',
  favorites: 'faibilo.favorites',
  quickLinks: 'faibilo.quickLinks'
};

const THEME_PRESET_PALETTES = {
  indigo: { accentColor: '#b69eff', componentBgColor: '#1c1d3b', borderColor: '#2f3258' },
  forest: { accentColor: '#6ee7b7', componentBgColor: '#151d19', borderColor: '#2b3d35' },
  midnight: { accentColor: '#7aa7ff', componentBgColor: '#11182b', borderColor: '#263455' },
  carbon: { accentColor: '#dadde2', componentBgColor: '#181a1c', borderColor: '#2c3035' },
  sunrise: { accentColor: '#ffb15d', componentBgColor: '#211814', borderColor: '#453229' },
  glass: { accentColor: '#8be2bf', componentBgColor: '#161e26', borderColor: '#2d3b38' }
};

const DEFAULT_APPEARANCE = {
  themePreset: 'glass',
  ...THEME_PRESET_PALETTES.glass
};

const ICONS = {
  'arrow-left': '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
  'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  'bell': '<path d="M10.27 21a2 2 0 0 0 3.46 0"/><path d="M3.26 15.33A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.67C19.41 13.86 18 12.33 18 8A6 6 0 0 0 6 8c0 4.33-1.41 5.86-2.74 7.33"/>',
  'camera': '<path d="M14.5 4 16 7h4a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h4l1.5-3z"/><circle cx="12" cy="13" r="3"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'chevron-up': '<path d="m18 15-6-6-6 6"/>',
  'clock': '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  'corner-down-left': '<path d="m9 10-5 5 5 5"/><path d="M20 4v7a4 4 0 0 1-4 4H4"/>',
  'download': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  'globe': '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 0 20"/><path d="M12 2a15.3 15.3 0 0 0 0 20"/>',
  'home': '<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/>',
  'lock': '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  'map-pin': '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  'menu': '<line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/>',
  'mic': '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
  'minus': '<path d="M5 12h14"/>',
  'panel-right': '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>',
  'plus': '<path d="M12 5v14"/><path d="M5 12h14"/>',
  'rotate-cw': '<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v7h-7"/>',
  'search': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  'settings': '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.09a2 2 0 0 1-1-1.74v-.51a2 2 0 0 1 1-1.72l.15-.1a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2Z"/><circle cx="12" cy="12" r="3"/>',
  'shield': '<path d="M20 13c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V5l8-3 8 3v8Z"/>',
  'shield-check': '<path d="M20 13c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V5l8-3 8 3v8Z"/><path d="m9 12 2 2 4-4"/>',
  'shield-alert': '<path d="M20 13c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V5l8-3 8 3v8Z"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
  'sidebar': '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
  'sparkles': '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3z"/>',
  'trash': '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  'square': '<rect x="6" y="6" width="12" height="12" rx="1.5"/>',
  'restore': '<rect x="5" y="8" width="10" height="10" rx="1.5"/><path d="M9 8V6.5A1.5 1.5 0 0 1 10.5 5H17.5A1.5 1.5 0 0 1 19 6.5V13.5A1.5 1.5 0 0 1 17.5 15H15"/>',
  'screen': '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
  'star': '<path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z"/>',
  'star-fill': '<path fill="currentColor" d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z"/>',
  'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  'x-circle': '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
  'more-vertical': '<circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="19" r="1.5"/>',
  'printer': '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6z"/>',
  'external-link': '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  'file-text': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>',
  'compass': '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
  'disc': '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/>',
  'zap': '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  'wifi-off': '<line x1="2" y1="2" x2="22" y2="22"/><path d="M8.5 16.5a5 5 0 0 1 7 0"/><path d="M2 8.82a15 15 0 0 1 4.17-2.65"/><path d="M10.66 5c4.01-.36 8.14.9 11.34 3.76"/><path d="M16.85 11.25a10 10 0 0 1 2.22 1.68"/><path d="M5 13a10 10 0 0 1 5.24-2.76"/><line x1="12" y1="20" x2="12.01" y2="20"/>',
  'alert-circle': '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
  'alert-triangle': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  'edit': '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/>',
  'palette': '<circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.563-2.512 5.563-5.563C21.437 6.438 17.203 2 12 2Z"/>'
};

const $ = (selector) => document.querySelector(selector);
const tabsEl = $('#tabs');
const tabsOverflowButton = $('#tabsOverflow');
const tabsMenu = $('#tabsMenu');
const tabsMenuList = $('#tabsMenuList');
const browserArea = $('#browserArea');
const address = $('#address');
const security = $('#security');
const reloadButton = $('#reload');
const bookmarkButton = $('#bookmark');
const bookmarksPopover = $('#bookmarksPopover');
const settingsPage = $('#settingsPage');
const sidePanel = $('#sidePanel');
const findbar = $('#findbar');
const findText = $('#findText');
const permissionModal = $('#permissionModal');
const screenshareModal = $('#screenshareModal');
const screenshareGrid = $('#screenshareGrid');
const screenshareEmpty = $('#screenshareEmpty');
const screenshareShareBtn = $('#screenshareShareBtn');
const screenshareCancelBtn = $('#screenshareCancelBtn');
const screenshareTabScreens = $('#screenshareTabScreens');
const screenshareTabWindows = $('#screenshareTabWindows');
const screenshareCountScreens = $('#screenshareCountScreens');
const screenshareCountWindows = $('#screenshareCountWindows');
const screenshareAudioCheck = $('#screenshareAudioCheck');
const appRedirectModal = $('#appRedirectModal');
const appRedirectAppName = $('#appRedirectAppName');
const appRedirectAppHighlight = $('#appRedirectAppHighlight');
const appRedirectOrigin = $('#appRedirectOrigin');
const appRedirectRememberCheck = $('#appRedirectRememberCheck');
const appRedirectCancelBtn = $('#appRedirectCancelBtn');
const appRedirectOpenBtn = $('#appRedirectOpenBtn');
const webDialogModal = $('#webDialogModal');
const webDialogIcon = $('#webDialogIcon');
const webDialogKicker = $('#webDialogKicker');
const webDialogTitle = $('#webDialogTitle');
const webDialogMessage = $('#webDialogMessage');
const webDialogInput = $('#webDialogInput');
const webDialogCancelBtn = $('#webDialogCancelBtn');
const webDialogOkBtn = $('#webDialogOkBtn');
const ambientGlow = $('#ambientGlow');
const mediaDisc = $('#mediaDisc');
const mediaDiscThumb = $('#mediaDiscThumb');
const menuButton = $('#menuButton');
const menuPopover = $('#menuPopover');
const menuZoomVal = $('#menuZoomVal');

let tabs = [];
let activeTabId = null;
let tabCounter = 0;
let closedTabs = [];
let bookmarks = readStore(STORAGE_KEYS.bookmarks, []);
let historyItems = readStore(STORAGE_KEYS.history, []);
let downloads = readStore(STORAGE_KEYS.downloads, []);
const DEFAULT_FAVORITE_APPS = [
  { id: 'youtube', name: 'YouTube', url: 'https://www.youtube.com', builtIn: true },
  { id: 'discord', name: 'Discord', url: 'https://discord.com/app', builtIn: true },
  { id: 'whatsapp', name: 'WhatsApp', url: 'https://web.whatsapp.com', builtIn: true },
  { id: 'spotify', name: 'Spotify', url: 'https://open.spotify.com', builtIn: true },
  { id: 'chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com', builtIn: true },
  { id: 'github', name: 'GitHub', url: 'https://github.com', builtIn: true },
  { id: 'gmail', name: 'Gmail', url: 'https://mail.google.com', builtIn: true },
  { id: 'reddit', name: 'Reddit', url: 'https://www.reddit.com', builtIn: true },
  { id: 'telegram', name: 'Telegram', url: 'https://web.telegram.org', builtIn: true },
  { id: 'notion', name: 'Notion', url: 'https://www.notion.so', builtIn: true },
  { id: 'twitter', name: 'X', url: 'https://x.com', builtIn: true }
];

let favoriteApps = readStore(STORAGE_KEYS.favorites, DEFAULT_FAVORITE_APPS);
if (!Array.isArray(favoriteApps) || favoriteApps.length === 0) {
  favoriteApps = [...DEFAULT_FAVORITE_APPS];
  writeStore(STORAGE_KEYS.favorites, favoriteApps);
}

const DEFAULT_QUICK_LINKS = [
  { id: 'google',    name: 'Google',    url: 'https://www.google.com' },
  { id: 'youtube',   name: 'YouTube',   url: 'https://www.youtube.com' },
  { id: 'github',    name: 'GitHub',    url: 'https://github.com' },
  { id: 'spotify',   name: 'Spotify',   url: 'https://open.spotify.com' },
  { id: 'whatsapp',  name: 'WhatsApp',  url: 'https://web.whatsapp.com' },
  { id: 'gmail',     name: 'Gmail',     url: 'https://mail.google.com' },
  { id: 'reddit',    name: 'Reddit',    url: 'https://www.reddit.com' },
  { id: 'notion',    name: 'Notion',    url: 'https://www.notion.so' }
];
let quickLinks = readStore(STORAGE_KEYS.quickLinks, DEFAULT_QUICK_LINKS);
let settings = {
  searchEngine: 'google',
  homeMode: 'start',
  customHome: '',
  ...DEFAULT_APPEARANCE,
  bookmarksNewTab: true,
  askDownloadLocation: false,
  blockAds: true,
  blockPopups: true,
  blockTrackers: true,
  autoSkipVideoAds: true,
  cosmeticFiltering: true,
  whitelistedDomains: [],
  customBlockRules: [],
  blockedCount: 0,
  fastMode: true,
  saveHistory: true,
  downloadPath: '',
  showSidebar: true,
  ambientVideoGlow: true,
  autoPageTheme: false,
  desktopMediaDisk: true,
  launchAtStartup: false,
  sleepingTabsEnabled: true,
  sleepingTabsTimeout: 15,
  efficiencyMode: false,
  predictivePreload: true,
  ...readStore(STORAGE_KEYS.settings, {})
};
let tabsRenderQueued = false;
let libraryRenderQueued = false;
let draggedTabId = null;
let activePermission = null;
let permissionQueue = [];
let rememberedPermissions = [];
let screenshareQueue = [];
let activeScreenshare = null;
let selectedScreenshareSourceId = null;
let currentScreenshareTab = 'screens';
let appRedirectQueue = [];
let activeAppRedirect = null;
let webDialogQueue = [];
let activeWebDialog = null;
let ambientSampleTimer = null;
let browserInBackground = false;
let pageThemeToken = 0;
let hiddenTabIds = [];
let currentMediaTabId = null;
let bootReadyPending = true;
let appReadySignaled = false;

function signalAppReadyOnce() {
  if (appReadySignaled) return;
  appReadySignaled = true;
  window.faibilo.notifyAppReady?.();
}

const DANGEROUS_SCHEMES = new Set(['file:', 'javascript:', 'data:', 'vbscript:', 'shell:', 'disk:']);
const WEB_SCHEMES = new Set(['http:', 'https:', 'about:', 'data:', 'blob:', 'faibilo:', 'file:', 'chrome:', 'javascript:', 'ws:', 'wss:', 'view-source:']);

function isExternalAppUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  const match = rawUrl.match(/^([a-z0-9+.-]+):/i);
  if (!match) return false;
  const protocol = match[1].toLowerCase() + ':';
  if (DANGEROUS_SCHEMES.has(protocol)) return false;
  return !WEB_SCHEMES.has(protocol);
}

function icon(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.search}</svg>`;
}

function paintStaticIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach((element) => {
    element.innerHTML = icon(element.dataset.icon);
  });
}

function readStore(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStore(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function queueStore(key, value) {
  const runWhenIdle = window.requestIdleCallback || ((callback) => setTimeout(callback, 1));
  runWhenIdle(() => writeStore(key, value), { timeout: 750 });
}

function sanitizeStoredPages() {
  bookmarks = bookmarks.filter((item) => item?.url?.startsWith('http'));
  historyItems = historyItems.filter((item) => item?.url?.startsWith('http'));
  writeStore(STORAGE_KEYS.bookmarks, bookmarks);
  writeStore(STORAGE_KEYS.history, historyItems);
}

function sanitizeFavoriteApps() {
  favoriteApps = favoriteApps
    .filter((app) => app?.name && app?.url?.startsWith('http'))
    .map((app, index) => ({
      ...app,
      id: app.id || `favorite-${Date.now()}-${index}`
    }));
  writeStore(STORAGE_KEYS.favorites, favoriteApps);
}

async function loadNativeSettings() {
  const nativeSettings = await window.faibilo.getSettings();
  settings = { ...settings, ...nativeSettings };
  writeStore(STORAGE_KEYS.settings, settings);
  applyAppearance();
  applySettingsToForm();
}

function persistSettings(nextSettings = {}) {
  settings = { ...settings, ...nextSettings };
  writeStore(STORAGE_KEYS.settings, settings);
  window.faibilo.updateSettings({
    downloadPath: settings.downloadPath,
    askDownloadLocation: settings.askDownloadLocation,
    blockAds: settings.blockAds,
    blockPopups: settings.blockPopups,
    blockTrackers: settings.blockTrackers,
    autoSkipVideoAds: settings.autoSkipVideoAds,
    cosmeticFiltering: settings.cosmeticFiltering,
    whitelistedDomains: settings.whitelistedDomains,
    customBlockRules: settings.customBlockRules,
    blockedCount: settings.blockedCount,
    desktopMediaDisk: settings.desktopMediaDisk,
    launchAtStartup: settings.launchAtStartup,
    themePreset: settings.themePreset
  });
  applyAppearance();
  if ('themePreset' in nextSettings) {
    refreshHomeTabsAppearance();
    updatePageTheme();
    updateAmbientGlow();
    startAmbientSampler();
  }
  if ('ambientVideoGlow' in nextSettings) {
    updateAmbientGlow();
    startAmbientSampler();
  }
  updateSidebarVisibility();
}

async function samplePlayingMedia(tab) {
  if (!tab?.webview || tab.special === 'settings') return null;
  try {
    return await tab.webview.executeJavaScript(`
      (() => {
        const mediaElements = [
          ...Array.from(document.querySelectorAll('video')),
          ...Array.from(document.querySelectorAll('audio'))
        ];
        const hasDimsOrAudio = (item) => item.tagName === 'AUDIO' || (item.videoWidth > 0 && item.videoHeight > 0);
        
        // Find playing media first (prefer unmuted media)
        let el = mediaElements.find((item) => !item.paused && !item.ended && !item.muted && item.readyState >= 1 && hasDimsOrAudio(item));
        if (!el) {
          el = mediaElements.find((item) => !item.paused && !item.ended && item.readyState >= 1 && hasDimsOrAudio(item));
        }
        let playing = true;
        
        // If not playing, find paused media that has been played (has progress)
        if (!el) {
          el = mediaElements.find((item) => item.paused && !item.ended && item.currentTime > 0 && item.readyState >= 1 && hasDimsOrAudio(item));
          playing = false;
        }
        
        if (!el) return null;
        
        let thumbnail = '';
        try {
          if (el.tagName === 'VIDEO' && el.videoWidth > 0) {
            const canvas = document.createElement('canvas');
            canvas.width = 96;
            canvas.height = 96;
            const context = canvas.getContext('2d');
            context.drawImage(el, 0, 0, 96, 96);
            thumbnail = canvas.toDataURL('image/jpeg', 0.72);
          }
        } catch {
          thumbnail = '';
        }
        
        const ogImage = document.querySelector('meta[property="og:image"], meta[name="twitter:image"]')?.content || '';
        return {
          playing: playing,
          title: document.title || location.hostname,
          url: location.href,
          thumbnail: thumbnail || ogImage
        };
      })()
    `, true);
  } catch {
    return null;
  }
}

let lastSentMediaPayloadJson = '';
let mediaSyncTimer = null;

function pushMediaStateIfChanged(payload) {
  const serialized = JSON.stringify(payload);
  if (serialized === lastSentMediaPayloadJson) return;
  lastSentMediaPayloadJson = serialized;
  window.faibilo.sendMediaState(payload);
}

function ensureMediaSyncPolling() {
  const hasAnyMedia = tabs.some((t) => !t.special && !t.isSleeping && t.media);
  if (!hasAnyMedia) {
    if (mediaSyncTimer) {
      clearInterval(mediaSyncTimer);
      mediaSyncTimer = null;
    }
    return;
  }
  if (mediaSyncTimer) return;
  mediaSyncTimer = setInterval(() => {
    updateMediaDisc();
  }, 1500);
}

async function updateMediaDisc() {
  let activeMedia = null;
  let activeMediaTab = null;
  let needsRender = false;

  for (const tab of tabs) {
    if (tab.special) {
      if (tab.media !== null && tab.media !== undefined) {
        tab.media = null;
        needsRender = true;
      }
      continue;
    }
    const media = await samplePlayingMedia(tab);
    
    // Check if media state changed for this tab to prevent redundant DOM updates
    const oldMedia = tab.media;
    tab.media = media;

    if (!oldMedia && media) {
      needsRender = true;
    } else if (oldMedia && !media) {
      needsRender = true;
    } else if (oldMedia && media) {
      if (oldMedia.playing !== media.playing || oldMedia.title !== media.title || oldMedia.url !== media.url) {
        needsRender = true;
      }
    }

    if (media) {
      if (!activeMedia) {
        activeMedia = media;
        activeMediaTab = tab;
      } else if (media.playing && !activeMedia.playing) {
        activeMedia = media;
        activeMediaTab = tab;
      } else if (media.playing === activeMedia.playing && tab.id === activeTabId) {
        activeMedia = media;
        activeMediaTab = tab;
      }
    }
  }

  if (needsRender) {
    scheduleTabsRender();
  }

  if (activeMediaTab && activeMedia) {
    currentMediaTabId = activeMediaTab.id;
    mediaDisc.classList.remove('hidden');
    mediaDisc.classList.toggle('playing', Boolean(activeMedia.playing));
    mediaDisc.title = `${activeMedia.playing ? 'Playing' : 'Paused'}: ${activeMedia.title}`;
    if (activeMedia.thumbnail) mediaDiscThumb.style.backgroundImage = `url("${activeMedia.thumbnail.replace(/"/g, '%22')}")`;
    else mediaDiscThumb.style.backgroundImage = activeMediaTab.favicon ? `url("${activeMediaTab.favicon}")` : '';

    pushMediaStateIfChanged({
      playing: Boolean(activeMedia.playing),
      title: activeMedia.title,
      thumbnail: activeMedia.thumbnail || activeMediaTab.favicon || '',
      url: activeMedia.url || activeMediaTab.url || '',
      exists: true
    });
  } else {
    currentMediaTabId = null;
    mediaDisc.classList.add('hidden');
    mediaDisc.classList.remove('playing');

    pushMediaStateIfChanged({
      playing: false,
      exists: false
    });
  }

  ensureMediaSyncPolling();
  startAmbientSampler();
}

function applyAppearance() {
  const preset = THEME_PRESET_PALETTES[settings.themePreset] ? settings.themePreset : 'glass';
  const palette = THEME_PRESET_PALETTES[preset];
  document.documentElement.dataset.theme = preset;
  document.documentElement.style.removeProperty('--accent');
  document.documentElement.style.removeProperty('--component-bg');
  document.documentElement.style.removeProperty('--border-color');
  document.documentElement.style.removeProperty('--line');
  document.body.classList.toggle('efficiency-mode', Boolean(settings.efficiencyMode));

  if (window.faibilo?.sendMediaAppearance) {
    window.faibilo.sendMediaAppearance({
      themePreset: preset,
      accentColor: palette.accentColor,
      componentBgColor: palette.componentBgColor,
      borderColor: palette.borderColor
    });
  }
  refreshHomeTabs();
}

function normalizeCssColor(value) {
  if (!value || value === 'transparent' || value === 'rgba(0, 0, 0, 0)') return '';
  const probe = document.createElement('span');
  probe.style.color = value;
  document.body.appendChild(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

function updatePageTheme() {
  applyAppearance();
}

function setAmbientState() {
  if (!ambientGlow) return;
  ambientGlow.classList.remove('active');
}

async function updateAmbientGlow() {
  setAmbientState(false);
}

let ambientSampleIntervalMs = 0;

function startAmbientSampler() {
  if (ambientSampleTimer) clearInterval(ambientSampleTimer);
  ambientSampleTimer = null;
  ambientSampleIntervalMs = 0;
  setAmbientState(false);
}

function refreshHomeTabs() {
  tabs.forEach((tab) => refreshStartPage(tab));
}

async function refreshStartPage(tab) {
  if (!tab?.webview || tab.special || !isHomeUrl(tab.url)) return;
  try {
    const preset = THEME_PRESET_PALETTES[settings.themePreset] ? settings.themePreset : 'glass';
    const palette = THEME_PRESET_PALETTES[preset];
    const payload = {
      themePreset: preset,
      accentColor: palette.accentColor,
      favorites: favoriteApps.slice(0, 8).map((item) => ({ name: item.name, url: item.url })),
      history: IS_INCOGNITO ? [] : historyItems.slice(0, 8).map((item) => ({ title: item.title, url: item.url })),
      searchEngine: settings.searchEngine || 'google',
      quickLinks: quickLinks.map((l) => ({ id: l.id, name: l.name, url: l.url }))
    };
    const encoded = JSON.stringify(payload).replace(/</g, '\\u003c');
    await tab.webview.executeJavaScript(`window.__faibiloStartApply && window.__faibiloStartApply(${encoded})`);
  } catch {
    // Start page not ready yet.
  }
}

// Poll home tabs every 800ms for quick link changes saved by the start page
setInterval(async () => {
  for (const tab of tabs) {
    if (!tab.webview || tab.special || !isHomeUrl(tab.url)) continue;
    try {
      const updated = await tab.webview.executeJavaScript(
        '(function(){ const v=window.__pendingQuickLinksUpdate; window.__pendingQuickLinksUpdate=null; return v||null; })()'
      );
      if (updated && Array.isArray(updated) && updated.length > 0) {
        quickLinks = updated.filter((l) => l?.url).map((l, i) => ({
          id: l.id || `ql-${Date.now()}-${i}`,
          name: String(l.name || '').trim() || (() => { try { return new URL(l.url).hostname.replace(/^www\./, ''); } catch { return l.url; } })(),
          url: l.url
        }));
        writeStore(STORAGE_KEYS.quickLinks, quickLinks);
      }
    } catch {
      // tab navigated away or not ready
    }
  }
}, 800);

function refreshHomeTabsAppearance() {
  refreshHomeTabs();
}

function activeTab() {
  return tabs.find((tab) => tab.id === activeTabId);
}

function isStartPageUrl(url) {
  if (!url || url === HOME_URL) return false;
  try {
    const parsed = new URL(url);
    return parsed.pathname.replace(/\\/g, '/').endsWith('/start.html');
  } catch {
    return /start\.html(?:$|[?#])/i.test(String(url));
  }
}

function isHomeUrl(url) {
  return url === HOME_URL || url === START_PAGE_URL || isStartPageUrl(url);
}

function sanitizeThemeColor(value, fallback) {
  const raw = String(value || fallback || '').trim();
  if (/^#[0-9a-f]{6}$/i.test(raw)) return raw.toLowerCase();
  if (/^[0-9a-f]{6}$/i.test(raw)) return `#${raw.toLowerCase()}`;
  return fallback;
}

const SETTINGS_SECTION_ALIASES = {
  general: 'browsing',
  browsing: 'browsing',
  appearance: 'appearance',
  theme: 'appearance',
  themes: 'appearance',
  shields: 'shields',
  adblock: 'shields',
  downloads: 'downloads',
  privacy: 'privacy',
  speed: 'privacy',
  performance: 'privacy',
  permissions: 'permissions',
  history: 'history',
  playing: 'playing',
  media: 'playing',
  data: 'data',
  about: 'about'
};

let currentSettingsSection = 'browsing';

function settingsUrlForSection(section = 'browsing') {
  const normalized = SETTINGS_SECTION_ALIASES[String(section || '').toLowerCase()] || 'browsing';
  return normalized === 'browsing' ? SETTINGS_URL : `${SETTINGS_URL}/${normalized}`;
}

function parseInternalSettingsUrl(rawUrl) {
  const raw = String(rawUrl || '').trim();
  if (!raw) return null;
  const lower = raw.toLowerCase();

  if (lower.startsWith('about:')) {
    const rest = lower.slice('about:'.length);
    const [head, hash] = rest.split('#');
    if (head === 'preferences' || head === 'settings' || head === 'config') {
      return { section: SETTINGS_SECTION_ALIASES[hash] || 'browsing' };
    }
    if (SETTINGS_SECTION_ALIASES[head]) {
      return { section: SETTINGS_SECTION_ALIASES[head] };
    }
    return null;
  }

  if (lower.startsWith('faibilo://')) {
    const rest = lower.slice('faibilo://'.length);
    const [pathPart, hashPart] = rest.split('#');
    const segments = pathPart.split('/').filter(Boolean);
    const host = segments[0] || '';
    const sub = segments[1] || hashPart || '';
    if (host === 'settings' || host === 'preferences') {
      return { section: SETTINGS_SECTION_ALIASES[sub] || 'browsing' };
    }
    if (host !== 'start' && SETTINGS_SECTION_ALIASES[host]) {
      return { section: SETTINGS_SECTION_ALIASES[host] };
    }
  }

  return null;
}

function normalizeInput(value) {
  let input = value.trim();
  if (!input) return HOME_URL;
  input = input.replace(/^["']|["']$/g, '').trim();
  if (input === HOME_URL || input === START_PAGE_URL || isStartPageUrl(input)) return HOME_URL;
  const internalSettings = parseInternalSettingsUrl(input);
  if (internalSettings) return settingsUrlForSection(internalSettings.section);
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(input)) return input;
  if (/^[a-zA-Z]:[\\/]/.test(input) || input.startsWith('\\\\')) {
    const formatted = input.replace(/\\/g, '/');
    return `file:///${formatted.startsWith('/') ? formatted.slice(1) : formatted}`;
  }
  if (/^(localhost|(\d{1,3}\.){3}\d{1,3})(:\d+)?(\/.*)?$/i.test(input)) return `http://${input}`;
  if (/^[\w-]+(\.[\w-]+)+(:\d+)?(\/.*)?$/i.test(input)) return `https://${input}`;
  return `${searchUrl()}${encodeURIComponent(input)}`;
}

function displayUrl(url) {
  return isHomeUrl(url) ? '' : url;
}

function appearanceParams() {
  if (IS_INCOGNITO) {
    return new URLSearchParams({
      theme: 'midnight',
      incognito: 'true'
    }).toString();
  }
  const preset = THEME_PRESET_PALETTES[settings.themePreset] ? settings.themePreset : 'indigo';
  return new URLSearchParams({
    theme: preset
  }).toString();
}

function webviewUrl(url) {
  return url === HOME_URL ? `${START_PAGE_URL}?${appearanceParams()}` : url;
}

function newTabUrl() {
  if (settings.homeMode === 'blank') return 'about:blank';
  if (settings.homeMode === 'custom' && settings.customHome.trim()) return normalizeInput(settings.customHome);
  return HOME_URL;
}

function searchUrl() {
  if (settings.searchEngine === 'duckduckgo') return 'https://duckduckgo.com/?q=';
  if (settings.searchEngine === 'bing') return 'https://www.bing.com/search?q=';
  return SEARCH_URL;
}

function webviewPreferences() {
  return 'backgroundThrottling=no,webSecurity=yes,contextIsolation=yes,nodeIntegration=no';
}

function handleWebviewPermissionRequest(tab, e) {
  const supported = new Set(['notifications', 'media', 'geolocation', 'fullscreen', 'pointerLock', 'midiSysex', 'display-capture']);
  if (!supported.has(e.permission)) {
    e.request.deny();
    return;
  }

  if (e.permission === 'display-capture') {
    e.request.allow();
    return;
  }

  const url = tab.webview.getURL?.() || tab.url || '';
  window.faibilo.requestWebviewPermission({ permission: e.permission, url })
    .then((allowed) => {
      if (allowed) e.request.allow();
      else e.request.deny();
    })
    .catch(() => e.request.deny());
}

let prewarmedNewTab = null;

function ensurePrewarmedNewTab() {
  if (prewarmedNewTab || tabs.length >= 25) return;
  try {
    const defaultUrl = newTabUrl();
    const webview = document.createElement('webview');
    webview.className = 'webview'; // hidden
    webview.setAttribute('allowpopups', 'true');
    webview.setAttribute('allow', 'display-capture *; camera *; microphone *; geolocation *; clipboard-read *; clipboard-write *; screen-wake-lock *; autoplay *');
    webview.setAttribute('allowfullscreen', 'true');
    webview.setAttribute('partition', IS_INCOGNITO ? 'incognito' : 'persist:faibilo');
    webview.setAttribute('webpreferences', webviewPreferences());
    webview.setAttribute('preload', window.faibilo.webviewPreloadPath);
    if (window.faibilo.cleanUserAgent) {
      webview.setAttribute('useragent', window.faibilo.cleanUserAgent);
    }
    webview.src = webviewUrl(defaultUrl);
    browserArea.appendChild(webview);

    prewarmedNewTab = {
      url: defaultUrl,
      webview
    };
  } catch {}
}

const speculativePreload = {
  url: null,
  webview: null,
  timer: null,
  cleanupTimer: null
};

function startSpeculativePreload(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return;
  const targetUrl = normalizeInput(rawUrl);
  if (isExternalAppUrl(targetUrl)) return;

  predictivePreconnect(targetUrl);

  if (speculativePreload.url === targetUrl && speculativePreload.webview) return;
  cancelSpeculativePreload();

  speculativePreload.timer = setTimeout(() => {
    try {
      const webview = document.createElement('webview');
      webview.className = 'webview'; // hidden
      webview.setAttribute('allowpopups', 'true');
      webview.setAttribute('allow', 'display-capture *; camera *; microphone *; geolocation *; clipboard-read *; clipboard-write *; screen-wake-lock *; autoplay *');
      webview.setAttribute('allowfullscreen', 'true');
      webview.setAttribute('partition', IS_INCOGNITO ? 'incognito' : 'persist:faibilo');
      webview.setAttribute('webpreferences', webviewPreferences());
      webview.setAttribute('preload', window.faibilo.webviewPreloadPath);
      if (window.faibilo.cleanUserAgent) {
        webview.setAttribute('useragent', window.faibilo.cleanUserAgent);
      }
      webview.src = webviewUrl(targetUrl);
      browserArea.appendChild(webview);

      speculativePreload.url = targetUrl;
      speculativePreload.webview = webview;

      speculativePreload.cleanupTimer = setTimeout(() => {
        cancelSpeculativePreload();
      }, 20000);
    } catch {}
  }, 45);
}

function cancelSpeculativePreload() {
  if (speculativePreload.timer) {
    clearTimeout(speculativePreload.timer);
    speculativePreload.timer = null;
  }
  if (speculativePreload.cleanupTimer) {
    clearTimeout(speculativePreload.cleanupTimer);
    speculativePreload.cleanupTimer = null;
  }
  if (speculativePreload.webview) {
    try {
      speculativePreload.webview.remove();
    } catch {}
    speculativePreload.webview = null;
    speculativePreload.url = null;
  }
}

function consumeSpeculativePreload(rawUrl) {
  if (!rawUrl) return null;
  const targetUrl = normalizeInput(rawUrl);
  if (speculativePreload.url === targetUrl && speculativePreload.webview) {
    if (speculativePreload.cleanupTimer) clearTimeout(speculativePreload.cleanupTimer);
    const wv = speculativePreload.webview;
    speculativePreload.webview = null;
    speculativePreload.url = null;
    speculativePreload.timer = null;
    speculativePreload.cleanupTimer = null;
    return wv;
  }
  cancelSpeculativePreload();
  return null;
}

function attachWebviewToTab(tab, activate = false) {
  if (tab.webview) return tab.webview;

  // 1. Consume speculative background preloaded webview if available
  const speculative = consumeSpeculativePreload(tab.url);
  if (speculative) {
    speculative.className = `webview ${activate ? 'active' : ''}`;
    tab.webview = speculative;
    bindWebview(tab);
    return speculative;
  }

  // 2. Consume pre-warmed instant new tab webview if available
  if (isHomeUrl(tab.url) && prewarmedNewTab?.webview) {
    const prewarmed = prewarmedNewTab.webview;
    prewarmedNewTab = null;
    prewarmed.className = `webview ${activate ? 'active' : ''}`;
    tab.webview = prewarmed;
    bindWebview(tab);
    setTimeout(ensurePrewarmedNewTab, 150);
    return prewarmed;
  }

  const webview = document.createElement('webview');
  webview.className = `webview ${activate ? 'active' : ''}`;
  webview.setAttribute('allowpopups', 'true');
  webview.setAttribute('allow', 'display-capture *; camera *; microphone *; geolocation *; clipboard-read *; clipboard-write *; screen-wake-lock *; autoplay *');
  webview.setAttribute('allowfullscreen', 'true');
  webview.setAttribute('partition', IS_INCOGNITO ? 'incognito' : 'persist:faibilo');
  webview.setAttribute('webpreferences', webviewPreferences());
  webview.setAttribute('preload', window.faibilo.webviewPreloadPath);
  if (window.faibilo.cleanUserAgent) {
    webview.setAttribute('useragent', window.faibilo.cleanUserAgent);
  }
  webview.src = webviewUrl(tab.url);

  tab.webview = webview;
  browserArea.appendChild(webview);
  bindWebview(tab);

  if (isHomeUrl(tab.url)) {
    setTimeout(ensurePrewarmedNewTab, 200);
  }

  return webview;
}

async function sleepTab(tab) {
  if (!tab || tab.special || tab.isSleeping || tab.id === activeTabId) return;
  if (tab.media?.playing) return;
  // Keep webview static in memory so it never reloads on tab switch
  tab.isSleeping = true;
  scheduleTabsRender();
}

function wakeTab(tab) {
  if (!tab || !tab.isSleeping) return;
  tab.isSleeping = false;
  tab.lastActiveAt = Date.now();
  if (!tab.webview) {
    attachWebviewToTab(tab, true);
  } else {
    tab.webview.classList.add('active');
  }
  scheduleTabsRender();
}

function checkIdleTabsSweep() {
  if (!settings.sleepingTabsEnabled) return;
  const now = Date.now();
  let idleLimitMin = parseInt(settings.sleepingTabsTimeout, 10) || 15;
  const idleLimitMs = idleLimitMin * 60 * 1000;

  for (const tab of tabs) {
    if (tab.id === activeTabId || tab.special || tab.isSleeping) continue;
    if (tab.media?.playing) continue;
    if (now - (tab.lastActiveAt || 0) > idleLimitMs) {
      sleepTab(tab);
    }
  }
}

function createTab(url = newTabUrl(), activate = true) {
  const internalSettings = parseInternalSettingsUrl(url);
  if (internalSettings) {
    openSettings(internalSettings.section);
    return tabs.find((t) => t.id === SETTINGS_TAB_ID) || null;
  }
  if (isExternalAppUrl(url)) {
    window.faibilo.requestAppRedirect?.(url);
    return null;
  }
  updateEmptyStateVisibility();
  const id = `tab-${++tabCounter}`;

  const tab = {
    id,
    title: 'New tab',
    url,
    favicon: '',
    loading: false,
    muted: false,
    loadProgress: 0,
    loadCompleting: false,
    loadError: false,
    errorCode: 0,
    failedUrl: '',
    errorInfo: null,
    lastErrorMessage: '',
    canGoBack: false,
    canGoForward: false,
    zoom: 1,
    lastActiveAt: Date.now(),
    isSleeping: false,
    savedScrollY: 0,
    webview: null
  };

  attachWebviewToTab(tab, activate);
  tabs.push(tab);
  if (activate) setActiveTab(id);
  scheduleTabsRender();

  return tab;
}

function createSettingsTab(section = currentSettingsSection) {
  const targetUrl = settingsUrlForSection(section);
  const existing = tabs.find((tab) => tab.id === SETTINGS_TAB_ID);
  if (existing) {
    existing.url = targetUrl;
    setActiveTab(SETTINGS_TAB_ID);
    return;
  }

  const settingsTab = {
    id: SETTINGS_TAB_ID,
    title: 'Settings',
    url: targetUrl,
    icon: 'settings',
    special: 'settings',
    closing: false
  };

  tabs.push(settingsTab);
  applySettingsToForm();
  renderTabs();
  setActiveTab(SETTINGS_TAB_ID);
}

function updateOmniboxProgress() {
  const omnibox = $('#omniboxForm');
  if (!omnibox) return;
  const tab = activeTab();
  if (!tab || tab.special === 'settings') {
    omnibox.classList.remove('is-loading', 'is-completing');
    omnibox.style.setProperty('--omnibox-progress', '0%');
    return;
  }
  if (tab.loading) {
    omnibox.classList.remove('is-completing');
    omnibox.classList.add('is-loading');
    const pct = Math.max(8, Math.min(96, Math.round(tab.loadProgress || 12)));
    omnibox.style.setProperty('--omnibox-progress', `${pct}%`);
  } else if (tab.loadCompleting) {
    omnibox.classList.remove('is-loading');
    omnibox.classList.add('is-completing');
    omnibox.style.setProperty('--omnibox-progress', '100%');
  } else {
    omnibox.classList.remove('is-loading', 'is-completing');
    omnibox.style.setProperty('--omnibox-progress', '0%');
  }
}

function clearTabProgressTimers(tab) {
  if (!tab) return;
  if (tab._progressTimer) {
    clearInterval(tab._progressTimer);
    tab._progressTimer = null;
  }
  if (tab._completeTimer) {
    clearTimeout(tab._completeTimer);
    tab._completeTimer = null;
  }
}

function startTabLoadProgress(tab) {
  clearTabProgressTimers(tab);
  tab.loadCompleting = false;
  tab.loadProgress = 14;
  tab._progressTimer = setInterval(() => {
    if (!tab.loading) {
      clearInterval(tab._progressTimer);
      tab._progressTimer = null;
      return;
    }
    const target = 90;
    const step = Math.max(0.8, (target - (tab.loadProgress || 0)) * 0.14);
    tab.loadProgress = Math.min(target, (tab.loadProgress || 0) + step);
    if (tab.id === activeTabId) updateOmniboxProgress();
  }, 200);
  if (tab.id === activeTabId) updateOmniboxProgress();
}

function advanceTabLoadProgress(tab, minPercent) {
  if (!tab || !tab.loading) return;
  if ((tab.loadProgress || 0) < minPercent) {
    tab.loadProgress = minPercent;
    if (tab.id === activeTabId) updateOmniboxProgress();
  }
}

function finishTabLoadProgress(tab) {
  clearTabProgressTimers(tab);
  tab.loadProgress = 100;
  tab.loadCompleting = true;
  if (tab.id === activeTabId) updateOmniboxProgress();
  tab._completeTimer = setTimeout(() => {
    tab._completeTimer = null;
    tab.loadCompleting = false;
    tab.loadProgress = 0;
    if (tab.id === activeTabId) updateOmniboxProgress();
  }, 260);
}

function classifyLoadError(errorCode, errorDescription = '', failedUrl = '') {
  const code = typeof errorCode === 'number' ? errorCode : -2;
  const desc = String(errorDescription || '').trim();
  let host = '';
  try {
    const parsed = new URL(failedUrl);
    host = parsed.hostname || parsed.host || '';
  } catch {}
  const targetLabel = host || 'this site';

  if (code === -106 || /INTERNET_DISCONNECTED/i.test(desc) || !navigator.onLine) {
    return {
      type: 'offline',
      tabTitle: 'No internet',
      icon: 'wifi-off',
      title: 'No internet connection',
      desc: 'Your device appears to be offline, so this page could not be reached.',
      codeLabel: desc || 'ERR_INTERNET_DISCONNECTED',
      tips: [
        'Check that Wi-Fi or your network cable is connected.',
        'Try reconnecting to your network, then click Try again.'
      ]
    };
  }

  if (code === -105 || code === -137 || /NAME_NOT_RESOLVED|NAME_RESOLUTION/i.test(desc)) {
    return {
      type: 'dns',
      tabTitle: 'Server not found',
      icon: 'alert-circle',
      title: host ? `We can’t connect to the server at ${host}` : 'This site can’t be reached',
      desc: 'The web address could not be resolved or the server is not responding.',
      codeLabel: desc || 'ERR_NAME_NOT_RESOLVED',
      tips: [
        'Check the web address for typos (for example, ww.example.com instead of www.example.com).',
        'If other sites also fail to load, check your DNS or network connection.'
      ]
    };
  }

  if (code === -118 || code === -7 || /TIMED_OUT/i.test(desc)) {
    return {
      type: 'timeout',
      tabTitle: 'Connection timed out',
      icon: 'clock',
      title: 'The connection has timed out',
      desc: `The server at ${targetLabel} took too long to respond.`,
      codeLabel: desc || 'ERR_CONNECTION_TIMED_OUT',
      tips: [
        'The site may be temporarily busy or unavailable. Try again in a moment.',
        'Check your firewall, VPN, or proxy settings if multiple sites time out.'
      ]
    };
  }

  if (code === -102 || code === -100 || code === -101 || code === -104 || code === -108 || code === -109 || /CONNECTION_(REFUSED|RESET|CLOSED|FAILED)/i.test(desc)) {
    return {
      type: 'connection',
      tabTitle: 'Unable to connect',
      icon: 'alert-circle',
      title: 'Unable to connect',
      desc: `Faibilo couldn’t establish a connection to ${targetLabel}.`,
      codeLabel: desc || 'ERR_CONNECTION_FAILED',
      tips: [
        'The server may be offline or refusing connections on this port.',
        'Verify the address or local server port and try again.'
      ]
    };
  }

  if ((code <= -200 && code >= -217) || code === -107 || code === -113 || code === -117 || /CERT_|SSL_|INSECURE/i.test(desc)) {
    return {
      type: 'ssl',
      tabTitle: 'Security warning',
      icon: 'shield-alert',
      title: 'Your connection isn’t private',
      desc: `Faibilo could not verify a secure connection to ${targetLabel}.`,
      codeLabel: desc || 'ERR_SSL_ERROR',
      tips: [
        'Verify that your system date and time are set correctly.',
        'A captive Wi-Fi portal, antivirus scanner, or proxy may be intercepting HTTPS traffic.'
      ]
    };
  }

  if (code === -20 || code === -22 || code === -27 || code === -30 || /BLOCKED_BY_/i.test(desc)) {
    return {
      type: 'blocked',
      tabTitle: 'Page blocked',
      icon: 'shield',
      title: 'This page is blocked',
      desc: `Access to ${targetLabel} was blocked by browser shields or site security policy.`,
      codeLabel: desc || 'ERR_BLOCKED_BY_CLIENT',
      tips: [
        'If this site was blocked by ad or tracker rules, review Shields & Ad Blocker settings.',
        'Some pages also disallow loading in embedded or restricted contexts.'
      ]
    };
  }

  if (code === -6 || /FILE_NOT_FOUND/i.test(desc)) {
    return {
      type: 'not-found',
      tabTitle: 'File not found',
      icon: 'file-text',
      title: 'File not found',
      desc: 'Faibilo couldn’t find the file or directory at this path.',
      codeLabel: desc || 'ERR_FILE_NOT_FOUND',
      tips: [
        'Check whether the file was moved, renamed, or deleted.',
        'Double-check the spelling and path in the address bar.'
      ]
    };
  }

  if (code === -9999 || /TAB_CRASHED/i.test(desc)) {
    return {
      type: 'crashed',
      tabTitle: 'Tab crashed',
      icon: 'alert-triangle',
      title: 'This tab stopped responding',
      desc: 'Something went wrong while displaying this page.',
      codeLabel: 'TAB_CRASHED',
      tips: [
        'Click Try again to reload the page.',
        'If this repeats, closing unused tabs or heavy extensions can help.'
      ]
    };
  }

  return {
    type: 'unavailable',
    tabTitle: 'Page unavailable',
    icon: 'alert-circle',
    title: 'This page isn’t available',
    desc: `Faibilo couldn’t finish loading ${targetLabel}.`,
    codeLabel: desc || 'ERR_FAILED',
    tips: [
      'Try reloading the page.',
      'If the problem continues, the site may be temporarily down.'
    ]
  };
}

function canGoBackFromError(tab) {
  if (!tab?.loadError || !tab?.webview) return false;
  if (tab.canGoBack || tab.webview.canGoBack?.()) return true;
  try {
    const current = tab.webview.getURL?.() || '';
    return Boolean(current && current !== 'about:blank' && current !== (tab.failedUrl || tab.url));
  } catch {
    return false;
  }
}

function safeWebviewUrl(webview) {
  try {
    return String(webview?.getURL?.() || '');
  } catch {
    return '';
  }
}

function goBackFromError(tab) {
  if (!tab?.webview) return;
  const failedUrl = tab.failedUrl || tab.url;
  tab.loadError = false;
  tab._failedAt = 0;
  tab.errorCode = 0;
  tab.failedUrl = '';
  tab.errorInfo = null;
  tab.lastErrorMessage = '';
  tab.webview.classList.remove('error-hidden');
  const current = safeWebviewUrl(tab.webview);
  if (current && current !== 'about:blank' && !current.startsWith('chrome-error://') && current !== failedUrl) {
    tab.url = isStartPageUrl(current) ? HOME_URL : current;
    tab.canGoBack = Boolean(tab.webview.canGoBack?.());
    tab.canGoForward = Boolean(tab.webview.canGoForward?.());
    try {
      tab.title = isHomeUrl(tab.url) ? 'Faibilo Start' : (tab.webview.getTitle?.() || tab.url);
    } catch {
      tab.title = isHomeUrl(tab.url) ? 'Faibilo Start' : tab.url;
    }
    updateChrome();
    renderTabs();
    return;
  }
  if (tab.webview.canGoBack?.()) {
    tab.webview.goBack();
    return;
  }
  navigateTab(tab, HOME_URL);
}

function reloadTab(tab, ignoreCache = false) {
  if (!tab || tab.special === 'settings') return;
  if (tab.isSleeping) {
    wakeTab(tab);
    return;
  }
  if (tab.loadError && tab.failedUrl) {
    const retryUrl = tab.failedUrl;
    tab.loadError = false;
    tab._failedAt = 0;
    tab.errorCode = 0;
    tab.failedUrl = '';
    tab.errorInfo = null;
    tab.lastErrorMessage = '';
    tab.webview?.classList.remove('error-hidden');
    tab.url = retryUrl;
    tab.webview.src = webviewUrl(retryUrl);
    updateChrome();
    renderTabs();
    return;
  }
  if (!tab.webview) return;
  tab.webview.classList.remove('error-hidden');
  if (ignoreCache && tab.webview.reloadIgnoringCache) tab.webview.reloadIgnoringCache();
  else tab.webview.reload();
}

function renderErrorPage() {
  const errorView = $('#errorPageView');
  if (!errorView) return;
  const tab = activeTab();
  const shouldShow = Boolean(
    tabs.length > 0 &&
    tab &&
    tab.special !== 'settings' &&
    tab.loadError &&
    !tab.loading
  );
  tabs.forEach((item) => {
    if (!item.webview) return;
    const hideForError = Boolean(item.loadError && !item.loading);
    item.webview.classList.toggle('error-hidden', hideForError);
  });
  errorView.classList.toggle('hidden', !shouldShow);
  if (!shouldShow) return;

  const info = tab.errorInfo || classifyLoadError(tab.errorCode, tab.lastErrorMessage, tab.failedUrl || tab.url);
  errorView.dataset.errorType = info.type || 'unavailable';

  const iconEl = $('#errorPageIcon');
  if (iconEl) setIcon(iconEl, info.icon || 'alert-circle');
  const titleEl = $('#errorPageTitle');
  if (titleEl) titleEl.textContent = info.title;
  const descEl = $('#errorPageDesc');
  if (descEl) descEl.textContent = info.desc;
  const codeEl = $('#errorPageCode');
  if (codeEl) codeEl.textContent = info.codeLabel || 'ERR_FAILED';
  const urlEl = $('#errorPageUrl');
  if (urlEl) urlEl.textContent = tab.failedUrl || tab.url || '';

  const tipsEl = $('#errorPageTips');
  if (tipsEl) {
    tipsEl.innerHTML = '';
    (info.tips || []).forEach((tip) => {
      const li = document.createElement('li');
      li.textContent = tip;
      tipsEl.appendChild(li);
    });
  }

  const backBtn = $('#errorBackBtn');
  if (backBtn) {
    backBtn.classList.toggle('hidden', !canGoBackFromError(tab));
  }
}

function bindWebview(tab) {
  if (tab.webviewBound) return;
  tab.webviewBound = true;

  tab.webview.addEventListener('permissionrequest', (e) => handleWebviewPermissionRequest(tab, e));

  tab.webview.addEventListener('did-start-loading', () => {
    const currentUrl = safeWebviewUrl(tab.webview);
    if (currentUrl.startsWith('chrome-error://')) return;
    if (tab.loadError && Date.now() - (tab._failedAt || 0) < 1200) return;
    tab.loading = true;
    tab.loadError = false;
    tab.errorCode = 0;
    tab.failedUrl = '';
    tab.errorInfo = null;
    tab.lastErrorMessage = '';
    tab.webview.classList.remove('error-hidden');
    startTabLoadProgress(tab);
    updateChrome();
    renderTabs();
  });

  tab.webview.addEventListener('did-start-navigation', (event) => {
    if (event?.isMainFrame === false) return;
    const navUrl = String(event?.url || '');
    if (navUrl.startsWith('chrome-error://')) return;
    if (!event?.isSameDocument) {
      tab.loadError = false;
      tab._failedAt = 0;
      tab.errorCode = 0;
      tab.failedUrl = '';
      tab.errorInfo = null;
      tab.lastErrorMessage = '';
      tab.webview.classList.remove('error-hidden');
    }
    advanceTabLoadProgress(tab, 28);
  });

  tab.webview.addEventListener('dom-ready', () => {
    const currentUrl = safeWebviewUrl(tab.webview);
    if (currentUrl.startsWith('chrome-error://')) return;
    advanceTabLoadProgress(tab, 76);
    if (tab.muted) {
      try { tab.webview?.setAudioMuted?.(true); } catch {}
    }
  });

  tab.webview.addEventListener('did-stop-loading', () => {
    tab.loading = false;
    finishTabLoadProgress(tab);
    tab.canGoBack = tab.webview.canGoBack();
    tab.canGoForward = tab.webview.canGoForward();
    const currentUrl = safeWebviewUrl(tab.webview);
    if (tab.loadError || currentUrl.startsWith('chrome-error://')) {
      if (!tab.loadError) {
        tab.loadError = true;
        tab.errorCode = tab.errorCode || -2;
        tab.failedUrl = tab.failedUrl || tab.url || '';
        tab.errorInfo = classifyLoadError(tab.errorCode, tab.lastErrorMessage, tab.failedUrl);
        tab.title = tab.errorInfo.tabTitle;
      }
      updateChrome();
      renderTabs();
      if (bootReadyPending) {
        bootReadyPending = false;
        signalAppReadyOnce();
      }
      return;
    }
    syncNavigation(tab);
    updateChrome();
    updateAmbientGlow();
    updatePageTheme();
    if (isHomeUrl(tab.url)) refreshStartPage(tab);
    renderTabs();
    if (bootReadyPending) {
      bootReadyPending = false;
      signalAppReadyOnce();
    }
  });

  tab.webview.addEventListener('did-fail-load', (event) => {
    if (event?.isMainFrame === false) return;
    const isAbort = event?.errorCode === -3 || /aborted/i.test(event?.errorDescription || '');
    if (isAbort) return;
    const failedUrl = (event?.validatedURL && !event.validatedURL.startsWith('chrome-error://'))
      ? event.validatedURL
      : (tab.failedUrl || tab.url || '');
    const info = classifyLoadError(event?.errorCode, event?.errorDescription, failedUrl);
    tab.loading = false;
    finishTabLoadProgress(tab);
    tab.url = failedUrl || tab.url;
    tab.loadError = true;
    tab._failedAt = Date.now();
    tab.errorCode = typeof event?.errorCode === 'number' ? event.errorCode : -2;
    tab.failedUrl = failedUrl;
    tab.errorInfo = info;
    tab.lastErrorMessage = event?.errorDescription || info.desc;
    tab.title = info.tabTitle;
    tab.favicon = '';
    updateChrome();
    renderTabs();
    if (bootReadyPending) {
      bootReadyPending = false;
      signalAppReadyOnce();
    }
  });

  const handleRendererCrash = () => {
    const failedUrl = tab.url || '';
    const info = classifyLoadError(-9999, 'TAB_CRASHED', failedUrl);
    tab.loading = false;
    finishTabLoadProgress(tab);
    tab.loadError = true;
    tab._failedAt = Date.now();
    tab.errorCode = -9999;
    tab.failedUrl = failedUrl;
    tab.errorInfo = info;
    tab.lastErrorMessage = info.desc;
    tab.title = info.tabTitle;
    updateChrome();
    renderTabs();
  };
  tab.webview.addEventListener('render-process-gone', handleRendererCrash);
  tab.webview.addEventListener('crashed', handleRendererCrash);

  tab.webview.addEventListener('page-title-updated', (event) => {
    if (tab.loadError || safeWebviewUrl(tab.webview).startsWith('chrome-error://')) return;
    tab.title = isHomeUrl(tab.url) ? 'Faibilo Start' : event.title || 'Untitled';
    scheduleTabsRender();
  });

  tab.webview.addEventListener('page-favicon-updated', (event) => {
    if (tab.loadError || safeWebviewUrl(tab.webview).startsWith('chrome-error://')) return;
    tab.favicon = event.favicons?.[0] || '';
    tab._websiteGlowKey = '';
    tab._websiteGlowColor = '';
    if (tab.id === activeTabId) updateAmbientGlow();
    scheduleTabsRender();
  });

  tab.webview.addEventListener('did-navigate', () => syncNavigation(tab));
  tab.webview.addEventListener('did-navigate-in-page', () => syncNavigation(tab));
  tab.webview.addEventListener('will-navigate', (event) => {
    const url = event.url || '';
    if (isExternalAppUrl(url)) {
      event.preventDefault?.();
      let tabOrigin = '';
      try { tabOrigin = new URL(tab.url).origin; } catch {}
      window.faibilo.requestAppRedirect?.(url, tabOrigin);
    }
  });
  tab.webview.addEventListener('new-window', (event) => {
    event.preventDefault?.();
    const url = event.url || '';
    if (isExternalAppUrl(url)) {
      let tabOrigin = '';
      try { tabOrigin = new URL(tab.url).origin; } catch {}
      window.faibilo.requestAppRedirect?.(url, tabOrigin);
      return;
    }
    if (!url.startsWith('http') && !url.startsWith('file://') && !url.startsWith('view-source:')) return;

    if (settings.blockPopups !== false) {
      const blockOptions = {
        whitelistedDomains: settings.whitelistedDomains || [],
        customBlockRules: settings.customBlockRules || []
      };
      const isBlocked = (window.faibilo.isPopupUrl && window.faibilo.isPopupUrl(url, blockOptions)) ||
                        (window.faibilo.isBlockedUrl && window.faibilo.isBlockedUrl(url, blockOptions));
      if (isBlocked) {
        settings.blockedCount = (settings.blockedCount || 0) + 1;
        writeStore(STORAGE_KEYS.settings, settings);
        updateShieldsStats();
        showShieldToast('Popup Blocked', url);
        return;
      }
    }

    createTab(url);
  });
  tab.webview.addEventListener('before-input-event', (event, input) => {
    handleShortcutInput(input || event.input, event);
  });
  tab.webview.addEventListener('enter-html-full-screen', () => {
    window.faibilo.setFullscreen(true);
  });
  tab.webview.addEventListener('leave-html-full-screen', () => {
    window.faibilo.setFullscreen(false);
  });

  // Listen to native media state changes for instant, smooth updates
  tab.webview.addEventListener('media-started-playing', async () => {
    await updateMediaDisc();
    if (!tab.media?.playing) {
      setTimeout(() => { updateMediaDisc(); }, 450);
    }
  });
  tab.webview.addEventListener('media-paused', () => {
    updateMediaDisc();
  });
}

function syncNavigation(tab) {
  const current = safeWebviewUrl(tab.webview);
  if (current.startsWith('chrome-error://') || tab.loadError) {
    tab.canGoBack = tab.webview.canGoBack();
    tab.canGoForward = tab.webview.canGoForward();
    if (!tab.loadError) {
      tab.loadError = true;
      tab.errorCode = tab.errorCode || -2;
      tab.failedUrl = tab.failedUrl || tab.url || '';
      tab.errorInfo = classifyLoadError(tab.errorCode, tab.lastErrorMessage, tab.failedUrl);
      tab.title = tab.errorInfo.tabTitle;
    }
    updateChrome();
    renderTabs();
    return;
  }
  tab.url = isStartPageUrl(current) ? HOME_URL : current;
  tab.canGoBack = tab.webview.canGoBack();
  tab.canGoForward = tab.webview.canGoForward();
  tab.loadError = false;
  tab._failedAt = 0;
  tab.errorCode = 0;
  tab.failedUrl = '';
  tab.errorInfo = null;
  tab.lastErrorMessage = '';
  tab.webview.classList.remove('error-hidden');
  addHistory(tab);
  updateChrome();
  if (tab.id === activeTabId) updatePageTheme();
  renderTabs();
}

function navigateTab(tab, url) {
  const internalSettings = parseInternalSettingsUrl(url);
  if (internalSettings) {
    openSettings(internalSettings.section);
    return;
  }
  if (isExternalAppUrl(url)) {
    let tabOrigin = '';
    try { tabOrigin = new URL(tab?.url).origin; } catch {}
    window.faibilo.requestAppRedirect?.(url, tabOrigin);
    return;
  }
  if (!tab || tab.special === 'settings') {
    createTab(url);
    return;
  }

  const speculative = consumeSpeculativePreload(url);
  if (speculative) {
    if (tab.webview) {
      try { tab.webview.remove(); } catch {}
    }
    speculative.className = 'webview active';
    tab.webview = speculative;
    tab.url = url;
    tab.webviewBound = false;
    bindWebview(tab);
    updateChrome();
    renderTabs();
    return;
  }

  tab.url = url;
  tab.loadError = false;
  tab._failedAt = 0;
  tab.errorCode = 0;
  tab.failedUrl = '';
  tab.errorInfo = null;
  tab.lastErrorMessage = '';
  tab.webview.classList.remove('error-hidden');
  tab.webview.src = webviewUrl(url);
  updateChrome();
  renderTabs();
}

function updateActiveTabClass(id) {
  const tabElements = tabsEl.querySelectorAll('.tab');
  if (tabElements.length !== tabs.length) {
    renderTabs();
    return;
  }
  tabElements.forEach((tabBtn) => {
    const isCurrent = tabBtn.dataset.tabId === id;
    tabBtn.classList.toggle('active', isCurrent);
    if (isCurrent) {
      tabBtn.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
    }
  });
}

function setActiveTab(id) {
  activeTabId = id;
  tabs.forEach((tab) => {
    if (tab.special === 'settings') return;
    if (tab.id === id) {
      tab.lastActiveAt = Date.now();
      if (tab.isSleeping) {
        wakeTab(tab);
      } else if (tab.webview) {
        tab.webview.classList.add('active');
      }
    } else {
      if (tab.webview) {
        tab.webview.classList.remove('active');
      }
    }
  });
  if (settingsPage) {
    settingsPage.classList.toggle('active', id === SETTINGS_TAB_ID);
    settingsPage.classList.toggle('hidden', id !== SETTINGS_TAB_ID);
  }
  updateActiveTabClass(id);
  updateChrome();
  updateAmbientGlow();
  updatePageTheme();
  updateZoomMenuLabel();
  if (typeof syncDockedInspectorOnTabSwitch === 'function') syncDockedInspectorOnTabSwitch(id);
}

function reopenClosedTab() {
  const lastClosed = closedTabs.pop();
  if (!lastClosed) return false;
  const reopened = createTab(lastClosed.url || newTabUrl(), true);
  reopened.title = lastClosed.title || 'Recovered tab';
  reopened.favicon = lastClosed.favicon || '';
  reopened.url = lastClosed.url || HOME_URL;
  return true;
}

function closeTab(id) {
  const index = tabs.findIndex((tab) => tab.id === id);
  if (index === -1) return;
  const tab = tabs[index];
  if (tab.closing) return;
  if (typeof devtoolsTargetTabId !== 'undefined' && devtoolsTargetTabId === id) {
    closeDockedInspector?.();
  }
  tab.closing = true;
  scheduleTabsRender();

  const nextTab = activeTabId === id ? tabs[index + 1] || tabs[index - 1] : null;
  if (nextTab) {
    setActiveTab(nextTab.id);
  } else if (tabs.length === 1 && activeTabId === id) {
    activeTabId = null;
    updateEmptyStateVisibility();
  }

  setTimeout(() => {
    const removeIndex = tabs.findIndex((item) => item.id === id);
    if (removeIndex === -1) return;
    const [removed] = tabs.splice(removeIndex, 1);
    if (removed && !removed.special) {
      closedTabs.push({
        id: removed.id,
        title: removed.title,
        url: removed.url,
        favicon: removed.favicon
      });
      closedTabs = closedTabs.slice(-8);
    }
    if (removed) clearTabProgressTimers(removed);
    if (removed && removed.webview) {
      try {
        removed.webview.remove();
      } catch {}
      removed.webview = null;
    }
    if (!tabs.length) {
      activeTabId = null;
      updateEmptyStateVisibility();
      updateChrome();
      updateAmbientGlow();
      updateMediaDisc();
      scheduleTabsRender();
      return;
    }
    if (activeTabId === id) setActiveTab(tabs[Math.max(0, removeIndex - 1)].id);
    updateAmbientGlow();
    updateMediaDisc();
    scheduleTabsRender();
  }, 180);
}

function moveTab(dragId, targetId) {
  if (!dragId || !targetId || dragId === targetId) return;
  const fromIndex = tabs.findIndex((tab) => tab.id === dragId);
  const toIndex = tabs.findIndex((tab) => tab.id === targetId);
  if (fromIndex === -1 || toIndex === -1) return;
  const [tab] = tabs.splice(fromIndex, 1);
  tabs.splice(toIndex, 0, tab);
  renderTabs();
}

function detachTab(id) {
  const tab = tabs.find((item) => item.id === id);
  if (!tab) return;
  window.faibilo.newBrowserWindow(isHomeUrl(tab.url) ? webviewUrl(HOME_URL) : tab.url);
  closeTab(id);
}

let tabsContainerBound = false;
function bindTabsContainerEvents() {
  if (tabsContainerBound) return;
  tabsContainerBound = true;

  tabsEl.addEventListener('click', (event) => {
    const closeBtn = event.target.closest('.tab-close');
    const tabBtn = event.target.closest('.tab');
    if (!tabBtn) return;
    const tabId = tabBtn.dataset.tabId;
    if (closeBtn) {
      event.stopPropagation();
      closeTab(tabId);
    } else {
      setActiveTab(tabId);
    }
  });

  tabsEl.addEventListener('auxclick', (event) => {
    if (event.button !== 1) return;
    const tabBtn = event.target.closest('.tab');
    if (!tabBtn) return;
    event.preventDefault();
    closeTab(tabBtn.dataset.tabId);
  });

  tabsEl.addEventListener('contextmenu', async (event) => {
    const tabBtn = event.target.closest('.tab');
    if (!tabBtn) return;
    event.preventDefault();
    const tabId = tabBtn.dataset.tabId;
    const tabIndex = tabs.findIndex((t) => t.id === tabId);
    const tab = tabs[tabIndex];
    if (!tab) return;

    const action = await window.faibilo.showTabContextMenu?.({
      tabId: tab.id,
      isSpecial: Boolean(tab.special),
      isActive: tab.id === activeTabId,
      isSleeping: Boolean(tab.isSleeping),
      isMuted: Boolean(tab.muted),
      canReload: Boolean(!tab.special && tab.webview),
      canDuplicate: !tab.special,
      canCopyUrl: Boolean(!tab.special && tab.url && !isHomeUrl(tab.url)),
      hasOtherTabs: tabs.length > 1,
      hasTabsBelow: tabIndex >= 0 && tabIndex < tabs.length - 1,
      canReopenClosed: closedTabs.length > 0,
      tabCount: tabs.length
    });

    if (!action) return;
    const currentIndex = tabs.findIndex((t) => t.id === tabId);
    const currentTab = tabs[currentIndex];

    if (action === 'new-tab') {
      createTab(newTabUrl());
    } else if (action === 'reload' && currentTab?.webview) {
      reloadTab(currentTab);
    } else if (action === 'duplicate' && currentTab && !currentTab.special) {
      createTab(isHomeUrl(currentTab.url) ? newTabUrl() : currentTab.url);
    } else if (action === 'toggle-mute' && currentTab && !currentTab.special) {
      currentTab.muted = !currentTab.muted;
      try { currentTab.webview?.setAudioMuted?.(currentTab.muted); } catch {}
      scheduleTabsRender();
    } else if (action === 'sleep' && currentTab && !currentTab.special && currentTab.id !== activeTabId) {
      sleepTab(currentTab);
    } else if (action === 'copy-url' && currentTab?.url) {
      window.faibilo.copyToClipboard?.(currentTab.url);
    } else if (action === 'move-window' && currentTab && !currentTab.special) {
      detachTab(currentTab.id);
    } else if (action === 'close' && currentTab) {
      closeTab(currentTab.id);
    } else if (action === 'close-others') {
      tabs.filter((t) => t.id !== tabId).map((t) => t.id).forEach((id) => closeTab(id));
    } else if (action === 'close-below' && currentIndex !== -1) {
      tabs.slice(currentIndex + 1).map((t) => t.id).forEach((id) => closeTab(id));
    } else if (action === 'reopen-closed') {
      reopenClosedTab();
    }
  });

  tabsEl.addEventListener('dragstart', (event) => {
    const tabBtn = event.target.closest('.tab');
    if (!tabBtn) return;
    draggedTabId = tabBtn.dataset.tabId;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', draggedTabId);
    tabBtn.classList.add('dragging');
  });

  tabsEl.addEventListener('dragend', (event) => {
    const tabBtn = event.target.closest('.tab');
    if (tabBtn) tabBtn.classList.remove('dragging');
    const railRight = $('#verticalSidebar')?.getBoundingClientRect().right || 52;
    if (draggedTabId && event.clientX > railRight + 140) detachTab(draggedTabId);
    draggedTabId = null;
  });

  tabsEl.addEventListener('dragover', (event) => {
    event.preventDefault();
    const tabBtn = event.target.closest('.tab');
    if (tabBtn) tabBtn.classList.add('drag-over');
  });

  tabsEl.addEventListener('dragleave', (event) => {
    const tabBtn = event.target.closest('.tab');
    if (tabBtn) tabBtn.classList.remove('drag-over');
  });

  tabsEl.addEventListener('drop', (event) => {
    event.preventDefault();
    const tabBtn = event.target.closest('.tab');
    if (tabBtn) {
      tabBtn.classList.remove('drag-over');
      const fromId = event.dataTransfer.getData('text/plain') || draggedTabId;
      moveTab(fromId, tabBtn.dataset.tabId);
    }
  });
}

function renderTabs() {
  tabsRenderQueued = false;
  const existingButtons = Array.from(tabsEl.querySelectorAll('.tab'));
  const existingMap = new Map();
  existingButtons.forEach((el) => existingMap.set(el.dataset.tabId, el));

  tabs.forEach((tab, index) => {
    const isTabPlaying = Boolean(tab.media && tab.media.playing);
    let button = existingMap.get(tab.id);

    if (!button) {
      button = document.createElement('button');
      button.className = 'tab';
      button.draggable = !tab.special;
      button.dataset.tabId = tab.id;
      button.innerHTML = `
        <span class="tab-icon"></span>
        <span class="tab-title"></span>
        <span class="tab-media-indicator-slot"></span>
        <span class="tab-close" title="Close">${icon('x')}</span>
      `;
      const refChild = tabsEl.children[index] || null;
      tabsEl.insertBefore(button, refChild);
    } else {
      existingMap.delete(tab.id);
      if (tabsEl.children[index] !== button) {
        tabsEl.insertBefore(button, tabsEl.children[index] || null);
      }
    }

    const targetClass = `tab ${tab.id === activeTabId ? 'active' : ''} ${tab.loading ? 'loading' : ''} ${tab.closing ? 'closing' : ''} ${isTabPlaying ? 'media-playing' : ''} ${tab.isSleeping ? 'is-sleeping' : ''}`.replace(/\s+/g, ' ').trim();
    if (button.className !== targetClass) {
      button.className = targetClass;
    }
    
    const fullTitle = tab.media ? `${tab.title} (${tab.media.playing ? 'Playing' : 'Paused'}: ${tab.media.title})` : tab.title;
    if (button.title !== fullTitle) button.title = fullTitle;

    const titleEl = button.querySelector('.tab-title');
    if (titleEl && titleEl.textContent !== tab.title) {
      titleEl.textContent = tab.title;
    }

    const iconKey = tab.favicon || tab.icon || (tab.loading ? 'loading' : 'globe');
    const iconEl = button.querySelector('.tab-icon');
    if (iconEl && iconEl.dataset.renderedIcon !== iconKey) {
      const tabIcon = tab.special ? icon(tab.icon) : tab.favicon ? `<img src="${tab.favicon}" alt="">` : icon(tab.loading ? 'rotate-cw' : 'globe');
      iconEl.innerHTML = tabIcon;
      iconEl.dataset.renderedIcon = iconKey;
    }

    const mediaSlot = button.querySelector('.tab-media-indicator-slot');
    if (mediaSlot) {
      const mediaKey = `${tab.muted ? 'm' : ''}-${tab.media ? `${tab.media.playing ? 'p' : 's'}-${tab.media.title}` : ''}`;
      if (mediaSlot.dataset.mediaKey !== mediaKey) {
        mediaSlot.dataset.mediaKey = mediaKey;
        if (tab.muted) {
          mediaSlot.innerHTML = `
            <span class="tab-media-indicator paused" title="Muted">
              <svg class="speaker-icon muted" viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                <line x1="22" y1="9" x2="16" y2="15"></line>
                <line x1="16" y1="9" x2="22" y2="15"></line>
              </svg>
            </span>
          `;
        } else if (tab.media) {
          const mediaTitleEsc = escapeHtml(tab.media.title);
          if (tab.media.playing) {
            mediaSlot.innerHTML = `
              <span class="tab-media-indicator playing" title="Playing: ${mediaTitleEsc}">
                <svg class="speaker-icon animate-waves" viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                  <path class="wave-1" d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                  <path class="wave-2" d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
                </svg>
              </span>
            `;
          } else {
            mediaSlot.innerHTML = `
              <span class="tab-media-indicator paused" title="Paused: ${mediaTitleEsc}">
                <svg class="speaker-icon muted" viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                  <line x1="22" y1="9" x2="16" y2="15"></line>
                  <line x1="16" y1="9" x2="22" y2="15"></line>
                </svg>
              </span>
            `;
          }
        } else {
          mediaSlot.innerHTML = '';
        }
      }
    }
  });

  existingMap.forEach((el) => el.remove());
  requestAnimationFrame(updateTabsOverflow);
}

function scheduleTabsRender() {
  if (tabsRenderQueued) return;
  tabsRenderQueued = true;
  requestAnimationFrame(renderTabs);
}

function updateTabsOverflow() {
  const tabButtons = Array.from(tabsEl.querySelectorAll('.tab'));
  hiddenTabIds = [];
  tabButtons.forEach((button) => {
    button.classList.remove('overflowed');
  });
  tabsOverflowButton.classList.add('hidden');
  tabsMenu.classList.add('hidden');
  renderTabsMenu();
}

function renderTabsMenu() {
  tabsMenuList.innerHTML = '';
  const hiddenTabs = tabs.filter((tab) => hiddenTabIds.includes(tab.id));
  if (!hiddenTabs.length) {
    tabsMenuList.textContent = 'No hidden tabs.';
    tabsMenuList.classList.add('empty-list');
    return;
  }
  tabsMenuList.classList.remove('empty-list');
  hiddenTabs.forEach((tab) => {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = `tabs-menu-row ${tab.id === activeTabId ? 'active' : ''}`;
    row.innerHTML = `
      <span class="tab-icon">${tab.special ? icon(tab.icon) : tab.favicon ? `<img src="${tab.favicon}" alt="">` : icon(tab.loading ? 'rotate-cw' : 'globe')}</span>
      <span>${escapeHtml(tab.title)}</span>
      <small>${escapeHtml(displayUrl(tab.url) || 'Faibilo')}</small>
    `;
    row.addEventListener('click', () => {
      setActiveTab(tab.id);
      tabsMenu.classList.add('hidden');
    });
    tabsMenuList.appendChild(row);
  });
}

function setIcon(element, name) {
  if (element.dataset.icon === name && element.innerHTML) return;
  element.dataset.icon = name;
  element.innerHTML = icon(name);
}

function updateOmniboxPlaceholder() {
  if (!address) return;
  if (IS_INCOGNITO) {
    address.placeholder = 'Search privately or enter address';
    return;
  }
  const names = { google: 'Google', duckduckgo: 'DuckDuckGo', bing: 'Bing' };
  const engineName = names[settings.searchEngine] || 'Google';
  address.placeholder = `Search with ${engineName} or enter address`;
}

function updateChrome() {
  updateOmniboxPlaceholder();
  updateOmniboxProgress();
  const tab = activeTab();
  if (!tab) {
    address.value = '';
    setIcon(security, 'search');
    setIcon(reloadButton, 'rotate-cw');
    $('#back').disabled = true;
    $('#forward').disabled = true;
    setIcon(bookmarkButton, 'star');
    bookmarkButton.classList.remove('active');
    closeOmniboxSuggestions();
    updateEmptyStateVisibility();
    renderErrorPage();
    return;
  }
  updateEmptyStateVisibility();
  if (tab.special === 'settings') {
    address.value = tab.url || settingsUrlForSection(currentSettingsSection);
    setIcon(security, 'settings');
    setIcon(reloadButton, 'rotate-cw');
    $('#back').disabled = true;
    $('#forward').disabled = true;
    setIcon(bookmarkButton, 'star');
    bookmarkButton.classList.remove('active');
    closeOmniboxSuggestions();
    renderErrorPage();
    return;
  }
  address.value = displayUrl(tab.url);
  setIcon(security, tab.loadError ? 'x-circle' : tab.url.startsWith('https://') ? 'lock' : tab.url.startsWith('file://') ? 'file-text' : isHomeUrl(tab.url) ? 'search' : 'shield-alert');
  setIcon(reloadButton, tab.loading ? 'x' : 'rotate-cw');
  $('#back').disabled = !(tab.canGoBack || canGoBackFromError(tab));
  $('#forward').disabled = !tab.canGoForward;
  renderErrorPage();
  const bookmarked = isBookmarked(tab.url);
  setIcon(bookmarkButton, bookmarked ? 'star-fill' : 'star');
  bookmarkButton.classList.toggle('active', bookmarked);
  // Close suggestions when navigating
  if (document.activeElement !== address) closeOmniboxSuggestions();
}

function addHistory(tab) {
  if (IS_INCOGNITO || !settings.saveHistory || !tab.url.startsWith('http')) return;
  historyItems = [
    { title: tab.title, url: tab.url, visitedAt: Date.now() },
    ...historyItems.filter((item) => item.url !== tab.url)
  ].slice(0, 120);
  queueStore(STORAGE_KEYS.history, historyItems);
  scheduleLibraryRender();
}

function isBookmarked(url) {
  return bookmarks.some((item) => item.url === url);
}

function toggleBookmark() {
  const tab = activeTab();
  if (!tab || !tab.url.startsWith('http')) return;
  if (isBookmarked(tab.url)) {
    bookmarks = bookmarks.filter((item) => item.url !== tab.url);
  } else {
    bookmarks.unshift({ title: tab.title, url: tab.url, createdAt: Date.now() });
  }
  writeStore(STORAGE_KEYS.bookmarks, bookmarks);
  scheduleLibraryRender();
  renderBookmarksBar();
  updateChrome();
}

function renderBookmarksBar() {
  const container = $('#bookmarksBarItems');
  if (!container) return;
  container.innerHTML = '';

  if (!bookmarks.length) {
    const emptyBtn = document.createElement('button');
    emptyBtn.type = 'button';
    emptyBtn.className = 'bookmarks-bar-empty';
    emptyBtn.innerHTML = `${icon('star')}<span>Bookmark pages with ★ to pin them here</span>`;
    emptyBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleBookmarksMenu();
    });
    container.appendChild(emptyBtn);
    return;
  }

  bookmarks.slice(0, 14).forEach((item) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'bookmark-chip';
    chip.title = `${item.title || item.url}\n${item.url}`;
    const favUrl = favoriteIconUrl(item.url);
    chip.innerHTML = `${favUrl ? `<img src="${favUrl}" alt="">` : icon('globe')}<span>${escapeHtml(item.title || item.url)}</span>`;
    const img = chip.querySelector('img');
    if (img) {
      img.addEventListener('error', () => {
        const span = document.createElement('span');
        span.innerHTML = icon('globe');
        img.replaceWith(span.firstElementChild);
      }, { once: true });
    }
    chip.addEventListener('click', () => {
      if (!settings.bookmarksNewTab) navigateTab(activeTab(), item.url);
      else createTab(item.url);
    });
    container.appendChild(chip);
  });
}

function toggleBookmarksMenu() {
  renderBookmarksMenu();
  bookmarksPopover.classList.toggle('hidden');
}

function renderBookmarksMenu() {
  const tab = activeTab();
  const currentButton = $('#bookmarkCurrent');
  currentButton.textContent = tab?.url?.startsWith('http') && isBookmarked(tab.url) ? 'Remove current page' : 'Add current page';
  renderList($('#bookmarksMenuList'), bookmarks, 'No bookmarks yet.', true, true);
}

function favoriteIconUrl(url) {
  try {
    return `${new URL(url).origin}/favicon.ico`;
  } catch {
    return '';
  }
}

function setFavoriteImageFallback(image) {
  image.addEventListener('error', () => {
    const fallback = document.createElement('span');
    fallback.className = 'favorite-letter';
    fallback.textContent = image.alt.trim().charAt(0).toUpperCase() || 'F';
    image.replaceWith(fallback);
  }, { once: true });
}

let currentSidedAppUrl = null;

function updateActiveSidedAppIndicator() {
  document.querySelectorAll('.favorite-app').forEach((item) => {
    const isThisApp = currentSidedAppUrl && item.dataset.url === currentSidedAppUrl;
    item.classList.toggle('is-sided-active', Boolean(isThisApp));
  });
}

function restoreDefaultApps() {
  favoriteApps = [...DEFAULT_FAVORITE_APPS];
  writeStore(STORAGE_KEYS.favorites, favoriteApps);
  renderFavorites();
  refreshHomeTabs();
  renderFavoriteSuggestions();
}

function renderFavorites() {
  const container = $('#favoritesList');
  container.innerHTML = '';
  if (!favoriteApps.length) {
    container.innerHTML = `
      <div class="empty-favorites-prompt">
        <button type="button" class="sidebar-restore-defaults-btn" id="sidebarRestoreDefaultsBtn" title="Restore default apps">
          <span class="icon-slot" data-icon="rotate-cw"></span>
          <span>Defaults</span>
        </button>
      </div>
    `;
    container.classList.add('empty-list');
    container.querySelector('#sidebarRestoreDefaultsBtn')?.addEventListener('click', () => {
      restoreDefaultApps();
    });
    paintStaticIcons(container);
    return;
  }
  container.classList.remove('empty-list');
  favoriteApps.forEach((app, index) => {
    const item = document.createElement('div');
    item.className = 'favorite-app';
    item.dataset.url = app.url;
    item.style.setProperty('--app-stagger', `${Math.min(index * 28, 220)}ms`);
    if (currentSidedAppUrl && app.url === currentSidedAppUrl) {
      item.classList.add('is-sided-active');
    }
    item.innerHTML = `
      <button type="button" class="favorite-launch" title="${escapeHtml(app.name)} (Left-click: open tab • Right-click: open sided)" aria-label="${escapeHtml(app.name)}">
        <span class="favorite-icon"><img src="${favoriteIconUrl(app.url)}" alt="${escapeHtml(app.name)}"></span>
        <span class="rail-label">${escapeHtml(app.name)}</span>
        <span class="app-active-pill" aria-hidden="true"></span>
      </button>
      <button type="button" class="favorite-remove icon-button" title="Remove ${escapeHtml(app.name)}" aria-label="Remove ${escapeHtml(app.name)}">${icon('x')}</button>
    `;
    const image = item.querySelector('img');
    setFavoriteImageFallback(image);
    const launchButton = item.querySelector('.favorite-launch');
    launchButton.addEventListener('click', () => {
      launchButton.classList.remove('is-launching');
      void launchButton.offsetWidth;
      launchButton.classList.add('is-launching');
      createTab(app.url);
    });
    launchButton.addEventListener('contextmenu', (event) => {
      event.preventDefault();
      openSideWebPanel(app.name, app.url);
    });
    item.querySelector('.favorite-remove').addEventListener('click', () => {
      favoriteApps = favoriteApps.filter((favorite) => favorite.id !== app.id);
      writeStore(STORAGE_KEYS.favorites, favoriteApps);
      renderFavorites();
      refreshHomeTabs();
    });
    container.appendChild(item);
  });
}

let sideWebview = null;

function openSideWebPanel(name, url) {
  currentSidedAppUrl = url;
  const panel = $('#sideWebPanel');
  const title = $('#sideWebPanelTitle');
  const body = $('#sideWebPanelBody');
  const closeBtn = $('#closeSideWebPanelButton');

  title.textContent = name;

  body.innerHTML = '';
  if (sideWebview) {
    try {
      sideWebview.remove();
    } catch (e) {}
    sideWebview = null;
  }

  sideWebview = document.createElement('webview');
  sideWebview.className = 'side-webview';
  sideWebview.setAttribute('allowpopups', 'true');
  sideWebview.setAttribute('allow', 'display-capture *; camera *; microphone *; geolocation *; clipboard-read *; clipboard-write *; screen-wake-lock *; autoplay *');
  sideWebview.setAttribute('allowfullscreen', 'true');
  sideWebview.setAttribute('partition', IS_INCOGNITO ? 'incognito' : 'persist:faibilo');
  sideWebview.setAttribute('webpreferences', webviewPreferences());
  sideWebview.setAttribute('preload', window.faibilo.webviewPreloadPath);
  if (window.faibilo.cleanUserAgent) {
    sideWebview.setAttribute('useragent', window.faibilo.cleanUserAgent);
  }
  sideWebview.src = webviewUrl(url);
  sideWebview.addEventListener('will-navigate', (e) => {
    if (isExternalAppUrl(e.url)) {
      e.preventDefault?.();
      let origin = '';
      try { origin = new URL(url).origin; } catch {}
      window.faibilo.requestAppRedirect?.(e.url, origin);
    }
  });
  sideWebview.addEventListener('new-window', (e) => {
    e.preventDefault?.();
    const target = e.url || '';
    if (isExternalAppUrl(target)) {
      let origin = '';
      try { origin = new URL(url).origin; } catch {}
      window.faibilo.requestAppRedirect?.(target, origin);
      return;
    }
    if (target.startsWith('http') || target.startsWith('file://') || target.startsWith('view-source:')) {
      createTab(target);
    }
  });
  sideWebview.addEventListener('permissionrequest', (e) => {
    handleWebviewPermissionRequest({ webview: sideWebview, url }, e);
  });

  body.appendChild(sideWebview);

  panel.classList.remove('hidden');
  requestAnimationFrame(() => {
    panel.classList.add('open');
  });
  closeBtn.classList.remove('hidden');

  updateActiveSidedAppIndicator();
  paintStaticIcons(panel);
  paintStaticIcons(closeBtn);
}

function closeSideWebPanel() {
  currentSidedAppUrl = null;
  const panel = $('#sideWebPanel');
  const closeBtn = $('#closeSideWebPanelButton');

  panel.classList.remove('open');
  closeBtn.classList.add('hidden');
  updateActiveSidedAppIndicator();

  setTimeout(() => {
    if (!panel.classList.contains('open')) {
      panel.classList.add('hidden');
      const body = $('#sideWebPanelBody');
      body.innerHTML = '';
      if (sideWebview) {
        try {
          sideWebview.remove();
        } catch (e) {}
        sideWebview = null;
      }
    }
  }, 250);
}

// Bind split panel actions
$('#sideWebPanelOpenTab')?.addEventListener('click', () => {
  if (sideWebview && sideWebview.src) {
    createTab(sideWebview.src);
    closeSideWebPanel();
  }
});
$('#sideWebPanelReload').addEventListener('click', () => {
  if (sideWebview) sideWebview.reload();
});
$('#sideWebPanelClose').addEventListener('click', closeSideWebPanel);
$('#closeSideWebPanelButton').addEventListener('click', closeSideWebPanel);

// --- Draggable Resize Handler for Side Web Panel ---
let isResizingSidePanel = false;
let startWidth = 0;
let startX = 0;

const resizeHandle = $('#sideWebPanelResizeHandle');
const sidePanelEl = $('#sideWebPanel');

resizeHandle.addEventListener('mousedown', (event) => {
  isResizingSidePanel = true;
  startX = event.clientX;
  startWidth = parseInt(document.defaultView.getComputedStyle(sidePanelEl).width, 10);
  resizeHandle.classList.add('resizing');
  
  if (sideWebview) {
    sideWebview.style.pointerEvents = 'none';
  }
  
  document.addEventListener('mousemove', handleSidePanelResize);
  document.addEventListener('mouseup', stopSidePanelResize);
  event.preventDefault();
});

function handleSidePanelResize(event) {
  if (!isResizingSidePanel) return;
  const dx = event.clientX - startX;
  let newWidth = startWidth + dx;
  
  const maxWidth = window.innerWidth * 0.8;
  if (newWidth < 250) newWidth = 250;
  if (newWidth > maxWidth) newWidth = maxWidth;
  
  sidePanelEl.style.width = `${newWidth}px`;
}

function stopSidePanelResize() {
  isResizingSidePanel = false;
  resizeHandle.classList.remove('resizing');
  
  if (sideWebview) {
    sideWebview.style.pointerEvents = 'auto';
  }
  
  document.removeEventListener('mousemove', handleSidePanelResize);
  document.removeEventListener('mouseup', stopSidePanelResize);
}

// --- Docked Half-Webview Inspector ---
const devtoolsPanelEl = $('#devtoolsPanel');
const devtoolsBodyEl = $('#devtoolsBody');
const devtoolsTitleEl = $('#devtoolsTitle');
const devtoolsCloseBtn = $('#devtoolsCloseBtn');
const devtoolsResizeHandle = $('#devtoolsResizeHandle');
let devtoolsWebview = null;
let devtoolsTargetTabId = null;
let devtoolsTargetWcId = null;
let isResizingDevtools = false;
let dtStartX = 0;
let dtStartWidth = 0;

function syncDockedInspectorOnTabSwitch(tabId) {
  if (!devtoolsTargetTabId || devtoolsPanelEl?.classList.contains('hidden')) return;
  const tab = tabs.find((t) => t.id === tabId);
  if (!tab || tab.special || !tab.webview) {
    closeDockedInspector();
    return;
  }
  if (tab.id !== devtoolsTargetTabId) {
    openDockedInspector(tab);
  }
}

function closeDockedInspector() {
  if (devtoolsTargetWcId) {
    window.faibilo.closeDockedDevTools?.(devtoolsTargetWcId).catch(() => {});
  }
  devtoolsTargetTabId = null;
  devtoolsTargetWcId = null;
  browserArea.classList.remove('has-devtools');
  devtoolsPanelEl?.classList.add('hidden');
  if (devtoolsBodyEl) devtoolsBodyEl.innerHTML = '';
  devtoolsWebview = null;
}

async function ensureDevtoolsWebviewReady() {
  if (!devtoolsBodyEl) return null;
  if (devtoolsWebview && devtoolsBodyEl.contains(devtoolsWebview)) {
    try {
      const id = devtoolsWebview.getWebContentsId?.();
      if (id) return id;
    } catch {}
  }
  devtoolsBodyEl.innerHTML = '';
  const wv = document.createElement('webview');
  wv.className = 'devtools-webview';
  wv.src = 'about:blank';
  devtoolsBodyEl.appendChild(wv);
  devtoolsWebview = wv;

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      try {
        resolve(wv.getWebContentsId());
      } catch {
        resolve(null);
      }
    };
    wv.addEventListener('dom-ready', finish, { once: true });
    setTimeout(finish, 1200);
  });
}

async function openDockedInspector(targetTab = activeTab(), inspectCoords = null) {
  if (!targetTab || targetTab.special || !targetTab.webview) {
    window.faibilo.toggleDevTools?.();
    return;
  }
  let targetWcId = null;
  try {
    targetWcId = targetTab.webview.getWebContentsId?.();
  } catch {}
  if (!targetWcId) return;

  if (targetTab.id !== activeTabId) setActiveTab(targetTab.id);

  devtoolsTargetTabId = targetTab.id;
  devtoolsTargetWcId = targetWcId;
  if (devtoolsTitleEl) {
    devtoolsTitleEl.textContent = targetTab.title ? `Inspector — ${targetTab.title}` : 'Inspector';
  }
  if (!browserArea.style.getPropertyValue('--devtools-width')) {
    browserArea.style.setProperty('--devtools-width', '50%');
  }
  browserArea.classList.add('has-devtools');
  devtoolsPanelEl?.classList.remove('hidden');

  const dtWcId = await ensureDevtoolsWebviewReady();
  if (!dtWcId || devtoolsTargetWcId !== targetWcId) return;
  await window.faibilo.openDockedDevTools?.({
    targetWebContentsId: targetWcId,
    devToolsWebContentsId: dtWcId,
    x: inspectCoords?.x,
    y: inspectCoords?.y
  });
}

function toggleDockedInspector() {
  const tab = activeTab();
  if (devtoolsPanelEl && !devtoolsPanelEl.classList.contains('hidden') && devtoolsTargetTabId === tab?.id) {
    closeDockedInspector();
    return;
  }
  openDockedInspector(tab);
}

devtoolsCloseBtn?.addEventListener('click', closeDockedInspector);

devtoolsResizeHandle?.addEventListener('mousedown', (event) => {
  if (!devtoolsPanelEl) return;
  isResizingDevtools = true;
  dtStartX = event.clientX;
  dtStartWidth = devtoolsPanelEl.getBoundingClientRect().width;
  devtoolsResizeHandle.classList.add('resizing');
  tabs.forEach((t) => { if (t.webview) t.webview.style.pointerEvents = 'none'; });
  if (devtoolsWebview) devtoolsWebview.style.pointerEvents = 'none';
  document.addEventListener('mousemove', handleDevtoolsResize);
  document.addEventListener('mouseup', stopDevtoolsResize);
  event.preventDefault();
});

function handleDevtoolsResize(event) {
  if (!isResizingDevtools) return;
  const areaWidth = browserArea.getBoundingClientRect().width || window.innerWidth;
  const dx = dtStartX - event.clientX;
  const clamped = Math.max(260, Math.min(areaWidth * 0.78, dtStartWidth + dx));
  browserArea.style.setProperty('--devtools-width', `${Math.round(clamped)}px`);
}

function stopDevtoolsResize() {
  if (!isResizingDevtools) return;
  isResizingDevtools = false;
  devtoolsResizeHandle?.classList.remove('resizing');
  tabs.forEach((t) => { if (t.webview) t.webview.style.pointerEvents = 'auto'; });
  if (devtoolsWebview) devtoolsWebview.style.pointerEvents = 'auto';
  document.removeEventListener('mousemove', handleDevtoolsResize);
  document.removeEventListener('mouseup', stopDevtoolsResize);
}

function renderFavoriteSuggestions() {
  const grid = $('#favoriteSuggestionsGrid');
  if (!grid) return;
  grid.innerHTML = '';

  DEFAULT_FAVORITE_APPS.forEach((app) => {
    const isAdded = favoriteApps.some((fav) => fav.url === app.url);
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = `favorite-suggestion-chip ${isAdded ? 'is-added' : ''}`;
    chip.title = isAdded ? `${app.name} is in your sidebar` : `Add ${app.name} to sidebar`;
    chip.innerHTML = `
      <span class="suggestion-chip-icon"><img src="${favoriteIconUrl(app.url)}" alt="${escapeHtml(app.name)}"></span>
      <span class="suggestion-chip-name">${escapeHtml(app.name)}</span>
      <span class="suggestion-chip-action">${isAdded ? icon('check') : icon('plus')}</span>
    `;
    const img = chip.querySelector('img');
    setFavoriteImageFallback(img);

    chip.addEventListener('click', () => {
      if (isAdded) {
        $('#favoriteName').value = app.name;
        $('#favoriteUrl').value = app.url;
        updateFavoritePreview();
        return;
      }
      favoriteApps.push({
        id: `favorite-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: app.name,
        url: app.url,
        builtIn: true
      });
      writeStore(STORAGE_KEYS.favorites, favoriteApps);
      renderFavorites();
      refreshHomeTabs();
      renderFavoriteSuggestions();
      updateActiveSidedAppIndicator();
    });

    grid.appendChild(chip);
  });
}

function showFavoriteModal() {
  $('#favoriteForm').reset();
  $('#favoriteError').classList.add('hidden');
  $('#favoritePreview').innerHTML = icon('globe');
  renderFavoriteSuggestions();
  $('#favoriteModal').classList.remove('hidden');
  requestAnimationFrame(() => $('#favoriteName').focus());
}

function hideFavoriteModal() {
  $('#favoriteModal').classList.add('hidden');
}

function updateFavoritePreview() {
  const rawUrl = $('#favoriteUrl').value.trim();
  if (!rawUrl) {
    $('#favoritePreview').innerHTML = icon('globe');
    return;
  }
  const url = normalizeInput(rawUrl);
  const name = $('#favoriteName').value.trim() || 'App';
  $('#favoritePreview').innerHTML = `<img src="${favoriteIconUrl(url)}" alt="${escapeHtml(name)}">`;
  setFavoriteImageFallback($('#favoritePreview img'));
}

function updateSidebarVisibility() {
  sidePanel.classList.remove('hidden');
  const isOpen = Boolean(settings.showSidebar);
  sidePanel.classList.toggle('open', isOpen);
  $('#sidePanelToggle')?.classList.toggle('active', isOpen);
  $('#railAppsBtn')?.classList.toggle('active', isOpen);
}

function setSidebarExpanded(expanded) {
  const rail = $('#verticalSidebar');
  const btn = $('#sidebarExpandToggle');
  if (!rail) return;
  rail.classList.toggle('expanded', Boolean(expanded));
  btn?.classList.toggle('active', Boolean(expanded));
  if (btn) btn.title = expanded ? 'Collapse sidebar' : 'Expand sidebar';
  writeStore('faibilo.sidebarExpanded', Boolean(expanded));
}

let sidebarHoverBound = false;
function bindSidebarHover() {
  if (sidebarHoverBound) return;
  sidebarHoverBound = true;

  $('#sidebarExpandToggle')?.addEventListener('click', () => {
    const rail = $('#verticalSidebar');
    setSidebarExpanded(!rail?.classList.contains('expanded'));
  });

  $('#railBookmarksBtn')?.addEventListener('click', (event) => {
    event.stopPropagation();
    toggleBookmarksMenu();
  });
  $('#railAppsBtn')?.addEventListener('click', () => {
    persistSettings({ showSidebar: !settings.showSidebar });
  });
  $('#railHistoryBtn')?.addEventListener('click', () => openSettings('history'));
  $('#railShieldsBtn')?.addEventListener('click', () => openSettings('shields'));
  $('#railSettingsBtn')?.addEventListener('click', () => openSettings('browsing'));
}

function renderHistoryList() {
  const container = $('#historyList');
  container.innerHTML = '';
  if (!historyItems.length) {
    container.textContent = 'No history yet.';
    container.classList.add('empty-list');
    return;
  }
  container.classList.remove('empty-list');
  historyItems.slice(0, 30).forEach((item) => {
    const row = document.createElement('div');
    row.className = 'panel-row panel-row-removable';
    row.innerHTML = `
      <button class="row-main" type="button">
        <span>${escapeHtml(item.title || item.url)}</span>
        <small>${escapeHtml(item.url)}</small>
      </button>
      <button class="row-remove icon-button" type="button" title="Remove from history" aria-label="Remove from history">${icon('x')}</button>
    `;
    row.querySelector('.row-main').addEventListener('click', () => createTab(item.url));
    row.querySelector('.row-remove').addEventListener('click', (event) => {
      event.stopPropagation();
      historyItems = historyItems.filter((entry) => entry.url !== item.url);
      writeStore(STORAGE_KEYS.history, historyItems);
      refreshHomeTabs();
      scheduleLibraryRender();
    });
    container.appendChild(row);
  });
}

function renderLibrary() {
  libraryRenderQueued = false;
  renderHistoryList();
  renderDownloads();
}

async function renderPermissions() {
  const container = $('#permissionsList');
  rememberedPermissions = await window.faibilo.listPermissions();
  container.innerHTML = '';
  if (!rememberedPermissions.length) {
    container.textContent = IS_INCOGNITO
      ? 'No temporary site permissions granted in this private session.'
      : 'No remembered site permissions yet.';
    container.classList.add('empty-list');
    return;
  }
  container.classList.remove('empty-list');
  rememberedPermissions.forEach((permission) => {
    const row = document.createElement('div');
    row.className = 'permission-row';
    row.innerHTML = `
      <div class="permission-row-main">
        <strong>${escapeHtml(permission.origin)}</strong>
        <span>${escapeHtml(permission.label || permission.permission)} - ${permission.allowed ? 'Allowed' : 'Blocked'}${IS_INCOGNITO ? ' (Private session only)' : ''}</span>
      </div>
      <button class="row-remove icon-button" title="Forget permission" aria-label="Forget permission">${icon('x')}</button>
    `;
    row.querySelector('button').addEventListener('click', async () => {
      rememberedPermissions = await window.faibilo.forgetPermission(permission.key);
      renderPermissions();
    });
    container.appendChild(row);
  });
}

function scheduleLibraryRender() {
  if (libraryRenderQueued) return;
  libraryRenderQueued = true;
  requestAnimationFrame(renderLibrary);
}

function renderList(container, items, emptyText, removable = false, useBookmarkSetting = false) {
  container.innerHTML = '';
  if (!items.length) {
    container.textContent = emptyText;
    container.classList.add('empty-list');
    return;
  }
  container.classList.remove('empty-list');
  items.slice(0, 30).forEach((item) => {
    const row = document.createElement('div');
    row.className = 'panel-row';
    row.innerHTML = `
      <button class="row-main">
        <span>${escapeHtml(item.title || item.url)}</span>
        <small>${escapeHtml(item.url)}</small>
      </button>
      ${removable ? `<button class="row-remove icon-button" title="Remove">${icon('x')}</button>` : ''}
    `;
    row.querySelector('.row-main').addEventListener('click', () => {
      if (useBookmarkSetting && !settings.bookmarksNewTab) navigateTab(activeTab(), item.url);
      else createTab(item.url);
      bookmarksPopover.classList.add('hidden');
    });
    row.querySelector('.row-remove')?.addEventListener('click', () => {
      bookmarks = bookmarks.filter((bookmark) => bookmark.url !== item.url);
      writeStore(STORAGE_KEYS.bookmarks, bookmarks);
      scheduleLibraryRender();
      renderBookmarksMenu();
      renderBookmarksBar();
      updateChrome();
    });
    container.appendChild(row);
  });
}

function renderDownloads() {
  const container = $('#downloadsList');
  container.innerHTML = '';
  if (!downloads.length) {
    container.textContent = 'Downloads will appear here.';
    container.classList.add('empty-list');
    return;
  }
  container.classList.remove('empty-list');
  downloads.slice(0, 20).forEach((item) => {
    const total = item.totalBytes || 0;
    const pct = total ? Math.round((item.receivedBytes / total) * 100) : 0;
    const done = item.state === 'completed';
    const failed = item.state === 'interrupted' || item.state === 'cancelled';
    const inProgress = !done && !failed;
    const barWidth = Math.min(100, pct || (done ? 100 : (failed ? 100 : 8)));
    const stateLabel = done ? 'Complete — click to open' : failed ? item.state : pct ? `${pct}%` : 'Starting…';

    const row = document.createElement('div');
    row.className = `download-row ${done ? 'done' : ''} ${failed ? 'failed' : ''} ${inProgress ? 'in-progress' : ''}`;
    row.title = done ? 'Click to show in folder' : inProgress ? 'Downloading — will open when done' : '';
    row.innerHTML = `
      <div class="download-row-info">
        <strong class="download-name">${escapeHtml(item.filename || 'Download')}</strong>
        <span class="download-state">${escapeHtml(stateLabel)}</span>
      </div>
      <div class="meter"><span style="width:${barWidth}%"></span></div>
      <div class="download-row-tip">Will open in folder when download completes</div>
    `;

    row.addEventListener('click', () => {
      if (done && item.savePath) {
        window.faibilo.showItemInFolder(item.savePath);
      } else if (inProgress) {
        // Show tip then auto-hide
        row.classList.add('show-tip');
        setTimeout(() => row.classList.remove('show-tip'), 2800);
      }
    });

    container.appendChild(row);
  });
}

function updateDownload(item) {
  const isNew = !downloads.some((d) => d.id === item.id);
  downloads = [item, ...downloads.filter((download) => download.id !== item.id)].slice(0, 40);
  if (!IS_INCOGNITO) {
    queueStore(STORAGE_KEYS.downloads, downloads);
  }
  renderDownloads();
  if (isNew) {
    showDownloadToast(item);
  } else {
    updateToast(item);
  }
}

/* ── Download toast notification ── */
const activeToasts = new Map(); // id → { el, barEl, stateEl }

function showDownloadToast(item) {
  const container = getOrCreateToastContainer();
  const toast = document.createElement('div');
  toast.className = 'dl-toast dl-toast-enter';
  toast.dataset.downloadId = item.id;

  const name = escapeHtml(item.filename || 'Download');
  toast.innerHTML = `
    <div class="dl-toast-icon">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 15V3"/><path d="m19 9-7 7-7-7"/><rect x="3" y="19" width="18" height="2" rx="1"/>
      </svg>
    </div>
    <div class="dl-toast-body">
      <div class="dl-toast-name">${name}</div>
      <div class="dl-toast-state">Starting download…</div>
      <div class="dl-toast-bar-wrap"><div class="dl-toast-bar"></div></div>
    </div>
    <div class="dl-toast-actions">
      <button class="dl-toast-folder" title="Show in folder">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
        </svg>
      </button>
      <button class="dl-toast-close" title="Dismiss">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M18 6 6 18M6 6l12 12"/>
        </svg>
      </button>
    </div>
  `;

  const barEl   = toast.querySelector('.dl-toast-bar');
  const stateEl = toast.querySelector('.dl-toast-state');
  const folderBtn = toast.querySelector('.dl-toast-folder');
  const closeBtn  = toast.querySelector('.dl-toast-close');

  folderBtn.addEventListener('click', () => {
    const current = downloads.find((d) => d.id === item.id);
    const p = current?.savePath || item.savePath;
    if (p) window.faibilo.showItemInFolder(p);
  });

  closeBtn.addEventListener('click', () => dismissToast(item.id));

  container.appendChild(toast);
  // Force reflow then remove enter class to trigger CSS transition
  requestAnimationFrame(() => {
    requestAnimationFrame(() => toast.classList.remove('dl-toast-enter'));
  });

  activeToasts.set(item.id, { el: toast, barEl, stateEl, savePath: item.savePath });
  updateToast(item);
}

function updateToast(item) {
  const entry = activeToasts.get(item.id);
  if (!entry) return;

  const { barEl, stateEl, el } = entry;
  const total = item.totalBytes || 0;
  const pct   = total ? Math.round((item.receivedBytes / total) * 100) : 0;
  const done  = item.state === 'completed';
  const failed = item.state === 'interrupted' || item.state === 'cancelled';

  barEl.style.width = `${Math.min(100, pct || (done ? 100 : (failed ? 100 : 6)))}%`;

  if (done) {
    stateEl.textContent = 'Download complete';
    el.classList.add('dl-toast-done');
    barEl.parentElement.classList.add('done');
    if (item.savePath) entry.savePath = item.savePath;
    // Auto-dismiss after 6 s
    setTimeout(() => dismissToast(item.id), 6000);
  } else if (failed) {
    stateEl.textContent = `Failed: ${item.state}`;
    el.classList.add('dl-toast-failed');
    setTimeout(() => dismissToast(item.id), 5000);
  } else {
    stateEl.textContent = pct ? `${pct}% of ${formatBytes(total)}` : 'Downloading…';
  }
}

function dismissToast(id) {
  const entry = activeToasts.get(id);
  if (!entry) return;
  entry.el.classList.add('dl-toast-exit');
  entry.el.addEventListener('transitionend', () => entry.el.remove(), { once: true });
  activeToasts.delete(id);
}

function getOrCreateToastContainer() {
  let c = document.getElementById('dlToastContainer');
  if (!c) {
    c = document.createElement('div');
    c.id = 'dlToastContainer';
    document.body.appendChild(c);
  }
  return c;
}

function formatBytes(bytes) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/* ── Omnibox search suggestions ── */
const omniboxSuggestionsEl = document.getElementById('omniboxSuggestions');
let omniboxActiveIndex = -1;
let omniboxSuggestionItems = [];
let omniboxDebounceTimer = null;

function buildSuggestions(query) {
  const q = query.trim().toLowerCase();
  const results = [];

  if (!q) {
    // Show recent history when empty/focused
    const recent = historyItems.slice(0, 6);
    if (recent.length) {
      results.push({ type: 'label', text: 'Recent' });
      recent.forEach((h) => results.push({ type: 'history', title: h.title, url: h.url }));
    }
    return results;
  }

  // Internal browser pages (faibilo://settings, etc.)
  const internalPages = [
    { title: 'Faibilo Settings — General', url: 'faibilo://settings' },
    { title: 'Faibilo Settings — Appearance', url: 'faibilo://settings/appearance' },
    { title: 'Faibilo Settings — Shields & Ad Block', url: 'faibilo://settings/shields' },
    { title: 'Faibilo Settings — Downloads', url: 'faibilo://settings/downloads' },
    { title: 'Faibilo Settings — Speed & Privacy', url: 'faibilo://settings/privacy' },
    { title: 'Faibilo Settings — History', url: 'faibilo://settings/history' },
    { title: 'Faibilo Settings — About', url: 'faibilo://settings/about' }
  ];
  const internalMatches = internalPages
    .filter((p) => p.url.includes(q) || p.title.toLowerCase().includes(q) || q.startsWith('faibilo:') || q.startsWith('about:'))
    .slice(0, 4);
  if (internalMatches.length) {
    results.push({ type: 'label', text: 'Browser Pages' });
    internalMatches.forEach((p) => results.push({ type: 'internal', title: p.title, url: p.url, query: q }));
  }

  // History matches
  const historyMatches = historyItems
    .filter((h) => h.url?.toLowerCase().includes(q) || h.title?.toLowerCase().includes(q))
    .slice(0, 4);
  if (historyMatches.length) {
    results.push({ type: 'label', text: 'History' });
    historyMatches.forEach((h) => results.push({ type: 'history', title: h.title, url: h.url, query: q }));
  }

  // Bookmark matches
  const bookmarkMatches = bookmarks
    .filter((b) => b.url?.toLowerCase().includes(q) || b.title?.toLowerCase().includes(q))
    .slice(0, 3);
  if (bookmarkMatches.length) {
    results.push({ type: 'label', text: 'Bookmarks' });
    bookmarkMatches.forEach((b) => results.push({ type: 'bookmark', title: b.title, url: b.url, query: q }));
  }

  // Search suggestions (inline predictive based on query shape)
  const isUrl = /^[a-z][a-z0-9+.-]*:\/\//i.test(q) || /^[\w-]+(\.[\w-]+)+(:\d+)?(\/.*)?$/i.test(q);
  if (!isUrl) {
    results.push({ type: 'label', text: `Search ${settings.searchEngine || 'Google'}` });
    // Primary suggestion = exact query
    results.push({ type: 'search', title: query.trim(), query: query.trim() });
    // Predictive completions based on common suffixes
    const completions = generateSearchCompletions(query.trim());
    completions.forEach((c) => results.push({ type: 'search', title: c, query: c }));
  }

  return results;
}

function generateSearchCompletions(base) {
  if (!base || base.length < 2) return [];
  // Generate lightweight completions without network calls
  const q = base.toLowerCase();
  const completions = [];
  // Common action suffixes
  const actions = ['how to', 'what is', 'best', 'vs', 'tutorial', 'download', 'review'];
  for (const action of actions) {
    if (!q.startsWith(action) && !q.endsWith(action)) {
      if (completions.length < 3) completions.push(`${base} ${action}`);
    }
  }
  return completions.slice(0, 2);
}

function highlightMatch(text, query) {
  if (!query) return escapeHtml(text);
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return escapeHtml(text);
  const before = escapeHtml(text.slice(0, idx));
  const match  = escapeHtml(text.slice(idx, idx + query.length));
  const after  = escapeHtml(text.slice(idx + query.length));
  return `${before}<mark>${match}</mark>${after}`;
}

function faviconUrl(url) {
  try { return `${new URL(url).origin}/favicon.ico`; } catch { return ''; }
}

function renderOmniboxSuggestions(items) {
  omniboxSuggestionsEl.innerHTML = '';
  omniboxSuggestionItems = [];
  omniboxActiveIndex = -1;

  if (!items.length) return;

  items.forEach((item) => {
    if (item.type === 'label') {
      const el = document.createElement('div');
      el.className = 'suggestion-section-label';
      el.textContent = item.text;
      omniboxSuggestionsEl.appendChild(el);
      return;
    }

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'suggestion-item';

    let iconHtml = '';
    if (item.type === 'search') {
      iconHtml = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>`;
    } else if (item.type === 'history') {
      iconHtml = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
    } else if (item.type === 'bookmark') {
      iconHtml = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>`;
    } else if (item.type === 'internal') {
      iconHtml = icon('settings');
    }

    const title = item.type === 'search'
      ? highlightMatch(item.title, item.query)
      : highlightMatch(item.title || item.url, item.query);
    const subtitle = item.url ? `<div class="suggestion-item-url">${escapeHtml(item.url)}</div>` : '';

    const fillArrow = `<svg class="suggestion-item-fill" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`;

    btn.innerHTML = `
      <div class="suggestion-item-icon">${iconHtml}</div>
      <div class="suggestion-item-text">
        <div class="suggestion-item-title">${title}</div>
        ${subtitle}
      </div>
      ${fillArrow}
    `;

    // Tab key fills the address bar without navigating
    btn.addEventListener('mousedown', (e) => {
      e.preventDefault(); // prevent blur on address input
      if (item.type === 'search') {
        const url = `${searchUrl()}${encodeURIComponent(item.query)}`;
        address.value = item.query;
        closeOmniboxSuggestions();
        navigateTab(activeTab(), url);
      } else {
        address.value = item.url;
        closeOmniboxSuggestions();
        navigateTab(activeTab(), item.url);
      }
    });

    omniboxSuggestionsEl.appendChild(btn);
    omniboxSuggestionItems.push(btn);
  });
}

function updateOmniboxSuggestions(query) {
  clearTimeout(omniboxDebounceTimer);
  omniboxDebounceTimer = setTimeout(() => {
    const items = buildSuggestions(query);
    renderOmniboxSuggestions(items);
  }, 60);
}

function closeOmniboxSuggestions() {
  omniboxSuggestionsEl.innerHTML = '';
  omniboxSuggestionItems = [];
  omniboxActiveIndex = -1;
}

function handleOmniboxKeyNav(e) {
  const count = omniboxSuggestionItems.length;
  if (!count) return;

  if (e.key === 'ArrowDown') {
    e.preventDefault();
    omniboxActiveIndex = (omniboxActiveIndex + 1) % count;
    highlightSuggestion(omniboxActiveIndex);
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    omniboxActiveIndex = (omniboxActiveIndex - 1 + count) % count;
    highlightSuggestion(omniboxActiveIndex);
  } else if (e.key === 'Escape') {
    closeOmniboxSuggestions();
  } else if (e.key === 'Tab' && omniboxActiveIndex >= 0) {
    e.preventDefault();
    omniboxSuggestionItems[omniboxActiveIndex]?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
  }
}

function highlightSuggestion(index) {
  omniboxSuggestionItems.forEach((el, i) => el.classList.toggle('active', i === index));
  omniboxSuggestionItems[index]?.scrollIntoView({ block: 'nearest' });
}

function setZoom(delta) {
  const tab = activeTab();
  if (!tab) return;
  tab.zoom = Math.min(3, Math.max(0.25, Number((tab.zoom + delta).toFixed(2))));
  tab.webview.setZoomFactor(tab.zoom);
}

function resetZoom() {
  const tab = activeTab();
  if (!tab) return;
  tab.zoom = 1;
  tab.webview.setZoomFactor(1);
}

function showFindbar() {
  findbar.classList.remove('hidden');
  findText.focus();
  findText.select();
}

function runBrowserCommand(command) {
  if (command === 'new-tab') createTab(newTabUrl());
  if (command === 'close-tab') closeTab(activeTabId);
  if (command === 'find') showFindbar();
  if (command === 'zoom-in') {
    setZoom(0.1);
    updateZoomMenuLabel();
  }
  if (command === 'zoom-out') {
    setZoom(-0.1);
    updateZoomMenuLabel();
  }
  if (command === 'zoom-reset') {
    resetZoom();
    updateZoomMenuLabel();
  }
  if (command === 'go-back') {
    const tab = activeTab();
    if (tab?.loadError) goBackFromError(tab);
    else tab?.webview?.goBack();
  }
  if (command === 'go-forward') activeTab()?.webview?.goForward();
  if (command === 'reload') {
    const tab = activeTab();
    if (tab?.webview) {
      if (tab.loading) tab.webview.stop();
      else reloadTab(tab);
    }
  }
  if (command === 'print') activeTab()?.webview?.print();
  if (command === 'save-page') {
    const tab = activeTab();
    if (tab?.webview) {
      try {
        const wcId = tab.webview.getWebContentsId();
        window.faibilo.savePage(wcId);
      } catch (e) {
        console.error("Webview not ready yet", e);
      }
    }
  }

  // Widget integration: open search/query from desktop widget or context menu.
  // ipcMain sends: { type: 'widget-search', query }
  if (command && typeof command === 'object' && command.type === 'widget-search') {
    const q = String(command.query ?? '').trim();
    if (!q) return;
    const url = normalizeInput(q);
    // Open in a new tab (safer than navigating current tab)
    createTab(url);
  }

  if (command && typeof command === 'object' && command.type === 'paste-and-go') {
    const text = String(command.text ?? '').trim();
    if (!text) return;
    if (document.activeElement === address || Date.now() - lastAddressContextAt < 5000) {
      address.value = text;
      closeOmniboxSuggestions();
      navigateTab(activeTab(), normalizeInput(text));
    }
  }

  if (command && typeof command === 'object' && command.type === 'sync-tab-mute') {
    const targetTab = tabs.find((t) => {
      try {
        return t.webview && typeof t.webview.getWebContentsId === 'function' && t.webview.getWebContentsId() === command.guestId;
      } catch {
        return false;
      }
    });
    if (targetTab) {
      targetTab.muted = Boolean(command.muted);
      scheduleTabsRender();
    }
  }
}


function handleShortcutInput(input, event) {
  const key = (input?.key || event?.key || '').toLowerCase();
  if (key === 'f11') {
    event.preventDefault();
    window.faibilo.toggleFullscreen();
    return true;
  }
  if (key === 'escape' && document.body.classList.contains('fullscreen')) {
    event.preventDefault();
    window.faibilo.setFullscreen(false);
    return true;
  }
  if (key === 'f12') {
    event.preventDefault();
    toggleDockedInspector();
    return true;
  }
  if (!input?.control && !input?.meta && !event?.ctrlKey && !event?.metaKey) return false;
  if (key === 'l') {
    event.preventDefault();
    address.focus();
    address.select();
    return true;
  }
  if (key === 't') {
    event.preventDefault();
    if (input?.shift || event?.shiftKey) {
      reopenClosedTab();
    } else {
      createTab(newTabUrl());
    }
    return true;
  }
  if (key === 'w') {
    event.preventDefault();
    closeTab(activeTabId);
    return true;
  }
  if (key === 'f') {
    event.preventDefault();
    showFindbar();
    return true;
  }
  if (key === '+' || key === '=') {
    event.preventDefault();
    setZoom(0.1);
    updateZoomMenuLabel();
    return true;
  }
  if (key === '-') {
    event.preventDefault();
    setZoom(-0.1);
    updateZoomMenuLabel();
    return true;
  }
  if (key === '0') {
    event.preventDefault();
    resetZoom();
    updateZoomMenuLabel();
    return true;
  }
  if (key === 'p') {
    event.preventDefault();
    activeTab()?.webview?.print();
    return true;
  }
  if (key === 's') {
    event.preventDefault();
    try {
      const wcId = activeTab()?.webview?.getWebContentsId();
      if (wcId) window.faibilo.savePage(wcId);
    } catch (e) {
      console.error(e);
    }
    return true;
  }
  if (key === 'r') {
    event.preventDefault();
    const tab = activeTab();
    if (tab?.webview) {
      reloadTab(tab, Boolean(input?.shift || event?.shiftKey));
    }
    return true;
  }
  if (key === 'n') {
    event.preventDefault();
    if (input?.shift || event?.shiftKey) {
      window.faibilo.newBrowserWindow('', { isIncognito: true });
    } else {
      window.faibilo.newBrowserWindow('');
    }
    return true;
  }
  return false;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[char]);
}

function showNextPermission() {
  if (activePermission || !permissionQueue.length) return;
  activePermission = permissionQueue.shift();
  $('#permissionOrigin').textContent = activePermission.origin;
  $('#permissionLabel').textContent = activePermission.label;
  $('#permissionIcon').innerHTML = icon(activePermission.icon);
  permissionModal.classList.remove('hidden');
  $('#permissionBlock').focus();
}

async function answerPermission(allowed) {
  if (!activePermission) return;
  const request = activePermission;
  activePermission = null;
  permissionModal.classList.add('hidden');
  try {
    await window.faibilo.respondToPermission(request.requestId, allowed);
  } finally {
    showNextPermission();
  }
}

function cancelPermission(requestId) {
  if (activePermission?.requestId === requestId) {
    activePermission = null;
    permissionModal.classList.add('hidden');
    showNextPermission();
    return;
  }
  permissionQueue = permissionQueue.filter((request) => request.requestId !== requestId);
}

function showNextScreenshare() {
  if (activeScreenshare || !screenshareQueue.length) return;
  activeScreenshare = screenshareQueue.shift();
  selectedScreenshareSourceId = null;
  if (screenshareShareBtn) screenshareShareBtn.disabled = true;
  if (screenshareAudioCheck) screenshareAudioCheck.checked = false;

  const screens = (activeScreenshare.sources || []).filter((s) => s.isScreen);
  const windows = (activeScreenshare.sources || []).filter((s) => !s.isScreen);

  if (screenshareCountScreens) screenshareCountScreens.textContent = screens.length;
  if (screenshareCountWindows) screenshareCountWindows.textContent = windows.length;

  const originEl = $('#screenshareOrigin');
  if (originEl) originEl.textContent = activeScreenshare.origin || 'This site';

  switchScreenshareTab(screens.length > 0 ? 'screens' : 'windows');
  screenshareModal?.classList.remove('hidden');
}

function switchScreenshareTab(tabName) {
  currentScreenshareTab = tabName;
  if (tabName === 'screens') {
    screenshareTabScreens?.classList.add('active');
    screenshareTabScreens?.setAttribute('aria-selected', 'true');
    screenshareTabWindows?.classList.remove('active');
    screenshareTabWindows?.setAttribute('aria-selected', 'false');
  } else {
    screenshareTabWindows?.classList.add('active');
    screenshareTabWindows?.setAttribute('aria-selected', 'true');
    screenshareTabScreens?.classList.remove('active');
    screenshareTabScreens?.setAttribute('aria-selected', 'false');
  }
  renderScreenshareGrid();
}

function renderScreenshareGrid() {
  if (!activeScreenshare || !screenshareGrid) return;
  const isScreens = currentScreenshareTab === 'screens';
  const list = (activeScreenshare.sources || []).filter((s) => isScreens ? s.isScreen : !s.isScreen);

  screenshareGrid.innerHTML = '';

  if (!list.length) {
    screenshareEmpty?.classList.remove('hidden');
    screenshareGrid.classList.add('hidden');
    selectedScreenshareSourceId = null;
    if (screenshareShareBtn) screenshareShareBtn.disabled = true;
    return;
  }

  screenshareEmpty?.classList.add('hidden');
  screenshareGrid.classList.remove('hidden');

  list.forEach((source) => {
    const card = document.createElement('div');
    card.className = `screenshare-card${source.id === selectedScreenshareSourceId ? ' selected' : ''}`;
    card.setAttribute('role', 'option');
    card.setAttribute('tabindex', '0');
    card.dataset.sourceId = source.id;

    const preview = document.createElement('div');
    preview.className = 'screenshare-card-preview';
    if (source.thumbnail) {
      const img = document.createElement('img');
      img.src = source.thumbnail;
      img.alt = source.name || 'Preview';
      img.draggable = false;
      preview.appendChild(img);
    } else {
      const ph = document.createElement('div');
      ph.className = 'preview-placeholder';
      ph.innerHTML = icon(isScreens ? 'screen' : 'square');
      preview.appendChild(ph);
    }

    const meta = document.createElement('div');
    meta.className = 'screenshare-card-meta';

    if (source.appIcon) {
      const iconImg = document.createElement('img');
      iconImg.className = 'screenshare-card-icon';
      iconImg.src = source.appIcon;
      iconImg.alt = '';
      meta.appendChild(iconImg);
    } else {
      const iconPh = document.createElement('span');
      iconPh.className = 'screenshare-card-icon-placeholder';
      iconPh.innerHTML = icon(isScreens ? 'screen' : 'square');
      meta.appendChild(iconPh);
    }

    const title = document.createElement('span');
    title.className = 'screenshare-card-title';
    title.textContent = source.name || (isScreens ? 'Screen' : 'Window');
    title.title = source.name || '';
    meta.appendChild(title);

    card.appendChild(preview);
    card.appendChild(meta);

    card.addEventListener('click', () => {
      selectScreenshareSource(source.id);
    });

    card.addEventListener('dblclick', () => {
      selectScreenshareSource(source.id);
      answerScreenshare(true);
    });

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectScreenshareSource(source.id);
      }
    });

    screenshareGrid.appendChild(card);
  });

  const existsInList = list.some((s) => s.id === selectedScreenshareSourceId);
  if (!existsInList && list.length > 0) {
    selectScreenshareSource(list[0].id);
  } else if (!existsInList) {
    selectedScreenshareSourceId = null;
    if (screenshareShareBtn) screenshareShareBtn.disabled = true;
  }
}

function selectScreenshareSource(sourceId) {
  selectedScreenshareSourceId = sourceId;
  screenshareGrid?.querySelectorAll('.screenshare-card').forEach((card) => {
    const isSelected = card.dataset.sourceId === sourceId;
    card.classList.toggle('selected', isSelected);
    card.setAttribute('aria-selected', isSelected ? 'true' : 'false');
  });
  if (screenshareShareBtn) screenshareShareBtn.disabled = !selectedScreenshareSourceId;
}

async function answerScreenshare(allowed) {
  if (!activeScreenshare) return;
  const request = activeScreenshare;
  const chosenSourceId = allowed ? selectedScreenshareSourceId : null;
  const shareAudio = allowed ? Boolean(screenshareAudioCheck?.checked) : false;

  activeScreenshare = null;
  selectedScreenshareSourceId = null;
  screenshareModal?.classList.add('hidden');

  try {
    await window.faibilo.respondToScreenShare({
      requestId: request.requestId,
      allowed: Boolean(allowed && chosenSourceId),
      sourceId: chosenSourceId,
      audio: shareAudio
    });
  } catch (err) {
    console.error('Error sending screenshare response:', err);
  } finally {
    showNextScreenshare();
  }
}

function cancelScreenshare(requestId) {
  if (activeScreenshare?.requestId === requestId) {
    activeScreenshare = null;
    selectedScreenshareSourceId = null;
    screenshareModal?.classList.add('hidden');
    showNextScreenshare();
    return;
  }
  screenshareQueue = screenshareQueue.filter((req) => req.requestId !== requestId);
}

function showNextAppRedirect() {
  if (activeAppRedirect || !appRedirectQueue.length) return;
  activeAppRedirect = appRedirectQueue.shift();
  if (appRedirectAppName) appRedirectAppName.textContent = activeAppRedirect.appName || 'Application';
  if (appRedirectAppHighlight) appRedirectAppHighlight.textContent = activeAppRedirect.appName || 'application';
  if (appRedirectOrigin) appRedirectOrigin.textContent = activeAppRedirect.origin || 'This site';
  if (appRedirectRememberCheck) appRedirectRememberCheck.checked = false;
  appRedirectModal?.classList.remove('hidden');
  appRedirectOpenBtn?.focus();
}

async function answerAppRedirect(allowed) {
  if (!activeAppRedirect) return;
  const request = activeAppRedirect;
  const remember = Boolean(appRedirectRememberCheck?.checked);
  activeAppRedirect = null;
  appRedirectModal?.classList.add('hidden');
  try {
    await window.faibilo.respondToAppRedirect({
      requestId: request.requestId,
      allowed,
      remember
    });
  } catch (err) {
    console.error('Error answering app redirect:', err);
  } finally {
    showNextAppRedirect();
  }
}

function cancelAppRedirect(requestId) {
  if (activeAppRedirect?.requestId === requestId) {
    activeAppRedirect = null;
    appRedirectModal?.classList.add('hidden');
    showNextAppRedirect();
    return;
  }
  appRedirectQueue = appRedirectQueue.filter((req) => req.requestId !== requestId);
}

function showNextWebDialog() {
  if (activeWebDialog || !webDialogQueue.length) return;
  activeWebDialog = webDialogQueue.shift();

  if (activeWebDialog.tabWebContentsId) {
    const sourceTab = tabs.find((t) => {
      try {
        return t.webview && typeof t.webview.getWebContentsId === 'function' && t.webview.getWebContentsId() === activeWebDialog.tabWebContentsId;
      } catch {
        return false;
      }
    });
    if (sourceTab && sourceTab.id !== activeTabId) {
      setActiveTab(sourceTab.id);
    }
  }

  const type = activeWebDialog.type || 'alert';

  if (type === 'prompt') {
    setIcon(webDialogIcon, 'edit');
    if (webDialogKicker) webDialogKicker.textContent = 'Site Prompt';
    if (webDialogTitle) webDialogTitle.textContent = 'Enter a value';
    webDialogInput?.classList.remove('hidden');
    if (webDialogInput) webDialogInput.value = activeWebDialog.defaultValue || '';
    webDialogCancelBtn?.classList.remove('hidden');
    if (webDialogCancelBtn) webDialogCancelBtn.textContent = 'Cancel';
    if (webDialogOkBtn) webDialogOkBtn.textContent = 'OK';
  } else if (type === 'confirm') {
    setIcon(webDialogIcon, 'shield-alert');
    if (webDialogKicker) webDialogKicker.textContent = 'Confirm';
    if (webDialogTitle) webDialogTitle.textContent = 'Confirm action?';
    webDialogInput?.classList.add('hidden');
    webDialogCancelBtn?.classList.remove('hidden');
    if (webDialogCancelBtn) webDialogCancelBtn.textContent = 'Cancel';
    if (webDialogOkBtn) webDialogOkBtn.textContent = 'Confirm';
  } else {
    setIcon(webDialogIcon, 'alert-circle');
    if (webDialogKicker) webDialogKicker.textContent = 'Notice';
    if (webDialogTitle) webDialogTitle.textContent = 'Page message';
    webDialogInput?.classList.add('hidden');
    webDialogCancelBtn?.classList.add('hidden');
    if (webDialogOkBtn) webDialogOkBtn.textContent = 'OK';
  }

  if (webDialogMessage) webDialogMessage.textContent = activeWebDialog.message || '';
  webDialogModal?.classList.remove('hidden');
  if (type === 'prompt' && webDialogInput) {
    webDialogInput.focus();
    webDialogInput.select();
  } else {
    webDialogOkBtn?.focus();
  }
}

function answerWebDialog(confirmed) {
  if (!activeWebDialog) return;
  const req = activeWebDialog;
  const value = req.type === 'prompt' ? (webDialogInput?.value ?? '') : null;
  activeWebDialog = null;
  webDialogModal?.classList.add('hidden');
  try {
    window.faibilo.respondToWebDialog?.({
      requestId: req.requestId,
      confirmed: Boolean(confirmed),
      value: confirmed ? value : null
    });
  } catch (err) {
    console.error('Error responding to web dialog:', err);
  } finally {
    showNextWebDialog();
  }
}

function cancelWebDialog(requestId) {
  if (activeWebDialog?.requestId === requestId) {
    activeWebDialog = null;
    webDialogModal?.classList.add('hidden');
    showNextWebDialog();
    return;
  }
  webDialogQueue = webDialogQueue.filter((req) => req.requestId !== requestId);
}

$('#omniboxForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const val = address.value.trim();
  closeOmniboxSuggestions();
  navigateTab(activeTab(), normalizeInput(val));
});

let addressSelectAllPending = true;
let lastAddressContextAt = 0;
address.addEventListener('contextmenu', () => {
  lastAddressContextAt = Date.now();
});
address.addEventListener('focus', () => {
  if (addressSelectAllPending) {
    address.select();
    addressSelectAllPending = false;
  }
  updateOmniboxSuggestions(address.value);
});
address.addEventListener('blur', () => {
  addressSelectAllPending = true;
  // Delay so clicks on suggestions register first
  setTimeout(closeOmniboxSuggestions, 160);
});
address.addEventListener('click', () => {
  if (document.activeElement === address) address.select();
});
address.addEventListener('input', () => {
  updateOmniboxSuggestions(address.value);
});
address.addEventListener('keydown', (e) => {
  handleOmniboxKeyNav(e);
});

$('#newTab').addEventListener('click', () => createTab(newTabUrl()));
tabsOverflowButton.addEventListener('click', () => {
  updateTabsOverflow();
  tabsMenu.classList.toggle('hidden');
});
$('#back').addEventListener('click', () => {
  const tab = activeTab();
  if (tab?.loadError) goBackFromError(tab);
  else tab?.webview?.goBack();
});
$('#forward').addEventListener('click', () => activeTab()?.webview?.goForward());
$('#reload').addEventListener('click', () => {
  const tab = activeTab();
  if (!tab?.webview) return;
  if (tab.loading) tab.webview.stop();
  else reloadTab(tab);
});
$('#errorRetryBtn')?.addEventListener('click', () => reloadTab(activeTab()));
$('#errorBackBtn')?.addEventListener('click', () => goBackFromError(activeTab()));
$('#errorHomeBtn')?.addEventListener('click', () => navigateTab(activeTab(), HOME_URL));
window.addEventListener('online', () => {
  const tab = activeTab();
  if (tab?.loadError && tab.errorInfo?.type === 'offline' && tab.failedUrl) {
    reloadTab(tab);
  }
});
$('#home').addEventListener('click', () => navigateTab(activeTab(), HOME_URL));
$('#go').addEventListener('click', () => navigateTab(activeTab(), normalizeInput(address.value)));
bookmarkButton.addEventListener('click', toggleBookmarksMenu);
$('#sidePanelToggle').addEventListener('click', () => {
  persistSettings({ showSidebar: !settings.showSidebar });
});
$('#settingsButton').addEventListener('click', () => {
  if ($('#settingsButton').classList.contains('update-ready')) {
    openSettings('about');
  } else {
    openSettings();
  }
});
$('#settingsClose').addEventListener('click', () => closeTab(SETTINGS_TAB_ID));
$('#bookmarksClose').addEventListener('click', () => bookmarksPopover.classList.add('hidden'));
$('#bookmarkCurrent').addEventListener('click', () => {
  toggleBookmark();
  renderBookmarksMenu();
});

$('#find').addEventListener('click', showFindbar);
$('#findClose').addEventListener('click', () => {
  activeTab()?.webview.stopFindInPage('clearSelection');
  findbar.classList.add('hidden');
});
$('#findNext').addEventListener('click', () => activeTab()?.webview.findInPage(findText.value));
$('#findPrev').addEventListener('click', () => activeTab()?.webview.findInPage(findText.value, { forward: false }));
findText.addEventListener('input', () => activeTab()?.webview.findInPage(findText.value));

findText.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    activeTab()?.webview.findInPage(findText.value, { forward: !e.shiftKey });
  } else if (e.key === 'Escape') {
    e.preventDefault();
    activeTab()?.webview.stopFindInPage('clearSelection');
    findbar.classList.add('hidden');
  }
});

function toggleMenuPopover() {
  menuPopover.classList.toggle('hidden');
  bookmarksPopover.classList.add('hidden');
  tabsMenu.classList.add('hidden');
}

menuButton.addEventListener('click', (event) => {
  event.stopPropagation();
  toggleMenuPopover();
});

$('#menuNewTab').addEventListener('click', () => {
  createTab(newTabUrl());
  menuPopover.classList.add('hidden');
});

$('#menuNewWindow').addEventListener('click', () => {
  window.faibilo.newBrowserWindow('');
  menuPopover.classList.add('hidden');
});

$('#menuNewIncognito').addEventListener('click', () => {
  window.faibilo.newBrowserWindow('', { isIncognito: true });
  menuPopover.classList.add('hidden');
});

$('#menuFind').addEventListener('click', () => {
  showFindbar();
  menuPopover.classList.add('hidden');
});

$('#menuPrint').addEventListener('click', () => {
  activeTab()?.webview?.print();
  menuPopover.classList.add('hidden');
});

$('#menuSave').addEventListener('click', () => {
  const tab = activeTab();
  if (tab?.webview) {
    try {
      const wcId = tab.webview.getWebContentsId();
      window.faibilo.savePage(wcId);
    } catch (e) {
      console.error(e);
    }
  }
  menuPopover.classList.add('hidden');
});

$('#menuZoomIn').addEventListener('click', (e) => {
  e.stopPropagation();
  setZoom(0.1);
  updateZoomMenuLabel();
});

$('#menuZoomOut').addEventListener('click', (e) => {
  e.stopPropagation();
  setZoom(-0.1);
  updateZoomMenuLabel();
});

function updateZoomMenuLabel() {
  const tab = activeTab();
  if (tab) {
    menuZoomVal.textContent = `${Math.round((tab.zoom || 1) * 100)}%`;
  }
}

$('#menuFullscreen').addEventListener('click', () => {
  window.faibilo.toggleFullscreen();
  menuPopover.classList.add('hidden');
});

$('#menuSettings').addEventListener('click', () => {
  openSettings();
  menuPopover.classList.add('hidden');
});

// Fullscreen IPC event handler
window.faibilo.onFullscreen((isFullscreen) => {
  if (isFullscreen) {
    document.body.classList.add('fullscreen');
  } else {
    document.body.classList.remove('fullscreen');
  }
});

window.faibilo.onMaximizedChange?.((isMaximized) => {
  document.body.classList.toggle('window-maximized', Boolean(isMaximized));
  const maxBtn = $('#maximize');
  if (maxBtn) {
    setIcon(maxBtn, isMaximized ? 'restore' : 'square');
    maxBtn.title = isMaximized ? 'Restore' : 'Maximize';
  }
});

window.faibilo.onBackgroundMode((inBackground) => {
  browserInBackground = Boolean(inBackground);
  startAmbientSampler();
  if (!browserInBackground) refreshHomeTabs();
});

// Close popovers on click outside
document.addEventListener('click', (event) => {
  if (!event.target.closest('#menuButton') && !event.target.closest('#menuPopover')) {
    menuPopover.classList.add('hidden');
  }
  if (!event.target.closest('#bookmark') && !event.target.closest('#bookmarksPopover')) {
    bookmarksPopover.classList.add('hidden');
  }
  if (!event.target.closest('#tabsOverflow') && !event.target.closest('#tabsMenu')) {
    tabsMenu.classList.add('hidden');
  }
});

$('#minimize').addEventListener('click', () => window.faibilo.minimize());
$('#maximize').addEventListener('click', async () => {
  const isMax = await window.faibilo.maximize();
  document.body.classList.toggle('window-maximized', Boolean(isMax));
  const maxBtn = $('#maximize');
  if (maxBtn) {
    setIcon(maxBtn, isMax ? 'restore' : 'square');
    maxBtn.title = isMax ? 'Restore' : 'Maximize';
  }
});
$('#close').addEventListener('click', () => window.faibilo.close());
$('#permissionBlock').addEventListener('click', () => answerPermission(false));
$('#permissionAllow').addEventListener('click', () => answerPermission(true));

mediaDisc.addEventListener('click', () => {
  if (currentMediaTabId) setActiveTab(currentMediaTabId);
});

window.faibilo.onBrowserCommand(runBrowserCommand);

window.faibilo.onMediaControl(async (action) => {
  if (!currentMediaTabId) return;
  const tab = tabs.find((t) => t.id === currentMediaTabId);
  if (!tab || !tab.webview) return;

  if (action === 'play-pause') {
    try {
      await tab.webview.executeJavaScript(TOGGLE_ACTIVE_MEDIA_JS, true);
      setTimeout(updateMediaDisc, 120);
    } catch (err) {
      console.error('Failed to play/pause media in webview:', err);
    }
  } else if (action === 'next') {
    try {
      await tab.webview.executeJavaScript(`
        (() => {
          const ytNext = document.querySelector('.ytp-next-button');
          if (ytNext) { ytNext.click(); return true; }
          const spotNext = document.querySelector('[data-testid="control-button-skip-forward"]');
          if (spotNext) { spotNext.click(); return true; }
          const genericNext = document.querySelector('[aria-label="Next"], [title="Next"], .next-button, .control-next');
          if (genericNext) { genericNext.click(); return true; }
          return false;
        })()
      `);
      setTimeout(updateMediaDisc, 500);
    } catch (err) {
      console.error('Failed to trigger next in webview:', err);
    }
  } else if (action === 'prev') {
    try {
      await tab.webview.executeJavaScript(`
        (() => {
          const ytPrev = document.querySelector('.ytp-prev-button');
          if (ytPrev) { ytPrev.click(); return true; }
          const spotPrev = document.querySelector('[data-testid="control-button-skip-back"]');
          if (spotPrev) { spotPrev.click(); return true; }
          const genericPrev = document.querySelector('[aria-label="Previous"], [title="Previous"], .previous-button, .control-prev, .prev-button');
          if (genericPrev) { genericPrev.click(); return true; }
          return false;
        })()
      `);
      setTimeout(updateMediaDisc, 500);
    } catch (err) {
      console.error('Failed to trigger prev in webview:', err);
    }
  } else if (action === 'go-to-tab') {
    setActiveTab(currentMediaTabId);
  }
});

window.faibilo.onMediaSettingsChange((enabled) => {
  persistSettings({ desktopMediaDisk: enabled });
  applySettingsToForm();
});

window.faibilo.onPermissionRequested((request) => {
  permissionQueue.push(request);
  showNextPermission();
});
window.faibilo.onPermissionCancelled(cancelPermission);

screenshareTabScreens?.addEventListener('click', () => switchScreenshareTab('screens'));
screenshareTabWindows?.addEventListener('click', () => switchScreenshareTab('windows'));
screenshareCancelBtn?.addEventListener('click', () => answerScreenshare(false));
screenshareShareBtn?.addEventListener('click', () => answerScreenshare(true));

window.faibilo.onScreenShareRequested?.((request) => {
  screenshareQueue.push(request);
  showNextScreenshare();
});
window.faibilo.onScreenShareCancelled?.(cancelScreenshare);

appRedirectCancelBtn?.addEventListener('click', () => answerAppRedirect(false));
appRedirectOpenBtn?.addEventListener('click', () => answerAppRedirect(true));

window.faibilo.onAppRedirectRequested?.((request) => {
  appRedirectQueue.push(request);
  showNextAppRedirect();
});
window.faibilo.onAppRedirectCancelled?.(cancelAppRedirect);

webDialogCancelBtn?.addEventListener('click', () => answerWebDialog(false));
webDialogOkBtn?.addEventListener('click', () => answerWebDialog(true));
webDialogInput?.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    answerWebDialog(true);
  }
});

window.faibilo.onWebDialogOpen?.((request) => {
  webDialogQueue.push(request);
  showNextWebDialog();
});
window.faibilo.onWebDialogCancelled?.(cancelWebDialog);

if (window.faibilo.onNotificationClicked) {
  window.faibilo.onNotificationClicked(({ guestId }) => {
    if (!guestId) return;
    const targetTab = tabs.find((t) => {
      try {
        return t.webview && typeof t.webview.getWebContentsId === 'function' && t.webview.getWebContentsId() === guestId;
      } catch {
        return false;
      }
    });
    if (targetTab) {
      setActiveTab(targetTab.id);
      try { targetTab.webview.focus(); } catch {}
    }
  });
}
window.faibilo.onOpenUrlInTab((url) => createTab(url));
window.faibilo.onDevToolsToggle?.(() => toggleDockedInspector());
window.faibilo.onDevToolsInspectRequest?.(({ tabWebContentsId, x, y } = {}) => {
  const targetTab = tabs.find((t) => {
    try {
      return t.webview && typeof t.webview.getWebContentsId === 'function' && t.webview.getWebContentsId() === tabWebContentsId;
    } catch {
      return false;
    }
  }) || activeTab();
  openDockedInspector(targetTab, { x, y });
});
window.faibilo.onDownloadStarted(updateDownload);
window.faibilo.onDownloadUpdated(updateDownload);
window.faibilo.onDownloadDone(updateDownload);

window.addEventListener('keydown', (event) => handleShortcutInput(event, event));
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && activeWebDialog) {
    event.preventDefault();
    answerWebDialog(activeWebDialog.type === 'alert');
    return;
  }
  if (event.key === 'Escape' && activeScreenshare) {
    answerScreenshare(false);
    return;
  }
  if (event.key === 'Escape' && activeAppRedirect) {
    answerAppRedirect(false);
    return;
  }
  if (event.key === 'Escape' && activePermission) {
    answerPermission(false);
    return;
  }
  if (event.key === 'Escape' && document.body.classList.contains('fullscreen')) {
    event.preventDefault();
    window.faibilo.setFullscreen(false);
  }
});
window.addEventListener('pointerdown', (event) => {
  if (!bookmarksPopover.classList.contains('hidden') && !bookmarksPopover.contains(event.target) && !bookmarkButton.contains(event.target) && !$('#railBookmarksBtn')?.contains(event.target)) {
    bookmarksPopover.classList.add('hidden');
  }
  if (!tabsMenu.classList.contains('hidden') && !tabsMenu.contains(event.target) && !tabsOverflowButton.contains(event.target)) {
    tabsMenu.classList.add('hidden');
  }
});
window.addEventListener('resize', updateTabsOverflow);

const SETTINGS_SECTION_COPY = {
  browsing: ['General', 'Search, tabs, start page, and sidebar behavior.'],
  appearance: ['Appearance', 'Choose a clean, balanced theme for Faibilo.'],
  shields: ['Shields & Ad Block', 'Block ads, popups, deceptive redirects, and telemetry trackers.'],
  downloads: ['Downloads', 'Download folder, save prompts, and recent files.'],
  privacy: ['Speed & Privacy', 'Performance, sleeping tabs, and history preferences.'],
  permissions: ['Permissions', 'Review remembered site access and remove saved choices.'],
  history: ['History', 'Recently visited pages in one clean view.'],
  playing: ['Media Player', 'Floating desktop vinyl mini-player preferences.'],
  data: ['Data', 'Clear browser lists when you want a fresh start.'],
  widgets: ['Widgets', 'Desktop search and quick-access widgets.'],
  about: ['About Faibilo', 'Version, updates, and community support links.']
};

function clearSettingsSearch() {
  const input = $('#settingsSearchInput');
  const clearBtn = $('#settingsSearchClear');
  const emptyEl = $('#settingsSearchEmpty');
  if (input && input.value) input.value = '';
  clearBtn?.classList.add('hidden');
  emptyEl?.classList.add('hidden');
  document.querySelectorAll('.settings-section').forEach((sec) => {
    sec.classList.remove('search-match-section');
    sec.querySelectorAll('.settings-card').forEach((card) => card.classList.remove('hidden'));
  });
}

function filterSettingsSearch(query) {
  const q = String(query || '').trim().toLowerCase();
  const clearBtn = $('#settingsSearchClear');
  const emptyEl = $('#settingsSearchEmpty');
  const queryTextEl = $('#settingsSearchQueryText');
  clearBtn?.classList.toggle('hidden', !q);

  if (!q) {
    clearSettingsSearch();
    showSettingsSection(currentSettingsSection);
    return;
  }

  $('#settingsTitle').textContent = 'Search Results';
  $('#settingsSubtitle').textContent = `Showing settings matching "${query.trim()}"`;

  let matchCount = 0;
  document.querySelectorAll('.settings-section').forEach((sec) => {
    let secHasMatch = false;
    sec.querySelectorAll('.settings-card').forEach((card) => {
      const text = (card.textContent || '').toLowerCase();
      const matched = text.includes(q);
      card.classList.toggle('hidden', !matched);
      if (matched) {
        secHasMatch = true;
        matchCount++;
      }
    });
    sec.classList.toggle('active', secHasMatch);
    sec.classList.toggle('search-match-section', secHasMatch);
  });

  if (queryTextEl) queryTextEl.textContent = query.trim();
  emptyEl?.classList.toggle('hidden', matchCount > 0);
}

function showSettingsSection(section) {
  const normalized = SETTINGS_SECTION_COPY[section] ? section : 'browsing';
  currentSettingsSection = normalized;
  clearSettingsSearch();
  const [title, subtitle] = SETTINGS_SECTION_COPY[normalized];
  $('#settingsTitle').textContent = title;
  $('#settingsSubtitle').textContent = subtitle;
  document.querySelectorAll('.settings-nav-item').forEach((button) => {
    button.classList.toggle('active', button.dataset.settingsSection === normalized);
  });
  document.querySelectorAll('.settings-section').forEach((page) => {
    page.classList.toggle('active', page.dataset.settingsPage === normalized);
  });
  const settingsTab = tabs.find((t) => t.id === SETTINGS_TAB_ID);
  if (settingsTab) {
    settingsTab.url = settingsUrlForSection(normalized);
    if (activeTabId === SETTINGS_TAB_ID) {
      address.value = settingsTab.url;
    }
  }
  if (normalized === 'browsing') {
    updateDefaultBrowserSettingsUI();
  }
  if (normalized === 'shields') {
    updateShieldsStats();
    renderShieldsCustomizations();
  }
  if (normalized === 'permissions') renderPermissions();
  if (normalized === 'about') loadAboutVersion();
}

async function updateDefaultBrowserSettingsUI() {
  const badge = $('#defaultBrowserBadge');
  const statusEl = $('#defaultBrowserStatus');
  const btn = $('#setDefaultBrowserBtn');
  if (!badge || !statusEl || !btn) return;

  try {
    const isDefault = await window.faibilo.isDefaultBrowser?.();
    if (isDefault) {
      badge.textContent = 'Default';
      badge.classList.add('is-default');
      statusEl.textContent = 'Faibilo is currently your default browser on this PC.';
      btn.textContent = 'Change default';
    } else {
      badge.textContent = 'Not Default';
      badge.classList.remove('is-default');
      statusEl.textContent = 'Faibilo is not set as your default browser.';
      btn.textContent = 'Set as default';
    }
  } catch {
    badge.textContent = 'Unknown';
    badge.classList.remove('is-default');
    statusEl.textContent = 'Could not determine default browser status.';
  }
}

function showDefaultBrowserBanner() {
  const banner = $('#defaultBrowserBanner');
  if (banner) banner.classList.remove('hidden');
}

function hideDefaultBrowserBanner() {
  const banner = $('#defaultBrowserBanner');
  if (banner) banner.classList.add('hidden');
}

async function initRandomDefaultBrowserPrompt() {
  if (IS_INCOGNITO) return;
  if (settings.dontAskDefaultBrowser || localStorage.getItem('faibilo_dont_ask_default') === 'true') {
    return;
  }

  const lastPrompt = parseInt(localStorage.getItem('faibilo_last_default_prompt_time') || '0', 10);
  const now = Date.now();
  const cooldownMs = 3 * 24 * 60 * 60 * 1000; // 72 hours cooldown
  if (now - lastPrompt < cooldownMs) {
    return;
  }

  // Very very random: wait 20-45s after startup, then roll a 15% probability
  const delaySec = 20 + Math.floor(Math.random() * 25);
  setTimeout(async () => {
    if (settings.dontAskDefaultBrowser || localStorage.getItem('faibilo_dont_ask_default') === 'true') return;

    if (Math.random() > 0.15) {
      return;
    }

    try {
      const isDefault = await window.faibilo.isDefaultBrowser?.();
      if (isDefault) return;

      localStorage.setItem('faibilo_last_default_prompt_time', Date.now().toString());
      showDefaultBrowserBanner();
    } catch {
      // Ignore
    }
  }, delaySec * 1000);
}

async function loadAboutVersion() {
  try {
    const version = await window.faibilo.getAppVersion();
    const aboutVersion = $('#aboutVersion');
    if (aboutVersion && version) aboutVersion.textContent = version;
  } catch {
    // Ignore version lookup errors.
  }
}

function showUpdateReadyUI(updateInfo) {
  if (!updateInfo) return;
  window.__pendingUpdate = updateInfo;

  // Update Settings button state with ready indicator
  const settingsBtn = $('#settingsButton');
  if (settingsBtn) {
    settingsBtn.classList.remove('downloading-update');
    settingsBtn.classList.add('update-ready');
    settingsBtn.style.removeProperty('--update-progress');
    settingsBtn.title = `Update v${updateInfo.version || ''} Ready: Click to install`;
  }

  // Show floating toast
  const toast = $('#updateReadyToast');
  if (toast) {
    const badge = $('#updateToastBadge');
    if (badge && updateInfo.version) {
      badge.textContent = `v${updateInfo.version}`;
    }
    paintStaticIcons(toast);
    toast.classList.remove('hidden');
  }

  // Update Settings page if open
  const statusEl = $('#updateStatus');
  const downloadBtn = $('#downloadUpdateBtn');
  const featBox = $('#settingsUpdateFeaturesBox');
  const featList = $('#settingsUpdateFeaturesList');
  const featVersion = $('#settingsUpdateVersion');
  const featNotes = $('#settingsUpdateNotes');

  if (statusEl && updateInfo.version) {
    statusEl.textContent = `Update v${updateInfo.version} has been silently downloaded and is ready to install!`;
  }
  if (downloadBtn && updateInfo.version) {
    downloadBtn.textContent = `Restart & install v${updateInfo.version}`;
    downloadBtn.classList.remove('hidden');
    downloadBtn.disabled = false;
  }
  const features = Array.isArray(updateInfo.features) ? updateInfo.features.filter(Boolean) : [];
  const notes = typeof updateInfo.notes === 'string' ? updateInfo.notes.trim() : '';
  if (featBox && (features.length > 0 || notes)) {
    if (featVersion) featVersion.textContent = updateInfo.version;
    if (featList) {
      featList.innerHTML = '';
      features.forEach((feat) => {
        const li = document.createElement('li');
        li.textContent = feat;
        featList.appendChild(li);
      });
    }
    if (featNotes) {
      if (notes && !features.includes(notes)) {
        featNotes.textContent = notes;
        featNotes.classList.remove('hidden');
      } else {
        featNotes.classList.add('hidden');
      }
    }
    featBox.classList.remove('hidden');
  }
}

function hideUpdateReadyToast() {
  const toast = $('#updateReadyToast');
  if (toast) toast.classList.add('hidden');
}

async function handleInstallReadyUpdate() {
  const settingsBtn = $('#settingsButton');
  const toastInstallBtn = $('#updateToastInstallBtn');
  const downloadBtn = $('#downloadUpdateBtn');
  const statusEl = $('#updateStatus');

  if (settingsBtn) {
    settingsBtn.title = 'Installing update and restarting...';
  }
  if (toastInstallBtn) {
    toastInstallBtn.disabled = true;
    toastInstallBtn.textContent = 'Restarting...';
  }
  if (downloadBtn) {
    downloadBtn.disabled = true;
    downloadBtn.textContent = 'Restarting...';
  }
  if (statusEl) {
    statusEl.textContent = 'Launching update installer and restarting Faibilo...';
  }

  try {
    const result = await window.faibilo.installReadyUpdate();
    if (!result?.ok) {
      if (window.__pendingUpdate) {
        await window.faibilo.installUpdate(window.__pendingUpdate);
      } else {
        if (statusEl) statusEl.textContent = `Install failed: ${result.error || 'Unknown error'}`;
        if (toastInstallBtn) toastInstallBtn.disabled = false;
        if (downloadBtn) downloadBtn.disabled = false;
      }
    }
  } catch (err) {
    if (statusEl) statusEl.textContent = `Install failed: ${err.message}`;
    if (toastInstallBtn) toastInstallBtn.disabled = false;
    if (downloadBtn) downloadBtn.disabled = false;
  }
}

async function handleCheckForUpdates() {
  const checkBtn = $('#checkUpdates');
  const statusEl = $('#updateStatus');
  const downloadBtn = $('#downloadUpdateBtn');
  if (!checkBtn || !statusEl) return;

  checkBtn.disabled = true;
  statusEl.textContent = 'Checking for updates...';
  downloadBtn?.classList.add('hidden');
  const featBox = $('#settingsUpdateFeaturesBox');
  featBox?.classList.add('hidden');
  if (downloadBtn) {
    delete downloadBtn.dataset.url;
    downloadBtn.disabled = false;
    downloadBtn.textContent = 'Download & install';
  }
  window.__pendingUpdate = null;

  try {
    const result = await window.faibilo.checkForUpdates();
    if (result?.reason === 'no-config') {
      statusEl.textContent = 'Update source is not configured. Add FAIBILO_VERSION_URL to .env.';
    } else if (result?.reason === 'fetch-failed') {
      statusEl.textContent = `Could not reach the update server.${result.error ? ` (${result.error})` : ''}`;
    } else if (result?.reason === 'invalid-version-file') {
      statusEl.textContent = 'Update file was found, but the version or download link is missing.';
    } else if (result?.available) {
      if (result.downloaded) {
        showUpdateReadyUI(result);
      } else {
        const requiredNote = result.necessary ? ' This update is required on next launch.' : '';
        statusEl.textContent = `Update v${result.version} is available. You are on v${result.currentVersion}.${requiredNote}`;
        window.__pendingUpdate = result;

        const features = Array.isArray(result.features) ? result.features.filter(Boolean) : [];
        const notes = typeof result.notes === 'string' ? result.notes.trim() : '';
        const featList = $('#settingsUpdateFeaturesList');
        const featVersion = $('#settingsUpdateVersion');
        const featNotes = $('#settingsUpdateNotes');

        if (featBox && (features.length > 0 || notes)) {
          if (featVersion) featVersion.textContent = result.version;
          if (featList) {
            featList.innerHTML = '';
            features.forEach((feat) => {
              const li = document.createElement('li');
              li.textContent = feat;
              featList.appendChild(li);
            });
          }
          if (featNotes) {
            if (notes && !features.includes(notes)) {
              featNotes.textContent = notes;
              featNotes.classList.remove('hidden');
            } else {
              featNotes.classList.add('hidden');
            }
          }
          featBox.classList.remove('hidden');
        }

        if (downloadBtn && result.downloadUrl) {
          downloadBtn.textContent = `Download & install v${result.version}`;
          downloadBtn.classList.remove('hidden');
        }
      }
    } else {
      statusEl.textContent = `You're up to date (v${result?.currentVersion || 'unknown'}).`;
    }
  } catch {
    statusEl.textContent = 'Could not check for updates.';
  } finally {
    checkBtn.disabled = false;
  }
}

async function handleInstallPendingUpdate() {
  const downloadBtn = $('#downloadUpdateBtn');
  const statusEl = $('#updateStatus');
  const updateInfo = window.__pendingUpdate;
  if (!downloadBtn || !statusEl || !updateInfo?.downloadUrl) return;

  // If already downloaded, install ready update
  if (updateInfo?.downloaded || updateInfo?.installerPath) {
    return handleInstallReadyUpdate();
  }

  downloadBtn.disabled = true;
  statusEl.textContent = 'Downloading and installing update...';
  try {
    const result = await window.faibilo.installUpdate(updateInfo);
    if (!result?.ok) {
      statusEl.textContent = `Install failed: ${result.error || 'Unknown error'}`;
      downloadBtn.disabled = false;
    }
  } catch {
    statusEl.textContent = 'Install failed. Try again in a moment.';
    downloadBtn.disabled = false;
  }
}

function initUpdateSystem() {
  $('#updateToastInstallBtn')?.addEventListener('click', () => handleInstallReadyUpdate());
  $('#updateToastDismissBtn')?.addEventListener('click', () => hideUpdateReadyToast());

  window.faibilo?.onUpdateDownloaded?.((info) => {
    showUpdateReadyUI(info);
  });

  window.faibilo?.onUpdateDownloadProgress?.((progress) => {
    const percent = Math.max(0, Math.min(100, Number(progress?.percent) || 0));
    const settingsBtn = $('#settingsButton');
    if (settingsBtn) {
      settingsBtn.classList.remove('update-ready');
      settingsBtn.classList.add('downloading-update');
      settingsBtn.style.setProperty('--update-progress', percent);
      settingsBtn.title = `Downloading update: ${percent}%`;
    }
  });

  // Check if an update was already downloaded and is waiting
  window.faibilo?.getPendingUpdate?.().then((pending) => {
    if (pending) {
      showUpdateReadyUI(pending);
    }
  }).catch(() => {});
}

function updateShieldsStats() {
  const statBlocked = $('#statBlockedCount');
  if (statBlocked) {
    statBlocked.textContent = (settings.blockedCount || 0).toLocaleString();
  }
  const badge = $('#shieldsStatusBadge');
  if (badge) {
    const isMasterOn = settings.blockAds !== false || settings.blockPopups !== false || settings.blockTrackers !== false;
    if (isMasterOn) {
      badge.className = 'shields-status-badge active';
      badge.innerHTML = '<span class="pulse-dot"></span> Active Protection';
    } else {
      badge.className = 'shields-status-badge disabled';
      badge.innerHTML = '<span class="pulse-dot off"></span> Shields Paused';
    }
  }
  const trackerStat = $('#statTrackerCount');
  if (trackerStat) {
    trackerStat.textContent = settings.blockTrackers !== false ? 'Protected' : 'Paused';
    trackerStat.style.color = settings.blockTrackers !== false ? 'var(--accent)' : 'var(--muted)';
  }
  const videoStat = $('#statVideoAdCount');
  if (videoStat) {
    videoStat.textContent = settings.autoSkipVideoAds !== false ? 'Active' : 'Disabled';
    videoStat.style.color = settings.autoSkipVideoAds !== false ? 'var(--accent)' : 'var(--muted)';
  }
}

function renderShieldsCustomizations() {
  const whitelistList = $('#whitelistChips');
  if (whitelistList) {
    const whitelist = Array.isArray(settings.whitelistedDomains) ? settings.whitelistedDomains : [];
    if (!whitelist.length) {
      whitelistList.innerHTML = '<span class="empty-chips-hint">No sites whitelisted yet. All sites are protected.</span>';
    } else {
      whitelistList.innerHTML = whitelist.map((item, idx) => `
        <span class="shield-chip">
          <span>${escapeHtml(item)}</span>
          <button type="button" class="shield-chip-remove" data-remove-whitelist="${idx}" title="Remove domain">×</button>
        </span>
      `).join('');
    }
  }

  const customBlockList = $('#customBlockChips');
  if (customBlockList) {
    const customRules = Array.isArray(settings.customBlockRules) ? settings.customBlockRules : [];
    if (!customRules.length) {
      customBlockList.innerHTML = '<span class="empty-chips-hint">No custom block rules added.</span>';
    } else {
      customBlockList.innerHTML = customRules.map((item, idx) => `
        <span class="shield-chip custom-rule-chip">
          <span>${escapeHtml(item)}</span>
          <button type="button" class="shield-chip-remove" data-remove-custom="${idx}" title="Remove rule">×</button>
        </span>
      `).join('');
    }
  }
}

function showShieldToast(title, url) {
  let displayHost = '';
  try {
    displayHost = new URL(url).hostname;
  } catch {
    displayHost = url ? String(url).slice(0, 32) : '';
  }

  const container = getOrCreateToastContainer();
  const toast = document.createElement('div');
  toast.className = 'dl-toast shield-toast dl-toast-enter';

  toast.innerHTML = `
    <div class="dl-toast-icon shield-icon-wrap">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M20 13c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V5l8-3 8 3v8Z"/>
        <path d="m9 12 2 2 4-4"/>
      </svg>
    </div>
    <div class="dl-toast-body">
      <div class="dl-toast-name">${escapeHtml(title)}</div>
      <div class="dl-toast-state">${escapeHtml(displayHost || 'Unwanted popup prevented')}</div>
    </div>
    <div class="dl-toast-actions">
      <button class="dl-toast-close" title="Dismiss">✕</button>
    </div>
  `;

  const closeBtn = toast.querySelector('.dl-toast-close');
  const dismiss = () => {
    toast.classList.add('dl-toast-exit');
    setTimeout(() => toast.remove(), 250);
  };
  closeBtn?.addEventListener('click', dismiss);
  setTimeout(dismiss, 3500);

  container.appendChild(toast);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => toast.classList.remove('dl-toast-enter'));
  });
}

function applySettingsToForm() {
  $('#searchEngine').value = settings.searchEngine;
  $('#homeMode').value = settings.homeMode;
  $('#customHome').value = settings.customHome;
  const activePreset = THEME_PRESET_PALETTES[settings.themePreset] ? settings.themePreset : 'indigo';
  $('#themePreset').value = activePreset;
  document.querySelectorAll('[data-theme-choice]').forEach((card) => {
    card.classList.toggle('active', card.dataset.themeChoice === activePreset);
  });
  $('#ambientVideoGlow').checked = false;
  const ambientRow = $('#ambientVideoGlowRow');
  if (ambientRow) {
    ambientRow.classList.add('hidden');
  }
  $('#desktopMediaDisk').checked = settings.desktopMediaDisk;

  $('#bookmarksNewTab').checked = settings.bookmarksNewTab;
  $('#downloadPath').value = settings.downloadPath;
  $('#askDownloadLocation').checked = settings.askDownloadLocation;
  $('#fastMode').checked = settings.fastMode !== false;
  $('#blockAds').checked = settings.blockAds !== false;
  $('#blockPopups').checked = settings.blockPopups !== false;
  $('#blockTrackers').checked = settings.blockTrackers !== false;
  $('#autoSkipVideoAds').checked = settings.autoSkipVideoAds !== false;
  $('#cosmeticFiltering').checked = settings.cosmeticFiltering !== false;
  $('#saveHistory').checked = settings.saveHistory !== false;
  $('#showSidebar').checked = settings.showSidebar;

  const sleepingTabs = $('#sleepingTabs');
  if (sleepingTabs) sleepingTabs.checked = settings.sleepingTabsEnabled !== false;
  const sleepingTimeout = $('#sleepingTabsTimeout');
  if (sleepingTimeout) sleepingTimeout.value = String(settings.sleepingTabsTimeout || 15);
  const efficiencyMode = $('#efficiencyMode');
  if (efficiencyMode) efficiencyMode.checked = Boolean(settings.efficiencyMode);
  const predictivePreload = $('#predictivePreload');
  if (predictivePreload) predictivePreload.checked = settings.predictivePreload !== false;

  updateShieldsStats();
  renderShieldsCustomizations();
}

function openSettings(section = 'browsing') {
  showSettingsSection(section);
  applySettingsToForm();
  createSettingsTab(section);
}

function bindSettingForm() {
  document.querySelectorAll('.settings-nav-item').forEach((button) => {
    button.addEventListener('click', () => showSettingsSection(button.dataset.settingsSection));
  });
  $('#settingsSearchInput')?.addEventListener('input', (event) => {
    filterSettingsSearch(event.target.value);
  });
  $('#settingsSearchClear')?.addEventListener('click', () => {
    clearSettingsSearch();
    showSettingsSection(currentSettingsSection);
    $('#settingsSearchInput')?.focus();
  });
  document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = THEME_PRESET_PALETTES[btn.dataset.themeChoice] ? btn.dataset.themeChoice : 'indigo';
      const palette = THEME_PRESET_PALETTES[preset];
      persistSettings({ themePreset: preset, ...palette });
      applySettingsToForm();
    });
  });
  $('#searchEngine').addEventListener('change', (event) => {
    persistSettings({ searchEngine: event.target.value });
    updateOmniboxPlaceholder();
    refreshHomeTabs();
  });
  $('#homeMode').addEventListener('change', (event) => persistSettings({ homeMode: event.target.value }));
  $('#customHome').addEventListener('change', (event) => persistSettings({ customHome: event.target.value }));
  $('#themePreset').addEventListener('change', (event) => {
    const preset = THEME_PRESET_PALETTES[event.target.value] ? event.target.value : 'indigo';
    const palette = THEME_PRESET_PALETTES[preset];
    persistSettings({ themePreset: preset, ...palette });
    applySettingsToForm();
  });
  $('#ambientVideoGlow').addEventListener('change', (event) => persistSettings({ ambientVideoGlow: event.target.checked }));
  $('#desktopMediaDisk').addEventListener('change', (event) => persistSettings({ desktopMediaDisk: event.target.checked }));
  $('#bookmarksNewTab').addEventListener('change', (event) => persistSettings({ bookmarksNewTab: event.target.checked }));
  $('#askDownloadLocation').addEventListener('change', (event) => persistSettings({ askDownloadLocation: event.target.checked }));
  $('#fastMode').addEventListener('change', (event) => persistSettings({ fastMode: event.target.checked }));
  $('#predictivePreload')?.addEventListener('change', (event) => persistSettings({ predictivePreload: event.target.checked }));
  $('#sleepingTabs')?.addEventListener('change', (event) => persistSettings({ sleepingTabsEnabled: event.target.checked }));
  $('#sleepingTabsTimeout')?.addEventListener('change', (event) => persistSettings({ sleepingTabsTimeout: parseInt(event.target.value, 10) || 15 }));
  $('#efficiencyMode')?.addEventListener('change', (event) => {
    persistSettings({ efficiencyMode: event.target.checked });
    applyAppearance();
    startAmbientSampler();
  });
  $('#trimMemoryBtn')?.addEventListener('click', async () => {
    const btn = $('#trimMemoryBtn');
    const status = $('#memoryTrimStatus');
    if (btn) btn.disabled = true;
    if (status) status.textContent = 'Clearing working set cache and releasing RAM...';
    try {
      const res = await window.faibilo.trimMemory?.();
      if (res?.ok) {
        if (status) status.textContent = `Memory optimized! Current usage: ${res.rssMb} MB RSS (${res.heapUsedMb} MB Heap).`;
      } else {
        if (status) status.textContent = 'Working set trimmed.';
      }
    } catch {
      if (status) status.textContent = 'Cache cleared.';
    } finally {
      if (btn) btn.disabled = false;
    }
  });
  
  // Shields & Ad Blocker Controls
  $('#blockAds')?.addEventListener('change', (event) => {
    persistSettings({ blockAds: event.target.checked });
    updateShieldsStats();
  });
  $('#blockPopups')?.addEventListener('change', (event) => {
    persistSettings({ blockPopups: event.target.checked });
    updateShieldsStats();
  });
  $('#blockTrackers')?.addEventListener('change', (event) => {
    persistSettings({ blockTrackers: event.target.checked });
    updateShieldsStats();
  });
  $('#autoSkipVideoAds')?.addEventListener('change', (event) => {
    persistSettings({ autoSkipVideoAds: event.target.checked });
    updateShieldsStats();
  });
  $('#cosmeticFiltering')?.addEventListener('change', (event) => {
    persistSettings({ cosmeticFiltering: event.target.checked });
  });

  const handleAddWhitelist = () => {
    const input = $('#whitelistInput');
    if (!input) return;
    const val = input.value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    if (!val) return;
    const current = Array.isArray(settings.whitelistedDomains) ? [...settings.whitelistedDomains] : [];
    if (!current.includes(val)) {
      current.push(val);
      persistSettings({ whitelistedDomains: current });
      renderShieldsCustomizations();
    }
    input.value = '';
  };

  $('#addWhitelistBtn')?.addEventListener('click', handleAddWhitelist);
  $('#whitelistInput')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddWhitelist();
    }
  });

  const handleAddCustomBlock = () => {
    const input = $('#customBlockInput');
    if (!input) return;
    const val = input.value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    if (!val) return;
    const current = Array.isArray(settings.customBlockRules) ? [...settings.customBlockRules] : [];
    if (!current.includes(val)) {
      current.push(val);
      persistSettings({ customBlockRules: current });
      renderShieldsCustomizations();
    }
    input.value = '';
  };

  $('#addCustomBlockBtn')?.addEventListener('click', handleAddCustomBlock);
  $('#customBlockInput')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddCustomBlock();
    }
  });

  $('#whitelistChips')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove-whitelist]');
    if (!btn) return;
    const idx = parseInt(btn.dataset.removeWhitelist, 10);
    const current = Array.isArray(settings.whitelistedDomains) ? [...settings.whitelistedDomains] : [];
    if (idx >= 0 && idx < current.length) {
      current.splice(idx, 1);
      persistSettings({ whitelistedDomains: current });
      renderShieldsCustomizations();
    }
  });

  $('#customBlockChips')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove-custom]');
    if (!btn) return;
    const idx = parseInt(btn.dataset.removeCustom, 10);
    const current = Array.isArray(settings.customBlockRules) ? [...settings.customBlockRules] : [];
    if (idx >= 0 && idx < current.length) {
      current.splice(idx, 1);
      persistSettings({ customBlockRules: current });
      renderShieldsCustomizations();
    }
  });

  $('#resetShieldStats')?.addEventListener('click', () => {
    persistSettings({ blockedCount: 0 });
    updateShieldsStats();
  });

  $('#goToShieldsBtn')?.addEventListener('click', () => {
    showSettingsSection('shields');
  });

  let persistBlockedTimeout = null;
  window.faibilo.onAdBlocked?.((data) => {
    const increment = Number(data?.count) || 1;
    settings.blockedCount = (settings.blockedCount || 0) + increment;
    updateShieldsStats();
    if (!persistBlockedTimeout) {
      persistBlockedTimeout = setTimeout(() => {
        writeStore(STORAGE_KEYS.settings, settings);
        persistBlockedTimeout = null;
      }, 1000);
    }
    if (data?.type === 'popup') {
      showShieldToast('Popup Blocked', data.url);
    }
  });

  $('#saveHistory').addEventListener('change', (event) => persistSettings({ saveHistory: event.target.checked }));
  $('#chooseDownloadPath').addEventListener('click', async () => {
    const nativeSettings = await window.faibilo.chooseDownloadPath();
    persistSettings(nativeSettings);
    applySettingsToForm();
  });
  $('#showSidebar').addEventListener('change', (event) => persistSettings({ showSidebar: event.target.checked }));
  $('#addFavoriteButton').addEventListener('click', showFavoriteModal);
  $('#favoriteModalClose').addEventListener('click', hideFavoriteModal);
  $('#favoriteCancel').addEventListener('click', hideFavoriteModal);
  $('#favoriteUrl').addEventListener('input', updateFavoritePreview);
  $('#favoriteName').addEventListener('input', updateFavoritePreview);
  $('#favoriteForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const name = $('#favoriteName').value.trim();
    const rawUrl = $('#favoriteUrl').value.trim();
    const url = normalizeInput(rawUrl);
    if (!name || !/^https?:\/\//i.test(url)) {
      $('#favoriteError').classList.remove('hidden');
      return;
    }
    favoriteApps.push({ id: `favorite-${Date.now()}`, name, url });
    writeStore(STORAGE_KEYS.favorites, favoriteApps);
    renderFavorites();
    refreshHomeTabs();
    hideFavoriteModal();
  });
  $('#clearHistory').addEventListener('click', () => {
    historyItems = [];
    writeStore(STORAGE_KEYS.history, historyItems);
    refreshHomeTabs();
    renderLibrary();
  });
  $('#clearDownloads').addEventListener('click', () => {
    downloads = [];
    writeStore(STORAGE_KEYS.downloads, downloads);
    renderDownloads();
  });
  $('#clearBookmarks').addEventListener('click', () => {
    bookmarks = [];
    writeStore(STORAGE_KEYS.bookmarks, bookmarks);
    renderLibrary();
    renderBookmarksMenu();
    renderBookmarksBar();
    updateChrome();
  });
  $('#clearPermissions').addEventListener('click', async () => {
    rememberedPermissions = await window.faibilo.clearPermissions();
    renderPermissions();
  });
  $('#joinDiscord').addEventListener('click', () => window.faibilo.openExternal('https://discord.gg/YRhcgEGVjN'));
  $('#checkUpdates')?.addEventListener('click', () => handleCheckForUpdates());
  $('#downloadUpdateBtn')?.addEventListener('click', () => handleInstallPendingUpdate());

  $('#setDefaultBrowserBtn')?.addEventListener('click', async () => {
    const btn = $('#setDefaultBrowserBtn');
    if (btn) btn.disabled = true;
    try {
      await window.faibilo.setDefaultBrowser?.();
      setTimeout(async () => {
        await updateDefaultBrowserSettingsUI();
        if (btn) btn.disabled = false;
      }, 1500);
    } catch {
      if (btn) btn.disabled = false;
    }
  });

  $('#restoreDefaultAppsBtn')?.addEventListener('click', () => {
    restoreDefaultApps();
  });

  $('#settingsRestoreDefaultAppsBtn')?.addEventListener('click', () => {
    restoreDefaultApps();
  });

  window.addEventListener('focus', () => {
    const settingsPage = $('#settingsPage');
    if (settingsPage && !settingsPage.classList.contains('hidden')) {
      updateDefaultBrowserSettingsUI();
    }
  });

  $('#defaultBannerSetBtn')?.addEventListener('click', async () => {
    hideDefaultBrowserBanner();
    try {
      await window.faibilo.setDefaultBrowser?.();
      await updateDefaultBrowserSettingsUI();
    } catch {}
  });

  $('#defaultBannerNotNowBtn')?.addEventListener('click', () => {
    hideDefaultBrowserBanner();
    try {
      localStorage.setItem('faibilo_last_default_prompt_time', Date.now().toString());
    } catch {}
  });

  $('#defaultBannerDismissBtn')?.addEventListener('click', () => {
    hideDefaultBrowserBanner();
    try {
      localStorage.setItem('faibilo_dont_ask_default', 'true');
    } catch {}
    persistSettings({ dontAskDefaultBrowser: true });
  });

  $('#startTourBtn')?.addEventListener('click', () => startTour(0));
}

const preconnectedDomains = new Set();

function predictivePreconnect(rawUrl) {
  if (settings.predictivePreload === false) return;
  if (!rawUrl || typeof rawUrl !== 'string') return;
  try {
    const parsed = new URL(normalizeInput(rawUrl));
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return;
    const origin = parsed.origin;
    if (preconnectedDomains.has(origin)) return;
    preconnectedDomains.add(origin);

    const preconnect = document.createElement('link');
    preconnect.rel = 'preconnect';
    preconnect.href = origin;
    document.head.appendChild(preconnect);

    const dnsPrefetch = document.createElement('link');
    dnsPrefetch.rel = 'dns-prefetch';
    dnsPrefetch.href = origin;
    document.head.appendChild(dnsPrefetch);

    if (preconnectedDomains.size > 30) {
      const first = preconnectedDomains.values().next().value;
      preconnectedDomains.delete(first);
    }
  } catch {}
}

let predictiveHoverBound = false;
function bindPredictiveHover() {
  if (predictiveHoverBound) return;
  predictiveHoverBound = true;

  // New tab button hover pre-warming
  $('#newTab')?.addEventListener('mouseenter', () => {
    ensurePrewarmedNewTab();
    predictivePreconnect(newTabUrl());
  });

  // Home button hover
  $('#home')?.addEventListener('mouseenter', () => {
    ensurePrewarmedNewTab();
    startSpeculativePreload(newTabUrl());
  });
  $('#home')?.addEventListener('mouseleave', cancelSpeculativePreload);

  // Back & Forward navigation pre-warming
  $('#back')?.addEventListener('mouseenter', () => {
    const tab = activeTab();
    if (tab && tab.canGoBack && tab.url) predictivePreconnect(tab.url);
  });
  $('#forward')?.addEventListener('mouseenter', () => {
    const tab = activeTab();
    if (tab && tab.canGoForward && tab.url) predictivePreconnect(tab.url);
  });

  // Omnibox suggestions speculative background loading
  $('#omniboxSuggestions')?.addEventListener('mouseover', (e) => {
    const item = e.target.closest ? e.target.closest('.suggestion-item') : null;
    if (item && item.dataset.query) {
      startSpeculativePreload(`${searchUrl()}${encodeURIComponent(item.dataset.query)}`);
    }
  });
  $('#omniboxSuggestions')?.addEventListener('mouseout', (e) => {
    if (!e.relatedTarget || !e.relatedTarget.closest?.('.suggestion-item')) {
      cancelSpeculativePreload();
    }
  });

  // Sidebar Favorites dock speculative background loading
  $('#favoritesList')?.addEventListener('mouseover', (e) => {
    const fav = e.target.closest ? e.target.closest('.favorite-launch') : null;
    if (fav && fav.dataset.url) {
      startSpeculativePreload(fav.dataset.url);
    }
  });
  $('#favoritesList')?.addEventListener('mouseout', (e) => {
    if (!e.relatedTarget || !e.relatedTarget.closest?.('.favorite-launch')) {
      cancelSpeculativePreload();
    }
  });

  // Bookmarks menu items speculative background loading
  $('#bookmarksMenuList')?.addEventListener('mouseover', (e) => {
    const row = e.target.closest ? e.target.closest('.bookmark-row, .panel-item') : null;
    const url = row?.dataset?.url;
    if (url) startSpeculativePreload(url);
  });
  $('#bookmarksMenuList')?.addEventListener('mouseout', (e) => {
    if (!e.relatedTarget || !e.relatedTarget.closest?.('.bookmark-row, .panel-item')) {
      cancelSpeculativePreload();
    }
  });

  // History list items speculative background loading
  $('#historyList')?.addEventListener('mouseover', (e) => {
    const row = e.target.closest ? e.target.closest('.history-row, .panel-item') : null;
    const url = row?.dataset?.url;
    if (url) startSpeculativePreload(url);
  });
  $('#historyList')?.addEventListener('mouseout', (e) => {
    if (!e.relatedTarget || !e.relatedTarget.closest?.('.history-row, .panel-item')) {
      cancelSpeculativePreload();
    }
  });
}

// --- Empty Tabs State ---
function updateEmptyStateVisibility() {
  const emptyView = $('#emptyTabsView');
  if (!emptyView) return;
  const noTabs = tabs.length === 0;
  emptyView.classList.toggle('hidden', !noTabs);
  if (noTabs) {
    $('#errorPageView')?.classList.add('hidden');
    if (settingsPage) {
      settingsPage.classList.remove('active');
      settingsPage.classList.add('hidden');
    }
  }
}

function bindEmptyTabsView() {
  $('#emptyTabsNewTabBtn')?.addEventListener('click', () => createTab(newTabUrl(), true));
  $('#emptyTabsSettingsBtn')?.addEventListener('click', () => createSettingsTab());
}

// --- Interactive Onboarding Tour ---
const TOUR_STEPS = [
  {
    step: 1,
    tag: 'Step 1 of 4 • Welcome',
    icon: 'compass',
    headline: 'Welcome to Faibilo',
    desc: 'A quick overview of Faibilo’s core browser features and shortcuts.',
    features: [
      { icon: 'zap', title: 'Standby Tabs', text: 'Pre-warmed new tabs open without waiting for a fresh renderer.' },
      { icon: 'shield-check', title: 'Built-in Ad & Popup Blocker', text: 'Blocks banner ads, tracking requests, and unwanted popups by default.' },
      { icon: 'disc', title: 'Desktop Media Disc', text: 'A compact floating controller for audio and video playing in your tabs.' }
    ]
  },
  {
    step: 2,
    tag: 'Step 2 of 4 • Media Disc',
    icon: 'disc',
    headline: 'Media Disc & Quick Search',
    desc: 'Control playing media from anywhere on your desktop, with quick search on right-click.',
    features: [
      {
        icon: 'settings',
        title: 'How to Enable',
        text: 'Open Settings → Appearance → "Show desktop media disk", or toggle it directly below.'
      },
      {
        icon: 'rotate-cw',
        title: 'Click & Drag',
        text: 'Drag the disc anywhere on your screen. Click to play/pause, skip tracks, or switch to the media tab.'
      },
      {
        icon: 'search',
        title: 'Right-Click Search',
        text: 'Right-click the disc to open Quick Search without switching windows, then right-click again to close.'
      }
    ],
    action: 'widget'
  },
  {
    step: 3,
    tag: 'Step 3 of 4 • Appearance & Themes',
    icon: 'palette',
    headline: 'Built-in Themes',
    desc: 'Switch between balanced built-in themes, including frosted Apple Glass.',
    features: [
      {
        icon: 'palette',
        title: 'Theme Presets',
        text: 'Choose between Indigo (Default), Midnight, Carbon, Forest, Sunrise, or Apple Glass in Settings → Appearance.'
      },
      {
        icon: 'sparkles',
        title: 'Translucent Glass Mode',
        text: 'Frosted translucent shell over your desktop wallpaper and open windows.'
      }
    ],
    action: 'themes'
  },
  {
    step: 4,
    tag: 'Step 4 of 4 • Performance & Privacy',
    icon: 'zap',
    headline: 'Tab Sleeping & Private Windows',
    desc: 'Keep memory usage low and keep private sessions isolated.',
    features: [
      {
        icon: 'minus',
        title: 'Inactive Tab Sleeping',
        text: 'Idle tabs automatically suspend to save CPU and RAM, then reload when selected.'
      },
      {
        icon: 'shield',
        title: 'Private Browsing',
        text: 'Private windows keep history, cookies, and permissions in memory and clear them when closed.'
      },
      {
        icon: 'arrow-right',
        title: 'Link & Navigation Preconnect',
        text: 'Hovering navigation controls starts connections early so pages respond faster.'
      }
    ]
  }
];

let currentTourIndex = 0;

function startTour(stepIndex = 0) {
  const overlay = $('#tourOverlay');
  if (!overlay) return;

  if (activeTabId === SETTINGS_TAB_ID) {
    const browsingTab = tabs.find((t) => t.id !== SETTINGS_TAB_ID);
    if (browsingTab) {
      setActiveTab(browsingTab.id);
    } else {
      createTab(newTabUrl(), true);
    }
  }

  currentTourIndex = Math.max(0, Math.min(stepIndex, TOUR_STEPS.length - 1));
  renderTourStep(currentTourIndex);
  overlay.classList.remove('hidden');
}

window.startTour = startTour;
window.closeTour = closeTour;

function closeTour() {
  const overlay = $('#tourOverlay');
  if (!overlay) return;
  overlay.classList.add('hidden');
  writeStore('faibilo.tour_completed', true);
}

function renderTourStep(index) {
  const step = TOUR_STEPS[index];
  if (!step) return;

  $('#tourStepTag').textContent = step.tag;
  $('#tourProgressBar').style.width = `${((index + 1) / TOUR_STEPS.length) * 100}%`;

  const heroIconClass = step.icon === 'disc' ? 'tour-hero-icon rotating-disc' : 'tour-hero-icon';
  let actionHtml = '';

  if (step.action === 'widget') {
    const isWidgetOn = Boolean(settings.desktopMediaDisk);
    actionHtml = `
      <div class="tour-interactive-box">
        <div>
          <strong style="display:block; font-size:13px; color:var(--text); margin-bottom:2px;">Desktop Music Disc:</strong>
          <span style="font-size:12px; color:var(--muted);">${isWidgetOn ? 'Widget is currently visible on your desktop.' : 'Click to launch the floating disc right now.'}</span>
        </div>
        <button type="button" class="tour-action-btn ${isWidgetOn ? 'active-enabled' : ''}" id="tourToggleWidgetBtn">
          ${isWidgetOn ? '✔ Music Disc Enabled' : 'Enable Music Disc'}
        </button>
      </div>
    `;
  } else if (step.action === 'themes') {
    const currentTheme = settings.themePreset || 'indigo';
    actionHtml = `
      <div class="tour-interactive-box">
        <span style="font-size:12px; color:var(--muted); font-weight:600;">Live Theme Preview:</span>
        <div class="tour-theme-chips">
          <button type="button" class="tour-theme-chip ${currentTheme === 'indigo' ? 'active' : ''}" data-tour-theme="indigo">
            <span class="tour-theme-dot" style="background:#b69eff;"></span> Indigo
          </button>
          <button type="button" class="tour-theme-chip ${currentTheme === 'forest' ? 'active' : ''}" data-tour-theme="forest">
            <span class="tour-theme-dot" style="background:#00ff99;"></span> Forest
          </button>
          <button type="button" class="tour-theme-chip ${currentTheme === 'midnight' ? 'active' : ''}" data-tour-theme="midnight">
            <span class="tour-theme-dot" style="background:#7aa7ff;"></span> Midnight
          </button>
          <button type="button" class="tour-theme-chip ${currentTheme === 'carbon' ? 'active' : ''}" data-tour-theme="carbon">
            <span class="tour-theme-dot" style="background:#f5f7fa;"></span> Carbon
          </button>
          <button type="button" class="tour-theme-chip ${currentTheme === 'sunrise' ? 'active' : ''}" data-tour-theme="sunrise">
            <span class="tour-theme-dot" style="background:#ffb15d;"></span> Sunrise
          </button>
          <button type="button" class="tour-theme-chip ${currentTheme === 'glass' ? 'active' : ''}" data-tour-theme="glass">
            <span class="tour-theme-dot" style="background:#8be2bf;"></span> Glass
          </button>
        </div>
      </div>
    `;
  }

  const featuresHtml = step.features.map((f) => `
    <div class="tour-feature-item">
      <div class="tour-feature-icon">${icon(f.icon)}</div>
      <div class="tour-feature-info">
        <strong>${f.title}</strong>
        <p>${f.text}</p>
      </div>
    </div>
  `).join('');

  $('#tourBody').innerHTML = `
    <div class="tour-hero">
      <div class="${heroIconClass}">${icon(step.icon)}</div>
      <div>
        <h3 class="tour-headline" id="tourTitle">${step.headline}</h3>
      </div>
    </div>
    <p class="tour-desc">${step.desc}</p>
    ${actionHtml}
    <div class="tour-features-grid">${featuresHtml}</div>
  `;

  // Bind interactive widget toggle if present
  const widgetBtn = $('#tourToggleWidgetBtn');
  if (widgetBtn) {
    widgetBtn.addEventListener('click', () => {
      const nextState = !settings.desktopMediaDisk;
      persistSettings({ desktopMediaDisk: nextState });
      applySettingsToForm();
      renderTourStep(index);
    });
  }

  // Bind interactive theme chips if present
  $('#tourBody').querySelectorAll('[data-tour-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const theme = btn.dataset.tourTheme;
      const palette = THEME_PRESET_PALETTES[theme] || {};
      persistSettings({ themePreset: theme, ...palette });
      applySettingsToForm();
      renderTourStep(index);
    });
  });

  // Render dots
  $('#tourDots').innerHTML = TOUR_STEPS.map((_, i) => `
    <span class="tour-dot ${i === index ? 'active' : ''}" data-tour-dot="${i}"></span>
  `).join('');

  $('#tourDots').querySelectorAll('[data-tour-dot]').forEach((dot) => {
    dot.addEventListener('click', () => {
      const targetIndex = Number(dot.dataset.tourDot);
      currentTourIndex = targetIndex;
      renderTourStep(currentTourIndex);
    });
  });

  // Update navigation buttons
  $('#tourPrevBtn').disabled = index === 0;
  $('#tourNextBtn').textContent = index === TOUR_STEPS.length - 1 ? 'Finish & Start Browsing' : 'Next';
}

function nextTourStep() {
  if (currentTourIndex < TOUR_STEPS.length - 1) {
    currentTourIndex++;
    renderTourStep(currentTourIndex);
  } else {
    closeTour();
  }
}

function prevTourStep() {
  if (currentTourIndex > 0) {
    currentTourIndex--;
    renderTourStep(currentTourIndex);
  }
}

function initTour() {
  $('#tourCloseBtn')?.addEventListener('click', closeTour);
  $('#tourSkipBtn')?.addEventListener('click', closeTour);
  $('#tourNextBtn')?.addEventListener('click', nextTourStep);
  $('#tourPrevBtn')?.addEventListener('click', prevTourStep);
  $('#startTourBtn')?.addEventListener('click', () => startTour(0));
  $('#emptyTabsTourBtn')?.addEventListener('click', () => startTour(0));

  window.addEventListener('keydown', (e) => {
    const overlay = $('#tourOverlay');
    if (!overlay || overlay.classList.contains('hidden')) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeTour();
    } else if (e.key === 'ArrowRight' || (e.key === 'Enter' && e.target.tagName !== 'BUTTON')) {
      e.preventDefault();
      nextTourStep();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prevTourStep();
    }
  });

  // First install check
  const tourCompleted = readStore('faibilo.tour_completed', false);
  if (!tourCompleted && !IS_INCOGNITO) {
    setTimeout(() => {
      startTour(0);
    }, 1200);
  }
}

let introHideTimer = null;
let introRemoveTimer = null;

function playIntroTitle() {
  const intro = document.getElementById('faibiloIntro');
  if (!intro) return;
  if (introHideTimer) clearTimeout(introHideTimer);
  if (introRemoveTimer) clearTimeout(introRemoveTimer);
  intro.classList.remove('hidden', 'is-leaving');
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const holdMs = reducedMotion ? 650 : 2300;
  introHideTimer = setTimeout(() => {
    intro.classList.add('is-leaving');
    introRemoveTimer = setTimeout(() => {
      intro.classList.add('hidden');
    }, 640);
  }, holdMs);
}

function initApp() {
  paintStaticIcons();
  sanitizeStoredPages();
  sanitizeFavoriteApps();
  applyAppearance();
  playIntroTitle();
  renderLibrary();
  renderBookmarksBar();
  renderFavorites();
  bindSettingForm();
  bindTabsContainerEvents();
  bindPredictiveHover();
  loadNativeSettings();
  updateSidebarVisibility();
  setSidebarExpanded(readStore('faibilo.sidebarExpanded', false));
  bindSidebarHover();
  initRandomDefaultBrowserPrompt();
  setInterval(checkIdleTabsSweep, 45000);

  if (IS_INCOGNITO) {
    document.body.classList.add('incognito');
    const badge = document.createElement('span');
    badge.className = 'incognito-badge';
    badge.textContent = 'Private';
    document.querySelector('.brand').appendChild(badge);
  }

  createTab(INITIAL_URL || newTabUrl());
  updateAmbientGlow();
  startAmbientSampler();
  bindEmptyTabsView();
  initTour();
  initUpdateSystem();
}

initApp();

