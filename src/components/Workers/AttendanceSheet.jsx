import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const AttendanceSheet = ({ onClose }) => {
  const { t } = useTranslation();

  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [sheetData, setSheetData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchAttendanceSheet = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/workers/attendance/date', {
        params: { date },
      });
      if (res.data.success) {
        setSheetData(res.data.data);
      }
    } catch (error) {
      toast.error('Failed to load attendance list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendanceSheet();
  }, [date]);

  const handleStatusChange = (workerId, newStatus) => {
    setSheetData((prev) =>
      prev.map((item) =>
        item.workerId === workerId
          ? { ...item, attendance: { ...item.attendance, status: newStatus } }
          : item
      )
    );
  };

  const handleNotesChange = (workerId, text) => {
    setSheetData((prev) =>
      prev.map((item) =>
        item.workerId === workerId
          ? { ...item, attendance: { ...item.attendance, notes: text } }
          : item
      )
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const attendanceList = sheetData.map((item) => ({
        workerId: item.workerId,
        status: item.attendance.status,
        notes: item.attendance.notes,
      }));

      const res = await axios.post('/workers/attendance', {
        date,
        attendanceList,
      });

      if (res.data.success) {
        toast.success('Attendance recorded successfully');
        onClose();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="attendance-sheet">
      <div className="form-group" style={{ marginBottom: '20px' }}>
        <label className="form-label">{t('workers.attendance_date')} *</label>
        <input
          type="date"
          className="form-control"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          style={{ maxWidth: '200px' }}
        />
      </div>

      {loading ? (
        <div className="sheet-loading" style={{ textAlign: 'center', padding: '30px' }}>
          <div className="spinner" style={{ margin: '0 auto 10px' }}></div>
          <span>Fetching worker roster...</span>
        </div>
      ) : sheetData.length > 0 ? (
        <div className="sheet-roster" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {sheetData.map((item) => {
            const currentStatus = item.attendance?.status || 'Absent';
            return (
              <div key={item.workerId} className="roster-row card" style={{ padding: '16px !important' }}>
                <div className="roster-worker-info" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div>
                    <h4 style={{ margin: 0, fontWeight: '700' }}>{item.name}</h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      {item.workType} • ₹{item.dailyWage}/day
                    </span>
                  </div>
                </div>

                {/* Status Selector Toggles */}
                <div className="roster-status-selector" style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${currentStatus === 'Present' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => handleStatusChange(item.workerId, 'Present')}
                    style={{ flex: 1, padding: '8px 4px' }}
                  >
                    {t('workers.present')}
                  </button>

                  <button
                    type="button"
                    className={`btn btn-sm ${currentStatus === 'HalfDay' ? 'btn-secondary' : 'btn-outline'}`}
                    onClick={() => handleStatusChange(item.workerId, 'HalfDay')}
                    style={{ flex: 1, padding: '8px 4px' }}
                  >
                    {t('workers.half_day')}
                  </button>

                  <button
                    type="button"
                    className={`btn btn-sm ${currentStatus === 'Absent' ? 'btn-danger' : 'btn-outline'}`}
                    onClick={() => handleStatusChange(item.workerId, 'Absent')}
                    style={{ flex: 1, padding: '8px 4px' }}
                  >
                    {t('workers.absent')}
                  </button>
                </div>

                {/* Note field for workers attendance (e.g. late arrival, extra hour) */}
                <input
                  type="text"
                  placeholder="Optional note (e.g. late 1hr)"
                  className="form-control"
                  value={item.attendance?.notes || ''}
                  onChange={(e) => handleNotesChange(item.workerId, e.target.value)}
                  style={{ fontSize: '0.85rem', padding: '8px 12px' }}
                />
              </div>
            );
          })}

          <div className="form-actions" style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
            <button type="button" className="btn btn-outline" onClick={onClose} style={{ flex: 1 }}>
              {t('common.cancel')}
            </button>
            <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving} style={{ flex: 1 }}>
              {saving ? 'Saving...' : t('common.save')}
            </button>
          </div>
        </div>
      ) : (
        <div className="empty-statecard card" style={{ textAlign: 'center', padding: '30px' }}>
          <p>{t('workers.no_workers')}</p>
        </div>
      )}
    </div>
  );
};

export default AttendanceSheet;
