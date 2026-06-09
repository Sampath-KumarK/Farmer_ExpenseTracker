import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

const WORK_TYPES = [
  'Sowing / விதைத்தல்',
  'Weeding / களை எடுத்தல்',
  'Harvesting / அறுவடை',
  'Spraying / மருந்து அடித்தல்',
  'Ploughing / உழுதல்',
  'Carrying bags / மூட்டை தூக்குதல்',
  'Irrigation help / நீர் பாய்ச்சுதல்',
  'General labor / பொது வேலை'
];

const WorkerForm = ({ initialData, onSubmit, onClose }) => {
  const { t } = useTranslation();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [dailyWage, setDailyWage] = useState('');
  const [workType, setWorkType] = useState('');

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || '');
      setPhone(initialData.phone || '');
      setDailyWage(initialData.dailyWage || '');
      setWorkType(initialData.workType || '');
    }
  }, [initialData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !dailyWage || !workType) {
      return;
    }

    onSubmit({
      name,
      phone,
      dailyWage: Number(dailyWage),
      workType,
    });
  };

  const handleSelectWorkType = (wType) => {
    const englishName = wType.split(' / ')[0];
    setWorkType(englishName);
  };

  return (
    <form onSubmit={handleSubmit} className="worker-form">
      <div className="form-group">
        <label className="form-label">{t('workers.worker_name')} *</label>
        <input
          type="text"
          className="form-control"
          placeholder="e.g. Karuppiah"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label className="form-label">{t('workers.phone')}</label>
        <input
          type="tel"
          className="form-control"
          placeholder="e.g. 9443212345"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label className="form-label">{t('workers.daily_wage')} *</label>
        <input
          type="number"
          className="form-control"
          placeholder="₹ e.g. 500"
          value={dailyWage}
          onChange={(e) => setDailyWage(e.target.value)}
          required
          min="0"
        />
      </div>

      <div className="form-group">
        <label className="form-label">Select Standard Work Type / வேலையைத் தேர்ந்தெடு</label>
        <select
          className="form-control"
          onChange={(e) => handleSelectWorkType(e.target.value)}
          value=""
        >
          <option value="">-- Choose Common Work --</option>
          {WORK_TYPES.map((w) => (
            <option key={w} value={w}>{w}</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">{t('workers.work_type')} *</label>
        <input
          type="text"
          className="form-control"
          placeholder="e.g. Weeding, Sowing"
          value={workType}
          onChange={(e) => setWorkType(e.target.value)}
          required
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

export default WorkerForm;
