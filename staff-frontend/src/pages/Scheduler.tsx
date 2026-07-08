import React, { useEffect, useState, useRef } from 'react';
import { 
  Calendar as CalendarIcon, Building2, Clock, Trophy, 
  ChevronLeft, ChevronRight, Plus, Loader2, RefreshCw,
  ShieldAlert, User, Search, X, CheckCircle2, Phone, MapPin
} from 'lucide-react';
import api from '../utils/api';

interface SportField {
  id: number;
  name: string;
  facilityName: string;
  fieldTypeName: string;
  basePrice: number;
  managerId: number | null;
  managerName: string;
  status: string;
}

interface Facility {
  id: number;
  name: string;
  address: string;
  phoneContact: string;
}

interface Booking {
  id: number;
  userId: number;
  sportFieldId: number;
  sportFieldName: string;
  facilityName: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  totalPrice: number;
  deposit: number;
  status: string;
}

const timeSlots = [
  { start: '06:00:00', end: '07:00:00', label: '06:00 - 07:00' },
  { start: '07:00:00', end: '08:00:00', label: '07:00 - 08:00' },
  { start: '08:00:00', end: '09:00:00', label: '08:00 - 09:00' },
  { start: '09:00:00', end: '10:00:00', label: '09:00 - 10:00' },
  { start: '10:00:00', end: '11:00:00', label: '10:00 - 11:00' },
  { start: '11:00:00', end: '12:00:00', label: '11:00 - 12:00' },
  { start: '12:00:00', end: '13:00:00', label: '12:00 - 13:00' },
  { start: '13:00:00', end: '14:00:00', label: '13:00 - 14:00' },
  { start: '14:00:00', end: '15:00:00', label: '14:00 - 15:00' },
  { start: '15:00:00', end: '16:00:00', label: '15:00 - 16:00' },
  { start: '16:00:00', end: '17:00:00', label: '16:00 - 17:00' },
  { start: '17:00:00', end: '18:00:00', label: '17:00 - 18:00' },
  { start: '18:00:00', end: '19:00:00', label: '18:00 - 19:00' },
  { start: '19:00:00', end: '20:00:00', label: '19:00 - 20:00' },
  { start: '20:00:00', end: '21:00:00', label: '20:00 - 21:00' },
  { start: '21:00:00', end: '22:00:00', label: '21:00 - 22:00' },
];

const Scheduler: React.FC = () => {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [fields, setFields] = useState<SportField[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  
  const [selectedFacilityName, setSelectedFacilityName] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [toast, setToast] = useState<{ show: boolean; message: string } | null>(null);

  // Walk-in booking state
  const [activeCell, setActiveCell] = useState<{ field: SportField; slot: typeof timeSlots[0] } | null>(null);
  const [isQuickBookingOpen, setIsQuickBookingOpen] = useState(false);
  const [guestPhone, setGuestPhone] = useState('');
  const [guestName, setGuestName] = useState('');
  const [isSearchingPhone, setIsSearchingPhone] = useState(false);
  const [isLoyalGuest, setIsLoyalGuest] = useState(false);

  // Booking detail state
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isBookingDetailOpen, setIsBookingDetailOpen] = useState(false);

  const showToast = (message: string) => {
    setToast({ show: true, message });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchData = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [facRes, fieldRes, bookingRes] = await Promise.all([
        api.get('/facilities'),
        api.get('/fields'),
        api.get('/bookings/admin/all')
      ]);

      const facList = facRes.data || [];
      const fieldList = fieldRes.data || [];
      const bookingList = bookingRes.data || [];

      setFacilities(facList);
      setFields(fieldList);
      setBookings(bookingList);

      if (facList.length > 0 && !selectedFacilityName) {
        setSelectedFacilityName(facList[0].name);
      }
    } catch (error) {
      console.error('Error fetching scheduler data:', error);
      showToast('⚠️ Không thể tải dữ liệu từ máy chủ.');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // WebSocket sync
    let ws: WebSocket | null = null;
    let reconnectTimeout: any = null;
    let isMounted = true;

    const connectWebSocket = () => {
      if (!isMounted) return;
      const baseApiUrl = api.defaults.baseURL || 'http://localhost:8080/api';
      const wsUrl = baseApiUrl.replace(/^http/, 'ws').replace(/\/api\/?$/, '/ws-bookings');

      ws = new WebSocket(wsUrl);

      ws.onmessage = (event) => {
        if (event.data === 'REFRESH_BOOKINGS') {
          fetchData(true);
        }
      };

      ws.onclose = () => {
        if (isMounted) {
          reconnectTimeout = setTimeout(connectWebSocket, 5000);
        }
      };
      ws.onerror = () => ws?.close();
    };

    connectWebSocket();
    return () => {
      isMounted = false;
      if (ws) ws.close();
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
    };
  }, []);

  // Filter fields belonging to selected facility
  const filteredFields = fields.filter(f => f.facilityName === selectedFacilityName);

  // Helper: check if a booking exists in slot
  const getBookingForSlot = (fieldId: number, startTimeStr: string) => {
    return bookings.find(b => {
      if (b.sportFieldId !== fieldId) return false;
      if (b.bookingDate !== selectedDate) return false;
      if (b.status === 'CANCELLED') return false;
      
      const [bHour, bMin] = b.startTime.split(':');
      const [sHour, sMin] = startTimeStr.split(':');
      return parseInt(bHour) === parseInt(sHour) && parseInt(bMin) === parseInt(sMin);
    });
  };

  // Date Navigation
  const changeDate = (days: number) => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + days);
    setSelectedDate(current.toISOString().split('T')[0]);
  };

  // Walk-in booking handling
  const handlePhoneChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setGuestPhone(val);
    if (val.length >= 9) {
      setIsSearchingPhone(true);
      try {
        const response = await api.get(`/users/by-phone/${val}`);
        if (response.data) {
          setGuestName(response.data.fullName || response.data.username);
          setIsLoyalGuest(true);
        }
      } catch (err) {
        setIsLoyalGuest(false);
      } finally {
        setIsSearchingPhone(false);
      }
    } else {
      setIsLoyalGuest(false);
    }
  };

  const handleCreateWalkInBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCell) return;
    if (!guestPhone.trim() || !guestName.trim()) {
      alert('Vui lòng nhập số điện thoại và họ tên khách hàng.');
      return;
    }

    setActionLoading(true);
    try {
      const payload = {
        sportFieldId: activeCell.field.id,
        bookingDate: selectedDate,
        startTime: activeCell.slot.start,
        endTime: activeCell.slot.end,
        customerName: guestName,
        customerPhone: guestPhone
      };

      await api.post('/bookings/admin/create-walk-in', payload);
      showToast(`🎉 Đã xếp lịch cho ${guestName} thành công!`);
      closeWalkInModal();
      fetchData(true);
    } catch (error: any) {
      alert(error.response?.data || 'Không thể đặt sân. Có thể đã trùng lịch.');
    } finally {
      setActionLoading(false);
    }
  };

  const closeWalkInModal = () => {
    setIsQuickBookingOpen(false);
    setActiveCell(null);
    setGuestName('');
    setGuestPhone('');
    setIsLoyalGuest(false);
  };

  const handleUpdateStatus = async (bookingId: number, status: string) => {
    if (!window.confirm(`XÁC NHẬN: Thay đổi trạng thái lịch đặt #${bookingId} thành ${status}?`)) return;
    setActionLoading(true);
    try {
      await api.put(`/bookings/admin/${bookingId}/status`, { status });
      showToast(`✅ Đã cập nhật trạng thái đơn #${bookingId}.`);
      setIsBookingDetailOpen(false);
      setSelectedBooking(null);
      fetchData(true);
    } catch (err: any) {
      alert(err.response?.data || 'Gặp lỗi khi cập nhật trạng thái.');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return { bg: 'rgba(245, 158, 11, 0.1)', border: 'rgba(245, 158, 11, 0.3)', textColor: '#fbbf24', label: 'Chờ Duyệt' };
      case 'CONFIRMED':
        return { bg: 'rgba(59, 130, 246, 0.1)', border: 'rgba(59, 130, 246, 0.3)', textColor: '#60a5fa', label: 'Đã Nhận' };
      case 'PLAYING':
        return { bg: 'rgba(16, 185, 129, 0.1)', border: 'rgba(16, 185, 129, 0.3)', textColor: '#34d399', label: 'Đang Đá' };
      case 'COMPLETED':
        return { bg: 'rgba(167, 139, 250, 0.1)', border: 'rgba(167, 139, 250, 0.3)', textColor: '#a78bfa', label: 'Hoàn Tất' };
      default:
        return { bg: 'rgba(255, 255, 255, 0.05)', border: 'rgba(255, 255, 255, 0.1)', textColor: '#ffffff', label: status };
    }
  };

  return (
    <div style={{ padding: '1.25rem', height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Toast Notification */}
      {toast && toast.show && (
        <div style={{
          position: 'fixed', top: '20px', right: '20px', zIndex: 9999,
          background: 'rgba(16, 185, 129, 0.2)', backdropFilter: 'blur(10px)', border: '1px solid rgba(16, 185, 129, 0.4)',
          color: '#10b981', padding: '12px 20px', borderRadius: '12px', fontWeight: 700, fontSize: '0.85rem',
          boxShadow: '0 4px 15px rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', gap: '10px',
          animation: 'fadeInModal 0.3s ease-out'
        }}>
          {toast.message}
        </div>
      )}

      {/* Header controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexShrink: 0 }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 900, color: 'white', letterSpacing: '-0.5px', margin: 0 }}>LỊCH BIỂU (SCHEDULER)</h2>
          <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '4px' }}>Hệ thống sơ đồ lưới thời gian thực.</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {/* Facility Filter */}
          <div style={{ display: 'flex', alignItems: 'center', background: '#111827', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', padding: '4px 12px' }}>
            <Building2 size={16} color="#94a3b8" style={{ marginRight: '8px' }} />
            <select
              value={selectedFacilityName}
              onChange={(e) => setSelectedFacilityName(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: 'white', fontWeight: 800, fontSize: '0.85rem', outline: 'none', cursor: 'pointer', padding: '8px 0' }}
            >
              {facilities.map(f => (
                <option key={f.id} value={f.name}>{f.name}</option>
              ))}
            </select>
          </div>

          {/* Date Navigator */}
          <div style={{ display: 'flex', alignItems: 'center', background: '#111827', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', padding: '4px' }}>
            <button onClick={() => changeDate(-1)} style={{ background: 'transparent', border: 'none', color: 'white', padding: '6px', cursor: 'pointer', borderRadius: '8px' }}>
              <ChevronLeft size={18} />
            </button>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <CalendarIcon size={14} color="#3b82f6" style={{ position: 'absolute', left: '10px' }} />
              <input 
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                style={{ background: 'transparent', border: 'none', color: 'white', fontWeight: 800, fontSize: '0.85rem', padding: '6px 10px 6px 32px', outline: 'none', cursor: 'pointer' }}
              />
            </div>
            <button onClick={() => changeDate(1)} style={{ background: 'transparent', border: 'none', color: 'white', padding: '6px', cursor: 'pointer', borderRadius: '8px' }}>
              <ChevronRight size={18} />
            </button>
          </div>

          <button onClick={() => fetchData()} style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.05)', color: 'white', width: '42px', height: '42px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* Scheduler Grid */}
      {loading ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <Loader2 className="animate-spin text-primary" size={40} />
          <p style={{ marginTop: '1rem', fontWeight: 800, color: '#94a3b8', fontSize: '0.85rem' }}>ĐANG ĐỒNG BỘ DỮ LIỆU...</p>
        </div>
      ) : filteredFields.length === 0 ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#111827', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.03)' }}>
          <ShieldAlert size={48} color="#ef4444" style={{ marginBottom: '1rem', opacity: 0.8 }} />
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'white' }}>Chưa cấu hình sân</h3>
          <p style={{ color: '#64748b', fontSize: '0.85rem', marginTop: '0.5rem' }}>Cơ sở này hiện chưa có sân nào được tạo trên hệ thống.</p>
        </div>
      ) : (
        <div style={{ flex: 1, background: '#111827', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '20px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{ overflow: 'auto', flex: 1, position: 'relative' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
              <thead>
                <tr>
                  <th style={{ padding: '16px', fontSize: '0.75rem', fontWeight: 900, color: '#94a3b8', textTransform: 'uppercase', width: '120px', position: 'sticky', top: 0, left: 0, background: '#0f172a', zIndex: 20, borderBottom: '1px solid rgba(255,255,255,0.05)', borderRight: '1px solid rgba(255,255,255,0.05)' }}>
                    Thời gian
                  </th>
                  {filteredFields.map(field => (
                    <th key={field.id} style={{ padding: '16px', position: 'sticky', top: 0, background: '#0f172a', zIndex: 10, borderBottom: '1px solid rgba(255,255,255,0.05)', borderRight: '1px solid rgba(255,255,255,0.02)' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.9rem', fontWeight: 900, color: 'white' }}>{field.name}</span>
                        <span style={{ fontSize: '0.65rem', fontWeight: 800, color: '#3b82f6', background: 'rgba(59, 130, 246, 0.1)', padding: '2px 8px', borderRadius: '10px' }}>
                          {field.fieldTypeName}
                        </span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {timeSlots.map((slot, sIdx) => (
                  <tr key={sIdx}>
                    <td style={{ padding: '0', position: 'sticky', left: 0, background: '#0f172a', zIndex: 10, borderBottom: '1px solid rgba(255,255,255,0.02)', borderRight: '1px solid rgba(255,255,255,0.05)', height: '80px', verticalAlign: 'top' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#64748b', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Clock size={12} /> {slot.start.substring(0, 5)}
                      </div>
                    </td>

                    {filteredFields.map(field => {
                      const booking = getBookingForSlot(field.id, slot.start);
                      
                      return (
                        <td key={field.id} style={{ padding: '4px', borderBottom: '1px solid rgba(255,255,255,0.02)', borderRight: '1px solid rgba(255,255,255,0.02)', verticalAlign: 'top', position: 'relative' }}>
                          {booking ? (
                            <div 
                              onClick={() => { setSelectedBooking(booking); setIsBookingDetailOpen(true); }}
                              style={{
                                background: getStatusColor(booking.status).bg,
                                border: `1px solid ${getStatusColor(booking.status).border}`,
                                borderRadius: '12px',
                                padding: '12px',
                                height: 'calc(100% - 8px)',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                position: 'relative',
                                overflow: 'hidden'
                              }}
                              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                            >
                              <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: getStatusColor(booking.status).textColor }}></div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                                <span style={{ fontWeight: 900, fontSize: '0.75rem', color: getStatusColor(booking.status).textColor }}>#{booking.id}</span>
                                <span style={{ fontSize: '0.6rem', fontWeight: 800, padding: '2px 6px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', color: getStatusColor(booking.status).textColor }}>
                                  {getStatusColor(booking.status).label}
                                </span>
                              </div>
                              <div style={{ fontSize: '0.75rem', color: 'white', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                <User size={12} color="#94a3b8" /> Khách ID: {booking.userId}
                              </div>
                            </div>
                          ) : (
                            <div 
                              onClick={() => { setActiveCell({ field, slot }); setIsQuickBookingOpen(true); }}
                              style={{
                                height: 'calc(100% - 8px)',
                                borderRadius: '12px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'rgba(255,255,255,0)',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                fontWeight: 800,
                                fontSize: '0.75rem'
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
                                e.currentTarget.style.color = 'rgba(255,255,255,0.4)';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'transparent';
                                e.currentTarget.style.color = 'rgba(255,255,255,0)';
                              }}
                            >
                              <Plus size={14} style={{ marginRight: '4px' }} /> BOOK
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Quick Booking Modal (Walk-in) */}
      {isQuickBookingOpen && activeCell && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000,
          animation: 'fadeInModal 0.2s ease-out'
        }}>
          <div style={{ 
            background: '#111827', width: '480px', borderRadius: '24px', 
            border: '1px solid rgba(255,255,255,0.05)', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', overflow: 'hidden'
          }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 900, color: 'white', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                  <Plus color="#3b82f6" size={20} /> TẠO ĐƠN WALK-IN
                </h3>
                <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '4px 0 0 0' }}>{activeCell.field.facilityName} - {activeCell.field.name}</p>
              </div>
              <button onClick={closeWalkInModal} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', width: '32px', height: '32px', borderRadius: '50%', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={16} />
              </button>
            </div>

            <div style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', gap: '15px', marginBottom: '1.5rem', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.03)' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 700, marginBottom: '4px' }}>Thời gian</div>
                  <div style={{ fontSize: '0.9rem', color: 'white', fontWeight: 800 }}>{selectedDate} ({activeCell.slot.label})</div>
                </div>
                <div style={{ width: '1px', background: 'rgba(255,255,255,0.05)' }}></div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 700, marginBottom: '4px' }}>Giá sân (tạm tính)</div>
                  <div style={{ fontSize: '0.9rem', color: '#10b981', fontWeight: 800 }}>{activeCell.field.basePrice?.toLocaleString()} ₫</div>
                </div>
              </div>

              <form onSubmit={handleCreateWalkInBooking} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 700, display: 'block', marginBottom: '6px' }}>Số điện thoại khách hàng *</label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <Phone size={16} color="#64748b" style={{ position: 'absolute', left: '12px' }} />
                    <input 
                      type="text" 
                      placeholder="Nhập SĐT để tự điền thông tin..."
                      value={guestPhone}
                      onChange={handlePhoneChange}
                      required
                      style={{ width: '100%', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', padding: '12px 12px 12px 36px', borderRadius: '12px', fontSize: '0.9rem', outline: 'none' }}
                    />
                    {isSearchingPhone && <Loader2 size={16} className="animate-spin" color="#3b82f6" style={{ position: 'absolute', right: '12px' }} />}
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 700, display: 'block', marginBottom: '6px' }}>Họ và tên khách hàng *</label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <User size={16} color="#64748b" style={{ position: 'absolute', left: '12px' }} />
                    <input 
                      type="text" 
                      placeholder="Tên khách hàng"
                      value={guestName}
                      onChange={e => setGuestName(e.target.value)}
                      required
                      style={{ width: '100%', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', padding: '12px 12px 12px 36px', borderRadius: '12px', fontSize: '0.9rem', outline: 'none' }}
                    />
                    {isLoyalGuest && (
                      <span style={{ position: 'absolute', right: '12px', fontSize: '0.7rem', color: '#10b981', fontWeight: 800, background: 'rgba(16, 185, 129, 0.15)', padding: '2px 6px', borderRadius: '4px' }}>
                        Khách Quen
                      </span>
                    )}
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={actionLoading}
                  style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', border: 'none', color: 'white', padding: '14px', borderRadius: '12px', fontWeight: 800, fontSize: '0.95rem', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginTop: '0.5rem', boxShadow: '0 4px 15px rgba(59, 130, 246, 0.3)' }}
                >
                  {actionLoading ? <Loader2 size={18} className="animate-spin" /> : <><CheckCircle2 size={18} /> TẠO ĐƠN VÀ GIỮ CHỖ</>}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Booking Details Modal */}
      {isBookingDetailOpen && selectedBooking && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000,
          animation: 'fadeInModal 0.2s ease-out'
        }}>
          <div style={{ 
            background: '#111827', width: '480px', borderRadius: '24px', 
            border: '1px solid rgba(255,255,255,0.05)', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', overflow: 'hidden'
          }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 900, color: 'white', margin: 0 }}>CHI TIẾT LỊCH ĐẶT #{selectedBooking.id}</h3>
              <button onClick={() => setIsBookingDetailOpen(false)} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', width: '32px', height: '32px', borderRadius: '50%', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={16} />
              </button>
            </div>

            <div style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
                  <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Trạng thái</span>
                  <span style={{ color: getStatusColor(selectedBooking.status).textColor, fontWeight: 900, fontSize: '0.85rem' }}>{getStatusColor(selectedBooking.status).label}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
                  <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Cơ sở</span>
                  <span style={{ color: 'white', fontWeight: 800, fontSize: '0.85rem' }}>{selectedBooking.facilityName}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
                  <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Sân</span>
                  <span style={{ color: 'white', fontWeight: 800, fontSize: '0.85rem' }}>{selectedBooking.sportFieldName}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
                  <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Ngày / Giờ</span>
                  <span style={{ color: 'white', fontWeight: 800, fontSize: '0.85rem' }}>{selectedBooking.bookingDate} | {selectedBooking.startTime.substring(0, 5)} - {selectedBooking.endTime.substring(0, 5)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
                  <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Khách hàng (ID)</span>
                  <span style={{ color: 'white', fontWeight: 800, fontSize: '0.85rem' }}>#{selectedBooking.userId}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '4px' }}>
                  <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Giá trị đơn</span>
                  <span style={{ color: '#10b981', fontWeight: 900, fontSize: '1rem' }}>{selectedBooking.totalPrice?.toLocaleString()} ₫</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                {selectedBooking.status === 'PENDING' && (
                  <button onClick={() => handleUpdateStatus(selectedBooking.id, 'CONFIRMED')} disabled={actionLoading} style={{ flex: 1, background: '#3b82f6', color: 'white', border: 'none', padding: '12px', borderRadius: '12px', fontWeight: 800, cursor: 'pointer' }}>
                    DUYỆT ĐƠN (CONFIRM)
                  </button>
                )}
                {selectedBooking.status === 'CONFIRMED' && (
                  <button onClick={() => handleUpdateStatus(selectedBooking.id, 'PLAYING')} disabled={actionLoading} style={{ flex: 1, background: '#10b981', color: 'white', border: 'none', padding: '12px', borderRadius: '12px', fontWeight: 800, cursor: 'pointer' }}>
                    CHECK-IN VÀO SÂN
                  </button>
                )}
                {(selectedBooking.status === 'PENDING' || selectedBooking.status === 'CONFIRMED') && (
                  <button onClick={() => handleUpdateStatus(selectedBooking.id, 'CANCELLED')} disabled={actionLoading} style={{ background: 'transparent', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '12px', borderRadius: '12px', fontWeight: 800, cursor: 'pointer' }}>
                    HỦY LỊCH
                  </button>
                )}
                {selectedBooking.status === 'PLAYING' && (
                  <button style={{ flex: 1, background: '#8b5cf6', color: 'white', border: 'none', padding: '12px', borderRadius: '12px', fontWeight: 800, cursor: 'pointer' }}>
                    ĐẾN TRANG POS ĐỂ THANH TOÁN...
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Scheduler;
