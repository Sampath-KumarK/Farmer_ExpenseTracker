import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';

const POPULAR_FERTILIZERS = [
  'Urea / யூரியா',
  'DAP (Di-Ammonium Phosphate) / டி.ஏ.பி',
  'Muriate of Potash (MOP) / பொட்டாஷ்',
  'Super Phosphate / சூப்பர் பாஸ்பேட்',
  'Neem Cake / வேப்பம் பிண்ணாக்கு',
  'Vermicompost / மண்புழு உரம்',
  'NPK Complex / என்.பி.கே காம்ப்ளக்ஸ்',
  'Ammonium Sulfate / அம்மோனியம் சல்பேட்'
];

const FertilizerForm = ({ initialData, crops, onSubmit, onClose }) => {
  const { t } = useTranslation();

  const [crop, setCrop] = useState('');
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('Bags');
  const [price, setPrice] = useState('');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (initialData) {
      setCrop(initialData.crop?._id || initialData.crop || '');
      setName(initialData.name || '');
      setQuantity(initialData.quantity || '');
      setUnit(initialData.unit || 'Bags');
      setPrice(initialData.price || '');
      setDate(format(new Date(initialData.date), 'yyyy-MM-dd'));
      setNotes(initialData.notes || '');
    } else {
      setDate(format(new Date(), 'yyyy-MM-dd'));
      if (crops.length > 0) {
        setCrop(crops[0]._id);
      }
    }
  }, [initialData, crops]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!crop || !name || !quantity || !price || !date) {
      return;
    }

    onSubmit({
      crop,
      name,
      quantity: Number(quantity),
      unit,
      price: Number(price),
      date,
      notes,
    });
  };

  const handleSelectPopularFertilizer = (fertText) => {
    const englishName = fertText.split(' / ')[0];
    setName(englishName);
  };

  return (
    <form onSubmit={handleSubmit} className="fertilizer-form">
      <div className="form-group">
        <label className="form-label">{t('fertilizer.crop')} *</label>
        <select
          className="form-control"
          value={crop}
          onChange={(e) => setCrop(e.target.value)}
          required
        >
          <option value="">-- Select Crop --</option>
          {crops.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name} ({c.type})
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Select Fertilizer / உரத்தைத் தேர்ந்தெடு</label>
        <select
          className="form-control"
          onChange={(e) => handleSelectPopularFertilizer(e.target.value)}
          value=""
        >
          <option value="">-- Choose Common Fertilizer --</option>
          {POPULAR_FERTILIZERS.map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">{t('fertilizer.fertilizer_name')} *</label>
        <input
          type="text"
          className="form-control"
          placeholder="e.g. FACT Urea"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div className="form-row" style={{ display: 'flex', gap: '12px' }}>
        <div className="form-group" style={{ flex: 1 }}>
          <label className="form-label">{t('fertilizer.quantity')} *</label>
          <input
            type="number"
            step="0.1"
            className="form-control"
            placeholder="e.g. 5"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            required
            min="0"
          />
        </div>

        <div className="form-group" style={{ flex: 1 }}>
          <label className="form-label">{t('fertilizer.unit')} *</label>
          <select
            className="form-control"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
          >
            <option value="Bags">Bags</option>
            <option value="Kg">Kg</option>
            <option value="Liters">Liters</option>
          </select>
        </div>
      </div>

      <div className="form-row" style={{ display: 'flex', gap: '12px' }}>
        <div className="form-group" style={{ flex: 1 }}>
          <label className="form-label">{t('fertilizer.price')} *</label>
          <input
            type="number"
            className="form-control"
            placeholder="₹ e.g. 2400"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
            min="0"
          />
        </div>

        <div className="form-group" style={{ flex: 1 }}>
          <label className="form-label">{t('fertilizer.date')} *</label>
          <input
            type="date"
            className="form-control"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">{t('expenses.notes')}</label>
        <textarea
          className="form-control"
          placeholder="Notes about application details (e.g. second weeding application)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows="3"
        />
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

export default FertilizerForm;
