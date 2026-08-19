import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Sidebar } from './components/common/Sidebar';
import { TopBar } from './components/common/TopBar';
import { ThemeProvider } from './context/ThemeContext';
import { ConfigProvider } from './context/ConfigContext';
import { RefreshProvider } from './context/RefreshContext';
import { SessionProvider } from './context/SessionContext';
import { useTheme } from './context/ThemeContext';

import { Overview }          from './components/pages/Overview';
import { LogExplorer }       from './components/pages/LogExplorer';
import { LiveTail }          from './components/pages/LiveTail';
import { RuntimeMonitoring } from './components/pages/RuntimeMonitoring';
import { ApiMetrics }        from './components/pages/ApiMetrics';
import { DbMetrics }         from './components/pages/DbMetrics';
import { Traces }            from './components/pages/Traces';
import { SlowQueries }       from './components/pages/SlowQueries';
import { Alerts }            from './components/pages/Alerts';
import { Settings }          from './components/pages/Settings';
import { Onboarding }        from './components/pages/Onboarding';

const PAGE_TITLES = {
  '/':            'Overview',
  '/logs':        'Log Explorer',
  '/live':        'Live Tail',
  '/runtime':     'Runtime Monitoring',
  '/metrics/api': 'API Metrics',
  '/metrics/db':  'DB Metrics',
  '/traces':      'Distributed Traces',
  '/slow':        'Slow Queries',
  '/alerts':      'Alerts',
  '/settings':    'Settings',
  '/onboarding':  'Server Sessions',
};

function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const title = PAGE_TITLES[pathname] || 'Ezeo Metrics';
  const { theme } = useTheme();
  const isLight = theme === 'light';

  // Close mobile sidebar when route changes
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const toggleSidebar = () => {
    if (window.innerWidth < 768) {
      setMobileOpen(o => !o);
    } else {
      setCollapsed(c => !c);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden relative" style={{ backgroundColor: 'var(--bg-base)' }}>

      {/* Onboarding page - full screen */}
      {pathname === '/onboarding' ? (
        <Routes>
          <Route path="/onboarding" element={<Onboarding />} />
        </Routes>
      ) : (
        <>
          {/* Desktop & Mobile Sidebar */}
          <div className={`
            fixed md:relative z-40 h-full transition-transform duration-300 md:translate-x-0
            ${mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0'}
          `}>
            <Sidebar collapsed={collapsed} />
          </div>

          {/* Mobile Drawer Overlay Backdrop */}
          {mobileOpen && (
            <div
              className="fixed inset-0 bg-black/50 z-30 md:hidden backdrop-blur-xs transition-opacity"
              onClick={() => setMobileOpen(false)}
            />
          )}

          {/* Main content viewport */}
          <div className="flex flex-col flex-1 overflow-hidden min-w-0">
            <TopBar onToggleSidebar={toggleSidebar} title={title} />
            <main className="flex-1 overflow-auto">
              <Routes>
                <Route path="/"            element={<Overview />} />
                <Route path="/logs"        element={<LogExplorer />} />
                <Route path="/live"        element={<LiveTail />} />
                <Route path="/runtime"     element={<RuntimeMonitoring />} />
                <Route path="/metrics/api" element={<ApiMetrics />} />
                <Route path="/metrics/db"  element={<DbMetrics />} />
                <Route path="/traces"      element={<Traces />} />
                <Route path="/slow"        element={<SlowQueries />} />
                <Route path="/alerts"      element={<Alerts />} />
                <Route path="/settings"    element={<Settings />} />
              </Routes>
            </main>
          </div>
        </>
      )}

      {/* react-hot-toast — theme-aware */}
      <Toaster
        position="bottom-right"
        gutter={8}
        toastOptions={{
          duration: 4000,
          style: {
            background: isLight ? '#ffffff' : '#1e293b',
            color:      isLight ? '#0f172a' : '#f8fafc',
            border:     isLight ? '1px solid #e2e8f0' : '1px solid rgba(255,255,255,0.12)',
            borderRadius: '10px',
            fontSize: '13px',
            fontWeight: '500',
            maxWidth: '380px',
            boxShadow: isLight
              ? '0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)'
              : '0 10px 25px -5px rgba(0,0,0,0.5), 0 8px 10px -6px rgba(0,0,0,0.5)',
            padding: '12px 16px',
          },
          success: { iconTheme: { primary: '#10b981', secondary: isLight ? '#fff' : '#1e293b' } },
          error:   { duration: 5000, iconTheme: { primary: '#ef4444', secondary: isLight ? '#fff' : '#1e293b' } },
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <SessionProvider>
        <ConfigProvider>
          <RefreshProvider>
            <BrowserRouter>
              <AppLayout />
            </BrowserRouter>
          </RefreshProvider>
        </ConfigProvider>
      </SessionProvider>
    </ThemeProvider>
  );
}
