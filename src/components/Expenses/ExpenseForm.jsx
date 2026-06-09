import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';

const EXPENSE_CATEGORIES = [
  'Seeds', 'Fertilizer', 'Pesticide', 'Irrigation', 'Fuel', 'Equipment', 'Transport', 'Miscellaneous'
];

const ExpenseForm = ({ initialData, crops, onSubmit, onClose }) => {
  const { t } = useTranslation();

  const [date, setDate] = useState('');
  const [crop, setCrop] = useState('');
  const [category, setCategory] = useState('Seeds');
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (initialData) {
      setDate(format(new Date(initialData.date), 'yyyy-MM-dd'));
      setCrop(initialData.crop?._id || initialData.crop || '');
      setCategory(initialData.category || 'Seeds');
      setAmount(initialData.amount || '');
      setNotes(initialData.notes || '');
    } else {
      setDate(format(new Date(), 'yyyy-MM-dd'));
    }
  }, [initialData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!date || !category || !amount) {
      return;
    }

    onSubmit({
      date,
      crop: crop || undefined,
      category,
      amount: Number(amount),
      notes,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="expense-form">
      <div className="form-group">
        <label className="form-label">{t('expenses.date')} *</label>
        <input
          type="date"
          className="form-control"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label className="form-label">{t('expenses.crop')}</label>
        <select
          className="form-control"
          value={crop}
          onChange={(e) => setCrop(e.target.value)}
        >
          <option value="">{t('expenses.general')}</option>
          {crops.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name} ({c.type})
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">{t('expenses.filter_category')} *</label>
        <select
          className="form-control"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          required
        >
          {EXPENSE_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {t(`expenses.categories.${cat}`)}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">{t('expenses.amount')} *</label>
        <input
          type="number"
          className="form-control"
          placeholder="₹ e.g. 1500"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
          min="0"
        />
      </div>

      <div className="form-group">
        <label className="form-label">{t('expenses.notes')}</label>
        <textarea
          className="form-control"
          placeholder="e.g. Purchased Urea from cooperative society"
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

export default ExpenseForm;
