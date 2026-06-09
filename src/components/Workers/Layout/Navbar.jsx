import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { FiLogOut, FiGlobe, FiUser } from 'react-icons/fi';

const Navbar = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user')) || null;
  const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    navigate('/login');
  };

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'ta' : 'en';
    i18n.changeLanguage(newLang);
    localStorage.setItem('agri_lang', newLang);
  };

  return (
    <nav className="app-navbar">
      <div className="navbar-left">
        <div className="brand-logo">🌾</div>
        <h1 className="navbar-title">Agri Expense</h1>
      </div>
      
      <div className="navbar-right">
        {user && (
          <div className="user-badge-nav">
            <FiUser className="user-icon" />
            <span className="user-name">{user.name.split(' ')[0]}</span>
          </div>
        )}

        <button className="lang-toggle-btn" onClick={toggleLanguage} title="Change Language / மொழி மாற்று">
          <FiGlobe className="globe-icon" />
          <span>{i18n.language === 'en' ? 'தமிழ்' : 'English'}</span>
        </button>

        {user && (
          <button className="logout-nav-btn" onClick={logout} title={t('nav.logout')}>
            <FiLogOut />
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
