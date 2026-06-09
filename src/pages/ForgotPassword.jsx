import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { toast } from 'react-toastify';

const ForgotPassword = () => {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      toast.error('Email is required');
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post('/auth/forgot-password', { email });
      if (res.data.success) {
        setSubmitted(true);
        toast.success('Reset link generated!');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error requesting reset');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper animate-fade-in">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">🔑</div>
          <h2 className="auth-title">{t('auth.forgot_password_title')}</h2>
          <p className="auth-subtitle">Enter email to reset password</p>
        </div>

        {!submitted ? (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">{t('auth.email')}</label>
              <input
                type="email"
                className="form-control"
                placeholder="farmer@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Sending...' : t('auth.send_reset_link')}
            </button>
          </form>
        ) : (
          <div style={{ textAlign: 'center', margin: '20px 0' }}>
            <div style={{
              backgroundColor: '#e8f5e9',
              color: '#2e7d32',
              padding: '16px',
              borderRadius: '8px',
              fontSize: '0.9rem',
              lineHeight: '1.4',
              marginBottom: '20px'
            }}>
              <strong>Simulation Alert!</strong><br />
              A simulation reset link has been logged in the backend server console. Please copy and paste it into the browser to reset.
            </div>
          </div>
        )}

        <div className="auth-footer">
          <Link to="/login" className="auth-link">
            {t('auth.back_to_login')}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
