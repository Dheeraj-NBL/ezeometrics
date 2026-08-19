# Deployment Guide for Vercel

This project is configured to deploy both the frontend and API backend on Vercel.

## 🚀 Quick Deploy

### Option 1: Deploy via Vercel CLI (Recommended)

1. **Install Vercel CLI** (if not already installed):
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**:
   ```bash
   vercel login
   ```

3. **Deploy**:
   ```bash
   vercel
   ```
   
   For production:
   ```bash
   vercel --prod
   ```

### Option 2: Deploy via Vercel Dashboard

1. Go to [vercel.com](https://vercel.com)
2. Click "Add New Project"
3. Import your Git repository (GitHub, GitLab, or Bitbucket)
4. Vercel will auto-detect the Vite framework
5. Click "Deploy"

## 📁 Project Structure

```
Ezeo-metrics/
├── api/                    # Serverless API functions
│   ├── index.js           # Main API endpoint
│   ├── logs.js            # /api/logs endpoint
│   ├── metrics.js         # /api/metrics endpoint
│   ├── traces.js          # /api/traces endpoint
│   ├── alerts.js          # /api/alerts endpoint
│   ├── runtime.js         # /api/runtime endpoint
│   └── queries.js         # /api/queries endpoint
├── src/                   # React frontend
├── db.json               # Mock database (used by serverless functions)
├── vercel.json           # Vercel configuration
└── package.json
```

## 🔧 How It Works

### Frontend
- Built with Vite + React
- Deployed as static files to Vercel CDN
- Accessible at: `https://your-app.vercel.app`

### Backend API
- Serverless functions in `/api` folder
- Each file becomes an endpoint:
  - `/api/logs` → `api/logs.js`
  - `/api/metrics` → `api/metrics.js`
  - `/api/traces` → `api/traces.js`
  - `/api/alerts` → `api/alerts.js`
  - `/api/runtime` → `api/runtime.js`
  - `/api/queries` → `api/queries.js`

### Data Source
- `db.json` is imported by serverless functions
- Data is read-only (perfect for demo/testing)
- To make it writable, you'd need a real database

## 🌐 API Endpoints

Once deployed, your API will be available at:

```
https://your-app.vercel.app/api/logs
https://your-app.vercel.app/api/metrics
https://your-app.vercel.app/api/traces
https://your-app.vercel.app/api/alerts
https://your-app.vercel.app/api/runtime
https://your-app.vercel.app/api/queries
```

## ⚙️ Environment Variables

If you need to add environment variables:

1. Go to your Vercel project dashboard
2. Navigate to "Settings" → "Environment Variables"
3. Add your variables:
   - `API_SECRET`: Your secret key
   - `DATABASE_URL`: If using real database

## 🔄 Automatic Deployments

Once connected to Git:
- **Push to main branch** → Deploys to production
- **Push to other branches** → Creates preview deployments
- Each PR gets a unique preview URL

## 📝 Update Configuration

If you need to customize the deployment, edit `vercel.json`:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite"
}
```

## 🗄️ Using a Real Database (Optional)

For production, you might want to replace `db.json` with a real database:

### Option 1: Vercel Postgres
```bash
npm install @vercel/postgres
```

### Option 2: MongoDB Atlas
```bash
npm install mongodb
```

### Option 3: Supabase
```bash
npm install @supabase/supabase-js
```

Then update your API functions to connect to the database instead of importing `db.json`.

## 🐛 Troubleshooting

### Build Fails
- Check build logs in Vercel dashboard
- Ensure all dependencies are in `package.json`
- Run `npm run build` locally to test

### API Not Working
- Check function logs in Vercel dashboard
- Ensure `/api` folder is committed to Git
- Verify CORS headers are set correctly

### 404 Errors
- Check `vercel.json` routing configuration
- Ensure your frontend routes handle 404s properly

## 📚 Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html)
- [Serverless Functions](https://vercel.com/docs/functions/serverless-functions)
