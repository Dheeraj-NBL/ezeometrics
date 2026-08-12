import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Custom Vite Dev Server Middleware Plugin:
 * Listens for POST requests on /api/save-config to save changes
 * directly back to src/config/appConfig.json on disk.
 */
function saveConfigPlugin() {
  return {
    name: 'save-config-plugin',
    configureServer(server) {
      server.middlewares.use('/api/save-config', (req, res, next) => {
        if (req.method === 'POST') {
          let body = '';
          req.on('data', chunk => { body += chunk; });
          req.on('end', () => {
            try {
              const data = JSON.parse(body);
              const targetPath = path.resolve(__dirname, 'src/config/appConfig.json');
              fs.writeFileSync(targetPath, JSON.stringify(data, null, 2), 'utf-8');
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: true, message: 'appConfig.json updated on disk successfully' }));
            } catch (err) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: false, error: err.message }));
            }
          });
        } else {
          next();
        }
      });
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), saveConfigPlugin()],
  server: {
    port: 5174,
    proxy: {
      // Proxy all /api-gw/* requests → https://172.16.0.61:9000/*
      '/api-gw': {
        target: 'https://172.16.0.61:9000',
        changeOrigin: true,
        secure: false,           // accept self-signed TLS certificates
        rewrite: path => path.replace(/^\/api-gw/, ''),
      },
    },
  },
})
