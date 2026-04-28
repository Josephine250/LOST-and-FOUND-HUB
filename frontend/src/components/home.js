import React from 'react';
import { useNavigate } from 'react-router-dom';
import ItemList from './ItemList';

function Home({ token, setToken }) {
  const navigate = useNavigate();
  const username = localStorage.getItem('username');

  const handleSelection = (type) => {
    if (!token) {
      // Save where the user wanted to go so we can redirect after login
      localStorage.setItem('redirect_type', type);
      navigate('/login');
    } else {
      navigate(`/report/${type}`);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setToken(null);
    navigate('/');
  };

  return (
    <div className="home-wrapper">
      {/* ── NAV ── */}
      <nav className="home-nav">
        <div className="nav-brand" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
          <div className="nav-brand-dot" />
          Lost&amp;Found Portal
        </div>

        {token ? (
          <div className="nav-user-badge">
            <button className="btn-logout" onClick={() => navigate('/my-items')} style={{ marginRight: '10px', borderColor: 'var(--accent)' }}>
              My Reports
            </button>
            <div className="nav-avatar">{username ? username[0].toUpperCase() : '?'}</div>
            <span>{username}</span>
            <button className="btn-logout" onClick={handleLogout}>Logout</button>
          </div>
        ) : (
          <button className="btn-logout" onClick={() => navigate('/login')}>Sign In</button>
        )}
      </nav>

      {/* ── HERO ── */}
      <header className="home-hero">
        <div className="hero-eyebrow">
          <span>●</span> Community Recovery Network
        </div>

        <h1 className="home-title">
          <span className="title-lost">Lost</span>
          <span className="title-amp"> &amp; </span>
          <span className="title-found">Found</span>
        </h1>

        <p className="home-subtitle">
          Reuniting people with their belongings. Report a missing item or let the community know you've found something.
        </p>
      </header>

      {/* ── CARDS ── */}
      <div className="choice-container">
        {/* LOST CARD */}
        <div
          className="mega-card lost-card"
          id="card-lost"
          onClick={() => handleSelection('lost')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && handleSelection('lost')}
        >
          <div className="mega-icon-wrap">🔍</div>
          <h2>I Lost<br />Something</h2>
          <p>File a missing item report and let the community help you find it.</p>
          <button className="card-btn">
            Report Lost <span className="card-btn-arrow">→</span>
          </button>
        </div>

        {/* FOUND CARD */}
        <div
          className="mega-card found-card"
          id="card-found"
          onClick={() => handleSelection('found')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && handleSelection('found')}
        >
          <div className="mega-icon-wrap">🎁</div>
          <h2>I Found<br />Something</h2>
          <p>Help reunite an item with its owner by posting what you discovered.</p>
          <button className="card-btn">
            Report Found <span className="card-btn-arrow">→</span>
          </button>
        </div>
      </div>

      {/* ── STATS ── */}
      <div className="stats-bar">
        <div className="stat-item">
          <div className="stat-number">2,400+</div>
          <div className="stat-label">Items Reported</div>
        </div>
        <div className="stat-item">
          <div className="stat-number">1,800+</div>
          <div className="stat-label">Successfully Returned</div>
        </div>
        <div className="stat-item">
          <div className="stat-number">500+</div>
          <div className="stat-label">Active Users</div>
        </div>
      </div>

      {/* ── ITEM FEED ── */}
      <section className="feed-section">
        <div className="feed-header">
          <h2 className="feed-title">
            Recent Reports <span>Live Feed</span>
          </h2>
        </div>
        
        <ItemList />
      </section>

      <footer className="home-footer">
        © {new Date().getFullYear()} Community Lost &amp; Found Portal · All rights reserved
      </footer>
    </div>
  );
}

export default Home;