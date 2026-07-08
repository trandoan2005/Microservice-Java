import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { 
  Search, Plus, CheckCircle, CreditCard, Receipt, QrCode, 
  X, Check, Coffee, Shirt, Target, Calendar, ChevronLeft, 
  ChevronRight, RefreshCw, AlertCircle, User, Clock, CheckSquare, Sparkles
} from 'lucide-react';
import api from '../utils/api';

const TIME_SLOTS = ["05:00", "06:00", "07:00", "08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00", "22:00"];

const EXTRA_SERVICES = [
  { id: 'water', name: 'Nước Suối', price: 10000, icon: <Coffee size={16}/> },
  { id: 'revive', name: 'Revive', price: 15000, icon: <Coffee size={16}/> },
  { id: 'bib', name: 'Thuê Áo Bib', price: 5000, icon: <Shirt size={16}/> },
  { id: 'ball', name: 'Thuê Bóng', price: 30000, icon: <Target size={16}/> }
];

const Bookings: React.FC = () => {
  const [fields, setFields] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [pendingBookings, setPendingBookings] = useState<any[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Date and filter states
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [filterStatuses, setFilterStatuses] = useState<string[]>(['EMPTY', 'CONFIRMED', 'PLAYING', 'COMPLETED', 'PENDING']);
  const [selectedFieldType, setSelectedFieldType] = useState<string>('ALL');

  // Modals state
  const [showQuickBooking, setShowQuickBooking] = useState(false);
  const [showPOS, setShowPOS] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Quick booking state
  const [guestPhone, setGuestPhone] = useState('');
  const [guestName, setGuestName] = useState('');
  const [isLoyalGuest, setIsLoyalGuest] = useState(false);
  const [isSearchingPhone, setIsSearchingPhone] = useState(false);
  
  // Selected Cell / Booking state
  const [selectedCell, setSelectedCell] = useState<{fieldId: number, time: string} | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  
  // POS State
  const [services, setServices] = useState<Record<string, number>>({});
  const [discount, setDiscount] = useState(0);

  // Reschedule State
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [rescheduleData, setRescheduleData] = useState<{
    fieldId: number;
    date: string;
    startTime: string;
    endTime: string;
  } | null>(null);
  const [rescheduleFieldType, setRescheduleFieldType] = useState<string>('ALL');

  // Quick search state
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);

  const location = useLocation();

  useEffect(() => {
    if (location.state?.prefillUser) {
      setGuestPhone(location.state.prefillUser.phone || '');
      setGuestName(location.state.prefillUser.fullName || '');
      setIsLoyalGuest(true);
    }
  }, [location.state]);

  const searchResults = searchQuery.trim().length >= 2
    ? bookings.filter(b => {
        const q = searchQuery.toLowerCase();
        const matchName = b.userName?.toLowerCase().includes(q);
        const matchPhone = b.userPhone?.includes(q);
        const matchId = `#${b.id}`.includes(q);
        const isActive = ['CONFIRMED', 'PLAYING', 'PENDING'].includes(b.status);
        return (matchName || matchPhone || matchId) && isActive;
      })
    : [];

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const fetchFields = async () => {
    try {
      const response = await api.get('/fields');
      const mappedFields = response.data.map((f: any) => ({
        id: f.id,
        name: f.name,
        type: f.fieldTypeName || 'Sân 5'
      }));
      setFields(mappedFields);
    } catch (error) {
      console.error('Error fetching fields:', error);
    }
  };

  const fetchBookings = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/bookings/admin/all');
      const allBookings = response.data;
      
      const mappedBookings = allBookings.map((b: any) => ({
        ...b,
        fieldId: b.sportFieldId,
        fieldName: b.sportFieldName,
        startTime: b.startTime ? b.startTime.substring(0, 5) : '',
        endTime: b.endTime ? b.endTime.substring(0, 5) : '',
        price: b.totalPrice || 0,
        deposit: b.deposit || 0
      }));

      setBookings(mappedBookings.filter((b: any) => b.status !== 'CANCELLED'));
      setPendingBookings(mappedBookings.filter((b: any) => b.status === 'PENDING'));
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFields();
    fetchBookings();

    const ws = new WebSocket('ws://localhost:8080/ws-bookings');
    ws.onopen = () => console.log('Staff Bookings connected to WebSocket');
    ws.onmessage = (event) => {
        if (event.data === 'REFRESH_BOOKINGS') {
            console.log('Received REFRESH_BOOKINGS, refetching...');
            fetchBookings();
        }
    };

    return () => {
        if (ws.readyState === 1) {
            ws.close();
        } else if (ws.readyState === 0) {
            ws.onopen = () => ws.close();
        }
    };
  }, []);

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
    if (!selectedCell) return;
    if (!guestPhone.trim() || !guestName.trim()) {
      alert('Vui lòng nhập số điện thoại và họ tên khách hàng.');
      return;
    }

    try {
      setIsLoading(true);
      const startTime = selectedCell.time;
      const [h, m] = startTime.split(':').map(Number);
      const endH = h + 1; // Mặc định thời lượng thuê là 1 tiếng
      const endTime = `${endH < 10 ? '0' + endH : endH}:${m < 10 ? '0' + m : m}:00`;
      
      const payload = {
        sportFieldId: selectedCell.fieldId,
        bookingDate: selectedDate,
        startTime: `${startTime}:00`,
        endTime: endTime,
        customerName: guestName,
        customerPhone: guestPhone
      };

      await api.post('/bookings/admin/create-walk-in', payload);
      setShowQuickBooking(false);
      setGuestPhone('');
      setGuestName('');
      setIsLoyalGuest(false);
      fetchBookings();
    } catch (error: any) {
      alert(error.response?.data || 'Đặt sân thất bại do trùng lịch hoặc lỗi hệ thống.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (booking: any) => {
    try {
      await api.put(`/bookings/admin/${booking.id}/status`, { status: 'CONFIRMED' });
      fetchBookings();
    } catch (error: any) {
      alert(error.response?.data || 'Lỗi khi duyệt đơn');
    }
  };

  const handleReject = async (id: number) => {
    if (window.confirm('Bạn có chắc muốn từ chối đơn đặt online này? Tiền cọc sẽ được hoàn tự động.')) {
      try {
        await api.put(`/bookings/${id}/cancel`);
        fetchBookings();
      } catch (error: any) {
        alert(error.response?.data || 'Lỗi khi hủy đơn');
      }
    }
  };

  const handleCheckIn = async () => {
    if (!selectedBooking) return;
    try {
      await api.put(`/bookings/admin/${selectedBooking.id}/status`, { status: 'PLAYING' });
      setShowPOS(false);
      fetchBookings();
    } catch (error: any) {
      alert(error.response?.data || 'Lỗi khi Check-in');
    }
  };

  const handleCheckoutWithOvertime = async (paymentMethod: string) => {
    if (!selectedBooking) return;
    try {
      const payload = {
        additionalServicesAmount: totalServices + overtimeFee,
        paymentMethod: paymentMethod
      };
      await api.post(`/bookings/admin/${selectedBooking.id}/checkout`, payload);
      alert('Thanh toán và Checkout thành công! Sân đã được giải phóng.');
      setShowPOS(false);
      fetchBookings();
    } catch (error: any) {
      alert(error.response?.data || 'Lỗi khi thanh toán');
    }
  };

  const handleSaveOrders = async () => {
    if (!selectedBooking) return;
    try {
      await api.put(`/bookings/admin/${selectedBooking.id}/save-orders`, { orders: services });
      alert('Lưu order dịch vụ thành công!');
    } catch (error: any) {
      alert(error.response?.data || 'Lỗi khi lưu order');
    }
  };

  const openPOS = async (booking: any) => {
    setSelectedBooking(booking);
    setDiscount(0);
    setServices({});
    setShowPOS(true);
    
    // Fetch pending orders if any
    try {
      const res = await api.get(`/bookings/admin/${booking.id}/orders`);
      if (res.data && res.data.orders) {
        const parsedOrders = JSON.parse(res.data.orders);
        setServices(parsedOrders);
      }
    } catch (error) {
      console.error('Lỗi khi tải order đã lưu:', error);
    }
  };

  const getOvertimeMinutes = (endTimeStr: string) => {
    if (!endTimeStr) return 0;
    const [h, m] = endTimeStr.split(':').map(Number);
    const now = currentTime;
    const end = new Date(now);
    end.setHours(h, m, 0, 0);
    
    const diffMs = now.getTime() - end.getTime();
    return diffMs > 0 ? Math.floor(diffMs / 60000) : 0;
  };

  const calcTotalServicePrice = () => {
    let total = 0;
    Object.entries(services).forEach(([id, qty]) => {
      const srv = EXTRA_SERVICES.find(s => s.id === id);
      if (srv) total += srv.price * qty;
    });
    return total;
  };

  // Date controls
  const adjustDate = (days: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + days);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const setToday = () => {
    setSelectedDate(new Date().toISOString().split('T')[0]);
  };

  const toggleFilter = (status: string) => {
    setFilterStatuses(prev => 
      prev.includes(status) ? prev.filter(s => s !== status) : [...prev, status]
    );
  };

  const handleReschedule = async () => {
    if (!selectedBooking || !rescheduleData) return;
    setIsLoading(true);
    try {
      await api.put(`/bookings/admin/${selectedBooking.id}/reschedule`, {
        newFieldId: rescheduleData.fieldId,
        newDate: rescheduleData.date,
        newStartTime: rescheduleData.startTime,
        newEndTime: rescheduleData.endTime
      });
      alert('Đổi Sân / Dời Giờ thành công!');
      setShowRescheduleModal(false);
      setShowPOS(false);
      fetchBookings();
    } catch (err: any) {
      alert(err.response?.data || 'Có lỗi xảy ra khi dời giờ (Có thể giờ mới đã bị đặt)');
    } finally {
      setIsLoading(false);
    }
  };

  // POS Calculations
  const totalField = selectedBooking?.price || 0;
  const totalServices = calcTotalServicePrice();

  let overtimeFee = 0;
  let overtimeMins = 0;
  if (selectedBooking && selectedBooking.status === 'PLAYING') {
      overtimeMins = getOvertimeMinutes(selectedBooking.endTime);
      if (overtimeMins > 5) {
          const [sh, sm] = selectedBooking.startTime.split(':').map(Number);
          const [eh, em] = selectedBooking.endTime.split(':').map(Number);
          const durationMins = (eh * 60 + em) - (sh * 60 + sm);
          if (durationMins > 0) {
              const pricePerMin = totalField / durationMins;
              overtimeFee = pricePerMin * overtimeMins;
          }
      }
  }

  const depositAmt = selectedBooking?.deposit || 0;
  const totalBill = totalField + totalServices + overtimeFee - discount;
  const remainToPay = Math.max(0, totalBill - depositAmt);

  // Filter fields and bookings
  const displayedFields = selectedFieldType === 'ALL' 
    ? fields 
    : fields.filter(f => f.type === selectedFieldType);

  const filteredBookings = bookings.filter(b => b.bookingDate === selectedDate);

  const getDayName = (dateStr: string) => {
    const date = new Date(dateStr);
    const day = date.getDay();
    const days = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
    return days[day];
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', background: '#0b0f19', padding: '1.25rem', gap: '1.25rem' }}>
      
      {/* 0. QUICK SEARCH BAR */}
      <div style={{ position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#111827', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '10px 16px' }}>
          <Search size={18} color="#3b82f6" />
          <input
            type="text"
            placeholder="🔍 Nhập SĐT hoặc tên khách để tìm đơn nhanh..."
            value={searchQuery}
            onChange={e => { setSearchQuery(e.target.value); setShowSearchResults(true); }}
            onFocus={() => { if (searchQuery.trim().length >= 2) setShowSearchResults(true); }}
            style={{ flex: 1, background: 'transparent', border: 'none', color: 'white', fontSize: '0.9rem', fontWeight: 700, outline: 'none' }}
          />
          {searchQuery && (
            <button onClick={() => { setSearchQuery(''); setShowSearchResults(false); }} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'flex' }}>
              <X size={16} />
            </button>
          )}
        </div>

        {/* Search Results Dropdown */}
        {showSearchResults && searchQuery.trim().length >= 2 && (
          <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: '6px', background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', zIndex: 50, maxHeight: '320px', overflowY: 'auto', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>
            {searchResults.length === 0 ? (
              <div style={{ padding: '1.5rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>
                Không tìm thấy đơn nào khớp với "{searchQuery}"
              </div>
            ) : (
              searchResults.map(b => {
                const statusColors: Record<string, {bg: string, color: string, label: string}> = {
                  PLAYING: { bg: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', label: 'ĐANG ĐÁ' },
                  CONFIRMED: { bg: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa', label: 'ĐÃ ĐẶT' },
                  PENDING: { bg: 'rgba(255,255,255,0.05)', color: '#9ca3af', label: 'CHỞ DUYỆT' }
                };
                const st = statusColors[b.status] || statusColors.PENDING;
                return (
                  <div
                    key={b.id}
                    onClick={() => {
                      openPOS(b);
                      setShowSearchResults(false);
                      setSearchQuery('');
                    }}
                    style={{ padding: '12px 16px', cursor: 'pointer', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(59, 130, 246, 0.08)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #3b82f6, #6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 900, fontSize: '0.8rem', flexShrink: 0 }}>
                        {(b.userName || '?')[0].toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 800, color: 'white', fontSize: '0.9rem' }}>{b.userName || 'Khách'}</div>
                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                          {b.userPhone || 'N/A'} • Sân: {b.fieldName} • {b.startTime}-{b.endTime}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: '#60a5fa', marginTop: '2px', fontWeight: 600 }}>
                          🕒 Đặt lúc: {b.createdAt ? new Date(b.createdAt).toLocaleString('vi-VN', {hour: '2-digit', minute:'2-digit', day:'2-digit', month:'2-digit'}) : 'N/A'}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ background: st.bg, color: st.color, padding: '4px 10px', borderRadius: '8px', fontSize: '0.7rem', fontWeight: 900 }}>{st.label}</span>
                      <span style={{ color: '#10b981', fontWeight: 800, fontSize: '0.85rem' }}>{b.price?.toLocaleString()}₫</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* 1. CONTROL HEADER BAR */}
      <div className="card" style={{ padding: '1rem 1.5rem', background: '#111827', border: '1px solid rgba(255,255,255,0.03)', borderRadius: '16px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
        
        {/* Date Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button onClick={() => adjustDate(-1)} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', color: 'white', width: '38px', height: '38px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.07)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}>
            <ChevronLeft size={18} />
          </button>
          
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', padding: '4px 16px', borderRadius: '12px', minWidth: '150px' }}>
            <span style={{ fontSize: '0.65rem', color: '#10b981', fontWeight: 900 }}>{getDayName(selectedDate)}</span>
            <input 
              type="date" 
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: 'white', fontWeight: 800, fontSize: '0.9rem', outline: 'none', cursor: 'pointer', textAlign: 'center' }}
            />
          </div>

          <button onClick={() => adjustDate(1)} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', color: 'white', width: '38px', height: '38px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.07)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}>
            <ChevronRight size={18} />
          </button>

          <button onClick={setToday} style={{ background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.2)', color: '#60a5fa', padding: '0 16px', height: '38px', borderRadius: '10px', fontSize: '0.85rem', fontWeight: 800, cursor: 'pointer', transition: 'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(59, 130, 246, 0.18)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(59, 130, 246, 0.1)'}>Hôm nay</button>
        </div>

        {/* Field type filters - dynamic from data */}
        <div style={{ display: 'flex', gap: '6px', background: 'rgba(255,255,255,0.02)', padding: '4px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', flexWrap: 'wrap' }}>
          {['ALL', ...Array.from(new Set(fields.map(f => f.type)))].map(type => (
            <button 
              key={type}
              onClick={() => setSelectedFieldType(type)}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                border: 'none',
                background: selectedFieldType === type ? 'rgba(59, 130, 246, 0.15)' : 'transparent',
                color: selectedFieldType === type ? '#60a5fa' : '#94a3b8',
                fontWeight: 700,
                fontSize: '0.8rem',
                cursor: 'pointer',
                transition: 'all 0.2s',
                whiteSpace: 'nowrap'
              }}
            >
              {type === 'ALL' ? 'Tất Cả' : type}
            </button>
          ))}
        </div>

        {/* Manual Refresh */}
        <button onClick={fetchBookings} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', color: 'white', padding: '0 14px', height: '38px', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700, transition: 'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}>
          <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} /> Làm Mới
        </button>
      </div>

      {/* 2. DUAL COLUMN PANEL */}
      <div style={{ display: 'flex', flex: 1, gap: '1.25rem', overflow: 'hidden' }}>
        
        {/* LEFT COLUMN: PENDING BOOKINGS PANEL */}
        <div className="card" style={{ width: '380px', flexShrink: 0, display: 'flex', flexDirection: 'column', background: '#111827', border: '1px solid rgba(255,255,255,0.03)', borderRadius: '16px', overflow: 'hidden', padding: 0 }}>
          <div style={{ padding: '1.25rem', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.01)' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 900, color: 'white', letterSpacing: '0.5px' }}>ĐƠN ĐẶT CHỜ DUYỆT</h3>
            <span style={{ background: '#f59e0b', color: '#111827', padding: '2px 8px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 800 }}>{pendingBookings.length} Mới</span>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {pendingBookings.map(p => (
              <div key={p.id} className="pending-card" style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: '12px', padding: '1rem', transition: 'all 0.3s ease-in-out', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'white' }}>{p.userName}</span>
                  <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 700 }}>Đã cọc: {p.deposit.toLocaleString()}₫</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: '8px' }}>SĐT: {p.userPhone}</div>
                <div style={{ background: 'rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.1)', padding: '6px 10px', borderRadius: '8px', fontSize: '0.75rem', color: '#60a5fa', fontWeight: 700, marginBottom: '12px', display: 'flex', justifyContent: 'space-between' }}>
                  <span>{p.fieldName}</span>
                  <span>{p.startTime} - {p.endTime} ({getDayName(p.bookingDate)})</span>
                </div>
                
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={() => handleApprove(p)} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', background: '#10b981', color: 'white', border: 'none', padding: '8px', borderRadius: '8px', cursor: 'pointer', fontWeight: 800, fontSize: '0.75rem' }}>
                    <Check size={14} /> Duyệt đơn
                  </button>
                  <button onClick={() => handleReject(p.id)} style={{ flex: 0.8, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', background: 'transparent', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '8px', borderRadius: '8px', cursor: 'pointer', fontWeight: 800, fontSize: '0.75rem' }}>
                    <X size={14} /> Từ chối
                  </button>
                </div>
              </div>
            ))}
            {pendingBookings.length === 0 && (
              <div style={{ textAlign: 'center', color: '#9ca3af', marginTop: '3rem', fontSize: '0.85rem' }}>Không có đơn trực tuyến nào đang chờ duyệt.</div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: TIMELINE GRID */}
        <div className="card" style={{ flex: 1, background: '#111827', border: '1px solid rgba(255,255,255,0.03)', borderRadius: '16px', overflow: 'hidden', display: 'flex', flexDirection: 'column', padding: 0 }}>
          
          {/* Header Grid with Legend Filter */}
          <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.01)' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 900, color: 'white', letterSpacing: '0.5px' }}>SƠ ĐỒ TRẠNG THÁI SÂN (05:00 - 22:00)</h3>
            <div style={{ display: 'flex', gap: '12px', fontSize: '0.75rem', fontWeight: 800 }}>
              <div onClick={() => toggleFilter('EMPTY')} style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', opacity: filterStatuses.includes('EMPTY') ? 1 : 0.4 }}>
                <div style={{ width: 10, height: 10, background: 'rgba(255,255,255,0.05)', borderRadius: '3px', border: '1px solid rgba(255,255,255,0.1)' }}></div> Trống
              </div>
              <div onClick={() => toggleFilter('CONFIRMED')} style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', opacity: filterStatuses.includes('CONFIRMED') ? 1 : 0.4 }}>
                <div style={{ width: 10, height: 10, background: '#3b82f6', borderRadius: '3px' }}></div> Đã Đặt
              </div>
              <div onClick={() => toggleFilter('PLAYING')} style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', opacity: filterStatuses.includes('PLAYING') ? 1 : 0.4 }}>
                <div style={{ width: 10, height: 10, background: '#f59e0b', borderRadius: '3px' }}></div> Đang Đá
              </div>
              <div onClick={() => toggleFilter('COMPLETED')} style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', opacity: filterStatuses.includes('COMPLETED') ? 1 : 0.4 }}>
                <div style={{ width: 10, height: 10, background: '#10b981', borderRadius: '3px' }}></div> Xong
              </div>
            </div>
          </div>

          {/* Grid Scrollable Area */}
          <div style={{ overflowX: 'auto', overflowY: 'auto', flex: 1, position: 'relative' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', borderSpacing: 0 }}>
              <thead style={{ position: 'sticky', top: 0, zIndex: 10, background: '#111827', boxShadow: '0 2px 5px rgba(0,0,0,0.2)' }}>
                <tr>
                  <th style={{ padding: '1rem', textAlign: 'left', width: '160px', borderRight: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)', color: '#9ca3af', fontSize: '0.8rem', fontWeight: 800, background: '#111827', position: 'sticky', left: 0, zIndex: 11 }}>SÂN & LOẠI</th>
                  {TIME_SLOTS.map(t => (
                    <th key={t} style={{ padding: '0.5rem 0', textAlign: 'center', minWidth: '95px', borderRight: '1px solid rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '0.8rem', color: '#9ca3af', fontWeight: 800 }}>
                      {t}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {displayedFields.map(field => {
                  let skipCount = 0;
                  return (
                    <tr key={field.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                      <td style={{ padding: '1rem', borderRight: '1px solid rgba(255,255,255,0.05)', background: '#111827', position: 'sticky', left: 0, zIndex: 9, boxShadow: '2px 0 5px rgba(0,0,0,0.1)' }}>
                        <div style={{ fontWeight: 800, color: 'white', fontSize: '0.85rem' }}>{field.name}</div>
                        <div style={{ fontSize: '0.7rem', color: '#60a5fa', fontWeight: 700, marginTop: '2px' }}>{field.type}</div>
                      </td>
                      
                      {TIME_SLOTS.map((time) => {
                        if (skipCount > 0) {
                          skipCount--;
                          return null;
                        }

                        const booking = filteredBookings.find(b => b.fieldId === field.id && b.startTime === time);
                        let cellBg = 'transparent';
                        let borderColor = 'rgba(255,255,255,0.03)';
                        let cellContent = null;
                        let cursor = 'pointer';
                        let colSpan = 1;

                        if (booking) {
                          const startIdx = TIME_SLOTS.indexOf(booking.startTime);
                          const endIdx = TIME_SLOTS.indexOf(booking.endTime);
                          colSpan = (endIdx > startIdx) ? (endIdx - startIdx) : 1;
                          skipCount = colSpan - 1;

                          let label = '';
                          let isOvertime = false;
                          let overtimeMins = 0;

                          if (booking.status === 'CONFIRMED') {
                            cellBg = 'rgba(59, 130, 246, 0.1)';
                            borderColor = '#3b82f6';
                            label = 'ĐÃ ĐẶT';
                          } else if (booking.status === 'PLAYING') {
                            cellBg = 'rgba(245, 158, 11, 0.15)';
                            borderColor = '#f59e0b';
                            label = 'ĐANG ĐÁ';
                            overtimeMins = getOvertimeMinutes(booking.endTime);
                            isOvertime = overtimeMins > 0;
                          } else if (booking.status === 'COMPLETED') {
                            cellBg = 'rgba(16, 185, 129, 0.08)';
                            borderColor = '#10b981';
                            label = 'XONG';
                          } else if (booking.status === 'PENDING') {
                            cellBg = 'rgba(255, 255, 255, 0.02)';
                            borderColor = 'rgba(255,255,255,0.2)';
                            label = 'CHỜ THANH TOÁN';
                          }

                          cellContent = (
                            <div style={{ 
                                position: 'absolute', top: 4, left: 4, right: 4, bottom: 4, 
                                background: cellBg, 
                                border: `1px ${booking.status === 'PENDING' ? 'dashed' : 'solid'} ${isOvertime ? '#ef4444' : borderColor}`, 
                                borderRadius: '8px', padding: '6px 8px', overflow: 'hidden', 
                                zIndex: 1, display: 'flex', flexDirection: 'column', 
                                justifyContent: 'center', alignItems: 'center',
                                boxShadow: isOvertime ? '0 0 10px rgba(239, 68, 68, 0.4)' : 'none',
                                animation: isOvertime ? 'pulseRed 2s infinite' : 'none'
                            }}>
                              <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                                <span style={{ fontSize: '0.6rem', fontWeight: 800, color: isOvertime ? '#ef4444' : borderColor, background: 'rgba(0,0,0,0.2)', padding: '2px 4px', borderRadius: '4px' }}>
                                  {label}
                                </span>
                                {booking.status === 'PLAYING' && !isOvertime && (
                                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#f59e0b', display: 'inline-block' }}></span>
                                )}
                              </div>
                              <div style={{ fontSize: '0.8rem', fontWeight: 800, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', color: 'white', width: '100%', textAlign: 'center' }}>
                                {booking.userName}
                              </div>
                              {isOvertime && (
                                <div style={{ background: '#ef4444', color: 'white', padding: '1px 4px', borderRadius: '4px', fontSize: '0.6rem', fontWeight: 900, marginTop: '3px' }}>
                                    LỐ {overtimeMins} PHÚT
                                </div>
                              )}
                            </div>
                          );
                        }

                        const isVisible = booking ? filterStatuses.includes(booking.status) : filterStatuses.includes('EMPTY');

                        return (
                          <td 
                            colSpan={colSpan}
                            key={`${field.id}-${time}`} 
                            onClick={() => {
                              if (!isVisible) return;
                              if (booking) {
                                openPOS(booking);
                              } else {
                                setSelectedCell({ fieldId: field.id, time });
                                setShowQuickBooking(true);
                              }
                            }}
                            style={{ 
                              borderRight: '1px solid rgba(255,255,255,0.03)', 
                              position: 'relative', 
                              height: '62px', 
                              cursor: isVisible ? 'pointer' : 'default', 
                              transition: 'background 0.2s', 
                              minWidth: `${colSpan * 95}px`,
                              background: (!isVisible && !booking) ? 'repeating-linear-gradient(45deg, rgba(255,255,255,0.01) 0px, rgba(255,255,255,0.01) 5px, transparent 5px, transparent 10px)' : 'transparent'
                            }}
                            onMouseEnter={e => { if(!booking && isVisible) e.currentTarget.style.background = 'rgba(255,255,255,0.02)' }}
                            onMouseLeave={e => { if(!booking) e.currentTarget.style.background = (!isVisible && !booking) ? 'repeating-linear-gradient(45deg, rgba(255,255,255,0.01) 0px, rgba(255,255,255,0.01) 5px, transparent 5px, transparent 10px)' : 'transparent' }}
                          >
                            {!booking && isVisible && (
                              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.2s' }} className="hover-plus">
                                <Plus size={16} color="rgba(255,255,255,0.2)"/>
                              </div>
                            )}
                            {booking && (
                               <div style={{ opacity: isVisible ? 1 : 0.15, pointerEvents: isVisible ? 'auto' : 'none', width: '100%', height: '100%' }}>
                                 {cellContent}
                               </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <style>{`
        td:hover .hover-plus { opacity: 1 !important; }
        @keyframes pulseRed {
          0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.5); border-color: #ef4444; }
          70% { box-shadow: 0 0 0 6px rgba(239, 68, 68, 0); border-color: #fca5a5; }
          100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); border-color: #ef4444; }
        }
        .pending-card:hover {
          background: rgba(255,255,255,0.02) !important;
          border-color: rgba(59,130,246,0.2) !important;
          transform: translateY(-2px);
        }
      `}</style>

      {/* =========================================================
          MODALS
          ========================================================= */}
      
      {/* 1. WALK-IN QUICK BOOKING MODAL */}
      {showQuickBooking && selectedCell && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="card animate-slideUp" style={{ width: '420px', padding: '2rem', background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 900, color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={18} color="#60a5fa" /> ĐẶT SÂN NHANH
              </h2>
              <button onClick={() => setShowQuickBooking(false)} style={{ background: 'transparent', border: 'none', color: '#9ca3af', cursor: 'pointer' }}><X size={18} /></button>
            </div>
            
            <form onSubmit={handleCreateWalkInBooking} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#9ca3af', marginBottom: '6px' }}>Số điện thoại khách hàng</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="text" 
                    placeholder="Nhập SĐT khách..." 
                    value={guestPhone}
                    onChange={handlePhoneChange}
                    style={{ width: '100%', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', padding: '0.75rem', borderRadius: '10px', color: 'white', outline: 'none', fontWeight: 700 }} 
                    required
                  />
                  {isSearchingPhone && (
                    <span style={{ position: 'absolute', right: '10px', top: '30%', fontSize: '0.7rem', color: '#3b82f6' }}>Đang quét...</span>
                  )}
                  {isLoyalGuest && !isSearchingPhone && (
                    <span style={{ position: 'absolute', right: '10px', top: '25%', fontSize: '0.65rem', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', padding: '2px 6px', borderRadius: '4px', fontWeight: 900 }}>KHÁCH QUEN</span>
                  )}
                </div>
              </div>
              
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#9ca3af', marginBottom: '6px' }}>Tên khách hàng</label>
                <input 
                  type="text" 
                  placeholder="Nhập tên khách..." 
                  value={guestName}
                  onChange={e => setGuestName(e.target.value)}
                  style={{ width: '100%', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', padding: '0.75rem', borderRadius: '10px', color: 'white', outline: 'none', fontWeight: 700 }} 
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#9ca3af', marginBottom: '6px' }}>Sân đặt</label>
                  <input type="text" value={fields.find(f => f.id === selectedCell.fieldId)?.name} readOnly disabled style={{ width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.05)', padding: '0.75rem', borderRadius: '10px', color: '#9ca3af', outline: 'none', fontWeight: 700 }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#9ca3af', marginBottom: '6px' }}>Giờ đá</label>
                  <input type="text" value={`${selectedCell.time} - ${parseInt(selectedCell.time) + 1}:00`} readOnly disabled style={{ width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.05)', padding: '0.75rem', borderRadius: '10px', color: '#9ca3af', outline: 'none', fontWeight: 700 }} />
                </div>
              </div>

              <button type="submit" disabled={isLoading} style={{ marginTop: '1rem', width: '100%', padding: '0.85rem', background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 12px rgba(59, 130, 246, 0.25)', transition: 'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.filter = 'brightness(1.1)'} onMouseLeave={e => e.currentTarget.style.filter = 'none'}>
                {isLoading ? 'ĐANG TẠO ĐƠN...' : 'XÁC NHẬN ĐẶT SÂN'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 2. POS BILLING & CHECK-IN MODAL */}
      {showPOS && selectedBooking && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
          <div className="card animate-slideUp" style={{ width: '920px', maxWidth: '100%', background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px', display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem', padding: '2rem', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)' }}>
            
            {/* LỀ TRÁI: Thêm dịch vụ phụ thu */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 900, color: 'white' }}>ĐƠN ĐẶT #{selectedBooking.id}</h2>
                  <p style={{ color: '#94a3b8', marginTop: '2px', fontSize: '0.85rem', fontWeight: 700 }}>Khách: {selectedBooking.userName} - {selectedBooking.userPhone}</p>
                  <p style={{ color: '#94a3b8', marginTop: '2px', fontSize: '0.8rem', fontWeight: 600 }}>🕒 Khách thao tác đặt lúc: <span style={{color: '#60a5fa'}}>{selectedBooking.createdAt ? new Date(selectedBooking.createdAt).toLocaleString('vi-VN', {hour: '2-digit', minute:'2-digit', day:'2-digit', month:'2-digit', year:'numeric'}) : 'N/A'}</span></p>
                </div>
                
                {/* Trạng thái đơn */}
                <div style={{ 
                  padding: '6px 14px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 900, 
                  background: selectedBooking.status === 'PLAYING' ? 'rgba(245, 158, 11, 0.15)' : 
                              selectedBooking.status === 'PENDING' ? 'rgba(255, 255, 255, 0.05)' :
                              selectedBooking.status === 'COMPLETED' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(59, 130, 246, 0.15)', 
                  color: selectedBooking.status === 'PLAYING' ? '#fbbf24' : 
                         selectedBooking.status === 'PENDING' ? '#9ca3af' :
                         selectedBooking.status === 'COMPLETED' ? '#34d399' : '#60a5fa',
                  border: `1px solid ${selectedBooking.status === 'PLAYING' ? 'rgba(245, 158, 11, 0.3)' : 'transparent'}`
                }}>
                  {selectedBooking.status === 'PLAYING' ? 'ĐANG ĐÁ' : 
                   selectedBooking.status === 'PENDING' ? 'CHỜ THANH TOÁN' : 
                   selectedBooking.status === 'COMPLETED' ? 'ĐÃ HOÀN THÀNH' : 'CHỜ CHECK-IN'}
                </div>
              </div>

              {/* Thông tin khung giờ */}
              <div style={{ background: 'rgba(0,0,0,0.18)', border: '1px solid rgba(255,255,255,0.03)', padding: '12px 16px', borderRadius: '12px', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 700 }}>Sân: <span style={{ color: 'white', fontWeight: 800 }}>{selectedBooking.fieldName}</span></div>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 700, marginTop: '4px' }}>Khung giờ: <span style={{ color: 'white', fontWeight: 800 }}>{selectedBooking.startTime} - {selectedBooking.endTime}</span></div>
                </div>
                {(selectedBooking.status === 'CONFIRMED' || selectedBooking.status === 'PENDING' || selectedBooking.status === 'PLAYING') && (
                  <button 
                    onClick={() => {
                      const fieldType = fields.find(f => f.id === selectedBooking.fieldId)?.type || 'ALL';
                      setRescheduleFieldType(fieldType);
                      setRescheduleData({
                        fieldId: selectedBooking.fieldId,
                        date: selectedBooking.bookingDate,
                        startTime: selectedBooking.startTime,
                        endTime: selectedBooking.endTime
                      });
                      setShowRescheduleModal(true);
                    }}
                    style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', border: '1px solid rgba(245, 158, 11, 0.2)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <Calendar size={14} /> ĐỔI SÂN / DỜI GIỜ
                  </button>
                )}
              </div>

              {/* Service Menu */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 900, color: 'white', letterSpacing: '0.5px', margin: 0 }}>THÊM DỊCH VỤ / ĐỒ UỐNG</h3>
                {selectedBooking.status === 'PLAYING' && (
                  <button onClick={handleSaveOrders} style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#60a5fa', border: '1px solid rgba(59, 130, 246, 0.2)', padding: '4px 10px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer' }}>
                    LƯU ORDER
                  </button>
                )}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                {EXTRA_SERVICES.map(srv => {
                  const qty = services[srv.id] || 0;
                  return (
                    <div key={srv.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', padding: '10px 14px', borderRadius: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem', fontWeight: 700, color: 'white' }}>
                        <span style={{ color: '#3b82f6', background: 'rgba(59, 130, 246, 0.1)', width: 28, height: 28, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{srv.icon}</span> 
                        <div>
                          <div>{srv.name}</div>
                          <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600 }}>{srv.price.toLocaleString()}₫</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button style={{ width: 26, height: 26, borderRadius: '6px', background: 'rgba(255,255,255,0.05)', border: 'none', color: 'white', cursor: 'pointer', fontWeight: 800 }} onClick={() => setServices({...services, [srv.id]: Math.max(0, qty - 1)})}>-</button>
                        <span style={{ fontSize: '0.85rem', fontWeight: 900, width: '16px', textAlign: 'center', color: 'white' }}>{qty}</span>
                        <button style={{ width: 26, height: 26, borderRadius: '6px', background: '#3b82f6', border: 'none', color: 'white', cursor: 'pointer', fontWeight: 800 }} onClick={() => setServices({...services, [srv.id]: qty + 1})}>+</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* LỀ PHẢI: Biên lai POS */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ flex: 1, background: 'rgba(0,0,0,0.22)', border: '1px solid rgba(255,255,255,0.04)', padding: '1.5rem', borderRadius: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 900, color: 'white', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Receipt size={18} color="#60a5fa" /> PHIẾU THANH TOÁN
                </h3>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#94a3b8', fontWeight: 700 }}>
                  <span>Tiền thuê sân:</span>
                  <span style={{ color: 'white' }}>{totalField.toLocaleString()} ₫</span>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#94a3b8', fontWeight: 700 }}>
                  <span>Dịch vụ thêm:</span>
                  <span style={{ color: 'white' }}>{totalServices.toLocaleString()} ₫</span>
                </div>
                
                {overtimeMins > 5 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#fbbf24', fontWeight: 700 }}>
                    <span>Phụ thu lố giờ ({overtimeMins} phút):</span>
                    <span>{Math.round(overtimeFee).toLocaleString()} ₫</span>
                  </div>
                )}
                
                <div style={{ borderTop: '1px dashed rgba(255,255,255,0.1)', margin: '4px 0' }}></div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#94a3b8', fontWeight: 700 }}>
                  <span>Tổng cộng:</span>
                  <span style={{ color: 'white' }}>{totalBill.toLocaleString()} ₫</span>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#34d399', fontWeight: 700 }}>
                  <span>Đã đặt cọc:</span>
                  <span>-{depositAmt.toLocaleString()} ₫</span>
                </div>
                
                <div style={{ marginTop: 'auto', background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.15)', padding: '1rem', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 900, color: '#34d399', fontSize: '0.8rem' }}>CẦN THU THÊM:</span>
                  <span style={{ fontSize: '1.75rem', fontWeight: 900, color: '#34d399' }}>{remainToPay.toLocaleString()} ₫</span>
                </div>
              </div>

              {/* Actions Footer */}
              <div style={{ display: 'flex', gap: '10px', marginTop: '1.25rem' }}>
                <button style={{ flex: 1, padding: '0.85rem', background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '12px', fontWeight: 800, cursor: 'pointer', fontSize: '0.8rem' }} onClick={() => setShowPOS(false)}>ĐÓNG</button>
                
                {selectedBooking.status === 'PENDING' && (
                  <>
                    <button onClick={() => { handleApprove(selectedBooking); setShowPOS(false); }} style={{ flex: 1.5, padding: '0.85rem', background: '#10b981', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 800, cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                      <Check size={16} /> DUYỆT ĐƠN
                    </button>
                    <button onClick={() => { handleReject(selectedBooking.id); setShowPOS(false); }} style={{ flex: 1, padding: '0.85rem', background: 'transparent', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '12px', fontWeight: 800, cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                      <X size={14} /> TỪ CHỐI
                    </button>
                  </>
                )}

                {selectedBooking.status === 'CONFIRMED' && (
                  <button onClick={handleCheckIn} style={{ flex: 2, padding: '0.85rem', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 800, cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                    <CheckSquare size={16} /> CHECK-IN NHẬN SÂN
                  </button>
                )}

                {selectedBooking.status === 'PLAYING' && (
                  <>
                    <button onClick={() => handleCheckoutWithOvertime('CASH')} style={{ flex: 1.2, padding: '0.85rem', background: '#10b981', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 800, cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                      <CreditCard size={14} /> TIỀN MẶT
                    </button>
                    <button onClick={() => setShowQR(true)} style={{ flex: 1.2, padding: '0.85rem', background: '#6366f1', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 800, cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                      <QrCode size={14} /> QUÉT VIETQR
                    </button>
                  </>
                )}

                {selectedBooking.status === 'COMPLETED' && (
                  <div style={{ flex: 2, padding: '0.85rem', background: 'rgba(16, 185, 129, 0.1)', color: '#34d399', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '12px', fontWeight: 800, fontSize: '0.8rem', textAlign: 'center' }}>
                    ✅ ĐƠN ĐÃ HOÀN THÀNH - ĐÃ THANH TOÁN
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 3. VIETQR POPUP */}
      {showQR && selectedBooking && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="card animate-slideUp" style={{ width: '380px', background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px', padding: '2rem', textAlign: 'center', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 900, color: 'white', marginBottom: '4px' }}>QUÉT MÃ VIETQR</h3>
            <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '1.25rem' }}>Dùng App ngân hàng để quét mã thanh toán</p>
            
            <div style={{ background: 'white', padding: '12px', borderRadius: '16px', display: 'inline-block', marginBottom: '1.25rem', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}>
              <img 
                src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(`BANK: MBBank | STK: 99991234567 | SOTIEN: ${remainToPay} | NOIDUNG: Thanh toan san ${selectedBooking.fieldName} don ${selectedBooking.id}`)}`} 
                alt="VietQR Code" 
                style={{ width: '200px', height: '200px', display: 'block' }}
              />
            </div>

            <div style={{ background: 'rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.1)', padding: '10px 14px', borderRadius: '10px', marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 700 }}>Cần thu:</span>
              <span style={{ fontSize: '1.1rem', color: '#60a5fa', fontWeight: 900 }}>{remainToPay.toLocaleString()} ₫</span>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button style={{ flex: 1, padding: '0.75rem', background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '12px', cursor: 'pointer', fontWeight: 800, fontSize: '0.8rem' }} onClick={() => setShowQR(false)}>Quay lại</button>
              <button style={{ flex: 1.5, padding: '0.75rem', background: '#10b981', border: 'none', color: 'white', borderRadius: '12px', cursor: 'pointer', fontWeight: 800, fontSize: '0.8rem' }} onClick={() => { handleCheckoutWithOvertime('VIETQR'); setShowQR(false); }}>ĐÃ QUÉT THÀNH CÔNG</button>
            </div>
          </div>
        </div>
      )}

      {/* 4. RESCHEDULE MODAL */}
      {showRescheduleModal && rescheduleData && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="card animate-slideUp" style={{ width: '420px', background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px', padding: '2rem', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 900, color: 'white', margin: 0 }}>ĐỔI SÂN / DỜI GIỜ</h3>
              <button onClick={() => setShowRescheduleModal(false)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><X size={20}/></button>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: '#94a3b8', marginBottom: '6px' }}>Loại Sân</label>
                  <select 
                    value={rescheduleFieldType}
                    onChange={(e) => {
                      setRescheduleFieldType(e.target.value);
                      // Auto select first field of the new type
                      const firstField = fields.find(f => e.target.value === 'ALL' || f.type === e.target.value);
                      if (firstField) setRescheduleData({...rescheduleData, fieldId: firstField.id});
                    }}
                    style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.02)', color: 'white', outline: 'none', fontSize: '0.85rem', fontWeight: 700 }}
                  >
                    <option value="ALL">Tất Cả</option>
                    {Array.from(new Set(fields.map(f => f.type))).map(type => (
                      <option key={type as string} value={type as string}>{type as string}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: '#94a3b8', marginBottom: '6px' }}>Chọn Sân Mới</label>
                  <select 
                    value={rescheduleData.fieldId}
                    onChange={(e) => setRescheduleData({...rescheduleData, fieldId: Number(e.target.value)})}
                    style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.02)', color: 'white', outline: 'none', fontSize: '0.85rem', fontWeight: 700 }}
                  >
                    {fields.filter(f => rescheduleFieldType === 'ALL' || f.type === rescheduleFieldType).map(f => (
                      <option key={f.id} value={f.id}>{f.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: '#94a3b8', marginBottom: '6px' }}>Chọn Ngày Mới</label>
                <input 
                  type="date"
                  value={rescheduleData.date}
                  onChange={(e) => setRescheduleData({...rescheduleData, date: e.target.value})}
                  style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.02)', color: 'white', outline: 'none', fontSize: '0.85rem', fontWeight: 700 }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: '#94a3b8', marginBottom: '6px' }}>Giờ Bắt Đầu</label>
                  <select 
                    value={rescheduleData.startTime}
                    onChange={(e) => setRescheduleData({...rescheduleData, startTime: e.target.value})}
                    style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.02)', color: 'white', outline: 'none', fontSize: '0.85rem', fontWeight: 700 }}
                  >
                    {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: '#94a3b8', marginBottom: '6px' }}>Giờ Kết Thúc</label>
                  <select 
                    value={rescheduleData.endTime}
                    onChange={(e) => setRescheduleData({...rescheduleData, endTime: e.target.value})}
                    style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.02)', color: 'white', outline: 'none', fontSize: '0.85rem', fontWeight: 700 }}
                  >
                    {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button style={{ flex: 1, padding: '0.85rem', background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '12px', cursor: 'pointer', fontWeight: 800, fontSize: '0.8rem' }} onClick={() => setShowRescheduleModal(false)}>Hủy</button>
              <button disabled={isLoading} onClick={handleReschedule} style={{ flex: 1.5, padding: '0.85rem', background: '#f59e0b', border: 'none', color: 'white', borderRadius: '12px', cursor: 'pointer', fontWeight: 800, fontSize: '0.8rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px' }}>
                {isLoading ? <RefreshCw size={16} className="animate-spin"/> : <Check size={16}/>} XÁC NHẬN DỜI GIỜ
              </button>
            </div>
            <p style={{ marginTop: '1rem', fontSize: '0.7rem', color: '#64748b', textAlign: 'center' }}>
              Lưu ý: Tiền sân và số tiền còn lại sẽ được tính toán tự động lại dựa trên sân và khung giờ mới.
            </p>
          </div>
        </div>
      )}

    </div>
  );
};

export default Bookings;
