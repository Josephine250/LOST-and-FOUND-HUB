import React, { useState, useEffect } from 'react';
import axios from 'axios';

function ItemList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'lost', 'found'
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    axios.get('http://127.0.0.1:8000/api/items/')
      .then(res => {
        setItems(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const formatDate = (dateString) => {
    const options = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const filteredItems = items.filter(item => {
    const matchesFilter = filter === 'all' || 
                         (filter === 'found' && item.is_found) || 
                         (filter === 'lost' && !item.is_found);
    const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase()) ||
                         item.location.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  if (loading) {
    return (
      <div className="big-cards-grid">
        {[1, 2, 3].map(i => (
          <div key={i} className="big-item-card skeleton-card">
            <div className="card-image-wrap skeleton-pulse" />
            <div className="card-content">
              <div className="skeleton-line skeleton-pulse" style={{ width: '30%' }} />
              <div className="skeleton-line skeleton-pulse" style={{ width: '80%', height: '24px' }} />
              <div className="skeleton-line skeleton-pulse" style={{ width: '60%' }} />
              <div className="skeleton-line skeleton-pulse" style={{ width: '100%', height: '60px' }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="feed-container">
      <div className="feed-controls">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input 
            type="text" 
            placeholder="Search items or locations..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
        </div>
        
        <div className="feed-filters">
          <button 
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All Items
          </button>
          <button 
            className={`filter-btn ${filter === 'lost' ? 'active' : ''}`}
            onClick={() => setFilter('lost')}
          >
            Lost
          </button>
          <button 
            className={`filter-btn ${filter === 'found' ? 'active' : ''}`}
            onClick={() => setFilter('found')}
          >
            Found
          </button>
        </div>
      </div>

      <div className="big-cards-grid">
        {filteredItems.length > 0 ? (
          filteredItems.map(item => (
            <div key={item.id} className={`big-item-card ${item.is_found ? 'found-style' : 'lost-style'}`}>
              <div className="card-badge">{item.is_found ? 'FOUND' : 'LOST'}</div>
              
              <div className="card-image-wrap">
                {item.image ? (
                  <img src={item.image} alt={item.title} className="card-img" />
                ) : (
                  <div className="file-upload-icon" style={{ marginTop: '60px', opacity: 0.2 }}>📷</div>
                )}
              </div>

              <div className="card-content">
                <div className="card-category">#{item.category}</div>
                <h3>{item.title}</h3>
                <p className="card-loc">📍 {item.location}</p>
                <p className="card-desc">{item.description}</p>
                
                <div className="card-footer">
                  <div className="card-meta">
                    <span className="card-date">{formatDate(item.created_at)}</span>
                    <span className="card-author">by @{item.reported_by || 'anonymous'}</span>
                  </div>
                  <button className="btn-claim" onClick={() => alert("Claiming feature coming soon!")}>
                    {item.is_found ? 'This is mine' : 'I found this'}
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="no-data">
            <div className="no-data-icon">🏜️</div>
            <p>No items found matching your criteria.</p>
            <button className="filter-btn" onClick={() => {setFilter('all'); setSearch('');}} style={{ marginTop: '20px' }}>
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default ItemList;