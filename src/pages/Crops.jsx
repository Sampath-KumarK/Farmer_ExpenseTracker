import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiPlus, FiSearch, FiEdit2, FiTrash2, FiCalendar, FiMap } from 'react-icons/fi';
import { format } from 'date-fns';
import CropForm from '../components/Crops/CropForm';

const Crops = () => {
  const { t } = useTranslation();

  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCrop, setEditingCrop] = useState(null);

  const fetchCrops = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/crops', {
        params: {
          search: searchTerm,
          status: statusFilter,
        },
      });
      if (res.data.success) {
        setCrops(res.data.data);
      }
    } catch (error) {
      toast.error('Failed to fetch crops');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchCrops();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, statusFilter]);

  const handleCreateOrUpdate = async (formData) => {
    try {
      if (editingCrop) {
        const res = await axios.put(`/crops/${editingCrop._id}`, formData);
        if (res.data.success) {
          toast.success('Crop updated successfully');
          fetchCrops();
        }
      } else {
        const res = await axios.post('/crops', formData);
        if (res.data.success) {
          toast.success('Crop added successfully');
          fetchCrops();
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
        const res = await axios.delete(`/crops/${id}`);
        if (res.data.success) {
          toast.success('Crop deleted successfully');
          fetchCrops();
        }
      } catch (error) {
        toast.error('Failed to delete crop');
      }
    }
  };

  const openAddModal = () => {
    setEditingCrop(null);
    setIsModalOpen(true);
  };

  const openEditModal = (crop) => {
    setEditingCrop(crop);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setEditingCrop(null);
    setIsModalOpen(false);
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Active': return 'badge-success';
      case 'Harvested': return 'badge-info';
      case 'Planned': return 'badge-warning';
      case 'Abandoned': return 'badge-danger';
      default: return '';
    }
  };

  return (
    <div className="crops-page animate-fade-in">
      <div className="page-header">
        <h2>{t('crops.title')}</h2>
      </div>

      {/* Filter Options */}
      <div className="filters-container card">
        <div className="search-box">
          <FiSearch className="search-icon" />
          <input
            type="text"
            placeholder={t('crops.search_placeholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-select-wrapper">
          <label className="form-label select-lbl">{t('crops.filter_status')}</label>
          <select
            className="form-control filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Active">{t('crops.active')}</option>
            <option value="Harvested">{t('crops.harvested')}</option>
            <option value="Planned">{t('crops.planned')}</option>
            <option value="Abandoned">{t('crops.abandoned')}</option>
          </select>
        </div>
      </div>

      {/* Crops List Grid */}
      {loading ? (
        <div className="list-loading">
          <div className="spinner"></div>
          <span>Loading Crops...</span>
        </div>
      ) : crops.length > 0 ? (
        <div className="crops-grid">
          {crops.map((crop) => (
            <div key={crop._id} className="crop-card card">
              <div className="crop-card-header">
                <div>
                  <h3 className="crop-name-title">{crop.name}</h3>
                  <span className="crop-type-sub">{crop.type}</span>
                </div>
                <span className={`badge ${getStatusBadgeClass(crop.status)}`}>
                  {t(`crops.${crop.status.toLowerCase()}`)}
                </span>
              </div>

              <div className="crop-card-body">
                <div className="crop-detail-item">
                  <FiMap className="crop-card-icon" />
                  <span>
                    <strong>{t('crops.crop_area')}:</strong> {crop.area} {t(`crops.${crop.unit.toLowerCase()}`)}
                  </span>
                </div>

                <div className="crop-detail-item">
                  <FiCalendar className="crop-card-icon" />
                  <span>
                    <strong>{t('crops.planting_date')}:</strong>{' '}
                    {format(new Date(crop.plantingDate), 'dd MMM yyyy')}
                  </span>
                </div>

                {crop.harvestDate && (
                  <div className="crop-detail-item">
                    <FiCalendar className="crop-card-icon" />
                    <span>
                      <strong>{t('crops.harvest_date')}:</strong>{' '}
                      {format(new Date(crop.harvestDate), 'dd MMM yyyy')}
                    </span>
                  </div>
                )}

                {crop.expectedYield && (
                  <div className="crop-detail-item text-muted-item">
                    <span>
                      <strong>{t('crops.expected_yield')}:</strong> {crop.expectedYield}
                    </span>
                  </div>
                )}
              </div>

              <div className="crop-card-actions">
                <button className="btn-icon-action edit-btn" onClick={() => openEditModal(crop)} title={t('common.edit')}>
                  <FiEdit2 />
                </button>
                <button className="btn-icon-action delete-btn" onClick={() => handleDelete(crop._id)} title={t('common.delete')}>
                  <FiTrash2 />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-statecard card">
          <p>{t('crops.no_crops')}</p>
        </div>
      )}

      {/* Floating Action Button (FAB) */}
      <button className="fab" onClick={openAddModal} title={t('crops.add_crop')}>
        <FiPlus />
      </button>

      {/* Slide up modal sheets */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">
                {editingCrop ? t('crops.edit_crop') : t('crops.add_crop')}
              </h3>
              <button className="modal-close-btn" onClick={closeModal}>
                &times;
              </button>
            </div>
            <CropForm
              initialData={editingCrop}
              onSubmit={handleCreateOrUpdate}
              onClose={closeModal}
            />
          </div>
        </div>
      )}

      <style>{`
        .crops-page {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .page-header h2 {
          font-size: 1.5rem;
          color: var(--primary-color);
          font-weight: 800;
        }

        .filters-container {
          display: flex;
          flex-direction: column;
          gap: 16px;
          padding: 16px !important;
        }

        .search-box {
          display: flex;
          align-items: center;
          background-color: var(--background-color);
          border: 1.5px solid var(--border-color);
          border-radius: var(--radius-sm);
          padding: 0 12px;
          width: 100%;
        }

        .search-icon {
          color: var(--text-secondary);
          margin-right: 8px;
        }

        .search-box input {
          border: none;
          background: none;
          outline: none;
          padding: 12px 0;
          width: 100%;
          font-size: 0.95rem;
          color: var(--text-primary);
        }

        .filter-select-wrapper {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .select-lbl {
          margin-bottom: 0px !important;
          font-size: 0.75rem !important;
        }

        .filter-select {
          padding: 10px 12px !important;
        }

        .crops-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 16px;
        }

        .crop-card {
          display: flex;
          flex-direction: column;
          padding: 16px !important;
          justify-content: space-between;
        }

        .crop-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 12px;
        }

        .crop-name-title {
          font-size: 1.1rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .crop-type-sub {
          font-size: 0.8rem;
          color: var(--text-secondary);
        }

        .crop-card-body {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 16px;
        }

        .crop-detail-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.85rem;
          color: var(--text-secondary);
        }

        .crop-card-icon {
          color: var(--primary-color);
          flex-shrink: 0;
        }

        .text-muted-item {
          font-size: 0.85rem;
          color: var(--text-muted);
        }

        .crop-card-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          border-top: 1.5px solid var(--border-color);
          padding-top: 12px;
        }

        .btn-icon-action {
          border: none;
          background: none;
          font-size: 1.15rem;
          cursor: pointer;
          padding: 6px;
          border-radius: var(--radius-sm);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background var(--transition-fast);
        }

        .edit-btn {
          color: var(--primary-color);
          background-color: var(--primary-light);
        }

        .edit-btn:hover {
          background-color: #c7ded8;
        }

        .delete-btn {
          color: var(--error-color);
          background-color: var(--error-light);
        }

        .delete-btn:hover {
          background-color: #ffd1d1;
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
            align-items: center;
            justify-content: space-between;
          }
          
          .search-box {
            max-width: 400px;
          }

          .filter-select-wrapper {
            flex-direction: row;
            align-items: center;
            gap: 12px;
          }
          
          .filter-select {
            width: 200px;
          }

          .crops-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }
      `}</style>
    </div>
  );
};

export default Crops;
