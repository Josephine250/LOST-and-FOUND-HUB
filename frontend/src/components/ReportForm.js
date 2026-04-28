import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const CATEGORIES = [
  { value: 'electronics', label: '💻 Electronics' },
  { value: 'documents',   label: '📄 Documents'   },
  { value: 'pets',        label: '🐾 Pets'         },
  { value: 'keys',        label: '🔑 Keys'         },
  { value: 'clothing',    label: '👕 Clothing'     },
  { value: 'others',      label: '📦 Others'       },
];

function ReportForm() {
  const { type }    = useParams();   // 'lost' | 'found'
  const navigate    = useNavigate();
  const token       = localStorage.getItem('token');
  const isLost      = type === 'lost';

  const [submitting, setSubmitting] = useState(false);
  const [submitted,  setSubmitted]  = useState(false);
  const [error,      setError]      = useState('');
  const [imageName,  setImageName]  = useState('');

  const [form, setForm] = useState({
    title:       '',
    category:    'others',
    description: '',
    location:    '',
  });
  const [image, setImage] = useState(null);

  const update = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setImageName(file.name);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      navigate('/login');
      return;
    }

    setSubmitting(true);
    setError('');

    const data = new FormData();
    data.append('title',       form.title);
    data.append('category',    form.category);
    data.append('description', form.description);
    data.append('location',    form.location);
    data.append('is_found',    !isLost);            // True = found, False = lost
    if (image) data.append('image', image);

    try {
      await axios.post('http://127.0.0.1:8000/api/items/', data, {
        headers: {
          'Content-Type':  'multipart/form-data',
          'Authorization': `Token ${token}`,
        },
      });
      setSubmitted(true);
    } catch (err) {
      const msg = err.response?.data
        ? JSON.stringify(err.response.data)
        : err.message;
      setError(`Could not submit report: ${msg}`);
    } finally {
      setSubmitting(false);
    }
  };

  /* ─── SUCCESS STATE ─── */
  if (submitted) {
    return (
      <div className="report-wrapper">
        <div className="report-card">
          <div className="success-card">
            <div className="success-icon">{isLost ? '🔍' : '🎁'}</div>
            <h2 className="success-title">Report Submitted!</h2>
            <p className="success-desc">
              Your {type} item report has been saved to the database.<br />
              Our community will help {isLost ? 'find it' : 'return it to its owner'}.
            </p>
            <button className="btn-home" onClick={() => navigate('/')}>
              ← Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ─── FORM STATE ─── */
  return (
    <div className="report-wrapper">
      <div className="report-card">
        {/* Back */}
        <button className="btn-back" onClick={() => navigate('/')}>
          ← Back to Home
        </button>

        {/* Header */}
        <div className="report-header">
          <div className={`report-type-badge ${isLost ? 'badge-lost' : 'badge-found'}`}>
            {isLost ? '🔍 Lost Item Report' : '🎁 Found Item Report'}
          </div>
          <h1 className="report-title">
            {isLost ? 'Report a Lost Item' : 'Report a Found Item'}
          </h1>
          <p className="report-subtitle">
            Please provide as much detail as possible to help with matching.
          </p>
        </div>

        {/* Error */}
        {error && <div className="auth-error" style={{ marginBottom: '20px' }}>⚠ {error}</div>}

        {/* Form */}
        <form className="report-form" onSubmit={handleSubmit} encType="multipart/form-data">
          {/* Title & Category */}
          <div className="form-row">
            <div className="form-field">
              <label className="form-label" htmlFor="report-title">
                Item Name *
              </label>
              <input
                id="report-title"
                className="form-input"
                type="text"
                placeholder={isLost ? 'e.g. Blue Dell Laptop' : 'e.g. Black Wallet'}
                value={form.title}
                onChange={update('title')}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="report-category">Category *</label>
              <select
                id="report-category"
                className="form-select"
                value={form.category}
                onChange={update('category')}
                required
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Location */}
          <div className="form-field">
            <label className="form-label" htmlFor="report-location">
              {isLost ? 'Where did you lose it? *' : 'Where did you find it? *'}
            </label>
            <input
              id="report-location"
              className="form-input"
              type="text"
              placeholder="e.g. Near the main cafeteria, Block A"
              value={form.location}
              onChange={update('location')}
              required
            />
          </div>

          {/* Description */}
          <div className="form-field">
            <label className="form-label" htmlFor="report-description">
              Description *
            </label>
            <textarea
              id="report-description"
              className="form-textarea"
              placeholder="Include specific marks, colors, unique features, serial numbers…"
              value={form.description}
              onChange={update('description')}
              required
            />
          </div>

          {/* Image Upload */}
          <div className="form-field">
            <label className="form-label">Photo (Optional)</label>
            <div className="file-upload-area">
              <div className="file-upload-icon">📷</div>
              <p className="file-upload-text">Click or drag &amp; drop an image here</p>
              <p className="file-upload-hint">PNG, JPG, WEBP – max 10 MB</p>
              {imageName && <p className="file-upload-name">✓ {imageName}</p>}
              <input
                id="report-image"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
              />
            </div>
          </div>

          {/* Submit */}
          <button
            id="report-submit"
            className={`report-submit ${isLost ? 'submit-lost' : 'submit-found'}`}
            type="submit"
            disabled={submitting}
          >
            {submitting
              ? <><span className="btn-spinner" /> Saving to database…</>
              : `Submit ${type.toUpperCase()} Report`
            }
          </button>
        </form>
      </div>
    </div>
  );
}

export default ReportForm;