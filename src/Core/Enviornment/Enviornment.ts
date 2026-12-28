// Vite only exposes variables that start with VITE_ to the browser.
// Empty value = same domain as the website (used in production).
const apiBaseUrl: string = import.meta.env.VITE_API_BASE_URL ?? '';

if (!apiBaseUrl && import.meta.env.DEV) {
  throw new Error('VITE_API_BASE_URL is missing. Add it to .env.development.');
}

export const environment = {
  production: import.meta.env.PROD,
  apiBaseUrl: apiBaseUrl.replace(/\/+$/, ''), // remove a trailing "/" if present
} as const;