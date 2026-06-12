import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login } = useAuth();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('error') === 'not-registered') {
      toast.error('Email not registered. Please sign up first.');
    }
  }, [location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      toast.success('Logged in successfully!');
      navigate('/dashboard');
    } else {
      toast.error(result.message);
    }
  };

  return (
    <div className="auth-wrapper animate-fade-in">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">🌾</div>
          <h2 className="auth-title">Agri Expense</h2>
          <p className="auth-subtitle">Tamil Nadu Farming Tracker</p>
        </div>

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

          <div className="form-group">
            <label className="form-label">{t('auth.password')}</label>
            <input
              type="password"
              className="form-control"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <Link to="/forgot-password" className="forgot-password-link">
            {t('auth.forgot_password')}
          </Link>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? t('auth.checking_auth') : t('auth.login')}
          </button>
        </form>

        <div className="or-divider">
          <span>OR</span>
        </div>

        <button
          type="button"
          className="btn btn-google"
          onClick={() => {
            window.location.href = `${
              import.meta.env.VITE_API_URL
            }/auth/google`;
          }}
        >
          <img
            src="https://img.icons8.com/color/16/000000/google-logo.png"
            alt="Google"
          />
          {t('auth.google_signin')}
        </button>

        <div className="auth-footer">
          <p>
            {t('auth.no_account')}{' '}
            <Link to="/register" className="auth-link">
              {t('auth.register_now')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
