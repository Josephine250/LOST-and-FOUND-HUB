import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function MyItems() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('token');
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchMyItems = async () => {
      try {
        const res = await axios.get('http://127.0.0.1:8000/api/items/', {
          headers: { Authorization: `Token ${token}` }
        });
        // Filter items where user matches (backend might already do this if we had a /my-items/ endpoint, 
        // but for now we filter locally or the backend returns all. 
        // Actually, the backend ItemListCreateView returns Item.objects.all().
        // I should probably add a /my-items/ endpoint or filter here.)
        const username = localStorage.getItem('username');
        setItems(res.data.filter(item => item.reported_by === username));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchMyItems();
  }, [token, navigate]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this report?")) return;

    try {
      await axios.delete(`http://127.0.0.1:8000/api/items/${id}/recovered/`, {
        headers: { Authorization: `Token ${token}` }
      });
      setItems(items.filter(item => item.id !== id));
      alert("Item marked as recovered and removed.");
    } catch (err) {
      alert("Error deleting item.");
    }
  };

  if (loading) return <div className="loading-spinner" style={{ marginTop: '100px' }} />;

  return (
    <div className="report-wrapper">
      <div className="feed-section" style={{ marginTop: '0' }}>
        <div className="feed-header">
          <h2 className="feed-title">My Reported Items</h2>
          <button className="btn-back" onClick={() => navigate('/')} style={{ marginBottom: '0' }}>
            ← Back to Home
          </button>
        </div>

        <div className="big-cards-grid">
          {items.length > 0 ? (
            items.map(item => (
              <div key={item.id} className={`big-item-card ${item.is_found ? 'found-style' : 'lost-style'}`}>
                <div className="card-badge">{item.is_found ? 'FOUND' : 'LOST'}</div>
                <div className="card-content">
                  <div className="card-category">#{item.category}</div>
                  <h3>{item.title}</h3>
                  <p className="card-loc">📍 {item.location}</p>
                  
                  <div className="card-footer">
                    <button className="btn-logout" onClick={() => handleDelete(item.id)} style={{ borderColor: 'var(--lost-primary)', color: 'var(--lost-secondary)' }}>
                      Mark Recovered / Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="no-data">
              <p>You haven't reported any items yet.</p>
              <button className="card-btn" onClick={() => navigate('/')} style={{ marginTop: '20px' }}>
                Go Report Something
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MyItems;
