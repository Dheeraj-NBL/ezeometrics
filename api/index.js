// Vercel Serverless Function to serve JSON data
import dbData from '../db.json' assert { type: 'json' };

export default function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { pathname } = new URL(req.url, `http://${req.headers.host}`);
  const path = pathname.replace('/api', '');

  // Route handling
  if (path === '/logs') {
    return res.status(200).json(dbData.logs);
  }
  
  if (path === '/metrics') {
    return res.status(200).json(dbData.metrics);
  }
  
  if (path === '/traces') {
    return res.status(200).json(dbData.traces);
  }
  
  if (path === '/alerts') {
    return res.status(200).json(dbData.alerts);
  }
  
  if (path === '/runtime') {
    return res.status(200).json(dbData.runtime);
  }
  
  if (path === '/queries') {
    return res.status(200).json(dbData.queries);
  }

  // Default response
  return res.status(200).json({
    message: 'Ezeo Metrics API',
    endpoints: ['/logs', '/metrics', '/traces', '/alerts', '/runtime', '/queries']
  });
}
