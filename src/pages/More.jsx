import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  FiUsers, 
  FiDroplet, 
  FiFileText, 
  FiBarChart2, 
  FiSettings, 
  FiLogOut,
  FiChevronRight
} from 'react-icons/fi';

const More = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const logout = () => navigate('/login');
  const user = JSON.parse(localStorage.getItem('user')) || { name: 'Farmer', farmDetails: {} };

  const menuItems = [
    {
      label: t('nav.workers'),
      icon: <FiUsers className="more-menu-icon workers-c" />,
      path: '/workers',
    },
    {
      label: t('nav.fertilizers'),
      icon: <FiDroplet className="more-menu-icon fertilizers-c" />,
      path: '/fertilizers',
    },
    {
      label: t('nav.reports'),
      icon: <FiFileText className="more-menu-icon reports-c" />,
      path: '/reports',
    },
    {
      label: t('nav.analytics'),
      icon: <FiBarChart2 className="more-menu-icon analytics-c" />,
      path: '/analytics',
    },
    {
      label: t('nav.settings'),
      icon: <FiSettings className="more-menu-icon settings-c" />,
      path: '/settings',
    },
  ];

  return (
    <div className="more-page animate-fade-in">
      <div className="profile-summary-card card">
        <div className="profile-summary-avatar">
          {user?.name ? user.name.charAt(0).toUpperCase() : 'F'}
        </div>
        <div className="profile-summary-details">
          <h3>{user?.name}</h3>
          <p>{user?.farmDetails?.farmName || 'My Farm'}</p>
          <span className="profile-summary-badge">{user?.farmDetails?.location || 'Tamil Nadu'}</span>
        </div>
      </div>

      <div className="more-menu-list card">
        {menuItems.map((item, index) => (
          <div 
            key={index} 
            className="more-menu-item" 
            onClick={() => navigate(item.path)}
          >
            <div className="more-menu-item-left">
              {item.icon}
              <span className="more-menu-label">{item.label}</span>
            </div>
            <FiChevronRight className="more-menu-arrow" />
          </div>
        ))}

        <div className="more-menu-item logout-item" onClick={logout}>
          <div className="more-menu-item-left">
            <FiLogOut className="more-menu-icon logout-c" />
            <span className="more-menu-label logout-lbl">{t('nav.logout')}</span>
          </div>
          <FiChevronRight className="more-menu-arrow" />
        </div>
      </div>

      <style>{`
        .more-page {
          max-width: 500px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .profile-summary-card {
          display: flex;
          align-items: center;
          gap: 20px;
          background: linear-gradient(135deg, var(--primary-color) 0%, #062b23 100%);
          color: white;
          border: none;
        }

        .profile-summary-avatar {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          background-color: var(--secondary-color);
          color: var(--primary-color);
          font-size: 1.75rem;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 10px rgba(0,0,0,0.15);
        }

        .profile-summary-details h3 {
          font-size: 1.2rem;
          font-weight: 700;
        }

        .profile-summary-details p {
          font-size: 0.9rem;
          color: rgba(255, 255, 255, 0.8);
          margin-bottom: 6px;
        }

        .profile-summary-badge {
          display: inline-block;
          font-size: 0.75rem;
          background-color: rgba(255, 255, 255, 0.15);
          padding: 3px 8px;
          border-radius: 4px;
          font-weight: 600;
        }

        .more-menu-list {
          padding: 8px 0 !important;
          display: flex;
          flex-direction: column;
        }

        .more-menu-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 20px;
          cursor: pointer;
          border-bottom: 1.5px solid var(--border-color);
          transition: background 0.2s;
        }

        .more-menu-item:last-child {
          border-bottom: none;
        }

        .more-menu-item:active {
          background-color: var(--primary-light);
        }

        .more-menu-item-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .more-menu-icon {
          font-size: 1.35rem;
          padding: 8px;
          border-radius: 10px;
          box-sizing: content-box;
        }

        .workers-c { background-color: #e3f2fd; color: #1e88e5; }
        .fertilizers-c { background-color: #e8f5e9; color: #43a047; }
        .reports-c { background-color: #f3e5f5; color: #8e24aa; }
        .analytics-c { background-color: #fff3e0; color: #fb8c00; }
        .settings-c { background-color: #eceff1; color: #546e7a; }
        .logout-c { background-color: #ffebee; color: #e53935; }

        .more-menu-label {
          font-weight: 600;
          font-size: 1rem;
          color: var(--text-primary);
        }

        .more-menu-arrow {
          color: var(--text-muted);
          font-size: 1.1rem;
        }

        .logout-item {
          border-top: 2px solid var(--border-color);
        }
        
        .logout-lbl {
          color: var(--error-color);
        }
      `}</style>
    </div>
  );
};

export default More;
