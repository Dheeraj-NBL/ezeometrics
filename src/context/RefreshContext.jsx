import React, { createContext, useState, useContext, useEffect } from 'react';

const RefreshContext = createContext();

const REFRESH_OPTIONS = [
  { value: 0, label: 'Off' },
  { value: 5000, label: '5s' },
  { value: 10000, label: '10s' },
  { value: 15000, label: '15s' },
  { value: 30000, label: '30s' },
  { value: 60000, label: '1min' },
  { value: 120000, label: '2min' },
];

export function RefreshProvider({ children }) {
  // Load from localStorage or default to 10s
  const [refreshInterval, setRefreshIntervalState] = useState(() => {
    const saved = localStorage.getItem('refreshInterval');
    return saved ? parseInt(saved, 10) : 10000;
  });

  // Load live mode from localStorage or default to false
  const [isLiveMode, setIsLiveModeState] = useState(() => {
    const saved = localStorage.getItem('isLiveMode');
    return saved === 'true';
  });

  // Persist refreshInterval to localStorage
  useEffect(() => {
    localStorage.setItem('refreshInterval', String(refreshInterval));
  }, [refreshInterval]);

  // Persist isLiveMode to localStorage
  useEffect(() => {
    localStorage.setItem('isLiveMode', String(isLiveMode));
  }, [isLiveMode]);

  const setRefreshInterval = (value) => {
    setRefreshIntervalState(value);
    // If setting to 0 (Off), also turn off live mode
    if (value === 0) {
      setIsLiveModeState(false);
    }
  };

  const setIsLiveMode = (value) => {
    setIsLiveModeState(value);
    // If turning on live mode and interval is 0, set to default 10s
    if (value && refreshInterval === 0) {
      setRefreshIntervalState(10000);
    }
  };

  const toggleLiveMode = () => {
    setIsLiveMode(!isLiveMode);
  };

  return (
    <RefreshContext.Provider
      value={{
        refreshInterval,
        setRefreshInterval,
        isLiveMode,
        setIsLiveMode,
        toggleLiveMode,
        refreshOptions: REFRESH_OPTIONS,
      }}
    >
      {children}
    </RefreshContext.Provider>
  );
}

export function useRefresh() {
  const context = useContext(RefreshContext);
  if (!context) {
    throw new Error('useRefresh must be used within RefreshProvider');
  }
  return context;
}
