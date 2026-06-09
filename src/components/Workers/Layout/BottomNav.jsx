import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiHome, FiTrendingUp, FiMinusCircle, FiPlusCircle, FiGrid } from 'react-icons/fi';

const BottomNav = () => {
  const { t } = useTranslation();

  return (
    <div className="bottom-nav">
      <NavLink to="/dashboard" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <FiHome className="nav-icon" />
        <span className="nav-label">{t('nav.dashboard')}</span>
      </NavLink>
      
      <NavLink to="/crops" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <FiTrendingUp className="nav-icon" />
        <span className="nav-label">{t('nav.crops')}</span>
      </NavLink>
      
      <NavLink to="/expenses" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <FiMinusCircle className="nav-icon" />
        <span className="nav-label">{t('nav.expenses')}</span>
      </NavLink>

      <NavLink to="/income" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <FiPlusCircle className="nav-icon" />
        <span className="nav-label">{t('nav.income')}</span>
      </NavLink>

      <NavLink to="/more" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <FiGrid className="nav-icon" />
        <span className="nav-label">{t('nav.more')}</span>
      </NavLink>
    </div>
  );
};

export default BottomNav;
