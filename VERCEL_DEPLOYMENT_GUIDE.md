# 🚀 Complete Vercel Deployment & Domain Setup Guide

This guide will walk you through deploying your Ezeo Metrics application to Vercel and attaching a custom domain.

---

## 📋 Prerequisites

Before starting, ensure you have:
- ✅ A [Vercel account](https://vercel.com/signup) (free tier works fine)
- ✅ [Node.js](https://nodejs.org/) installed (v18 or higher)
- ✅ [Git](https://git-scm.com/) installed
- ✅ Your code pushed to a Git repository (GitHub, GitLab, or Bitbucket)
- ✅ A custom domain (optional, for custom domain setup)

---

## 🎯 Method 1: Deploy via Vercel Dashboard (Easiest)

### Step 1: Prepare Your Repository

1. **Push your code to GitHub/GitLab/Bitbucket** (if not already done):
   ```bash
   git init
   git add .
   git commit -m "Initial commit - Ready for Vercel deployment"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

### Step 2: Deploy to Vercel

1. **Go to [Vercel Dashboard](https://vercel.com/dashboard)**

2. **Click "Add New..." → "Project"**

3. **Import Your Repository:**
   - Select your Git provider (GitHub/GitLab/Bitbucket)
   - Authorize Vercel to access your repositories
   - Find and select your `ezeometrics` repository
   - Click "Import"

4. **Configure Your Project:**
   - **Project Name:** `ezeometrics` (or your preferred name)
   - **Framework Preset:** Vercel should auto-detect "Vite" ✅
   - **Root Directory:** `./` (leave as default)
   - **Build Command:** `npm run build` (auto-detected)
   - **Output Directory:** `dist` (auto-detected)
   - **Install Command:** `npm install` (auto-detected)

5. **Environment Variables (Optional):**
   - Click "Environment Variables" if you need any
   - For now, you can skip this

6. **Click "Deploy"** 🚀

7. **Wait for Deployment:**
   - Vercel will build and deploy your app (usually takes 1-3 minutes)
   - You'll see a success screen with your deployment URL

8. **Your app is now live at:**
   ```
   https://ezeometrics.vercel.app
   ```
   (or similar URL based on your project name)

---

## 🎯 Method 2: Deploy via Vercel CLI (For Developers)

### Step 1: Install Vercel CLI

```bash
npm install -g vercel
```

### Step 2: Login to Vercel

```bash
vercel login
```

This will open your browser to authenticate.

### Step 3: Deploy

Navigate to your project directory:
```bash
cd c:\office\ezeometrics
```

**For Preview Deployment:**
```bash
vercel
```

**For Production Deployment:**
```bash
vercel --prod
```

Follow the prompts:
- Link to existing project? → `N` (for first time)
- What's your project's name? → `ezeometrics`
- Which scope? → Select your account
- Link to Git? → `Y` (recommended)

### Step 4: View Your Deployment

After deployment completes, you'll get a URL like:
```
https://ezeometrics-abc123.vercel.app
```

---

## 🌐 Setting Up a Custom Domain

### Option A: Add Domain via Dashboard

1. **Go to your project in Vercel Dashboard**
   - Navigate to: `https://vercel.com/<your-username>/ezeometrics`

2. **Go to Settings → Domains**

3. **Add Your Domain:**
   - Click "Add Domain"
   - Enter your domain (e.g., `ezeometrics.com` or `app.yourdomain.com`)
   - Click "Add"

4. **Configure DNS:**

   **If your domain is registered elsewhere (GoDaddy, Namecheap, etc.):**
   
   Vercel will show you DNS records to add. You need to add:

   **For Root Domain (ezeometrics.com):**
   ```
   Type: A
   Name: @
   Value: 76.76.21.21
   ```

   **For Subdomain (app.ezeometrics.com):**
   ```
   Type: CNAME
   Name: app
   Value: cname.vercel-dns.com
   ```

   **Or use Vercel Nameservers (Recommended):**
   ```
   ns1.vercel-dns.com
   ns2.vercel-dns.com
   ```

5. **Wait for DNS Propagation:**
   - Can take 5 minutes to 48 hours (usually ~30 minutes)
   - Vercel will automatically provision SSL certificate

6. **Verify:**
   - Once DNS propagates, your domain will show "Valid Configuration" ✅
   - Visit your custom domain - it should work with HTTPS!

### Option B: Transfer Domain to Vercel (Easiest)

1. **Go to Settings → Domains**
2. **Click "Transfer Domain to Vercel"**
3. **Follow the transfer wizard**
4. **Benefits:**
   - Automatic DNS configuration
   - No manual DNS setup needed
   - Integrated domain management

---

## 🔧 Post-Deployment Configuration

### Update API Configuration

Your app is currently configured to proxy requests to `/api-gw` to a local server. After deployment, you might need to update this:

**Option 1: Use Vercel's Serverless Functions (Recommended)**

Your `/api` folder will automatically work as serverless functions at:
```
https://your-domain.com/api/logs
https://your-domain.com/api/metrics
https://your-domain.com/api/traces
https://your-domain.com/api/alerts
https://your-domain.com/api/runtime
https://your-domain.com/api/queries
```

**Option 2: Point to External API**

If you have a real backend API, update `vercel.json`:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/api-gw/:path*",
      "destination": "https://your-actual-api.com/:path*"
    }
  ]
}
```

Then redeploy:
```bash
git add vercel.json
git commit -m "Update API configuration"
git push
```

Vercel will auto-deploy on push!

---

## 🔄 Continuous Deployment (Automatic)

Once connected to Git, deployments are automatic:

- **Push to `main` branch** → Production deployment
- **Push to any other branch** → Preview deployment
- **Pull requests** → Unique preview URL for each PR

### Manual Redeploy

If needed, you can manually redeploy:
1. Go to Vercel Dashboard → Your Project
2. Go to "Deployments" tab
3. Click "..." on latest deployment → "Redeploy"

---

## 🔐 Environment Variables (If Needed)

To add environment variables:

1. **Via Dashboard:**
   - Go to Settings → Environment Variables
   - Click "Add New"
   - Add your variables:
     ```
     VITE_API_URL=https://your-api.com
     VITE_SECRET_KEY=your-secret
     ```
   - Select environment: Production, Preview, or both
   - Click "Save"

2. **Via CLI:**
   ```bash
   vercel env add VITE_API_URL
   ```

**Important:** Vite environment variables must start with `VITE_` to be exposed to the browser.

---

## 📊 Monitoring Your Deployment

### View Logs

1. **Via Dashboard:**
   - Go to your project → "Deployments"
   - Click on a deployment
   - View "Build Logs" and "Function Logs"

2. **Via CLI:**
   ```bash
   vercel logs
   ```

### Analytics

Vercel provides free analytics:
- Go to your project → "Analytics"
- View page views, top pages, and performance metrics

---

## ⚠️ Troubleshooting

### Build Fails

**Error: "Command failed: npm run build"**

Solution:
```bash
# Test build locally first
npm install
npm run build

# If successful, commit and push
git add .
git commit -m "Fix build"
git push
```

### API Not Working

**Error: "API endpoints return 404"**

Solution:
- Ensure `/api` folder is committed to Git
- Check that serverless functions use proper exports:
  ```javascript
  export default function handler(req, res) {
    // Your code
  }
  ```

### Custom Domain Not Working

**Error: "Domain verification failed"**

Solution:
- Double-check DNS records in your domain registrar
- Wait for DNS propagation (up to 48 hours)
- Use online DNS checkers: [whatsmydns.net](https://www.whatsmydns.net/)

### CORS Errors

**Error: "Access to fetch has been blocked by CORS policy"**

Solution:
- Ensure your API functions include CORS headers (already set in `api/index.js`)
- Or use Vercel's `vercel.json` headers configuration

---

## 🎉 Success Checklist

- ✅ App builds successfully locally (`npm run build`)
- ✅ Code pushed to Git repository
- ✅ Project deployed to Vercel
- ✅ Deployment successful (green checkmark)
- ✅ App accessible via Vercel URL
- ✅ API endpoints working
- ✅ Custom domain added (optional)
- ✅ DNS configured correctly
- ✅ SSL certificate active (HTTPS working)

---

## 📚 Useful Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html)
- [Vercel Serverless Functions](https://vercel.com/docs/functions/serverless-functions)
- [Custom Domains on Vercel](https://vercel.com/docs/concepts/projects/domains)
- [DNS Configuration Guide](https://vercel.com/docs/concepts/projects/domains/add-a-domain)

---

## 🆘 Need Help?

If you encounter issues:

1. Check Vercel's [status page](https://www.vercel-status.com/)
2. Review deployment logs in Vercel Dashboard
3. Join [Vercel's Discord](https://vercel.com/discord)
4. Search [Vercel Discussions](https://github.com/vercel/vercel/discussions)

---

## 🚀 Quick Commands Reference

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy preview
vercel

# Deploy production
vercel --prod

# View logs
vercel logs

# List deployments
vercel ls

# Remove deployment
vercel rm <deployment-url>
```

---

**Happy Deploying! 🎊**
