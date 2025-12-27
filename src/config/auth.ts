// Authentication configuration
// Customize these values according to your auth provider

export const AUTH_CONFIG = {
  // URL to open in the auth webview
  authUrl: "https://www.google.com",

  // Target domain to monitor for cookies
  targetDomain: "www.google.com",

  // Cookie key name to look for (e.g., 'auth_token', 'session_id', 'access_token')
  targetCookieKey: "NID",

  // How often to check for cookies (in milliseconds)
  checkIntervalMs: 1000,

  // API endpoint for refreshing tokens
  refreshUrl: "https://your-api.com/refresh",

  // How often to refresh the token (in milliseconds)
  // Default: 20 minutes
  refreshIntervalMs: 20 * 60 * 1000,
};

// Example configurations for common providers:

// GitHub OAuth example:
// export const AUTH_CONFIG = {
//   authUrl: 'https://github.com/login/oauth/authorize?client_id=YOUR_CLIENT_ID',
//   targetDomain: 'github.com',
//   targetCookieKey: 'user_session',
//   checkIntervalMs: 500,
//   refreshUrl: 'https://your-backend.com/api/refresh',
//   refreshIntervalMs: 5 * 60 * 1000,
// };

// Google OAuth example:
// export const AUTH_CONFIG = {
//   authUrl: 'https://accounts.google.com/o/oauth2/v2/auth?client_id=YOUR_CLIENT_ID&redirect_uri=YOUR_REDIRECT&response_type=code&scope=profile email',
//   targetDomain: 'google.com',
//   targetCookieKey: 'SSID',
//   checkIntervalMs: 500,
//   refreshUrl: 'https://your-backend.com/api/refresh',
//   refreshIntervalMs: 5 * 60 * 1000,
// };
