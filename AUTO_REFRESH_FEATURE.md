# 🔄 Auto-Refresh Feature Documentation

## Overview
The application now includes a configurable auto-refresh system that automatically updates data at specified intervals when enabled.

## 🎯 Features

### 1. **Live Mode Toggle**
- **ON**: Activates auto-refresh - data will refresh automatically based on the selected interval
- **OFF**: Disables auto-refresh - data only updates when manually refreshed
- Visual indicator: The "LIVE" button pulses when active

### 2. **Configurable Refresh Intervals**
Choose from preset intervals:
- **Off** - No auto-refresh (same as Live mode OFF)
- **5s** - Refresh every 5 seconds
- **10s** - Refresh every 10 seconds (default)
- **15s** - Refresh every 15 seconds
- **30s** - Refresh every 30 seconds
- **1min** - Refresh every 1 minute
- **2min** - Refresh every 2 minutes

### 3. **Persistent Settings**
- Your refresh preferences are saved in browser localStorage
- Settings persist across page reloads and sessions
- Each user gets their own settings

## 📍 Location
The controls are located in the **Top Bar** (right side):
1. **LIVE/OFF** button - Toggle auto-refresh on/off
2. **Interval dropdown** - Select refresh interval
3. Theme switcher (existing)

## 🔧 How to Use

### Enable Auto-Refresh
1. Click the **"OFF"** button in the top bar
2. It will change to **"LIVE"** with a pulsing animation
3. Data will now refresh automatically

### Change Refresh Interval
1. Click the interval dropdown (shows current interval like "10s")
2. Select your desired interval
3. The new interval takes effect immediately if Live mode is ON

### Disable Auto-Refresh
1. Click the **"LIVE"** button
2. It will change back to **"OFF"**
3. Auto-refresh stops

## 📄 Pages with Auto-Refresh

Currently implemented on:
- **Log Explorer** - Automatically fetches latest logs

Can be easily added to:
- Live Tail
- Overview
- API Metrics
- DB Metrics
- Runtime Monitoring
- Traces
- Alerts

## 🛠️ Technical Implementation

### Architecture
```
RefreshContext (Global State)
    ↓
TopBar (UI Controls)
    ↓
useAutoRefresh Hook (Auto-refresh Logic)
    ↓
Page Components (LogExplorer, etc.)
```

### Files Created/Modified

**Created:**
- `src/context/RefreshContext.jsx` - Global refresh state management
- `src/hooks/useAutoRefresh.js` - Reusable auto-refresh hook

**Modified:**
- `src/App.jsx` - Added RefreshProvider wrapper
- `src/components/common/TopBar.jsx` - Added refresh controls
- `src/components/pages/LogExplorer.jsx` - Integrated auto-refresh

### Usage in Other Pages

To add auto-refresh to any page:

```javascript
import { useAutoRefresh } from '../../hooks/useAutoRefresh';

function YourComponent() {
  const [data, setData] = useState([]);
  
  const fetchData = useCallback(async () => {
    // Your data fetching logic
  }, [/* dependencies */]);

  // Enable auto-refresh
  useAutoRefresh(() => {
    fetchData();
  }, [/* dependencies that should reset the interval */]);

  return (
    // Your component JSX
  );
}
```

## 🎨 Visual Indicators

### Live Mode ON
- Button shows: **"LIVE"** with RadioTower icon (pulsing)
- Button color: Accent color (blue/cyan)
- Border: Accent color

### Live Mode OFF
- Button shows: **"OFF"** with Radio icon (static)
- Button color: Muted gray
- Border: Subtle gray

## ⚡ Performance Considerations

1. **Automatic cleanup**: Intervals are properly cleaned up when:
   - Component unmounts
   - Live mode is turned off
   - Interval setting changes

2. **No duplicate requests**: The hook prevents overlapping requests

3. **Respect ongoing operations**: Auto-refresh waits if a manual request is in progress

## 🔐 LocalStorage Keys

- `refreshInterval` - Stores the selected interval in milliseconds
- `isLiveMode` - Stores the live mode state (true/false)

## 💡 Tips

1. **For Development**: Use 5s or 10s intervals for quick feedback
2. **For Production Monitoring**: Use 30s or 1min to reduce server load
3. **For Demo/Presentation**: Turn on Live mode with 5s interval for dramatic effect
4. **To Save Resources**: Turn off Live mode when not actively monitoring

## 🐛 Troubleshooting

**Auto-refresh not working?**
- Check if Live mode is ON (button should show "LIVE")
- Check if interval is not set to "Off"
- Check browser console for errors

**Too many requests?**
- Increase the refresh interval
- Turn off Live mode when not needed

**Settings not persisting?**
- Check if browser allows localStorage
- Try clearing browser cache and reloading

## 🚀 Future Enhancements

Potential improvements:
- Add custom interval input
- Show countdown timer until next refresh
- Add "last updated" timestamp
- Pause on page visibility change (save battery)
- Add per-page interval preferences
- Show loading indicator during auto-refresh
