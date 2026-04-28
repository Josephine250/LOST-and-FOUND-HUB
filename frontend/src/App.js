import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

import Home       from './components/home';
import Login      from './components/Login';
import ReportForm from './components/ReportForm';
import MyItems    from './components/MyItems';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));

  // Keep localStorage in sync
  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
      localStorage.removeItem('username');
    }
  }, [token]);

  return (
    <Router>
      <Routes>
        {/* Home: always public */}
        <Route path="/" element={<Home token={token} setToken={setToken} />} />

        {/* Auth: redirect home if already logged in */}
        <Route
          path="/login"
          element={token ? <Navigate to="/" /> : <Login setToken={setToken} />}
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