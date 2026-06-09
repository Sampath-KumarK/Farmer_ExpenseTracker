import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
// Recharts causes a runtime error in this environment. Charts are disabled.
import { FiTrendingUp, FiTrendingDown, FiDollarSign, FiActivity, FiMap } from 'react-icons/fi';
import { format } from 'date-fns';

const Dashboard = () => {
  const { t } = useTranslation();
  const user = JSON.parse(localStorage.getItem('agri_user')) || null;
  
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const res = await axios.get('/dashboard');
      if (res.data.success) {
        setStats(res.data.data);
      }
    } catch (error) {
      console.error('Failed to load dashboard statistics', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <span>Loading Farm Dashboard...</span>
      </div>
    );
  }

  // Calculate percentage of profit vs income
  const profitPercentage = stats?.totalIncome > 0 
    ? Math.round((stats.netProfitLoss / stats.totalIncome) * 100)
    : 0;

  // Chart data
  const monthlyData = stats?.monthlySummary || [];

  return (
    <div className="dashboard-container animate-fade-in">
      <div className="dashboard-header-title">
        <h2>{t('dashboard.title')}</h2>
        <p>{t('dashboard.welcome', { name: user?.name })}</p>
      </div>

      {/* Stats Cards Row */}
      <div className="stats-grid">
        <div className="stat-card card">
          <div className="stat-icon-wrapper exp-bg">
            <FiTrendingDown className="stat-icon exp-color" />
          </div>
          <div className="stat-details">
            <span className="stat-label">{t('dashboard.total_expenses')}</span>
            <h3 className="stat-value">₹{stats?.totalExpenses.toLocaleString()}</h3>
            <span className="stat-subtext">₹{stats?.totalLaborCost.toLocaleString()} wages included</span>
          </div>
        </div>

        <div className="stat-card card">
          <div className="stat-icon-wrapper inc-bg">
            <FiTrendingUp className="stat-icon inc-color" />
          </div>
          <div className="stat-details">
            <span className="stat-label">{t('dashboard.total_income')}</span>
            <h3 className="stat-value">₹{stats?.totalIncome.toLocaleString()}</h3>
            <span className="stat-subtext">From harvested crop sales</span>
          </div>
        </div>

        <div className="stat-card card">
          <div className={`stat-icon-wrapper ${stats?.netProfitLoss >= 0 ? 'profit-bg' : 'loss-bg'}`}>
            <FiDollarSign className={`stat-icon ${stats?.netProfitLoss >= 0 ? 'profit-color' : 'loss-color'}`} />
          </div>
          <div className="stat-details">
            <span className="stat-label">{t('dashboard.profit_loss')}</span>
            <h3 className={`stat-value ${stats?.netProfitLoss >= 0 ? 'profit-val' : 'loss-val'}`}>
              ₹{stats?.netProfitLoss.toLocaleString()}
            </h3>
            <span className="stat-subtext">
              {stats?.netProfitLoss >= 0 ? `+${profitPercentage}% Net profit` : `${profitPercentage}% Loss`}
            </span>
          </div>
        </div>

        <div className="stat-card card">
          <div className="stat-icon-wrapper crop-bg">
            <FiActivity className="stat-icon crop-color" />
          </div>
          <div className="stat-details">
            <span className="stat-label">{t('dashboard.active_crops')}</span>
            <h3 className="stat-value">{stats?.activeCropsCount}</h3>
            <span className="stat-subtext">Crops currently growing</span>
          </div>
        </div>

        <div className="stat-card card">
          <div className="stat-icon-wrapper area-bg">
            <FiMap className="stat-icon area-color" />
          </div>
          <div className="stat-details">
            <span className="stat-label">{t('dashboard.crop_area')}</span>
            <h3 className="stat-value">{stats?.totalCropArea}</h3>
            <span className="stat-subtext">Acres / Hectares planted</span>
          </div>
        </div>
      </div>

      {/* Chart Section (disabled due to recharts runtime issue) */}
      <div className="dashboard-charts-grid">
        <div className="chart-card card">
          <h3>{t('dashboard.monthly_summary')}</h3>
          <div className="chart-wrapper">
            <div className="chart-unavailable">Charts unavailable (recharts runtime error).</div>
          </div>
        </div>
      </div>

      {/* Recent Transactions List */}
      <div className="recent-transactions-card card">
        <h3>{t('dashboard.recent_transactions')}</h3>
        <div className="transactions-list">
          {stats?.recentTransactions && stats.recentTransactions.length > 0 ? (
            stats.recentTransactions.map((tx, idx) => {
              const txDate = new Date(tx.date);
              const isExpense = tx.type === 'Expense';
              return (
                <div key={idx} className="transaction-item">
                  <div className="tx-item-left">
                    <div className={`tx-icon-type ${isExpense ? 'tx-exp-ic' : 'tx-inc-ic'}`}>
                      {isExpense ? '↓' : '↑'}
                    </div>
                    <div className="tx-info">
                      <span className="tx-notes">{tx.notes || tx.category}</span>
                      <span className="tx-meta">
                        {isExpense ? t(`expenses.categories.${tx.category}`) || tx.category : t('nav.income')} • {format(txDate, 'dd MMM yyyy')}
                      </span>
                    </div>
                  </div>
                  <div className={`tx-item-right ${isExpense ? 'loss-val' : 'profit-val'}`}>
                    <strong>{isExpense ? '-' : '+'} ₹{tx.amount.toLocaleString()}</strong>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="no-tx-text">{t('dashboard.no_transactions')}</p>
          )}
        </div>
      </div>

      <style>{`
        .dashboard-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .dashboard-header-title h2 {
          font-size: 1.5rem;
          color: var(--primary-color);
          font-weight: 800;
        }

        .dashboard-header-title p {
          font-size: 0.9rem;
          color: var(--text-secondary);
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
        }

        .stat-card {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px;
        }

        .stat-icon-wrapper {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .stat-icon {
          font-size: 1.25rem;
        }

        .exp-bg { background-color: var(--error-light); }
        .exp-color { color: var(--error-color); }
        
        .inc-bg { background-color: var(--secondary-light); }
        .inc-color { color: #b27812; }

        .profit-bg { background-color: var(--success-light); }
        .profit-color { color: var(--success-color); }

        .loss-bg { background-color: var(--error-light); }
        .loss-color { color: var(--error-color); }

        .crop-bg { background-color: #e0f2f1; }
        .crop-color { color: #004d40; }

        .area-bg { background-color: #e8eaf6; }
        .area-color { color: #1a237e; }

        .stat-details {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .stat-label {
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .stat-value {
          font-size: 1.15rem;
          font-weight: 800;
          color: var(--text-primary);
          margin: 2px 0;
        }

        .stat-subtext {
          font-size: 0.7rem;
          color: var(--text-muted);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .profit-val { color: var(--success-color) !important; }
        .loss-val { color: var(--error-color) !important; }

        .dashboard-charts-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 20px;
        }

        .chart-card h3, .recent-transactions-card h3 {
          font-size: 1rem;
          font-weight: 700;
          color: var(--primary-color);
          margin-bottom: 16px;
        }

        .chart-wrapper {
          width: 100%;
        }

        .transactions-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .transaction-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px;
          border-radius: var(--radius-sm);
          background-color: var(--background-color);
          border: 1px solid var(--border-color);
        }

        .tx-item-left {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }

        .tx-icon-type {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 1.1rem;
          flex-shrink: 0;
        }

        .tx-exp-ic { background-color: var(--error-light); color: var(--error-color); }
        .tx-inc-ic { background-color: var(--success-light); color: var(--success-color); }

        .tx-info {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .tx-notes {
          font-weight: 700;
          font-size: 0.875rem;
          color: var(--text-primary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .tx-meta {
          font-size: 0.75rem;
          color: var(--text-secondary);
        }

        .no-tx-text {
          font-size: 0.875rem;
          color: var(--text-secondary);
          text-align: center;
          padding: 24px;
        }

        .dashboard-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 60vh;
          gap: 12px;
          color: var(--primary-color);
          font-weight: 600;
        }

        .spinner {
          border: 4px solid var(--border-color);
          border-top: 4px solid var(--primary-color);
          border-radius: 50%;
          width: 36px;
          height: 36px;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        /* Large Screen Layout adjustments */
        @media (min-width: 768px) {
          .stats-grid {
            grid-template-columns: repeat(5, 1fr);
          }
          
          .stat-value {
            font-size: 1.35rem;
          }

          .dashboard-charts-grid {
            grid-template-columns: 1fr;
          }
          
          .dashboard-header-title h2 {
            font-size: 1.75rem;
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
