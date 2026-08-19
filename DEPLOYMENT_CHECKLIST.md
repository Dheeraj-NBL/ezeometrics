# 🚀 Quick Deployment Checklist

Use this checklist to deploy your Ezeo Metrics app to Vercel in under 10 minutes.

---

## ✅ Pre-Deployment (5 minutes)

- [ ] **Test local build:**
  ```bash
  npm install
  npm run build
  ```
  ✅ Should complete without errors

- [ ] **Verify all files are committed:**
  ```bash
  git status
  ```
  ✅ No uncommitted changes

- [ ] **Push to GitHub/GitLab/Bitbucket:**
  ```bash
  git add .
  git commit -m "Ready for Vercel deployment"
  git push
  ```

---

## 🎯 Deployment (3 minutes)

### Option A: Via Dashboard (Recommended for First Time)

- [ ] Go to [vercel.com/new](https://vercel.com/new)
- [ ] Sign in with GitHub/GitLab/Bitbucket
- [ ] Click "Import Project"
- [ ] Select your repository
- [ ] Verify settings:
  - Framework: **Vite** ✅
  - Build Command: **npm run build** ✅
  - Output Directory: **dist** ✅
- [ ] Click "Deploy" button
- [ ] Wait for build (1-3 minutes)
- [ ] ✅ **Deployment successful!**

### Option B: Via CLI (Fastest for Subsequent Deploys)

- [ ] Install Vercel CLI:
  ```bash
  npm install -g vercel
  ```
- [ ] Login:
  ```bash
  vercel login
  ```
- [ ] Deploy:
  ```bash
  vercel --prod
  ```
- [ ] ✅ **Deployment successful!**

---

## 🌐 Custom Domain Setup (Optional, 5-10 minutes)

- [ ] Go to your Vercel project → **Settings** → **Domains**
- [ ] Click **"Add Domain"**
- [ ] Enter your domain: `yourdomain.com`
- [ ] Choose DNS configuration method:

### Option 1: Use Vercel Nameservers (Easiest)
- [ ] Update nameservers at your domain registrar to:
  ```
  ns1.vercel-dns.com
  ns2.vercel-dns.com
  ```
- [ ] ✅ Done! Vercel handles everything

### Option 2: Manual DNS Records
- [ ] Add A record:
  ```
  Type: A
  Name: @
  Value: 76.76.21.21
  ```
- [ ] Add CNAME record (for www):
  ```
  Type: CNAME
  Name: www
  Value: cname.vercel-dns.com
  ```
- [ ] ✅ Done! Wait for DNS propagation (5 min - 48 hrs)

---

## 🔍 Post-Deployment Verification

- [ ] Visit your Vercel URL: `https://yourproject.vercel.app`
- [ ] Test main page loads ✅
- [ ] Test API endpoints:
  - [ ] `https://yourproject.vercel.app/api/logs`
  - [ ] `https://yourproject.vercel.app/api/metrics`
  - [ ] `https://yourproject.vercel.app/api/traces`
- [ ] Check HTTPS is working (green padlock 🔒)
- [ ] Test navigation between pages
- [ ] If custom domain: Visit `https://yourdomain.com` ✅

---

## 🎯 Common Issues & Quick Fixes

### ❌ Build Fails
```bash
# Test locally first
npm run build

# Fix errors, then:
git add .
git commit -m "Fix build errors"
git push
```

### ❌ API Returns 404
- Check `/api` folder is in Git
- Verify serverless functions use: `export default function handler(req, res) {}`

### ❌ Custom Domain Not Working
- Wait 30 minutes for DNS propagation
- Check DNS with: [whatsmydns.net](https://www.whatsmydns.net/)
- Verify DNS records match Vercel's instructions

---

## 📊 Your Deployment URLs

After deployment, save these URLs:

```
Production URL: https://________________.vercel.app
Custom Domain:  https://________________.com

API Endpoints:
- Logs:    /api/logs
- Metrics: /api/metrics
- Traces:  /api/traces
- Alerts:  /api/alerts
- Runtime: /api/runtime
- Queries: /api/queries
```

---

## 🔄 Future Updates

Every time you push to your main branch, Vercel automatically deploys! 🎉

```bash
# Make changes
git add .
git commit -m "Update feature"
git push

# Vercel deploys automatically!
# Check status at: vercel.com/dashboard
```

---

## ✨ You're Done!

Your app is now:
- ✅ Deployed to Vercel
- ✅ Accessible worldwide
- ✅ Auto-deploying on every push
- ✅ Running on HTTPS
- ✅ Using Vercel's global CDN

**Need help?** Check the full guide: `VERCEL_DEPLOYMENT_GUIDE.md`

---

**Happy coding! 🚀**
