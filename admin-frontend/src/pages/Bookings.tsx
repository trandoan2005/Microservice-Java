import React, { useEffect, useState } from 'react';
import { Search, Loader2, CheckCircle, XCircle, Clock, MapPin, Calendar, CreditCard, Filter, Box } from 'lucide-react';
import api from '../utils/api';

interface Booking {
  id: number;
  userId: number;
  sportFieldName: string;
  facilityName: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  totalPrice: number;
  deposit: number;
  status: string;
  userName: string;
  userPhone: string;
  userEmail: string;
}

const playNotificationSound = () => {
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc1 = audioCtx.createOscillator();
    const gain1 = audioCtx.createGain();
    osc1.connect(gain1);
    gain1.connect(audioCtx.destination);
    
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5 note
    gain1.gain.setValueAtTime(0.06, audioCtx.currentTime);
    gain1.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
    
    osc1.start(audioCtx.currentTime);
    osc1.stop(audioCtx.currentTime + 0.15);
    
    setTimeout(() => {
      const osc2 = audioCtx.createOscillator();
      const gain2 = audioCtx.createGain();
      osc2.connect(gain2);
      gain2.connect(audioCtx.destination);
      
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(880.00, audioCtx.currentTime); // A5 note
      gain2.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gain2.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
      
      osc2.start(audioCtx.currentTime);
      osc2.stop(audioCtx.currentTime + 0.3);
    }, 100);
  } catch (error) {
    console.warn('AudioContext is blocked or unsupported:', error);
  }
};

const Bookings: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showToast, setShowToast] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [editDate, setEditDate] = useState('');
  const [editStart, setEditStart] = useState('');
  const [editEnd, setEditEnd] = useState('');

  const showNotification = (message: string) => {
    setToastMessage(message);
    setShowToast(true);
    playNotificationSound();
    setTimeout(() => {
      setShowToast(false);
    }, 4500);
  };

  const fetchData = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await api.get('/bookings/admin/all');
      setBookings(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    let ws: WebSocket | null = null;
    let reconnectTimeout: any = null;
    let isMounted = true;

    const connectWebSocket = () => {
      if (!isMounted) return;

      const baseApiUrl = api.defaults.baseURL || 'http://localhost:8080/api';
      const wsUrl = baseApiUrl.replace(/^http/, 'ws').replace(/\/api\/?$/, '/ws-bookings');

      console.log('Connecting to WebSocket:', wsUrl);
      ws = new WebSocket(wsUrl);

      ws.onmessage = (event) => {
        if (event.data === 'REFRESH_BOOKINGS') {
          console.log('Received REFRESH_BOOKINGS signal. Reloading...');
          fetchData(true); // Silent reload
          showNotification('Phát hiện thay đổi lịch đặt sân! Hệ thống đã tự động cập nhật.');
        }
      };

      ws.onclose = () => {
        console.log('WebSocket closed. Attempting reconnect in 5s...');
        if (isMounted) {
          reconnectTimeout = setTimeout(connectWebSocket, 5000);
        }
      };

      ws.onerror = (err) => {
        console.error('WebSocket error:', err);
        ws?.close();
      };
    };

    connectWebSocket();

    return () => {
      isMounted = false;
      if (ws) ws.close();
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
    };
  }, []);

  const openDetailsModal = (b: Booking) => {
    setSelectedBooking(b);
    setEditDate(b.bookingDate);
    setEditStart(b.startTime.substring(0, 5));
    setEditEnd(b.endTime.substring(0, 5));
    setShowDetailsModal(true);
  };

  const handleModifyBooking = async () => {
    if (!selectedBooking) return;
    try {
      const start = editStart.length <= 5 ? editStart + ':00' : editStart;
      const end = editEnd.length <= 5 ? editEnd + ':00' : editEnd;

      await api.put(`/bookings/admin/${selectedBooking.id}/modify`, {
        bookingDate: editDate,
        startTime: start,
        endTime: end
      });
      alert('Đã dời lịch thành công!');
      fetchData();
      setShowDetailsModal(false);
    } catch (error: any) {
      alert(error.response?.data?.message || error.response?.data || 'Không thể dời lịch (có thể giờ bị trùng).');
    }
  };

  const updateStatus = async (id: number, newStatus: string) => {
    if (window.confirm(`XÁC NHẬN: Thay đổi trạng thái đơn #${id} thành ${newStatus}?`)) {
      try {
        await api.put(`/bookings/admin/${id}/status`, { status: newStatus });
        fetchData();
      } catch (error: any) {
        console.error('Error updating booking status:', error);
      }
    }
  };

  const filteredBookings = bookings.filter(b => 
    b.sportFieldName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.facilityName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.id.toString().includes(searchTerm)
  );

  const getStatusStyle = (status: string) => {
    switch(status) {
      case 'PENDING': return { bg: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', label: 'CHỜ DUYỆT' };
      case 'CONFIRMED': return { bg: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', label: 'ĐÃ TIẾP NHẬN' };
      case 'COMPLETED': return { bg: 'rgba(16, 185, 129, 0.1)', color: '#10b981', label: 'HOÀN TẤT' };
      case 'CANCELLED': return { bg: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', label: 'ĐÃ HỦY BỎ' };
      default: return { bg: 'rgba(255,255,255,0.05)', color: 'white', label: status };
    }
  };

  return (
    <div className="animate-fadeIn">
      {/* Header Section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '2rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.5rem' }}>
             <Calendar size={18} color="var(--color-primary)" />
             <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Hồ sơ điều phối</span>
          </div>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 900, letterSpacing: '-1px' }}>QUẢN LÝ LỊCH ĐẶT</h2>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
           <div className="header-search" style={{ width: '350px', background: 'var(--color-card)', border: '1px solid var(--color-border)' }}>
              <Search size={18} color="var(--color-text-muted)" />
              <input 
                type="text" 
                placeholder="Tìm mã đơn, tên khách, sân..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ background: 'transparent', border: 'none', color: 'white', padding: '10px', width: '100%', outline: 'none' }}
              />
           </div>
           <button className="btn btn-secondary" style={{ width: '50px', padding: '0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Filter size={20} />
           </button>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '100px', textAlign: 'center' }}>
          <Loader2 className="animate-spin text-primary" size={60} />
          <p style={{ marginTop: '1.5rem', fontWeight: 800, color: 'var(--color-text-muted)' }}>ĐANG TRUY XUẤT DỮ LIỆU ĐƠN HÀNG...</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
           {filteredBookings.length > 0 ? (
              filteredBookings.map((b, idx) => {
               const style = getStatusStyle(b.status);
               return (
                 <div key={b.id} className="card animate-slideUp" style={{ animationDelay: `${idx * 0.05}s`, padding: '1.5rem 2rem', display: 'grid', gridTemplateColumns: '80px 1.5fr 1.5fr 1fr 1fr 220px', alignItems: 'center', gap: '2rem' }}>
                    <div style={{ fontSize: '1rem', fontWeight: 900, color: 'var(--color-text-muted)' }}>#{b.id}</div>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                       <span style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--color-text-muted)' }}>DỊCH VỤ & CƠ SỞ</span>
                       <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{b.sportFieldName}</div>
                       <div style={{ fontSize: '0.75rem', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <MapPin size={12} /> {b.facilityName}
                       </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                       <span style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--color-text-muted)' }}>LỊCH TRÌNH</span>
                       <div style={{ fontWeight: 800 }}>{b.bookingDate}</div>
                       <div style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--color-text-muted)' }}>
                          <Clock size={12} /> {b.startTime} - {b.endTime}
                       </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                       <span style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--color-text-muted)' }}>DOANH THU</span>
                       <div style={{ fontWeight: 900, fontSize: '1.2rem', color: 'var(--color-secondary)' }}>{b.totalPrice?.toLocaleString()} ₫</div>
                       <div style={{ fontSize: '0.65rem', color: '#f59e0b', fontWeight: 800 }}>CỌC: {b.deposit?.toLocaleString()} ₫</div>
                    </div>

                    <div>
                       <span style={{ padding: '6px 12px', borderRadius: '100px', background: style.bg, color: style.color, fontSize: '0.65rem', fontWeight: 900, letterSpacing: '0.5px' }}>
                          {style.label}
                       </span>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                       <button className="btn btn-secondary" style={{ padding: '8px 12px', fontSize: '0.75rem' }} onClick={() => openDetailsModal(b)}>CHI TIẾT</button>
                       {b.status === 'PENDING' && (
                          <button className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.75rem' }} onClick={() => updateStatus(b.id, 'CONFIRMED')}>NHẬN</button>
                       )}
                       {b.status === 'CONFIRMED' && (
                          <button className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.75rem', background: 'var(--color-secondary)' }} onClick={() => updateStatus(b.id, 'COMPLETED')}>HOÀN TẤT</button>
                       )}
                       {(b.status === 'PENDING' || b.status === 'CONFIRMED') && (
                          <button className="btn btn-secondary" style={{ padding: '8px 12px', color: '#ef4444' }} onClick={() => updateStatus(b.id, 'CANCELLED')}>
                             <XCircle size={18} />
                          </button>
                       )}
                    </div>
                 </div>
               );
             })
           ) : (
             <div className="card" style={{ padding: '4rem', textAlign: 'center' }}>
                <div style={{ opacity: 0.3, marginBottom: '1rem' }}><Box size={60} /></div>
                <p style={{ fontWeight: 800, color: 'var(--color-text-muted)' }}>HỆ THỐNG KHÔNG TÌM THẤY DỮ LIỆU PHÙ HỢP</p>
             </div>
           )}
        </div>
      )}

      {/* Booking Details Modal */}
      {showDetailsModal && selectedBooking && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card animate-slideUp" style={{ width: '100%', maxWidth: '600px', padding: '2.5rem', position: 'relative' }}>
            <button 
              onClick={() => setShowDetailsModal(false)}
              style={{ position: 'absolute', top: '20px', right: '20px', background: 'transparent', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}
            >
              <XCircle size={24} />
            </button>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 900, marginBottom: '2rem' }}>CHI TIẾT ĐƠN ĐẶT SÂN #{selectedBooking.id}</h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
              <div>
                <h3 style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '10px' }}>THÔNG TIN KHÁCH HÀNG</h3>
                <p style={{ fontWeight: 800, fontSize: '1.1rem' }}>{selectedBooking.userName}</p>
                <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>SĐT: {selectedBooking.userPhone}</p>
                <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Email: {selectedBooking.userEmail}</p>
              </div>
              <div>
                <h3 style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '10px' }}>THÔNG TIN SÂN</h3>
                <p style={{ fontWeight: 800, fontSize: '1.1rem' }}>{selectedBooking.sportFieldName}</p>
                <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Cơ sở: {selectedBooking.facilityName}</p>
                <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginTop: '8px' }}>Trạng thái: 
                  <span style={{ marginLeft: '8px', padding: '4px 8px', borderRadius: '4px', background: getStatusStyle(selectedBooking.status).bg, color: getStatusStyle(selectedBooking.status).color, fontSize: '0.7rem', fontWeight: 800 }}>
                    {getStatusStyle(selectedBooking.status).label}
                  </span>
                </p>
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--color-border)', marginBottom: '2rem' }} />

            <h3 style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '10px' }}>ĐIỀU CHỈNH LỊCH TRÌNH</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '5px' }}>Ngày đặt</label>
                <input type="date" value={editDate} onChange={e => setEditDate(e.target.value)} style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--color-border)', color: 'white', borderRadius: '8px' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '5px' }}>Bắt đầu</label>
                <input type="time" value={editStart} onChange={e => setEditStart(e.target.value)} style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--color-border)', color: 'white', borderRadius: '8px' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '5px' }}>Kết thúc</label>
                <input type="time" value={editEnd} onChange={e => setEditEnd(e.target.value)} style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--color-border)', color: 'white', borderRadius: '8px' }} />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <button className="btn btn-secondary" onClick={() => setShowDetailsModal(false)}>ĐÓNG</button>
              {(selectedBooking.status === 'PENDING' || selectedBooking.status === 'CONFIRMED') && (
                <button className="btn btn-primary" onClick={handleModifyBooking}>LƯU THAY ĐỔI LỊCH</button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Real-time notification Toast */}
      {showToast && (
        <div style={{
          position: 'fixed',
          top: '24px',
          right: '24px',
          background: 'rgba(15, 23, 42, 0.95)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(99, 102, 241, 0.5)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          borderRadius: '16px',
          padding: '16px 24px',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          zIndex: 9999,
          animation: 'wsSlideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
          maxWidth: '400px',
          borderLeft: '4px solid var(--color-primary)'
        }}>
          <div style={{
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            background: '#10b981',
            boxShadow: '0 0 10px #10b981, 0 0 20px #10b981',
          }} />
          <span style={{ fontSize: '0.85rem', fontWeight: 800, letterSpacing: '0.2px', color: '#f8fafc' }}>
            {toastMessage}
          </span>
        </div>
      )}

      <style>{`
        @keyframes wsSlideIn {
          from { transform: translateX(120%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default Bookings;
