import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { 
  FiHome, 
  FiTrendingUp, 
  FiMinusCircle, 
  FiPlusCircle, 
  FiUsers, 
  FiFileText, 
  FiBarChart2, 
  FiSettings,
  FiDroplet,
  FiLogOut
} from 'react-icons/fi';
const Sidebar = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const logout = () => navigate('/login');

  return (
    <aside className="app-sidebar">
      <div className="sidebar-header">
        <span className="sidebar-logo">🌾</span>
        <span className="sidebar-title">Agri Tracker</span>
      </div>

      <nav className="sidebar-menu">
        <NavLink to="/dashboard" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <FiHome className="sidebar-icon" />
          <span>{t('nav.dashboard')}</span>
        </NavLink>

        <NavLink to="/crops" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <FiTrendingUp className="sidebar-icon" />
          <span>{t('nav.crops')}</span>
        </NavLink>

        <NavLink to="/expenses" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <FiMinusCircle className="sidebar-icon" />
          <span>{t('nav.expenses')}</span>
        </NavLink>

        <NavLink to="/income" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <FiPlusCircle className="sidebar-icon" />
          <span>{t('nav.income')}</span>
        </NavLink>

        <NavLink to="/workers" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <FiUsers className="sidebar-icon" />
          <span>{t('nav.workers')}</span>
        </NavLink>

        <NavLink to="/fertilizers" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <FiDroplet className="sidebar-icon" />
          <span>{t('nav.fertilizers')}</span>
        </NavLink>

        <NavLink to="/reports" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <FiFileText className="sidebar-icon" />
          <span>{t('nav.reports')}</span>
        </NavLink>

        <NavLink to="/analytics" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <FiBarChart2 className="sidebar-icon" />
          <span>{t('nav.analytics')}</span>
        </NavLink>

        <NavLink to="/settings" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <FiSettings className="sidebar-icon" />
          <span>{t('nav.settings')}</span>
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <button onClick={logout} className="sidebar-logout-btn">
          <FiLogOut className="sidebar-icon" />
          <span>{t('nav.logout')}</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
