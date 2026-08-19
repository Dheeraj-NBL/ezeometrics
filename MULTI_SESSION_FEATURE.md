# 🔄 Multi-Session Server Management Feature

## 🎯 Overview

This feature allows you to manage and switch between multiple observability server configurations (sessions) without manually editing config files. Perfect for managing Development, Staging, Production, and multiple client servers.

## ✨ Key Features

### 1. **Multiple Server Sessions**
- Store unlimited server configurations
- Each session has: Name, Base URL, Secret, URL Mode, Services
- Persistent storage in browser localStorage

### 2. **Easy Session Switching**
- Quick switcher in TopBar
- One-click switching between servers
- Active session highlighted

### 3. **Session Management**
- Add new sessions
- Edit existing sessions
- Delete sessions (with confirmation)
- Duplicate sessions for quick setup
- Import/Export sessions as JSON

### 4. **Gateway & Port Mode Support**
- **Gateway Mode**: Single URL with path prefixes (`/users/logs`)
- **Port Mode**: Each service on different port (`:3001/logs`)

## 📸 Visual Tour

### Session Switcher in TopBar
```
┌─────────────────────────────────────────────────────────────┐
│ [☰] Overview    [Production ▼] [LIVE] [10s▼] │ [Theme]     │
│                  ^^^^^^^^^^^^^^^^                            │
│                  Click to switch servers                     │
└─────────────────────────────────────────────────────────────┘
```

### Dropdown Menu
```
┌──────────────────────────────┐
│  SWITCH SERVER               │
├──────────────────────────────┤
│  [●] Production   [ACTIVE]   │
│      172.16.0.33:9000        │
├──────────────────────────────┤
│  [○] Staging                 │
│      172.16.0.25:9000        │
├──────────────────────────────┤
│  [○] Development             │
│      localhost:9000          │
├──────────────────────────────┤
│  [+] Manage Sessions...      │
└──────────────────────────────┘
```

## 🚀 How to Use

### First Time Setup

1. **Application loads** → Automatically creates a default session
2. Navigate to **Sessions** page (sidebar or TopBar dropdown)
3. Click **"Add New Session"**
4. Fill in the form:
   - **Session Name**: e.g., "Production", "Staging", "Dev"
   - **Base URL**: e.g., `https://172.16.0.33:9000`
   - **API Secret**: Your authentication secret
   - **URL Mode**: Choose Gateway or Port mode
5. Click **"Save"**
6. Click **"Connect"** to switch to this session

### Adding More Servers

**Example: Adding a Staging Server**

```
Session Name:    Staging
Base URL:        https://172.16.0.25:9000
Secret:          captainamerica
URL Mode:        Gateway Mode
```

**Example: Adding a Development Server**

```
Session Name:    Local Dev
Base URL:        http://localhost:9000
Secret:          devsecret
URL Mode:        Port Mode
```

**Example: Adding a Client Server**

```
Session Name:    Client ABC - Production
Base URL:        https://abc.company.com/api
Secret:          abc_secret_key
URL Mode:        Gateway Mode
```

### Switching Between Sessions

**Method 1: TopBar Dropdown (Quick Switch)**
1. Click the server name button in TopBar
2. Select the session you want
3. Application instantly connects to new server

**Method 2: Sessions Page (Full Management)**
1. Go to Sessions page (sidebar or TopBar → "Manage Sessions")
2. Click **"Connect"** button on any session card
3. Redirected to dashboard with new server

### Editing a Session

1. Go to Sessions page
2. Click **"Edit"** on any session card
3. Modify fields as needed
4. Click **"Update"**

### Duplicating a Session

Perfect for creating similar configs (e.g., Prod → Staging):

1. Click the **Copy** icon on a session
2. A duplicate appears with " (Copy)" suffix
3. Edit the duplicate to customize

### Deleting a Session

1. Click **Trash** icon on session card
2. Confirm deletion in modal
3. Session removed (minimum 1 session required)

### Export/Import Sessions

**Export (Backup/Share)**
1. Click **"Export"** button
2. JSON file downloads with all sessions
3. Share with team or backup

**Import (Restore/Receive)**
1. Click **"Import"** button
2. Select JSON file
3. All sessions loaded

## 📂 Session Data Structure

### What Gets Saved
```json
{
  "id": "1234567890",
  "name": "Production",
  "baseUrl": "https://172.16.0.33:9000",
  "secret": "captainamerica",
  "urlMode": "gateway",
  "services": [...],
  "createdAt": "2026-08-12T10:00:00Z",
  "updatedAt": "2026-08-12T11:30:00Z"
}
```

### Storage Location
- **Browser**: `localStorage.observability_sessions`
- **Active Session**: `localStorage.active_session_id`
- **Portable**: Export as JSON for sharing

## 🔧 Technical Details

### URL Building

#### Gateway Mode
```
Base URL:     https://172.16.0.33:9000
Service:      users
Path:         /logs

Result:       https://172.16.0.33:9000/users/logs?secret=xxx
```

#### Port Mode
```
Base URL:     https://172.16.0.33:9000
Service:      users (port 3001)
Path:         /logs

Result:       https://172.16.0.33:3001/logs?secret=xxx
```

### Context Flow
```
SessionContext (manages multiple sessions)
      ↓
   activeSession
      ↓
ConfigContext (uses active session values)
      ↓
   buildUrl()
      ↓
API Requests
```

## 📱 Use Cases

### 1. **DevOps Engineer**
```
Sessions:
- Development     (localhost:9000)
- Staging         (staging.company.com)
- Production      (prod.company.com)
- DR Site         (dr.company.com)
```

### 2. **Consultant Managing Multiple Clients**
```
Sessions:
- Client A - Production
- Client A - Staging
- Client B - Production
- Client B - Staging
- Client C - Production
```

### 3. **Developer Testing Different Environments**
```
Sessions:
- Local Dev        (localhost:9000)
- Docker Compose   (localhost:8080)
- Cloud Dev        (dev.cloud.com)
- QA Environment   (qa.company.com)
```

### 4. **Operations Team**
```
Sessions:
- US East Production
- US West Production
- EU Production
- APAC Production
- Load Test Environment
```

## 🎨 UI Components

### 1. **TopBar Session Switcher**
- Always visible (when multiple sessions exist)
- Shows current session name
- Dropdown for quick switching
- "Manage Sessions" link at bottom

### 2. **Onboarding/Sessions Page**
- Full-screen session management
- Add/Edit form with validation
- Session cards with all details
- Action buttons (Connect, Edit, Duplicate, Delete)
- Import/Export functionality

### 3. **Session Cards**
```
┌────────────────────────────────────────────────┐
│  Production                    [ACTIVE]        │
│  🌐 https://172.16.0.33:9000                   │
│  💾 Mode: Gateway • Services: 12               │
│                                                │
│  [Edit] [Copy] [Delete]                        │
└────────────────────────────────────────────────┘
```

## 🔒 Security Considerations

### Secrets Storage
- Secrets stored in browser localStorage (client-side)
- Not sent to any external server
- Export JSON contains secrets (be careful sharing)

### Best Practices
1. **Don't** share exported JSON files publicly
2. **Do** use strong, unique secrets per environment
3. **Do** export sessions regularly as backup
4. **Don't** store production secrets in dev browsers

## ⚡ Performance

### Fast Switching
- Instant session switch (no page reload)
- All API requests use new session immediately
- ConfigContext auto-updates on session change

### Efficient Storage
- Only stores essential session data
- Lightweight JSON format
- No server calls required for switching

## 🐛 Troubleshooting

### Session Not Switching
1. Check browser console for errors
2. Verify baseUrl is correct
3. Try clearing localStorage and re-adding

### Can't Delete Last Session
- By design: At least 1 session must exist
- Add a new session first, then delete

### Import Failed
1. Verify JSON file is valid
2. Check file has correct structure
3. Ensure exported from same version

### Lost Sessions
1. Check browser localStorage (DevTools → Application → Local Storage)
2. Key: `observability_sessions`
3. Restore from exported backup if available

## 📋 Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| Open session dropdown | Click server name |
| Navigate sessions | Arrow keys (when open) |
| Select session | Enter |
| Close dropdown | Escape |

## 🔄 Migration Guide

### From Single Config to Multi-Session

**Before** (single appConfig.json):
```json
{
  "baseUrl": "https://172.16.0.33:9000",
  "secret": "captainamerica",
  "urlMode": "gateway"
}
```

**After** (multiple sessions):
1. First load creates default session from appConfig.json
2. Add more sessions via UI
3. appConfig.json serves as template for new sessions

## 🎁 Benefits

### For Developers
- ✅ Quick testing across environments
- ✅ No manual config editing
- ✅ Easy environment comparison

### For DevOps
- ✅ Monitor multiple production systems
- ✅ Fast incident response (quick switching)
- ✅ Client management simplified

### For Teams
- ✅ Share session configs via JSON export
- ✅ Onboard new members faster
- ✅ Consistent environment access

## 📦 Files Added/Modified

### Created Files
```
src/
├── context/
│   └── SessionContext.jsx       (Session state management)
├── components/
│   └── pages/
│       └── Onboarding.jsx       (Session management UI)
```

### Modified Files
```
src/
├── App.jsx                      (Added SessionProvider & route)
├── context/
│   └── ConfigContext.jsx        (Uses active session)
├── components/
│   └── common/
│       ├── TopBar.jsx           (Added session switcher)
│       └── Sidebar.jsx          (Added Sessions link)
```

## 🚀 Future Enhancements

Potential improvements:
- [ ] Cloud sync (sync sessions across devices)
- [ ] Session groups/folders
- [ ] Health check before switching
- [ ] Session tags/labels
- [ ] Search/filter sessions
- [ ] Recent sessions quick access
- [ ] Session cloning from URL
- [ ] Team workspace (shared sessions)

## 📞 Getting Started

### 1. Run the App
```bash
npm start
```

### 2. Access Sessions Page
- Navigate to sidebar → **Sessions**
- Or TopBar → Server dropdown → **Manage Sessions**

### 3. Add Your First Session
- Click **"Add New Session"**
- Fill in your server details
- Click **"Save"**
- Click **"Connect"**

### 4. Start Monitoring!
- All pages now use the active session
- Switch anytime via TopBar dropdown

---

**You can now manage multiple servers with ease!** 🎉
