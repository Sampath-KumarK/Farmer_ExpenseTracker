import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiPlus, FiPhone, FiEdit2, FiTrash2, FiUsers, FiClipboard, FiClock } from 'react-icons/fi';
import WorkerForm from '../components/Workers/WorkerForm';
import AttendanceSheet from '../components/Workers/AttendanceSheet';

const Workers = () => {
  const { t } = useTranslation();

  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isWorkerModalOpen, setIsWorkerModalOpen] = useState(false);
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const [editingWorker, setEditingWorker] = useState(null);

  const fetchWorkers = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/workers');
      if (res.data.success) {
        setWorkers(res.data.data);
      }
    } catch (error) {
      toast.error('Failed to load workers list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkers();
  }, []);

  const handleCreateOrUpdate = async (formData) => {
    try {
      if (editingWorker) {
        const res = await axios.put(`/workers/${editingWorker._id}`, formData);
        if (res.data.success) {
          toast.success('Worker details updated successfully');
          fetchWorkers();
        }
      } else {
        const res = await axios.post('/workers', formData);
        if (res.data.success) {
          toast.success('Worker added successfully');
          fetchWorkers();
        }
      }
      closeWorkerModal();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm(t('common.confirm_delete'))) {
      try {
        const res = await axios.delete(`/workers/${id}`);
        if (res.data.success) {
          toast.success('Worker removed successfully');
          fetchWorkers();
        }
      } catch (error) {
        toast.error('Failed to delete worker');
      }
    }
  };

  const openAddModal = () => {
    setEditingWorker(null);
    setIsWorkerModalOpen(true);
  };

  const openEditModal = (worker) => {
    setEditingWorker(worker);
    setIsWorkerModalOpen(true);
  };

  const closeWorkerModal = () => {
    setEditingWorker(null);
    setIsWorkerModalOpen(false);
  };

  const calculateTotalLaborCost = () => {
    return workers.reduce((sum, item) => sum + (item.totalEarned || 0), 0);
  };

  return (
    <div className="workers-page animate-fade-in">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>{t('workers.title')}</h2>
        
        <button 
          className="btn btn-secondary btn-sm" 
          onClick={() => setIsAttendanceModalOpen(true)}
          style={{ width: 'auto', display: 'flex', gap: '8px', alignItems: 'center' }}
        >
          <FiClipboard />
          {t('workers.attendance_btn')}
        </button>
      </div>

      {/* Roster labor card */}
      <div className="total-labor-card card">
        <div className="summary-left">
          <span className="summary-lbl">{t('workers.total_earned')}</span>
          <h3 className="summary-val">₹{calculateTotalLaborCost().toLocaleString()}</h3>
        </div>
        <div className="summary-right-icon">
          <FiUsers />
        </div>
      </div>

      {/* Workers List Grid */}
      {loading ? (
        <div className="list-loading">
          <div className="spinner"></div>
          <span>Loading workers roster...</span>
        </div>
      ) : workers.length > 0 ? (
        <div className="workers-grid">
          {workers.map((worker) => (
            <div key={worker._id} className="worker-card card">
              <div className="worker-card-header">
                <div>
                  <h3 className="worker-name-title">{worker.name}</h3>
                  <span className="worker-type-tag">🛠️ {worker.workType}</span>
                </div>
                {worker.phone && (
                  <a href={`tel:${worker.phone}`} className="phone-btn" title="Call Worker">
                    <FiPhone />
                  </a>
                )}
              </div>

              <div className="worker-card-body">
                <div className="worker-detail-item">
                  <FiClock className="worker-card-icon" />
                  <span>
                    <strong>{t('workers.working_days')}:</strong> {worker.workingDays} days
                  </span>
                </div>

                <div className="worker-detail-item">
                  <span>
                    <strong>Daily Wage:</strong> ₹{worker.dailyWage} / day
                  </span>
                </div>

                <div className="worker-detail-item worker-acc-wage">
                  <span>
                    <strong>Accumulated Wages:</strong> ₹{(worker.totalEarned || 0).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="worker-card-actions">
                <button className="btn-icon-action edit-btn" onClick={() => openEditModal(worker)} title={t('common.edit')}>
                  <FiEdit2 />
                </button>
                <button className="btn-icon-action delete-btn" onClick={() => handleDelete(worker._id)} title={t('common.delete')}>
                  <FiTrash2 />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-statecard card">
          <p>{t('workers.no_workers')}</p>
        </div>
      )}

      {/* FAB */}
      <button className="fab" onClick={openAddModal} title={t('workers.add_worker')}>
        <FiPlus />
      </button>

      {/* Add/Edit Worker Modal */}
      {isWorkerModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">
                {editingWorker ? t('workers.edit_worker') : t('workers.add_worker')}
              </h3>
              <button className="modal-close-btn" onClick={closeWorkerModal}>
                &times;
              </button>
            </div>
            <WorkerForm
              initialData={editingWorker}
              onSubmit={handleCreateOrUpdate}
              onClose={closeWorkerModal}
            />
          </div>
        </div>
      )}

      {/* Attendance marking Modal */}
      {isAttendanceModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxHeight: '95vh' }}>
            <div className="modal-header">
              <h3 className="modal-title">
                {t('workers.mark_attendance_title')}
              </h3>
              <button className="modal-close-btn" onClick={() => setIsAttendanceModalOpen(false)}>
                &times;
              </button>
            </div>
            <AttendanceSheet
              onClose={() => {
                setIsAttendanceModalOpen(false);
                fetchWorkers(); // Refresh roster statistics
              }}
            />
          </div>
        </div>
      )}

      <style>{`
        .workers-page {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .total-labor-card {
          background: linear-gradient(135deg, #0288d1 0%, #01579b 100%);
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

        .workers-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 16px;
        }

        .worker-card {
          display: flex;
          flex-direction: column;
          padding: 16px !important;
          justify-content: space-between;
        }

        .worker-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 12px;
        }

        .worker-name-title {
          font-size: 1.1rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .worker-type-tag {
          font-size: 0.8rem;
          color: var(--text-secondary);
        }

        .phone-btn {
          background-color: var(--primary-light);
          color: var(--primary-color);
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.1rem;
          cursor: pointer;
          transition: background var(--transition-fast);
        }

        .phone-btn:hover {
          background-color: #c7ded8;
        }

        .worker-card-body {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 16px;
        }

        .worker-detail-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        .worker-card-icon {
          color: var(--primary-color);
        }

        .worker-acc-wage {
          font-size: 0.9rem;
          color: var(--primary-color);
          font-weight: 700;
        }

        .worker-card-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          border-top: 1.5px solid var(--border-color);
          padding-top: 12px;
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
          .workers-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }
      `}</style>
    </div>
  );
};

export default Workers;
