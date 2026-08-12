import appConfig from './appConfig.json';

export function getAppConfig() {
  return appConfig;
}

/**
 * Sends a POST request to Vite dev server middleware (/api/save-config)
 * to write updated configuration directly back to src/config/appConfig.json on disk.
 */
export async function saveConfigToDisk(configData) {
  try {
    const res = await fetch('/api/save-config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(configData, null, 2),
    });
    const json = await res.json();
    return json;
  } catch (err) {
    console.warn('Vite dev server config save middleware unreachable:', err.message);
    return { success: false, error: err.message };
  }
}

/**
 * Triggers a browser file download of appConfig.json
 */
export function downloadConfigFile(configData = appConfig) {
  try {
    const jsonString = JSON.stringify(configData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'appConfig.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (err) {
    console.error('Failed to download config JSON file:', err);
  }
}
