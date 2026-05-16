import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_BASE from './api';

function Suggestions({ itemId }) {
  const [matches, setMatches] = useState([]);

  useEffect(() => {
    const fetchMatches = async () => {
      const res = await axios.get(`${API_BASE}/suggestions.php?id=${itemId}`);
      setMatches(res.data);
    };
    if (itemId) fetchMatches();
  }, [itemId]);

  if (matches.length === 0) return null;

  return (
    <div className="suggestions-box">
      <h3>💡 Potential Matches Found!</h3>
      {matches.map(match => (
        <div key={match.id} className="match-card">
          <p>{match.title} - Found at {match.location}</p>
          <button onClick={() => alert("Redirecting to Claim Form...")}>
            This is mine!
          </button>
        </div>
      ))}
    </div>
  );
}