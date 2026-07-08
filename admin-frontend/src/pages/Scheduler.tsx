import React, { useEffect, useState } from 'react';
import { 
  Calendar as CalendarIcon, Building2, MapPin, Clock, Trophy, 
  ChevronLeft, ChevronRight, Plus, Loader2, RefreshCw, Info, 
  Check, X, ShieldAlert, DollarSign, User, CalendarDays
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

  // Modal states
  const [activeCell, setActiveCell] = useState<{ field: SportField; slot: typeof timeSlots[0] } | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isQuickBookingOpen, setIsQuickBookingOpen] = useState(false);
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
          fetchData(true); // Silent reload
          showToast('🔔 Lịch biểu vừa tự động cập nhật thời gian thực.');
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

      // Extract hours and minutes to match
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

  // Quick booking submit
  const handleQuickBooking = async () => {
    if (!activeCell) return;
    setActionLoading(true);
    try {
      await api.post('/bookings', {
        sportFieldId: activeCell.field.id,
        bookingDate: selectedDate,
        startTime: activeCell.slot.start,
        endTime: activeCell.slot.end
      });
      showToast(`🎉 Đã tạo lịch đặt thành công cho ${activeCell.field.name}!`);
      setIsQuickBookingOpen(false);
      setActiveCell(null);
      fetchData(true);
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data || 'Không thể đặt sân. Khung giờ này có thể đã trùng lịch.');
    } finally {
      setActionLoading(false);
    }
  };

  // Update status from modal
  const handleUpdateStatus = async (bookingId: number, status: string) => {
    if (!window.confirm(`XÁC NHẬN: Thay đổi trạng thái lịch đặt #${bookingId} thành ${status}?`)) return;
    setActionLoading(true);
    try {
      await api.put(`/bookings/admin/${bookingId}/status`, { status });
      showToast(`✅ Đã cập nhật đơn #${bookingId} thành ${status}!`);
      setIsBookingDetailOpen(false);
      setSelectedBooking(null);
      fetchData(true);
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data || 'Gặp lỗi khi cập nhật trạng thái.');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return {
          bg: 'rgba(245, 158, 11, 0.15)',
          border: '1px solid rgba(245, 158, 11, 0.4)',
          textColor: '#fbbf24',
          label: 'Chờ Duyệt'
        };
      case 'CONFIRMED':
        return {
          bg: 'rgba(59, 130, 246, 0.15)',
          border: '1px solid rgba(59, 130, 246, 0.4)',
          textColor: '#60a5fa',
          label: 'Đã Nhận'
        };
      case 'COMPLETED':
        return {
          bg: 'rgba(16, 185, 129, 0.15)',
          border: '1px solid rgba(16, 185, 129, 0.4)',
          textColor: '#34d399',
          label: 'Hoàn Tất'
        };
      default:
        return {
          bg: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          textColor: '#ffffff',
          label: status
        };
    }
  };

  return (
    <div className="animate-fadeIn">
      {/* Header controls */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '2rem', 
        borderBottom: '1px solid var(--color-border)', 
        paddingBottom: '1.5rem',
        flexWrap: 'wrap',
        gap: '1.5rem'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.5rem' }}>
             <CalendarDays size={18} color="var(--color-primary)" />
             <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Thời gian biểu trực quan</span>
          </div>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 900, letterSpacing: '-1px' }}>LỊCH BIỂU SÂN BÃI</h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
          {/* Facility Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Building2 size={18} color="var(--color-text-muted)" />
            <select
              value={selectedFacilityName}
              onChange={(e) => setSelectedFacilityName(e.target.value)}
              style={{
                background: 'var(--color-card)',
                border: '1px solid var(--color-border)',
                borderRadius: '12px',
                padding: '10px 16px',
                color: 'white',
                fontWeight: 800,
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              {facilities.map(f => (
                <option key={f.id} value={f.name}>{f.name}</option>
              ))}
            </select>
          </div>

          {/* Date Navigator */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            background: 'var(--color-card)', 
            border: '1px solid var(--color-border)', 
            borderRadius: '12px',
            padding: '4px'
          }}>
            <button 
              onClick={() => changeDate(-1)}
              style={{ 
                background: 'transparent', 
                border: 'none', 
                color: 'white', 
                padding: '8px', 
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center'
              }}
            >
              <ChevronLeft size={20} />
            </button>
            <input 
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'white',
                fontFamily: 'inherit',
                fontWeight: 800,
                padding: '4px 10px',
                outline: 'none',
                textAlign: 'center',
                cursor: 'pointer'
              }}
            />
            <button 
              onClick={() => changeDate(1)}
              style={{ 
                background: 'transparent', 
                border: 'none', 
                color: 'white', 
                padding: '8px', 
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center'
              }}
            >
              <ChevronRight size={20} />
            </button>
          </div>

          <button 
            className="btn btn-secondary" 
            onClick={() => fetchData()}
            style={{ width: '44px', height: '44px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            title="Đồng bộ dữ liệu"
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '100px', textAlign: 'center' }}>
          <Loader2 className="animate-spin text-primary" size={60} />
          <p style={{ marginTop: '1.5rem', fontWeight: 800, color: 'var(--color-text-muted)' }}>ĐANG PHÂN TÍCH LỊCH BIỂU SÂN BÃI...</p>
        </div>
      ) : filteredFields.length === 0 ? (
        <div className="card" style={{ padding: '5rem', textAlign: 'center' }}>
          <ShieldAlert size={60} color="#ef4444" style={{ marginBottom: '1.5rem', opacity: 0.8 }} />
          <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>Không có sân bãi</h3>
          <p style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>Cơ sở này hiện chưa có sân nào được khai báo trên hệ thống.</p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden', border: '1px solid var(--color-border)' }}>
          <div style={{ overflowX: 'auto', width: '100%' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--color-border)' }}>
                  <th style={{ 
                    padding: '20px', 
                    fontSize: '0.75rem', 
                    fontWeight: 900, 
                    color: 'var(--color-text-muted)', 
                    textTransform: 'uppercase',
                    width: '180px',
                    position: 'sticky',
                    left: 0,
                    background: 'var(--color-card)',
                    zIndex: 10
                  }}>
                    Khung Giờ
                  </th>
                  {filteredFields.map(field => (
                    <th key={field.id} style={{ padding: '20px', minWidth: '180px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span style={{ fontSize: '1.1rem', fontWeight: 900 }}>{field.name}</span>
                        <span style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--color-primary)' }}>
                          {field.fieldTypeName}
                        </span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {timeSlots.map((slot, sIdx) => (
                  <tr key={sIdx} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', height: '75px' }}>
                    {/* Time Column */}
                    <td style={{ 
                      padding: '16px 20px', 
                      fontWeight: 800, 
                      fontSize: '0.875rem',
                      color: 'var(--color-text-muted)',
                      position: 'sticky',
                      left: 0,
                      background: 'var(--color-card)',
                      zIndex: 10,
                      borderRight: '1px solid var(--color-border)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      height: '75px'
                    }}>
                      <Clock size={14} />
                      {slot.label}
                    </td>

                    {/* Fields Cells */}
                    {filteredFields.map(field => {
                      const booking = getBookingForSlot(field.id, slot.start);
                      
                      if (booking) {
                        const statusStyle = getStatusColor(booking.status);
                        return (
                          <td 
                            key={field.id} 
                            style={{ padding: '8px 12px' }}
                          >
                            <div 
                              onClick={() => {
                                setSelectedBooking(booking);
                                setIsBookingDetailOpen(true);
                              }}
                              style={{
                                background: statusStyle.bg,
                                border: statusStyle.border,
                                borderRadius: '12px',
                                padding: '10px 14px',
                                height: '100%',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'center',
                                gap: '4px',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
                              }}
                              className="scheduler-booked-cell"
                            >
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontWeight: 800, fontSize: '0.8rem', color: statusStyle.textColor }}>
                                  #{booking.id} - ĐÃ ĐẶT
                                </span>
                                <span style={{ 
                                  fontSize: '0.6rem', 
                                  fontWeight: 900, 
                                  padding: '2px 6px', 
                                  borderRadius: '100px', 
                                  background: 'rgba(255,255,255,0.08)',
                                  color: statusStyle.textColor
                                }}>
                                  {statusStyle.label}
                                </span>
                              </div>
                              <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <User size={10} /> Khách: #{booking.userId}
                              </span>
                            </div>
                          </td>
                        );
                      }

                      // Empty Slot (Free to Book)
                      return (
                        <td 
                          key={field.id} 
                          style={{ padding: '8px 12px' }}
                        >
                          <div 
                            onClick={() => {
                              setActiveCell({ field, slot });
                              setIsQuickBookingOpen(true);
                            }}
                            style={{
                              border: '1px dashed rgba(255,255,255,0.08)',
                              borderRadius: '12px',
                              height: '58px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px',
                              color: 'rgba(255,255,255,0.2)',
                              cursor: 'pointer',
                              transition: 'all 0.2s',
                              fontWeight: 800,
                              fontSize: '0.75rem'
                            }}
                            className="scheduler-free-cell"
                          >
                            <Plus size={14} /> ĐẶT SÂN
                          </div>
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

      {/* Quick Booking Modal */}
      {isQuickBookingOpen && activeCell && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000,
          animation: 'fadeInModal 0.2s ease-out'
        }}>
          <div className="card" style={{ 
            width: '450px', 
            padding: '2.5rem', 
            border: '1px solid var(--color-border)',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)'
          }}>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Plus color="var(--color-primary)" size={24} /> ĐẶT SÂN NHANH
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '2.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>Cơ sở:</span>
                <span style={{ fontWeight: 800 }}>{activeCell.field.facilityName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>Sân:</span>
                <span style={{ fontWeight: 800 }}>{activeCell.field.name}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>Ngày đặt:</span>
                <span style={{ fontWeight: 800 }}>{selectedDate}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>Khung giờ:</span>
                <span style={{ fontWeight: 800, color: 'var(--color-primary)' }}>{activeCell.slot.label}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>Giá dự kiến:</span>
                <span style={{ fontWeight: 900, color: 'var(--color-secondary)' }}>
                  {activeCell.field.basePrice?.toLocaleString()} ₫
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button 
                className="btn btn-secondary" 
                style={{ flex: 1 }}
                onClick={() => {
                  setIsQuickBookingOpen(false);
                  setActiveCell(null);
                }}
                disabled={actionLoading}
              >
                HỦY BỎ
              </button>
              <button 
                className="btn btn-primary" 
                style={{ flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                onClick={handleQuickBooking}
                disabled={actionLoading}
              >
                {actionLoading ? <Loader2 size={16} className="animate-spin" /> : 'XÁC NHẬN ĐẶT'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Booking Details / Actions Modal */}
      {isBookingDetailOpen && selectedBooking && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000,
          animation: 'fadeInModal 0.2s ease-out'
        }}>
          <div className="card" style={{ 
            width: '480px', 
            padding: '2.5rem', 
            border: '1px solid var(--color-border)',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 900 }}>CHI TIẾT LỊCH ĐẶT #{selectedBooking.id}</h3>
              <button 
                onClick={() => {
                  setIsBookingDetailOpen(false);
                  setSelectedBooking(null);
                }}
                style={{ background: 'transparent', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}
              >
                <X size={24} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '2.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>Tên Sân:</span>
                <span style={{ fontWeight: 800 }}>{selectedBooking.sportFieldName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>Cơ sở:</span>
                <span style={{ fontWeight: 800 }}>{selectedBooking.facilityName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>Ngày đặt:</span>
                <span style={{ fontWeight: 800 }}>{selectedBooking.bookingDate}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>Khung giờ:</span>
                <span style={{ fontWeight: 800 }}>{selectedBooking.startTime.substring(0, 5)} - {selectedBooking.endTime.substring(0, 5)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>Doanh thu:</span>
                <span style={{ fontWeight: 900, color: 'var(--color-secondary)' }}>{selectedBooking.totalPrice?.toLocaleString()} ₫</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>Đã đặt cọc:</span>
                <span style={{ fontWeight: 800, color: '#f59e0b' }}>{selectedBooking.deposit?.toLocaleString()} ₫</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>Khách hàng:</span>
                <span style={{ fontWeight: 800 }}>Mã tài khoản #{selectedBooking.userId}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>Trạng thái:</span>
                <span style={{ 
                  fontWeight: 900, 
                  color: getStatusColor(selectedBooking.status).textColor 
                }}>
                  {getStatusColor(selectedBooking.status).label.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Quick Actions Panel */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
                Xử lý điều phối đơn đặt
              </div>
              
              <div style={{ display: 'flex', gap: '8px' }}>
                {selectedBooking.status === 'PENDING' && (
                  <button 
                    className="btn btn-primary" 
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                    onClick={() => handleUpdateStatus(selectedBooking.id, 'CONFIRMED')}
                    disabled={actionLoading}
                  >
                    <Check size={16} /> NHẬN ĐƠN
                  </button>
                )}

                {selectedBooking.status === 'CONFIRMED' && (
                  <button 
                    className="btn btn-primary" 
                    style={{ flex: 1, background: 'var(--color-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                    onClick={() => handleUpdateStatus(selectedBooking.id, 'COMPLETED')}
                    disabled={actionLoading}
                  >
                    <Check size={16} /> HOÀN TẤT
                  </button>
                )}

                {(selectedBooking.status === 'PENDING' || selectedBooking.status === 'CONFIRMED') && (
                  <button 
                    className="btn btn-secondary" 
                    style={{ color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                    onClick={() => handleUpdateStatus(selectedBooking.id, 'CANCELLED')}
                    disabled={actionLoading}
                  >
                    <X size={16} /> HỦY LỊCH
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Real-time Toast */}
      {toast && (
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
            {toast.message}
          </span>
        </div>
      )}

      {/* Inject custom inline styles for hover and grid cells */}
      <style>{`
        .scheduler-free-cell:hover {
          color: var(--color-primary) !important;
          border-color: rgba(99, 102, 241, 0.5) !important;
          background: rgba(99, 102, 241, 0.05) !important;
        }
        .scheduler-booked-cell:hover {
          transform: translateY(-2px);
          filter: brightness(1.1);
        }
        @keyframes fadeInModal {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes wsSlideIn {
          from { transform: translateX(120%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default Scheduler;
