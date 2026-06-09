import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiPlus, FiEdit2, FiTrash2, FiCalendar, FiDollarSign, FiUser } from 'react-icons/fi';
import { format } from 'date-fns';
import IncomeForm from '../components/Income/IncomeForm';

const Income = () => {
  const { t } = useTranslation();

  const [incomes, setIncomes] = useState([]);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedCrop, setSelectedCrop] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIncome, setEditingIncome] = useState(null);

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

  const fetchIncomes = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/income', {
        params: {
          cropId: selectedCrop,
          startDate: startDate || undefined,
          endDate: endDate || undefined,
        },
      });
      if (res.data.success) {
        setIncomes(res.data.data);
      }
    } catch (error) {
      toast.error('Failed to load sales records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCrops();
  }, []);

  useEffect(() => {
    fetchIncomes();
  }, [selectedCrop, startDate, endDate]);

  const handleCreateOrUpdate = async (formData) => {
    try {
      if (editingIncome) {
        const res = await axios.put(`/income/${editingIncome._id}`, formData);
        if (res.data.success) {
          toast.success('Sale record updated successfully');
          fetchIncomes();
        }
      } else {
        const res = await axios.post('/income', formData);
        if (res.data.success) {
          toast.success('Sale record added successfully');
          fetchIncomes();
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
        const res = await axios.delete(`/income/${id}`);
        if (res.data.success) {
          toast.success('Sale record deleted successfully');
          fetchIncomes();
        }
      } catch (error) {
        toast.error('Failed to delete income record');
      }
    }
  };

  const openAddModal = () => {
    setEditingIncome(null);
    setIsModalOpen(true);
  };

  const openEditModal = (income) => {
    setEditingIncome(income);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setEditingIncome(null);
    setIsModalOpen(false);
  };

  const calculateTotalRevenue = () => {
    return incomes.reduce((sum, item) => sum + item.sellingPrice, 0);
  };

  return (
    <div className="income-page animate-fade-in">
      <div className="page-header">
        <h2>{t('income.title')}</h2>
      </div>

      {/* Revenue Card */}
      <div className="total-revenue-card card">
        <div className="summary-left">
          <span className="summary-lbl">{t('income.total_revenue')}</span>
          <h3 className="summary-val">₹{calculateTotalRevenue().toLocaleString()}</h3>
        </div>
        <div className="summary-right-icon">
          <FiDollarSign />
        </div>
      </div>

      {/* Filter Bar */}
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

      {/* Sales List */}
      {loading ? (
        <div className="list-loading">
          <div className="spinner"></div>
          <span>Loading sales logs...</span>
        </div>
      ) : incomes.length > 0 ? (
        <div className="income-list">
          {incomes.map((income) => {
            const saleDate = new Date(income.date);
            return (
              <div key={income._id} className="income-item-card card">
                <div className="inc-item-left">
                  <div className="inc-icon-wrap">
                    💰
                  </div>
                  <div className="inc-info">
                    <span className="inc-crop-title">
                      🌾 {income.crop?.name} ({income.crop?.type})
                    </span>
                    <span className="inc-quantity-text">
                      Quantity Sold: <strong>{income.quantitySold} {income.unit}</strong>
                    </span>
                    {income.buyerName && (
                      <span className="inc-buyer-name">
                        <FiUser style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                        {income.buyerName}
                      </span>
                    )}
                    {income.notes && <p className="inc-notes-text">{income.notes}</p>}
                    <span className="inc-date-meta">
                      <FiCalendar style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                      {format(saleDate, 'dd MMM yyyy')}
                    </span>
                  </div>
                </div>

                <div className="inc-item-right">
                  <span className="inc-price-val">₹{income.sellingPrice.toLocaleString()}</span>
                  <span className="inc-unit-price-val">₹{(income.pricePerUnit || 0).toFixed(2)} / unit</span>
                  <div className="inc-actions-row">
                    <button className="btn-icon-action edit-btn" onClick={() => openEditModal(income)} title={t('common.edit')}>
                      <FiEdit2 />
                    </button>
                    <button className="btn-icon-action delete-btn" onClick={() => handleDelete(income._id)} title={t('common.delete')}>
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
          <p>{t('income.no_income')}</p>
        </div>
      )}

      {/* FAB */}
      <button className="fab" onClick={openAddModal} title={t('income.add_income')}>
        <FiPlus />
      </button>

      {/* Form Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">
                {editingIncome ? t('income.edit_income') : t('income.add_income')}
              </h3>
              <button className="modal-close-btn" onClick={closeModal}>
                &times;
              </button>
            </div>
            <IncomeForm
              initialData={editingIncome}
              crops={crops}
              onSubmit={handleCreateOrUpdate}
              onClose={closeModal}
            />
          </div>
        </div>
      )}

      <style>{`
        .income-page {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .page-header h2 {
          font-size: 1.5rem;
          color: var(--primary-color);
          font-weight: 800;
        }

        .total-revenue-card {
          background: linear-gradient(135deg, #f2b759 0%, #d4952c 100%);
          color: var(--primary-color);
          border: none;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 24px !important;
        }

        .total-revenue-card .summary-lbl {
          color: rgba(10, 74, 60, 0.7);
        }

        .summary-lbl {
          font-size: 0.85rem;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .summary-val {
          font-size: 2rem;
          font-weight: 800;
          margin-top: 4px;
        }

        .summary-right-icon {
          font-size: 2.5rem;
          color: rgba(10, 74, 60, 0.15);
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

        .income-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .income-item-card {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px !important;
        }

        .inc-item-left {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          min-width: 0;
        }

        .inc-icon-wrap {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background-color: var(--secondary-light);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.35rem;
          flex-shrink: 0;
        }

        .inc-info {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .inc-crop-title {
          font-weight: 700;
          font-size: 0.95rem;
          color: var(--text-primary);
        }

        .inc-quantity-text {
          font-size: 0.85rem;
          color: var(--text-secondary);
          margin-top: 2px;
        }

        .inc-buyer-name {
          font-size: 0.8rem;
          color: var(--primary-color);
          font-weight: 600;
          margin-top: 4px;
        }

        .inc-notes-text {
          font-size: 0.85rem;
          color: var(--text-secondary);
          margin-top: 4px;
          word-wrap: break-word;
        }

        .inc-date-meta {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 6px;
        }

        .inc-item-right {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 6px;
          margin-left: 12px;
          flex-shrink: 0;
        }

        .inc-price-val {
          font-size: 1.15rem;
          font-weight: 800;
          color: var(--success-color);
        }

        .inc-unit-price-val {
          font-size: 0.75rem;
          color: var(--text-secondary);
        }

        .inc-actions-row {
          display: flex;
          gap: 8px;
          margin-top: 6px;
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

export default Income;
