import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiPlus, FiSearch, FiEdit2, FiTrash2, FiCalendar, FiDroplet, FiInfo } from 'react-icons/fi';
import { format } from 'date-fns';
import FertilizerForm from '../components/Fertilizers/FertilizerForm';

const Fertilizers = () => {
  const { t } = useTranslation();

  const [fertilizers, setFertilizers] = useState([]);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedCrop, setSelectedCrop] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);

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

  const fetchFertilizers = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/fertilizers', {
        params: {
          cropId: selectedCrop,
          startDate: startDate || undefined,
          endDate: endDate || undefined,
        },
      });
      if (res.data.success) {
        setFertilizers(res.data.data);
      }
    } catch (error) {
      toast.error('Failed to fetch fertilizer records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCrops();
  }, []);

  useEffect(() => {
    fetchFertilizers();
  }, [selectedCrop, startDate, endDate]);

  const handleCreateOrUpdate = async (formData) => {
    try {
      if (editingRecord) {
        const res = await axios.put(`/fertilizers/${editingRecord._id}`, formData);
        if (res.data.success) {
          toast.success('Fertilizer usage updated successfully');
          fetchFertilizers();
        }
      } else {
        const res = await axios.post('/fertilizers', formData);
        if (res.data.success) {
          toast.success('Fertilizer usage added successfully');
          fetchFertilizers();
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
        const res = await axios.delete(`/fertilizers/${id}`);
        if (res.data.success) {
          toast.success('Record deleted, linked expense updated.');
          fetchFertilizers();
        }
      } catch (error) {
        toast.error('Failed to delete fertilizer record');
      }
    }
  };

  const openAddModal = () => {
    setEditingRecord(null);
    setIsModalOpen(true);
  };

  const openEditModal = (record) => {
    setEditingRecord(record);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setEditingRecord(null);
    setIsModalOpen(false);
  };

  const calculateTotalCost = () => {
    return fertilizers.reduce((sum, item) => sum + item.price, 0);
  };

  return (
    <div className="fertilizer-page animate-fade-in">
      <div className="page-header">
        <h2>{t('fertilizer.title')}</h2>
      </div>

      {/* Sync Banner Notification */}
      <div className="sync-banner card">
        <FiInfo className="banner-icon" />
        <p className="banner-text">
          <strong>Automatic Sync:</strong> Every fertilizer log added here is automatically recorded in your 
          <strong> Expenses Tracker</strong> under category 'Fertilizer' to keep totals accurate!
        </p>
      </div>

      {/* Summary Card */}
      <div className="total-cost-card card">
        <div className="summary-left">
          <span className="summary-lbl">{t('fertilizer.total_cost')}</span>
          <h3 className="summary-val">₹{calculateTotalCost().toLocaleString()}</h3>
        </div>
        <div className="summary-right-icon">
          <FiDroplet />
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

      {/* Usage History List */}
      <h3>{t('fertilizer.history')}</h3>

      {loading ? (
        <div className="list-loading">
          <div className="spinner"></div>
          <span>Loading usage logs...</span>
        </div>
      ) : fertilizers.length > 0 ? (
        <div className="fertilizer-list">
          {fertilizers.map((record) => {
            const applyDate = new Date(record.date);
            return (
              <div key={record._id} className="fertilizer-item-card card">
                <div className="fert-item-left">
                  <div className="fert-icon-wrap">
                    🧪
                  </div>
                  <div className="fert-info">
                    <span className="fert-title-name">{record.name}</span>
                    <span className="fert-crop-sub">
                      🌾 {record.crop?.name} ({record.crop?.type})
                    </span>
                    <p className="fert-qty-text">
                      Quantity: <strong>{record.quantity} {record.unit}</strong>
                    </p>
                    {record.notes && <p className="fert-notes-text">{record.notes}</p>}
                    <span className="fert-date-meta">
                      <FiCalendar style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                      {format(applyDate, 'dd MMM yyyy')}
                    </span>
                  </div>
                </div>

                <div className="fert-item-right">
                  <span className="fert-price-val">₹{record.price.toLocaleString()}</span>
                  <div className="fert-actions-row">
                    <button className="btn-icon-action edit-btn" onClick={() => openEditModal(record)} title={t('common.edit')}>
                      <FiEdit2 />
                    </button>
                    <button className="btn-icon-action delete-btn" onClick={() => handleDelete(record._id)} title={t('common.delete')}>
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
          <p>{t('fertilizer.no_records')}</p>
        </div>
      )}

      {/* FAB */}
      <button className="fab" onClick={openAddModal} title={t('fertilizer.add_record')}>
        <FiPlus />
      </button>

      {/* Form Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">
                {editingRecord ? t('fertilizer.edit_record') : t('fertilizer.add_record')}
              </h3>
              <button className="modal-close-btn" onClick={closeModal}>
                &times;
              </button>
            </div>
            <FertilizerForm
              initialData={editingRecord}
              crops={crops}
              onSubmit={handleCreateOrUpdate}
              onClose={closeModal}
            />
          </div>
        </div>
      )}

      <style>{`
        .fertilizer-page {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .page-header h2 {
          font-size: 1.5rem;
          color: var(--primary-color);
          font-weight: 800;
        }

        .sync-banner {
          background-color: var(--primary-light);
          border-left: 5px solid var(--primary-color) !important;
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 12px 16px !important;
          border: none;
        }

        .banner-icon {
          color: var(--primary-color);
          font-size: 1.25rem;
          flex-shrink: 0;
          margin-top: 2px;
        }

        .banner-text {
          font-size: 0.85rem;
          color: var(--primary-color);
          line-height: 1.4;
        }

        .total-cost-card {
          background: linear-gradient(135deg, #2e7d32 0%, #1b5e20 100%);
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

        .fertilizer-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .fertilizer-item-card {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px !important;
        }

        .fert-item-left {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          min-width: 0;
        }

        .fert-icon-wrap {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background-color: #e8f5e9;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.35rem;
          flex-shrink: 0;
        }

        .fert-info {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .fert-title-name {
          font-weight: 700;
          font-size: 0.95rem;
          color: var(--text-primary);
        }

        .fert-crop-sub {
          font-size: 0.75rem;
          color: var(--text-secondary);
          margin-top: 2px;
        }

        .fert-qty-text {
          font-size: 0.85rem;
          color: var(--text-secondary);
          margin-top: 4px;
        }

        .fert-notes-text {
          font-size: 0.85rem;
          color: var(--text-secondary);
          margin-top: 4px;
          word-wrap: break-word;
        }

        .fert-date-meta {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 6px;
        }

        .fert-item-right {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 12px;
          margin-left: 12px;
          flex-shrink: 0;
        }

        .fert-price-val {
          font-size: 1.15rem;
          font-weight: 800;
          color: var(--text-primary);
        }

        .fert-actions-row {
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

export default Fertilizers;
