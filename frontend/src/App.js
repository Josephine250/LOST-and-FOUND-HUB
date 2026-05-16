import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

import Home       from './components/home';
import Login      from './components/Login';
import ReportForm from './components/ReportForm';
import MyItems    from './components/MyItems';

function App() {
  // Read token from localStorage on every render init so a page refresh
  // correctly restores the session (or correctly shows as logged-out).
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [username, setUsername] = useState(() => localStorage.getItem('username'));

  // Keep localStorage in sync whenever state changes
  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      localStorage.setItem('username', username);
    } else {
      localStorage.removeItem('token');
      localStorage.removeItem('username');
    }
  }, [token, username]);

  return (
    <Router>
      <Routes>
        {/* Home: always public */}
        <Route path="/" element={<Home token={token} setToken={setToken} username={username} setUsername={setUsername} />} />

        {/* Auth: redirect home if already logged in */}
        <Route
          path="/login"
          element={token ? <Navigate to="/" /> : <Login setToken={setToken} setUsername={setUsername} />}
        />

        {/* Protected: requires auth */}
        <Route
          path="/report/:type"
          element={token ? <ReportForm /> : <Navigate to="/login" />}
        />

        <Route
          path="/my-items"
          element={token ? <MyItems /> : <Navigate to="/login" />}
        />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;