import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Calendar as CalendarIcon, Clock, Loader2, AlertTriangle, User, MapPin } from 'lucide-react';
import api from '../utils/api';
import { format, addDays, startOfDay } from 'date-fns';

const Booking: React.FC = () => {
  const { fieldId } = useParams();
  const navigate = useNavigate();
  
  const [facilities, setFacilities] = useState<any[]>([]);
  const [fields, setFields] = useState<any[]>([]);
  
  const [selectedFacility, setSelectedFacility] = useState<any>(null);
  const [selectedField, setSelectedField] = useState<any>(null);
  
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(startOfDay(new Date()));
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [duration, setDuration] = useState<number>(1); // 1, 1.5, 2
  const [submitting, setSubmitting] = useState(false);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  
  const wsRef = useRef<WebSocket | null>(null);
  
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  const currentUser = userStr ? JSON.parse(userStr) : null;

  const dates = [0, 1, 2, 3, 4, 5, 6].map(i => addDays(new Date(), i));
  const timeSlots = [
    '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', 
    '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00'
  ];

  // Fetch initial data
  useEffect(() => {
    const fetchInitData = async () => {
      try {
        const [facRes, fieldRes] = await Promise.all([
          api.get('/facilities'),
          api.get('/fields')
        ]);
        setFacilities(facRes.data);
        setFields(fieldRes.data);
        
        // Find the initially selected field and its facility
        if (fieldId) {
          const initField = fieldRes.data.find((f: any) => f.id === Number(fieldId));
          if (initField) {
            setSelectedField(initField);
            const initFac = facRes.data.find((fac: any) => fac.name === initField.facilityName);
            if (initFac) setSelectedFacility(initFac);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchInitData();
  }, [fieldId]);

  // Fetch booked slots for the selected field and date
  const fetchBookedSlots = async () => {
    if (!selectedField) return;
    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const res = await api.get(`/bookings/public?sportFieldId=${selectedField.id}&date=${dateStr}`);
      const booked = res.data.map((b: any) => b.startTime.substring(0, 5)); // e.g. "08:00"
      setBookedSlots(booked);
      
      // If the currently selected slot is now booked, unselect it
      if (selectedSlot && booked.includes(selectedSlot)) {
         setSelectedSlot(null);
      }
    } catch (err) {
      console.error('Error fetching booked slots', err);
    }
  };

  useEffect(() => {
    fetchBookedSlots();
    
    // Setup WebSocket
    const ws = new WebSocket('ws://localhost:8080/ws-bookings');
    wsRef.current = ws;
    ws.onopen = () => console.log('Booking connected to WebSocket');
    ws.onmessage = (event) => {
        if (event.data === 'REFRESH_BOOKINGS') {
            console.log('Received REFRESH_BOOKINGS, refetching slots...');
            fetchBookedSlots();
        }
    };

    return () => {
        if (ws.readyState === 1) {
            ws.close();
        } else if (ws.readyState === 0) {
            ws.onopen = () => ws.close();
        }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedField, selectedDate]);

  const handleBooking = async () => {
    if (!selectedSlot) return alert('Vui lòng chọn khung giờ!');
    if (!selectedField) return alert('Vui lòng chọn sân!');
    if (!token) return navigate('/login');

    setSubmitting(true);
    try {
      const [slotHour, slotMinute] = selectedSlot.split(':').map(Number);
      const totalMinutes = slotHour * 60 + (slotMinute || 0) + duration * 60;
      const endHour = Math.floor(totalMinutes / 60);
      const endMinute = totalMinutes % 60;
      const startTimeStr = `${String(slotHour).padStart(2, '0')}:00:00`;
      const endTimeStr = `${String(endHour).padStart(2, '0')}:${String(endMinute).padStart(2, '0')}:00`;
      
      const res = await api.post('/bookings', {
        sportFieldId: selectedField.id,
        bookingDate: format(selectedDate, 'yyyy-MM-dd'),
        startTime: startTimeStr,
        endTime: endTimeStr
      });
      
      // Chuyển hướng sang trang thanh toán đặt cọc
      navigate(`/payment/${res.data.id}`);
    } catch (err: any) {
      alert(err.response?.data || 'Khung giờ này đã được đặt hoặc có lỗi xảy ra.');
      fetchBookedSlots(); // Refresh manually just in case
    } finally {
      setSubmitting(false);
    }
  };

  const handleFacilityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
     const facName = e.target.value;
     const fac = facilities.find(f => f.name === facName);
     setSelectedFacility(fac);
     
     // Auto select first field of this facility
     const facFields = fields.filter(f => f.facilityName === facName);
     if (facFields.length > 0) {
        setSelectedField(facFields[0]);
     } else {
        setSelectedField(null);
     }
     setSelectedSlot(null);
  };

  const handleFieldChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
     const field = fields.find(f => f.id === Number(e.target.value));
     setSelectedField(field);
     setSelectedSlot(null);
  };

  if (loading) return <div style={{ padding: '100px', textAlign: 'center' }}><Loader2 className="animate-spin text-primary" size={50} /></div>;

  if (!token) {
     return (
        <div className="container" style={{ padding: '100px 2rem', textAlign: 'center' }}>
           <AlertTriangle size={60} color="#f59e0b" style={{ margin: '0 auto 20px' }} />
           <h1 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '1rem' }}>Yêu cầu đăng nhập</h1>
           <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', maxWidth: '500px', margin: '0 auto 2rem' }}>
              Bạn cần phải đăng nhập tài khoản để có thể xem lịch trống và tiến hành đặt sân. Điều này giúp chúng tôi bảo vệ quyền lợi và đảm bảo tính minh bạch cho bạn.
           </p>
           <Link to="/login" className="btn btn-primary" style={{ padding: '12px 30px', fontSize: '1.1rem' }}>Đăng nhập ngay</Link>
        </div>
     );
  }

  return (
    <div className="container" style={{ padding: '40px 2rem 80px' }}>
       <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '4rem' }}>
          
          {/* LEFT SIDE: SELECTORS & CALENDAR */}
          <div>
             <h1 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '1rem' }}>Chọn Lịch Chơi</h1>
             <p style={{ color: 'var(--text-muted)', marginBottom: '3rem' }}>Lựa chọn cơ sở, sân, và thời gian phù hợp với bạn.</p>

             <div style={{ background: 'white', padding: '30px', borderRadius: '24px', marginBottom: '3rem', border: '1px solid var(--border)', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
                
                {/* Facility Selector (Optional, keep it small) */}
                <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                   <label style={{ fontWeight: 700, color: '#1e293b' }}>Cơ sở hiện tại:</label>
                   <select 
                      value={selectedFacility?.name || ''} 
                      onChange={handleFacilityChange}
                      style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', outline: 'none', background: '#f8fafc', fontWeight: 600 }}
                   >
                      {facilities.map(fac => (
                         <option key={fac.id} value={fac.name}>{fac.name}</option>
                      ))}
                   </select>
                </div>

                <h4 style={{ fontWeight: 800, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px', textTransform: 'uppercase', fontSize: '0.9rem' }}>
                   🏟️ CHỌN SÂN
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '15px', marginBottom: '30px' }}>
                   {fields.filter(f => f.facilityName === selectedFacility?.name).map(f => {
                      const isSelected = selectedField?.id === f.id;
                      return (
                         <button
                            key={f.id}
                            onClick={() => { setSelectedField(f); setSelectedSlot(null); }}
                            style={{
                               padding: '20px 10px',
                               borderRadius: '12px',
                               border: isSelected ? '2px solid var(--secondary)' : '1px solid var(--border)',
                               background: isSelected ? 'var(--secondary)' : 'white',
                               color: isSelected ? 'white' : 'var(--text-main)',
                               cursor: 'pointer',
                               transition: 'all 0.2s',
                               textAlign: 'center',
                               boxShadow: isSelected ? '0 4px 15px rgba(16, 185, 129, 0.2)' : 'none'
                            }}
                         >
                            <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>{f.fieldTypeName?.toLowerCase().includes('pickleball') ? '🏓' : '⚽'}</div>
                            <div style={{ fontWeight: 800, fontSize: '1rem' }}>{f.name}</div>
                            <div style={{ fontSize: '0.75rem', opacity: 0.8, marginTop: '4px' }}>{f.fieldTypeName}</div>
                         </button>
                      );
                   })}
                </div>

                <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
                   <div style={{ flex: 1, minWidth: '200px' }}>
                      <h4 style={{ fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px', textTransform: 'uppercase', fontSize: '0.9rem' }}>
                         <CalendarIcon size={16} /> NGÀY ĐẶT SÂN
                      </h4>
                      <input 
                         type="date" 
                         value={format(selectedDate, 'yyyy-MM-dd')}
                         min={format(new Date(), 'yyyy-MM-dd')} // Không cho chọn ngày quá khứ
                         onChange={e => {
                            if (e.target.value) {
                               setSelectedDate(new Date(e.target.value));
                               setSelectedSlot(null);
                            }
                         }}
                         style={{ 
                            width: '100%', 
                            padding: '12px 15px', 
                            borderRadius: '10px', 
                            border: '1px solid var(--border)', 
                            outline: 'none',
                            fontSize: '1rem',
                            fontFamily: 'inherit',
                            background: '#f8fafc',
                            cursor: 'pointer'
                         }}
                      />
                   </div>
                   
                   <div style={{ flex: 1, minWidth: '200px' }}>
                      <h4 style={{ fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px', textTransform: 'uppercase', fontSize: '0.9rem' }}>
                         ⏳ THỜI LƯỢNG
                      </h4>
                      <div style={{ display: 'flex', gap: '10px' }}>
                         <button 
                            onClick={() => setDuration(1)}
                            style={{ padding: '10px 20px', borderRadius: '8px', border: duration === 1 ? '1px solid var(--secondary)' : '1px solid var(--border)', background: duration === 1 ? '#ecfdf5' : 'white', color: duration === 1 ? 'var(--secondary)' : 'var(--text-muted)', fontWeight: 700, cursor: 'pointer' }}>
                            1h
                         </button>
                         <button 
                            onClick={() => setDuration(1.5)}
                            style={{ padding: '10px 20px', borderRadius: '8px', border: duration === 1.5 ? '1px solid var(--secondary)' : '1px solid var(--border)', background: duration === 1.5 ? '#ecfdf5' : 'white', color: duration === 1.5 ? 'var(--secondary)' : 'var(--text-muted)', fontWeight: 700, cursor: 'pointer' }}>
                            1.5h
                         </button>
                         <button 
                            onClick={() => setDuration(2)}
                            style={{ padding: '10px 20px', borderRadius: '8px', border: duration === 2 ? '1px solid var(--secondary)' : '1px solid var(--border)', background: duration === 2 ? '#ecfdf5' : 'white', color: duration === 2 ? 'var(--secondary)' : 'var(--text-muted)', fontWeight: 700, cursor: 'pointer' }}>
                            2h
                         </button>
                      </div>
                   </div>
                </div>
             </div>

             <div>
                <h4 style={{ fontWeight: 800, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                   <Clock size={18} /> CHỌN KHUNG GIỜ
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '15px' }}>
                   {timeSlots.map(slot => {
                      const isBooked = bookedSlots.includes(slot);
                      const isSelected = selectedSlot === slot;
                      return (
                        <button 
                           key={slot}
                           onClick={() => !isBooked && setSelectedSlot(slot)}
                           disabled={isBooked}
                           style={{ 
                             padding: '15px 10px', 
                             borderRadius: '12px', 
                             background: isSelected ? 'var(--primary)' : (isBooked ? '#f1f5f9' : 'white'),
                             color: isSelected ? 'white' : (isBooked ? '#94a3b8' : 'var(--text-main)'),
                             border: isSelected ? '2px solid var(--primary)' : (isBooked ? '1px solid #e2e8f0' : '1px solid var(--border)'),
                             fontWeight: 800,
                             cursor: isBooked ? 'not-allowed' : 'pointer',
                             position: 'relative',
                             overflow: 'hidden'
                           }}
                        >
                           {slot}
                           {isBooked && (
                              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(255,255,255,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                 <span style={{ fontSize: '0.65rem', color: '#ef4444', background: '#fee2e2', padding: '2px 6px', borderRadius: '4px' }}>ĐÃ ĐẶT</span>
                              </div>
                           )}
                        </button>
                      )
                   })}
                </div>
             </div>
          </div>

          {/* RIGHT SIDE: SUMMARY & CHECKOUT */}
          <div style={{ position: 'sticky', top: '100px', height: 'fit-content' }}>
             
             {/* Customer Info Block */}
             <div style={{ background: 'white', borderRadius: '24px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', border: '1px solid var(--border)', padding: '25px', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                   <User size={20} color="var(--primary)" /> Thông tin người đặt
                </h3>
                <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '12px' }}>
                   <div style={{ fontWeight: 800, color: '#1e293b', fontSize: '1.1rem', marginBottom: '5px' }}>{currentUser?.fullName}</div>
                   <div style={{ color: '#64748b', fontSize: '0.9rem' }}>{currentUser?.email}</div>
                   <div style={{ color: '#64748b', fontSize: '0.9rem' }}>{currentUser?.phone || 'Chưa cập nhật SĐT'}</div>
                </div>
             </div>

             {/* Booking Summary Block */}
             <div style={{ background: 'white', borderRadius: '24px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', border: '1px solid var(--border)', padding: '30px' }}>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 900, marginBottom: '2rem' }}>Chi tiết đặt sân</h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                   <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '15px', borderBottom: '1px solid var(--border)' }}>
                      <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Cơ sở:</span>
                      <span style={{ fontWeight: 800, textAlign: 'right', maxWidth: '200px' }}>{selectedFacility?.name}</span>
                   </div>
                   <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '15px', borderBottom: '1px solid var(--border)' }}>
                      <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Sân:</span>
                      <span style={{ fontWeight: 800, color: 'var(--secondary)' }}>{selectedField?.name}</span>
                   </div>
                   <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '15px', borderBottom: '1px solid var(--border)' }}>
                      <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Ngày chơi:</span>
                      <span style={{ fontWeight: 800 }}>{format(selectedDate, 'dd/MM/yyyy')}</span>
                   </div>
                   <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '15px', borderBottom: '1px solid var(--border)' }}>
                      <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Thời lượng:</span>
                      <span style={{ fontWeight: 800 }}>{duration} giờ</span>
                   </div>
                   <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '15px', borderBottom: '1px solid var(--border)' }}>
                      <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Khung giờ:</span>
                      <span style={{ fontWeight: 800 }}>
                        {selectedSlot ? (() => { 
                            const [h, m] = selectedSlot.split(':').map(Number); 
                            const total = h * 60 + (m || 0) + duration * 60;
                            const eh = Math.floor(total / 60);
                            const em = total % 60;
                            return `${selectedSlot} - ${String(eh).padStart(2,'0')}:${String(em).padStart(2,'0')}`; 
                        })() : 'Chưa chọn'}
                      </span>
                   </div>
                </div>

                <div style={{ marginTop: '20px' }}>
                   <label style={{ fontWeight: 600, color: '#1e293b', marginBottom: '8px', display: 'block' }}>Ghi chú cho ban quản lý sân (Tùy chọn):</label>
                   <textarea 
                      placeholder="Ví dụ: Xin mượn 2 trái bóng, áo bib màu xanh..."
                      style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid var(--border)', outline: 'none', background: '#f8fafc', minHeight: '80px', fontFamily: 'inherit' }}
                   ></textarea>
                </div>

                <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '16px', marginTop: '1.5rem', border: '1px solid var(--border)' }}>
                   <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <span style={{ fontWeight: 700, color: '#64748b' }}>Tổng tiền sân:</span>
                      <span style={{ fontSize: '1.1rem', fontWeight: 900, color: '#1e293b' }}>
                        {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format((selectedField?.basePrice || 0) * duration)}
                      </span>
                   </div>
                   <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 0', borderTop: '1px dashed #cbd5e1' }}>
                      <span style={{ fontWeight: 800, color: '#1e293b' }}>CẦN ĐẶT CỌC (30%):</span>
                      <span style={{ fontSize: '1.3rem', fontWeight: 900, color: 'var(--primary)' }}>
                        {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format((selectedField?.basePrice || 0) * duration * 0.3)}
                      </span>
                   </div>
                   <div style={{ fontSize: '0.75rem', color: '#64748b', textAlign: 'center', marginTop: '5px' }}>
                      Vui lòng thanh toán cọc để giữ chỗ. Số tiền còn lại thanh toán tại sân.
                   </div>
                </div>

                <button 
                  className="btn btn-primary" 
                  style={{ width: '100%', marginTop: '1.5rem', height: '3.5rem', fontSize: '1.1rem', borderRadius: '12px' }} 
                  disabled={!selectedSlot || submitting || !selectedField}
                  onClick={handleBooking}
                >
                   {submitting ? 'ĐANG XỬ LÝ...' : 'XÁC NHẬN ĐẶT LỊCH'}
                </button>
             </div>
          </div>
       </div>
    </div>
  );
};

export default Booking;
