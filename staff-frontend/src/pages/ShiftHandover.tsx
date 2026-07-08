import React, { useState, useEffect } from 'react';
import { Clock, DollarSign, CreditCard, Save, Calendar, CheckCircle, AlertCircle, FileText, Play } from 'lucide-react';
import api from '../utils/api';

const ShiftHandover: React.FC = () => {
  const [currentShift, setCurrentShift] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actualCash, setActualCash] = useState<number | string>('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError('');
      
      const [shiftRes, historyRes] = await Promise.all([
        api.get('/shifts/current').catch(() => ({ data: null })), // Handle 404 or missing
        api.get('/shifts')
      ]);

      setCurrentShift(shiftRes.data || null);
      setHistory(historyRes.data || []);
      if (shiftRes.data?.systemCash) {
        setActualCash(shiftRes.data.systemCash);
      }
    } catch (err: any) {
      console.error('Failed to fetch shift data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartShift = async () => {
    try {
      setIsSubmitting(true);
      setError('');
      const res = await api.post('/shifts/start');
      setCurrentShift(res.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Lỗi khi nhận ca');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseShift = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      setError('');
      await api.post('/shifts/close', { 
        actualCash: Number(actualCash), 
        notes 
      });
      alert('Chốt ca thành công!');
      fetchData(); // Refresh data
    } catch (err: any) {
      setError(err.response?.data?.message || 'Lỗi khi chốt ca');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('vi-VN', { 
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  const discrepancy = Number(actualCash) - (currentShift?.systemCash || 0);

  return (
    <div style={{ padding: '2rem', height: '100%', overflowY: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'white', margin: 0 }}>Giao Ca / Chốt Ca</h1>
          <p style={{ color: '#94a3b8', marginTop: '4px', fontSize: '0.9rem' }}>Quản lý doanh thu và bàn giao tiền mặt</p>
        </div>
      </div>

      {isLoading ? (
        <div style={{ color: 'white' }}>Đang tải dữ liệu...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          
          {/* Left Column: Current Shift */}
          <div>
            {!currentShift || currentShift.status === 'COMPLETED' ? (
              <div style={{ background: '#1e293b', padding: '2rem', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', textAlign: 'center' }}>
                <Clock size={48} color="#94a3b8" style={{ marginBottom: '1rem' }} />
                <h2 style={{ color: 'white', fontSize: '1.2rem', marginBottom: '0.5rem' }}>Bạn chưa nhận ca</h2>
                <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Hãy bấm nhận ca để bắt đầu ghi nhận doanh thu vào ca của bạn.</p>
                {error && <div style={{ color: '#ef4444', marginBottom: '1rem', fontSize: '0.85rem' }}>{error}</div>}
                <button 
                  onClick={handleStartShift}
                  disabled={isSubmitting}
                  style={{ background: '#10b981', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '12px', fontSize: '1rem', fontWeight: 800, cursor: isSubmitting ? 'not-allowed' : 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                >
                  <Play size={18} /> NHẬN CA LÀM VIỆC
                </button>
              </div>
            ) : (
              <div style={{ background: '#1e293b', padding: '2rem', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <h2 style={{ color: 'white', fontSize: '1.2rem', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle size={20} color="#10b981" /> Ca hiện tại đang mở
                  </h2>
                  <span style={{ background: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 800 }}>
                    Từ {formatDate(currentShift.startTime)}
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                  <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                      <DollarSign size={14} /> TIỀN MẶT
                    </div>
                    <div style={{ color: '#10b981', fontSize: '1.4rem', fontWeight: 900 }}>
                      {formatCurrency(currentShift.systemCash)}
                    </div>
                  </div>
                  <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                      <CreditCard size={14} /> CHUYỂN KHOẢN
                    </div>
                    <div style={{ color: '#3b82f6', fontSize: '1.4rem', fontWeight: 900 }}>
                      {formatCurrency(currentShift.systemTransfer)}
                    </div>
                  </div>
                </div>

                <form onSubmit={handleCloseShift}>
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', color: 'white', fontWeight: 600, marginBottom: '8px', fontSize: '0.9rem' }}>Tiền mặt đếm được trong két <span style={{ color: '#ef4444' }}>*</span></label>
                    <input 
                      type="number"
                      required
                      value={actualCash}
                      onChange={(e) => setActualCash(e.target.value)}
                      style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.2)', color: 'white', fontSize: '1.2rem', fontWeight: 800 }}
                    />
                    <div style={{ marginTop: '8px', fontSize: '0.85rem', color: discrepancy === 0 ? '#10b981' : discrepancy > 0 ? '#3b82f6' : '#ef4444', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <AlertCircle size={14} /> 
                      {discrepancy === 0 ? 'Khớp với hệ thống' : discrepancy > 0 ? `Dư: ${formatCurrency(discrepancy)}` : `Thiếu: ${formatCurrency(Math.abs(discrepancy))}`}
                    </div>
                  </div>

                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', color: 'white', fontWeight: 600, marginBottom: '8px', fontSize: '0.9rem' }}>Ghi chú ca trực</label>
                    <textarea 
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Ghi chú các khoản chi ngoài, thiếu tiền, dư tiền..."
                      style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.2)', color: 'white', fontSize: '0.9rem', resize: 'none' }}
                    />
                  </div>

                  {error && <div style={{ color: '#ef4444', marginBottom: '1rem', fontSize: '0.85rem' }}>{error}</div>}

                  <button 
                    type="submit"
                    disabled={isSubmitting}
                    style={{ width: '100%', background: '#ef4444', color: 'white', border: 'none', padding: '14px', borderRadius: '12px', fontSize: '1rem', fontWeight: 800, cursor: isSubmitting ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                  >
                    <Save size={18} /> CHỐT CA VÀ LƯU DOANH THU
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Right Column: History */}
          <div>
            <div style={{ background: '#1e293b', padding: '1.5rem', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', height: '100%', display: 'flex', flexDirection: 'column' }}>
              <h2 style={{ color: 'white', fontSize: '1.2rem', margin: 0, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Calendar size={20} color="#3b82f6" /> Lịch sử ca trực
              </h2>
              
              <div style={{ flex: 1, overflowY: 'auto', paddingRight: '4px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {history.length === 0 ? (
                  <div style={{ textAlign: 'center', color: '#64748b', padding: '2rem' }}>Chưa có dữ liệu chốt ca.</div>
                ) : (
                  history.map((h, i) => (
                    <div key={h.id || i} style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                        <div>
                          <div style={{ color: 'white', fontWeight: 800, fontSize: '0.95rem' }}>Nhân viên: {h.staffName}</div>
                          <div style={{ color: '#64748b', fontSize: '0.75rem', marginTop: '2px' }}>
                            {formatDate(h.startTime)} - {formatDate(h.endTime)}
                          </div>
                        </div>
                        <div style={{ background: h.status === 'COMPLETED' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)', color: h.status === 'COMPLETED' ? '#10b981' : '#f59e0b', padding: '4px 10px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 800, height: 'fit-content' }}>
                          {h.status === 'COMPLETED' ? 'Đã chốt' : 'Đang mở'}
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', gap: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px' }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: 600 }}>T.MẶT HT</div>
                          <div style={{ color: 'white', fontSize: '0.9rem', fontWeight: 800 }}>{formatCurrency(h.systemCash)}</div>
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: 600 }}>T.MẶT ĐẾM</div>
                          <div style={{ color: h.actualCash < h.systemCash ? '#ef4444' : 'white', fontSize: '0.9rem', fontWeight: 800 }}>{formatCurrency(h.actualCash)}</div>
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: 600 }}>C.KHOẢN</div>
                          <div style={{ color: 'white', fontSize: '0.9rem', fontWeight: 800 }}>{formatCurrency(h.systemTransfer)}</div>
                        </div>
                      </div>
                      
                      {h.notes && (
                        <div style={{ marginTop: '12px', background: 'rgba(255,255,255,0.05)', padding: '8px', borderRadius: '8px', color: '#cbd5e1', fontSize: '0.8rem', display: 'flex', gap: '6px' }}>
                          <FileText size={14} style={{ flexShrink: 0, marginTop: '2px' }} />
                          {h.notes}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default ShiftHandover;
