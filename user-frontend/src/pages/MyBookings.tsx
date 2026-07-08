import React, { useEffect, useState } from 'react';
import { Calendar, MapPin, Clock, Loader2, CheckCircle2 } from 'lucide-react';
import api from '../utils/api';

interface Booking {
  id: number;
  sportFieldName: string;
  facilityName: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  totalPrice: number;
  status: string;
}

const MyBookings: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await api.get('/bookings/my-bookings');
        setBookings(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  return (
    <div className="container" style={{ padding: '60px 2rem' }}>
       <h1 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '3rem' }}>Lịch Đặt Của Tôi</h1>

       {loading ? (
        <div style={{ padding: '50px', textAlign: 'center' }}><Loader2 className="animate-spin text-primary" size={50} /></div>
       ) : bookings.length === 0 ? (
        <div style={{ padding: '100px', textAlign: 'center', background: 'white', borderRadius: '40px' }}>
           <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', fontWeight: 600 }}>Bạn chưa có lịch đặt nào.</p>
        </div>
       ) : (
        <div style={{ display: 'grid', gap: '1.5rem' }}>
           {bookings.map(book => (
             <div key={book.id} style={{ background: 'white', padding: '30px', borderRadius: '32px', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                   <div style={{ width: '60px', height: '60px', borderRadius: '20px', background: '#ecfdf5', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <CheckCircle2 size={30} />
                   </div>
                   <div>
                      <h4 style={{ fontSize: '1.25rem', fontWeight: 900 }}>{book.sportFieldName}</h4>
                      <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                         <MapPin size={14} /> {book.facilityName}
                      </p>
                   </div>
                </div>

                <div style={{ display: 'flex', gap: '4rem' }}>
                   <div>
                      <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)' }}>THỜI GIAN</div>
                      <div style={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: '5px' }}>
                         <Calendar size={14} /> {book.bookingDate} | <Clock size={14} /> {book.startTime}
                      </div>
                   </div>
                   <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)' }}>PHÍ THUÊ</div>
                      <div style={{ fontWeight: 900, fontSize: '1.1rem', color: 'var(--primary)' }}>{formatPrice(book.totalPrice)}</div>
                   </div>
                </div>
             </div>
           ))}
        </div>
       )}
    </div>
  );
};

export default MyBookings;
