import { createContext, useContext, useState } from 'react';

// DEMO IDENTITY ONLY. Not real login. Saved in localStorage and sent as headers by services/api.js
const KEY = 'foodbridge_demo_user';
const DemoUserContext = createContext(null);

const read = () => {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
};

export function DemoUserProvider({ children }) {
  const [user, setUser] = useState(read);

  const signIn = (u) => { localStorage.setItem(KEY, JSON.stringify(u)); setUser(u); };
  const signOut = () => { localStorage.removeItem(KEY); setUser(null); };

  return <DemoUserContext.Provider value={{ user, signIn, signOut }}>{children}</DemoUserContext.Provider>;
}

export const useDemoUser = () => useContext(DemoUserContext);

export const homeForRole = (role) => (role === 'donor' ? '/donor' : role === 'admin' ? '/admin' : '/receiver');
