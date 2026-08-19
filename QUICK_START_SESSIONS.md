# ⚡ Quick Start: Multi-Session Management

## 🎯 What is This?

Manage and switch between multiple observability servers without editing config files.

**Use Cases:**
- Monitor Production, Staging, and Dev environments
- Manage multiple client servers
- Switch between different deployments
- Test against different backends

## 🚀 5-Minute Setup

### Step 1: Start the Application
```bash
npm start
```

### Step 2: Go to Sessions Page

**Option A:** Sidebar
- Click **"Sessions"** in the left sidebar (bottom)

**Option B:** TopBar
- Click server name dropdown → **"Manage Sessions..."**

### Step 3: Add Your Servers

Click **"Add New Session"** and fill in:

#### Production Server
```
Name:       Production
Base URL:   https://172.16.0.33:9000
Secret:     captainamerica
URL Mode:   Gateway Mode
```

#### Staging Server
```
Name:       Staging
Base URL:   https://172.16.0.25:9000
Secret:     captainamerica
URL Mode:   Gateway Mode
```

#### Development Server
```
Name:       Local Dev
Base URL:   http://localhost:9000
Secret:     devsecret
URL Mode:   Port Mode
```

### Step 4: Connect to a Server

Click **"Connect"** button on any session → You're now monitoring that server!

### Step 5: Switch Anytime

TopBar → Click server name → Select different session → Instant switch!

## 🎨 Visual Guide

```
┌─────────────────────────────────────────────────────────┐
│                   SESSIONS PAGE                          │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  [+ Add New Session]  [Export]  [Import]                │
│                                                          │
│  ┌──────────────────────────────────────────┐           │
│  │  Production              [ACTIVE]        │           │
│  │  https://172.16.0.33:9000                │           │
│  │  Gateway • 12 services                   │           │
│  │  [Edit] [Copy] [Delete]                  │           │
│  └──────────────────────────────────────────┘           │
│                                                          │
│  ┌──────────────────────────────────────────┐           │
│  │  Staging                                 │           │
│  │  https://172.16.0.25:9000                │           │
│  │  Gateway • 12 services                   │           │
│  │  [Connect] [Edit] [Copy] [Delete]        │           │
│  └──────────────────────────────────────────┘           │
│                                                          │
│  ┌──────────────────────────────────────────┐           │
│  │  Local Dev                               │           │
│  │  http://localhost:9000                   │           │
│  │  Port Mode • 12 services                 │           │
│  │  [Connect] [Edit] [Copy] [Delete]        │           │
│  └──────────────────────────────────────────┘           │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

## 💡 Pro Tips

### Tip 1: Duplicate to Save Time
Have similar configs? Click **Copy** icon to duplicate, then edit!

### Tip 2: Export as Backup
Click **Export** to save all sessions as JSON. Keep as backup!

### Tip 3: Share with Team
Export sessions → Share JSON file → Team imports → Everyone has same setup!

### Tip 4: Quick Switch in TopBar
Don't go to Sessions page every time. Use TopBar dropdown for instant switching!

### Tip 5: Name Sessions Clearly
Use descriptive names like:
- ✅ "Production - US East"
- ✅ "Client ABC - Staging"
- ❌ "Server 1"

## 🔄 Common Workflows

### Workflow 1: Daily Monitoring
```
Morning:   Switch to Production
           Check logs & metrics
           
Issue:     Switch to Staging
           Debug and test fix
           
Deploy:    Switch back to Production
           Verify fix working
```

### Workflow 2: Multi-Client Support
```
Client A:  Switch to "Client A - Prod"
           Monitor their system
           
Client B:  Switch to "Client B - Prod"
           Check their alerts
           
Client C:  Switch to "Client C - Prod"
           Review their metrics
```

### Workflow 3: Development Testing
```
Local:     Switch to "Local Dev"
           Test new features
           
Docker:    Switch to "Docker Compose"
           Integration tests
           
Cloud:     Switch to "Dev Cloud"
           E2E testing
```

## 🎯 Key Features at a Glance

| Feature | Description |
|---------|-------------|
| **Add Sessions** | Unlimited server configs |
| **Edit Sessions** | Update anytime |
| **Quick Switch** | TopBar dropdown |
| **Duplicate** | Clone configs |
| **Import/Export** | Backup & share |
| **Active Indicator** | See current server |
| **Gateway/Port Mode** | Both supported |
| **Persistent** | Saved in browser |

## 🌐 URL Modes Explained

### Gateway Mode (Recommended)
Single URL, services routed by path:
```
https://172.16.0.33:9000/users/logs
https://172.16.0.33:9000/product/logs
https://172.16.0.33:9000/order/logs
```

### Port Mode
Each service on different port:
```
https://172.16.0.33:3001/logs  (users)
https://172.16.0.33:3002/logs  (product)
https://172.16.0.33:3003/logs  (order)
```

## 🆘 Troubleshooting

**Problem:** Can't see session switcher in TopBar
- **Solution:** You only have 1 session. Add more sessions to enable switcher!

**Problem:** Session switch not working
- **Solution:** Check baseUrl is correct. Try editing and re-saving.

**Problem:** Lost all sessions
- **Solution:** Check browser localStorage. Restore from exported backup.

**Problem:** Can't delete last session
- **Solution:** By design. Add new session first, then delete old one.

## 📱 Mobile Support

Works on mobile too! All features available:
- Add/edit sessions
- Switch between servers
- Import/export

## 🎓 Learn More

Read full documentation: `MULTI_SESSION_FEATURE.md`

## ✅ Checklist

- [ ] Application running
- [ ] Sessions page accessed
- [ ] Production session added
- [ ] Staging session added
- [ ] Dev session added
- [ ] Switched between sessions
- [ ] Sessions exported as backup
- [ ] TopBar switcher working

---

**Start managing multiple servers now!** 🚀

Questions? Check `MULTI_SESSION_FEATURE.md` for detailed docs.
