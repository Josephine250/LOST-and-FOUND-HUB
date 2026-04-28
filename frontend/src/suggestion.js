import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Suggestions({ itemId }) {
  const [matches, setMatches] = useState([]);

  useEffect(() => {
    const fetchMatches = async () => {
      const res = await axios.get(`http://127.0.0.1:8000/api/items/${itemId}/suggestions/`);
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