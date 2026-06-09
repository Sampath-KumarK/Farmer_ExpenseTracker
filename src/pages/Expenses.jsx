import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiPlus, FiSearch, FiEdit2, FiTrash2, FiCalendar, FiFilter, FiTag, FiDollarSign } from 'react-icons/fi';
import { format } from 'date-fns';
import ExpenseForm from '../components/Expenses/ExpenseForm';

const CATEGORY_ICONS = {
  Seeds: '🌱',
  Fertilizer: '🧪',
  Pesticide: '🪰',
  Irrigation: '💧',
  Fuel: '⛽',
  Equipment: '🚜',
  Transport: '🚚',
  Miscellaneous: '📦',
};

const Expenses = () => {
  const { t } = useTranslation();

  const [expenses, setExpenses] = useState([]);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter states
  const [selectedCrop, setSelectedCrop] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);

  const fetchCrops = async () => {
    try {
      const res = await axios.get('/crops');
      if (res.data.success) {
        setCrops(res.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch crops list', error);
    }
  };

  const fetchExpenses = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/expenses', {
        params: {
          cropId: selectedCrop,
          category: selectedCategory,
          startDate: startDate || undefined,
          endDate: endDate || undefined,
        },
      });
      if (res.data.success) {
        setExpenses(res.data.data);
      }
    } catch (error) {
      toast.error('Failed to fetch expenses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCrops();
  }, []);

  useEffect(() => {
    fetchExpenses();
  }, [selectedCrop, selectedCategory, startDate, endDate]);

  const handleCreateOrUpdate = async (formData) => {
    try {
      if (editingExpense) {
        const res = await axios.put(`/expenses/${editingExpense._id}`, formData);
        if (res.data.success) {
          toast.success('Expense updated successfully');
          fetchExpenses();
        }
      } else {
        const res = await axios.post('/expenses', formData);
        if (res.data.success) {
          toast.success('Expense added successfully');
          fetchExpenses();
        }
      }
      closeModal();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm(t('common.confirm_delete'))) {
      try {
        const res = await axios.delete(`/expenses/${id}`);
        if (res.data.success) {
          toast.success('Expense deleted successfully');
          fetchExpenses();
        }
      } catch (error) {
        toast.error('Failed to delete expense');
      }
    }
  };

  const openAddModal = () => {
    setEditingExpense(null);
    setIsModalOpen(true);
  };

  const openEditModal = (expense) => {
    setEditingExpense(expense);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setEditingExpense(null);
    setIsModalOpen(false);
  };

  const calculateTotalExpenses = () => {
    return expenses.reduce((sum, item) => sum + item.amount, 0);
  };

  return (
    <div className="expenses-page animate-fade-in">
      <div className="page-header">
        <h2>{t('expenses.title')}</h2>
      </div>

      {/* Expenses Summary Card */}
      <div className="total-expense-card card">
        <div className="summary-left">
          <span className="summary-lbl">{t('common.total')} {t('nav.expenses')}</span>
          <h3 className="summary-val">₹{calculateTotalExpenses().toLocaleString()}</h3>
        </div>
        <div className="summary-right-icon">
          <FiDollarSign />
        </div>
      </div>

      {/* Filter Options */}
      <div className="filters-container card">
        <div className="filter-select-wrapper">
          <label className="form-label select-lbl">{t('expenses.filter_crop')}</label>
          <select
            className="form-control filter-select"
            value={selectedCrop}
            onChange={(e) => setSelectedCrop(e.target.value)}
          >
            <option value="All">All Crops</option>
            {crops.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-select-wrapper">
          <label className="form-label select-lbl">{t('expenses.filter_category')}</label>
          <select
            className="form-control filter-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            {Object.keys(CATEGORY_ICONS).map((cat) => (
              <option key={cat} value={cat}>
                {t(`expenses.categories.${cat}`)}
              </option>
            ))}
          </select>
        </div>

        <div className="form-row dates-filter-row" style={{ display: 'flex', gap: '12px', width: '100%' }}>
          <div className="filter-select-wrapper" style={{ flex: 1 }}>
            <label className="form-label select-lbl">Start Date</label>
            <input
              type="date"
              className="form-control filter-select"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div className="filter-select-wrapper" style={{ flex: 1 }}>
            <label className="form-label select-lbl">End Date</label>
            <input
              type="date"
              className="form-control filter-select"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Expenses List */}
      {loading ? (
        <div className="list-loading">
          <div className="spinner"></div>
          <span>Loading Expenses...</span>
        </div>
      ) : expenses.length > 0 ? (
        <div className="expenses-list">
          {expenses.map((expense) => {
            const expDate = new Date(expense.date);
            return (
              <div key={expense._id} className="expense-item-card card">
                <div className="exp-item-left">
                  <div className="exp-cat-icon">
                    {CATEGORY_ICONS[expense.category] || '📦'}
                  </div>
                  <div className="exp-info">
                    <div className="exp-notes-row">
                      <span className="exp-category-name">
                        {t(`expenses.categories.${expense.category}`)}
                      </span>
                      {expense.crop && (
                        <span className="exp-linked-crop">
                          🌾 {expense.crop.name}
                        </span>
                      )}
                    </div>
                    {expense.notes && <p className="exp-notes-text">{expense.notes}</p>}
                    <span className="exp-date-meta">
                      <FiCalendar style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                      {format(expDate, 'dd MMM yyyy')}
                    </span>
                  </div>
                </div>

                <div className="exp-item-right">
                  <span className="exp-amount-val">₹{expense.amount.toLocaleString()}</span>
                  <div className="exp-item-actions">
                    <button className="btn-icon-action edit-btn" onClick={() => openEditModal(expense)} title={t('common.edit')}>
                      <FiEdit2 />
                    </button>
                    <button className="btn-icon-action delete-btn" onClick={() => handleDelete(expense._id)} title={t('common.delete')}>
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty-statecard card">
          <p>{t('expenses.no_expenses')}</p>
        </div>
      )}

      {/* FAB */}
      <button className="fab" onClick={openAddModal} title={t('expenses.add_expense')}>
        <FiPlus />
      </button>

      {/* Form Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">
                {editingExpense ? t('expenses.edit_expense') : t('expenses.add_expense')}
              </h3>
              <button className="modal-close-btn" onClick={closeModal}>
                &times;
              </button>
            </div>
            <ExpenseForm
              initialData={editingExpense}
              crops={crops}
              onSubmit={handleCreateOrUpdate}
              onClose={closeModal}
            />
          </div>
        </div>
      )}

      <style>{`
        .expenses-page {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .page-header h2 {
          font-size: 1.5rem;
          color: var(--primary-color);
          font-weight: 800;
        }

        .total-expense-card {
          background: linear-gradient(135deg, var(--primary-color) 0%, #062b23 100%);
          color: white;
          border: none;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 24px !important;
        }

        .summary-lbl {
          font-size: 0.85rem;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: rgba(255, 255, 255, 0.7);
        }

        .summary-val {
          font-size: 2rem;
          font-weight: 800;
          margin-top: 4px;
        }

        .summary-right-icon {
          font-size: 2.5rem;
          color: rgba(255, 255, 255, 0.15);
        }

        .filters-container {
          display: flex;
          flex-direction: column;
          gap: 16px;
          padding: 16px !important;
        }

        .filter-select-wrapper {
          display: flex;
          flex-direction: column;
          gap: 4px;
          width: 100%;
        }

        .select-lbl {
          margin-bottom: 0px !important;
          font-size: 0.75rem !important;
        }

        .filter-select {
          padding: 10px 12px !important;
        }

        .expenses-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .expense-item-card {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px !important;
        }

        .exp-item-left {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          min-width: 0;
        }

        .exp-cat-icon {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background-color: var(--primary-light);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.35rem;
          flex-shrink: 0;
        }

        .exp-info {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .exp-notes-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
        }

        .exp-category-name {
          font-weight: 700;
          font-size: 0.95rem;
          color: var(--text-primary);
        }

        .exp-linked-crop {
          font-size: 0.75rem;
          background-color: #e0f2f1;
          color: #004d40;
          padding: 2px 8px;
          border-radius: 4px;
          font-weight: 600;
        }

        .exp-notes-text {
          font-size: 0.85rem;
          color: var(--text-secondary);
          margin-top: 4px;
          word-wrap: break-word;
        }

        .exp-date-meta {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 6px;
        }

        .exp-item-right {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 12px;
          margin-left: 12px;
          flex-shrink: 0;
        }

        .exp-amount-val {
          font-size: 1.15rem;
          font-weight: 800;
          color: var(--text-primary);
        }

        .exp-item-actions {
          display: flex;
          gap: 8px;
        }

        .empty-statecard {
          text-align: center;
          padding: 40px !important;
          color: var(--text-secondary);
          font-size: 0.95rem;
        }

        .list-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 40vh;
          gap: 12px;
          color: var(--primary-color);
          font-weight: 600;
        }

        @media (min-width: 768px) {
          .filters-container {
            flex-direction: row;
            flex-wrap: wrap;
            align-items: flex-end;
          }
          
          .filter-select-wrapper {
            width: calc(50% - 8px);
          }
          
          .dates-filter-row {
            width: 100% !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Expenses;
