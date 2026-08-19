import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import appConfig from '../config/appConfig.json';

const SessionContext = createContext();

// Default session template
const createDefaultSession = () => ({
  id: Date.now().toString(),
  name: 'Production Server',
  baseUrl: appConfig.baseUrl || 'https://172.16.0.33:9000',
  secret: appConfig.secret || 'captainamerica',
  urlMode: appConfig.urlMode || 'gateway',
  services: appConfig.services || [],
  createdAt: new Date().toISOString(),
});

export function SessionProvider({ children }) {
  // Load sessions from localStorage or create default
  const [sessions, setSessions] = useState(() => {
    const saved = localStorage.getItem('observability_sessions');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) && parsed.length > 0 ? parsed : [createDefaultSession()];
      } catch {
        return [createDefaultSession()];
      }
    }
    return [createDefaultSession()];
  });

  // Load active session ID from localStorage
  const [activeSessionId, setActiveSessionId] = useState(() => {
    const saved = localStorage.getItem('active_session_id');
    return saved || sessions[0]?.id;
  });

  // Get active session object
  const activeSession = sessions.find(s => s.id === activeSessionId) || sessions[0];

  // Persist sessions to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('observability_sessions', JSON.stringify(sessions));
  }, [sessions]);

  // Persist active session ID
  useEffect(() => {
    if (activeSessionId) {
      localStorage.setItem('active_session_id', activeSessionId);
    }
  }, [activeSessionId]);

  // Add new session
  const addSession = useCallback((sessionData) => {
    const newSession = {
      id: Date.now().toString(),
      name: sessionData.name || 'New Server',
      baseUrl: sessionData.baseUrl || '',
      secret: sessionData.secret || 'captainamerica',
      urlMode: sessionData.urlMode || 'gateway',
      services: sessionData.services || appConfig.services || [],
      createdAt: new Date().toISOString(),
    };
    setSessions(prev => [...prev, newSession]);
    return newSession.id;
  }, []);

  // Update existing session
  const updateSession = useCallback((sessionId, updates) => {
    setSessions(prev => prev.map(session =>
      session.id === sessionId
        ? { ...session, ...updates, updatedAt: new Date().toISOString() }
        : session
    ));
  }, []);

  // Delete session
  const deleteSession = useCallback((sessionId) => {
    setSessions(prev => {
      const filtered = prev.filter(s => s.id !== sessionId);
      // Ensure at least one session exists
      if (filtered.length === 0) {
        return [createDefaultSession()];
      }
      return filtered;
    });

    // If deleting active session, switch to first available
    if (sessionId === activeSessionId) {
      const remaining = sessions.filter(s => s.id !== sessionId);
      if (remaining.length > 0) {
        setActiveSessionId(remaining[0].id);
      }
    }
  }, [activeSessionId, sessions]);

  // Switch active session
  const switchSession = useCallback((sessionId) => {
    const session = sessions.find(s => s.id === sessionId);
    if (session) {
      setActiveSessionId(sessionId);
      return true;
    }
    return false;
  }, [sessions]);

  // Duplicate session
  const duplicateSession = useCallback((sessionId) => {
    const session = sessions.find(s => s.id === sessionId);
    if (session) {
      const newSession = {
        ...session,
        id: Date.now().toString(),
        name: `${session.name} (Copy)`,
        createdAt: new Date().toISOString(),
      };
      setSessions(prev => [...prev, newSession]);
      return newSession.id;
    }
    return null;
  }, [sessions]);

  // Check if onboarding is needed (no valid sessions)
  const needsOnboarding = sessions.length === 0 || !sessions.some(s => s.baseUrl);

  // Import sessions from JSON
  const importSessions = useCallback((sessionsData) => {
    if (Array.isArray(sessionsData) && sessionsData.length > 0) {
      const imported = sessionsData.map(s => ({
        ...s,
        id: s.id || Date.now().toString() + Math.random(),
        createdAt: s.createdAt || new Date().toISOString(),
      }));
      setSessions(imported);
      setActiveSessionId(imported[0].id);
      return true;
    }
    return false;
  }, []);

  // Export sessions to JSON
  const exportSessions = useCallback(() => {
    return JSON.stringify(sessions, null, 2);
  }, [sessions]);

  return (
    <SessionContext.Provider
      value={{
        sessions,
        activeSession,
        activeSessionId,
        addSession,
        updateSession,
        deleteSession,
        switchSession,
        duplicateSession,
        needsOnboarding,
        importSessions,
        exportSessions,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSession must be used within SessionProvider');
  }
  return context;
}
