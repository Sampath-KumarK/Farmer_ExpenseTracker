import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';

const IncomeForm = ({ initialData, crops, onSubmit, onClose }) => {
  const { t } = useTranslation();

  const [crop, setCrop] = useState('');
  const [quantitySold, setQuantitySold] = useState('');
  const [unit, setUnit] = useState('Bags');
  const [sellingPrice, setSellingPrice] = useState('');
  const [date, setDate] = useState('');
  const [buyerName, setBuyerName] = useState('');
  const [notes, setNotes] = useState('');
  
  useEffect(() => {
    if (initialData) {
      setCrop(initialData.crop?._id || initialData.crop || '');
      setQuantitySold(initialData.quantitySold || '');
      setUnit(initialData.unit || 'Bags');
      setSellingPrice(initialData.sellingPrice || '');
      setDate(format(new Date(initialData.date), 'yyyy-MM-dd'));
      setBuyerName(initialData.buyerName || '');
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
    if (!crop || !quantitySold || !sellingPrice || !date) {
      return;
    }

    onSubmit({
      crop,
      quantitySold: Number(quantitySold),
      unit,
      sellingPrice: Number(sellingPrice),
      date,
      buyerName,
      notes,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="income-form">
      <div className="form-group">
        <label className="form-label">{t('income.crop')} *</label>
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

      <div className="form-row" style={{ display: 'flex', gap: '12px' }}>
        <div className="form-group" style={{ flex: 1 }}>
          <label className="form-label">{t('income.qty_sold')} *</label>
          <input
            type="number"
            step="0.1"
            className="form-control"
            placeholder="e.g. 80"
            value={quantitySold}
            onChange={(e) => setQuantitySold(e.target.value)}
            required
            min="0"
          />
        </div>

        <div className="form-group" style={{ flex: 1 }}>
          <label className="form-label">{t('income.unit')} *</label>
          <select
            className="form-control"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
          >
            <option value="Bags">Bags</option>
            <option value="Kg">Kg</option>
            <option value="Tons">Tons</option>
          </select>
        </div>
      </div>

      <div className="form-row" style={{ display: 'flex', gap: '12px' }}>
        <div className="form-group" style={{ flex: 1 }}>
          <label className="form-label">{t('income.selling_price')} *</label>
          <input
            type="number"
            className="form-control"
            placeholder="₹ e.g. 96000"
            value={sellingPrice}
            onChange={(e) => setSellingPrice(e.target.value)}
            required
            min="0"
          />
        </div>

        <div className="form-group" style={{ flex: 1 }}>
          <label className="form-label">{t('income.date')} *</label>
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
        <label className="form-label">{t('income.buyer')}</label>
        <input
          type="text"
          className="form-control"
          placeholder="e.g. TN Civil Supplies Corporation"
          value={buyerName}
          onChange={(e) => setBuyerName(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label className="form-label">{t('expenses.notes')}</label>
        <textarea
          className="form-control"
          placeholder="Additional notes about transport, commissions, moisture levels, etc."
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

export default IncomeForm;
