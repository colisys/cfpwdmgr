let API_URL = '';
if (import.meta.env.DEV) {
  API_URL = 'http://localhost:8787';
} else {
  API_URL = import.meta.env.VITE_API_URL || '';
}

export { API_URL };
export const SESSION_KEY = 'work.dawncall.cfpwdvault/session_key';
