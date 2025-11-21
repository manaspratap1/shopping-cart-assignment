import React, { useState } from 'react';
import { login, signup } from '../api';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [creating, setCreating] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    const res = await login(username, password);
    if (res && res.token) {
      onLogin(res.token, res.user_id);
    } else {
      window.alert(res?.error || 'Login failed');
    }
  }

  async function handleSignup(e) {
    e.preventDefault();
    if (!username || !password) { window.alert('enter username & password'); return; }
    const res = await signup(username, password);
    if (res && res.id) {
      window.alert('User created. Now login.');
      setCreating(false);
    } else {
      window.alert(res?.error || 'Signup failed');
    }
  }

  return (
    <div className="app-shell">
      <div className="panel login-wrap">
        <h3 className="center">Welcome</h3>

        <form onSubmit={creating ? handleSignup : handleLogin}>
          <div className="form-row">
            <input className="input" placeholder="username" value={username} onChange={e=>setUsername(e.target.value)} />
          </div>

          <div className="form-row">
            <input className="input" type="password" placeholder="password" value={password} onChange={e=>setPassword(e.target.value)} />
          </div>

          <div style={{display:'flex', gap:8}}>
            <button type="submit" className="primary">{creating ? 'Create account' : 'Login'}</button>
            <button type="button" onClick={()=>setCreating(!creating)}>{creating ? 'Back to login' : 'Create account'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
