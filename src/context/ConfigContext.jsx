import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { DEFAULT_BASE_URL, DEFAULT_SECRET, DEFAULT_URL_MODE, SERVICES } from '../config/services';
import { saveConfigToDisk } from '../config/storage';
import { useSession } from './SessionContext';
import appConfig from '../config/appConfig.json';

const ConfigContext = createContext(null);

// ─── Helper: extract base IP (strip port) for port mode ──────────────────────
function stripPort(url) {
  try {
    const u = new URL(url);
    return `${u.protocol}//${u.hostname}`;
  } catch {
    return url;
  }
}

export function ConfigProvider({ children }) {
  const { activeSession } = useSession();

  // Use active session values or fall back to defaults
  const [baseUrl,  setBaseUrl]  = useState(activeSession?.baseUrl || DEFAULT_BASE_URL);
  const [secret,   setSecret]   = useState(activeSession?.secret || DEFAULT_SECRET);
  const [urlMode,  setUrlMode]  = useState(activeSession?.urlMode || DEFAULT_URL_MODE);
  const [services, setServices] = useState(activeSession?.services || SERVICES);

  // Update config when active session changes
  useEffect(() => {
    if (activeSession) {
      setBaseUrl(activeSession.baseUrl || DEFAULT_BASE_URL);
      setSecret(activeSession.secret || DEFAULT_SECRET);
      setUrlMode(activeSession.urlMode || DEFAULT_URL_MODE);
      setServices(activeSession.services || SERVICES);
    }
  }, [activeSession]);

  // ── In-Memory State Modifiers & Disk Persistence ──────────────────────────────
  const saveBaseUrl = useCallback((url) => {
    const trimmed = url.replace(/\/$/, '');
    setBaseUrl(trimmed);
  }, []);

  const saveSecret = useCallback((s) => {
    setSecret(s);
  }, []);

  const saveUrlMode = useCallback((mode) => {
    setUrlMode(mode);
  }, []);

  const saveServices = useCallback((svcs) => {
    setServices(svcs);
  }, []);

  const resetServices = useCallback(() => {
    setServices(SERVICES);
  }, []);

  // Save state back to appConfig.json on disk
  const persistConfigToDisk = useCallback(async (overrides = {}) => {
    const payload = {
      baseUrl: overrides.baseUrl ?? baseUrl,
      secret: overrides.secret ?? secret,
      urlMode: overrides.urlMode ?? urlMode,
      theme: overrides.theme ?? appConfig.theme ?? 'midnight',
      services: overrides.services ?? services,
    };
    return await saveConfigToDisk(payload);
  }, [baseUrl, secret, urlMode, services]);

  // ── URL builder ──────────────────────────────────────────────────────────────
  const buildUrl = useCallback(
    (serviceId, apiSubPath = '', params = {}) => {
      const svc = services.find(s => s.id === serviceId) || SERVICES.find(s => s.id === serviceId) || services[0];

      let base;
      if (urlMode === 'port') {
        const ip = stripPort(baseUrl);
        base = `${ip}:${svc.port}`;
      } else {
        // gateway mode
        const prefix = svc.prefix ? `/${svc.prefix}` : '';
        base = `${baseUrl.replace(/\/$/, '')}${prefix}`;
      }

      // Ensure apiSubPath starts with /
      const subPath = apiSubPath.startsWith('/') ? apiSubPath : `/${apiSubPath}`;

      let url;
      try {
        url = new URL(`${base}${subPath}`);
      } catch {
        // relative URL (e.g. /api-gw) — build manually
        url = new URL(`${base}${subPath}`, window.location.origin);
      }

      url.searchParams.set('secret', secret);
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') {
          url.searchParams.set(k, v);
        }
      });

      return url.toString();
    },
    [baseUrl, secret, urlMode, services]
  );

  /**
   * Helper — build URL using a raw path string (no serviceId).
   */
  const buildRawUrl = useCallback(
    (rawPath, params = {}) => {
      const base = baseUrl.replace(/\/$/, '');
      let url;
      try {
        url = new URL(`${base}${rawPath}`);
      } catch {
        url = new URL(`${base}${rawPath}`, window.location.origin);
      }
      url.searchParams.set('secret', secret);
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
      });
      return url.toString();
    },
    [baseUrl, secret]
  );

  return (
    <ConfigContext.Provider
      value={{
        baseUrl, secret, urlMode, services,
        saveBaseUrl, saveSecret, saveUrlMode, saveServices, resetServices,
        persistConfigToDisk,
        buildUrl, buildRawUrl,
      }}
    >
      {children}
    </ConfigContext.Provider>
  );
}

export function useConfig() {
  return useContext(ConfigContext);
}
