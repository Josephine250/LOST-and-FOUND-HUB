import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import API_BASE from '../api';

function Login({ setToken, setUsername }) {
  const navigate = useNavigate();
  const [mode, setMode]       = useState('login');   // 'login' | 'register'
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirm: '',
  });

  const update = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (mode === 'register') {
      if (!form.username || !form.password || !form.email) {
        setError("All fields are required for registration.");
        return;
      }
      if (form.password !== form.confirm) {
        setError("Passwords don't match. Please re-enter.");
        return;
      }
    } else {
      if (!form.username || !form.password) {
        setError("Username and password are required.");
        return;
      }
    }

    setLoading(true);
    try {
      const payload = {
        username: form.username,
        password: form.password,
        email:    mode === 'register' ? form.email : undefined,
        mode:     mode,
      };

      const res = await axios.post(`${API_BASE}/auth/`, payload);
      const { token, username, is_new_user } = res.data;

      const finalUsername = username || form.username;
      localStorage.setItem('token', token);
      localStorage.setItem('username', finalUsername);
      setToken(token);
      if (setUsername) setUsername(finalUsername);

      if (is_new_user) {
        setSuccess('Account created! Welcome to the community.');
      } else {
        setSuccess('Logged in successfully! Redirecting…');
      }

      setTimeout(() => {
        const redirectTo = localStorage.getItem('redirect_type');
        if (redirectTo) {
          localStorage.removeItem('redirect_type');
          navigate(`/report/${redirectTo}`);
        } else {
          navigate('/');
        }
      }, 1000);

    } catch (err) {
      const data = err.response?.data;
      const msg =
        (typeof data === 'object' && data?.error) ||
        (typeof data === 'string' && data) ||
        `Authentication failed (${err.response?.status ?? 'network error'}). Please try again.`;
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        {/* Logo */}
        <div className="auth-logo">
          <div className="auth-logo-icon">🔐</div>
          <h1 className="auth-title">
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="auth-subtitle">
            {mode === 'login'
              ? 'Sign in to report or claim items'
              : 'Join the community recovery network'}
          </p>
        </div>

        {/* Tab switcher */}
        <div className="auth-tabs" role="tablist">
          <button
            id="tab-login"
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => { setMode('login'); setError(''); setSuccess(''); }}
            role="tab"
            aria-selected={mode === 'login'}
          >
            Sign In
          </button>
          <button
            id="tab-register"
            className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => { setMode('register'); setError(''); setSuccess(''); }}
            role="tab"
            aria-selected={mode === 'register'}
          >
            Register
          </button>
        </div>

        {/* Messages */}
        {error   && <div className="auth-error"   role="alert">⚠ {error}</div>}
        {success && <div className="auth-success" role="status">✓ {success}</div>}

        {/* Form */}
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="field-group">
            <label className="field-label" htmlFor="auth-username">Username</label>
            <input
              id="auth-username"
              className="field-input"
              type="text"
              placeholder="e.g. josephine"
              value={form.username}
              onChange={update('username')}
              required
              autoComplete="username"
            />
          </div>

          {mode === 'register' && (
            <div className="field-group">
              <label className="field-label" htmlFor="auth-email">Email Address</label>
              <input
                id="auth-email"
                className="field-input"
                type="email"
                placeholder="name@example.com"
                value={form.email}
                onChange={update('email')}
                required
                autoComplete="email"
              />
            </div>
          )}

          <div className="field-group">
            <label className="field-label" htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              className="field-input"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={update('password')}
              required
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
          </div>

          {mode === 'register' && (
            <div className="field-group">
              <label className="field-label" htmlFor="auth-confirm">Confirm Password</label>
              <input
                id="auth-confirm"
                className="field-input"
                type="password"
                placeholder="••••••••"
                value={form.confirm}
                onChange={update('confirm')}
                required
                autoComplete="new-password"
              />
            </div>
          )}

          <button
            id="auth-submit"
            className="auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading
              ? <><span className="btn-spinner" /> Processing…</>
              : mode === 'login' ? 'Sign In' : 'Create Account'
            }
          </button>
        </form>

        <p className="auth-back-link" onClick={() => navigate('/')}>
          ← Back to Home
        </p>
      </div>
    </div>
  );
}

export default Login;
