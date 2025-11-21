import React, { useState, useEffect } from 'react';
import Login from './pages/Login';
import ItemsList from './pages/ItemsList';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [userId, setUserId] = useState(localStorage.getItem('user_id') || null);

  useEffect(() => {
    if (token) localStorage.setItem('token', token); else localStorage.removeItem('token');
    if (userId) localStorage.setItem('user_id', userId); else localStorage.removeItem('user_id');
  }, [token, userId]);

  if (!token) {
    return <Login onLogin={(t, uid) => { setToken(t); setUserId(uid); }} />;
  }
  return <ItemsList token={token} userId={userId} onLogout={() => { setToken(null); setUserId(null); }} />;
}
