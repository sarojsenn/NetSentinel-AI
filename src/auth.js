// Mock auth for the front end only. Replace with a real API call when the backend exists.
const KEY = 'ns-auth';
export const getUser = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
export const saveUser = (u) => { try { localStorage.setItem(KEY, JSON.stringify(u)); } catch {} };
export const clearUser = () => { try { localStorage.removeItem(KEY); } catch {} };
