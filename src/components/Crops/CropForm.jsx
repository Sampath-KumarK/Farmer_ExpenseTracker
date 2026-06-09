import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';

const POPULAR_CROPS = [
  'Paddy (Rice) / நெல்',
  'Sugarcane / கரும்பு',
  'Banana / வாழை',
  'Groundnut / நிலக்கடலை',
  'Cotton / பருத்தி',
  'Turmeric / மஞ்சள்',
  'Tomato / தக்காளி',
  'Coconut / தென்னை',
  'Black gram / உளுந்து',
  'Ragi (Millet) / கேழ்வரகு',
  'Maize / சோளம்',
  'Onion / வெங்காயம்',
  'Chilli / மிளகாய்'
];

const CropForm = ({ initialData, onSubmit, onClose }) => {
  const { t } = useTranslation();

  const [name, setName] = useState('');
  const [type, setType] = useState('');
  const [area, setArea] = useState('');
  const [unit, setUnit] = useState('Acre');
  const [plantingDate, setPlantingDate] = useState('');
  const [harvestDate, setHarvestDate] = useState('');
  const [expectedYield, setExpectedYield] = useState('');
  const [status, setStatus] = useState('Active');

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || '');
      setType(initialData.type || '');
      setArea(initialData.area || '');
      setUnit(initialData.unit || 'Acre');
      
      if (initialData.plantingDate) {
        setPlantingDate(format(new Date(initialData.plantingDate), 'yyyy-MM-dd'));
      } else {
        setPlantingDate('');
      }

      if (initialData.harvestDate) {
        setHarvestDate(format(new Date(initialData.harvestDate), 'yyyy-MM-dd'));
      } else {
        setHarvestDate('');
      }

      setExpectedYield(initialData.expectedYield || '');
      setStatus(initialData.status || 'Active');
    } else {
      // Set default planting date to today
      setPlantingDate(format(new Date(), 'yyyy-MM-dd'));
    }
  }, [initialData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !type || !area || !plantingDate) {
      return;
    }
    
    onSubmit({
      name,
      type,
      area: Number(area),
      unit,
      plantingDate,
      harvestDate: harvestDate || undefined,
      expectedYield: expectedYield ? Number(expectedYield) : undefined,
      status,
    });
  };

  const handleSelectPopularCrop = (cropText) => {
    const englishName = cropText.split(' / ')[0];
    setName(englishName);
    setType(englishName.split(' (')[0]);
  };

  return (
    <form onSubmit={handleSubmit} className="crop-form">
      <div className="form-group">
        <label className="form-label">Select Popular Crop / பயிரைத் தேர்ந்தெடு</label>
        <select 
          className="form-control" 
          onChange={(e) => handleSelectPopularCrop(e.target.value)}
          value=""
        >
          <option value="">-- Choose Popular Crop --</option>
          {POPULAR_CROPS.map((crop) => (
            <option key={crop} value={crop}>{crop}</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">{t('crops.crop_name')} *</label>
        <input
          type="text"
          className="form-control"
          placeholder="e.g. Ponni Paddy"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label className="form-label">{t('crops.crop_type')} *</label>
        <input
          type="text"
          className="form-control"
          placeholder="e.g. Rice, Banana, Sugarcane"
          value={type}
          onChange={(e) => setType(e.target.value)}
          required
        />
      </div>

      <div className="form-row" style={{ display: 'flex', gap: '12px' }}>
        <div className="form-group" style={{ flex: 1 }}>
          <label className="form-label">{t('crops.crop_area')} *</label>
          <input
            type="number"
            step="0.01"
            className="form-control"
            placeholder="e.g. 2.5"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            required
            min="0"
          />
        </div>

        <div className="form-group" style={{ flex: 1 }}>
          <label className="form-label">{t('crops.unit')} *</label>
          <select
            className="form-control"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
          >
            <option value="Acre">{t('crops.acre')}</option>
            <option value="Hectare">{t('crops.hectare')}</option>
          </select>
        </div>
      </div>

      <div className="form-row" style={{ display: 'flex', gap: '12px' }}>
        <div className="form-group" style={{ flex: 1 }}>
          <label className="form-label">{t('crops.planting_date')} *</label>
          <input
            type="date"
            className="form-control"
            value={plantingDate}
            onChange={(e) => setPlantingDate(e.target.value)}
            required
          />
        </div>

        <div className="form-group" style={{ flex: 1 }}>
          <label className="form-label">{t('crops.harvest_date')}</label>
          <input
            type="date"
            className="form-control"
            value={harvestDate}
            onChange={(e) => setHarvestDate(e.target.value)}
          />
        </div>
      </div>

      <div className="form-row" style={{ display: 'flex', gap: '12px' }}>
        <div className="form-group" style={{ flex: 1 }}>
          <label className="form-label">{t('crops.expected_yield')} (bags/kg/tons)</label>
          <input
            type="number"
            className="form-control"
            placeholder="e.g. 50"
            value={expectedYield}
            onChange={(e) => setExpectedYield(e.target.value)}
            min="0"
          />
        </div>

        <div className="form-group" style={{ flex: 1 }}>
          <label className="form-label">{t('crops.status')} *</label>
          <select
            className="form-control"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="Active">{t('crops.active')}</option>
            <option value="Harvested">{t('crops.harvested')}</option>
            <option value="Planned">{t('crops.planned')}</option>
            <option value="Abandoned">{t('crops.abandoned')}</option>
          </select>
        </div>
      </div>

      <div className="form-actions" style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
        <button type="button" className="btn btn-outline" onClick={onClose} style={{ flex: 1 }}>
          {t('common.cancel')}
        </button>
        <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
          {t('common.save')}
        </button>
      </div>
    </form>
  );
};

export default CropForm;
