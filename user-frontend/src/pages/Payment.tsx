import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader2, CheckCircle2, QrCode, Copy, AlertCircle } from 'lucide-react';
import api from '../utils/api';
import { format } from 'date-fns';

const Payment: React.FC = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchBooking = async () => {
      try {
        const res = await api.get(`/bookings/${bookingId}`);
        setBooking(res.data);
      } catch (err) {
        console.error('Failed to fetch booking', err);
        navigate('/profile');
      } finally {
        setLoading(false);
      }
    };
    fetchBooking();
  }, [bookingId, navigate, token]);

  const handlePaymentSuccess = async () => {
    setPaying(true);
    try {
      await api.put(`/bookings/${bookingId}/pay`);
      alert('Xác nhận thanh toán thành công! Chúc bạn có trải nghiệm tuyệt vời.');
      navigate('/profile');
    } catch (err: any) {
      alert(err.response?.data || 'Có lỗi xảy ra khi xác nhận thanh toán.');
    } finally {
      setPaying(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Đã sao chép: ' + text);
  };

  if (loading) return <div style={{ padding: '100px', textAlign: 'center' }}><Loader2 className="animate-spin text-primary" size={50} /></div>;
  if (!booking) return null;

  // VietQR Format
  const bankId = 'mb'; 
  const accountNo = '0987654321';
  const accountName = 'NGUYEN VAN A';
  const amount = booking.deposit;
  const description = `DATSAN ${booking.id}`;
  const qrUrl = `https://img.vietqr.io/image/${bankId}-${accountNo}-compact2.png?amount=${amount}&addInfo=${description}&accountName=${encodeURIComponent(accountName)}`;

  return (
    <div className="container" style={{ padding: '40px 2rem 80px' }}>
       <h1 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '1rem', textAlign: 'center' }}>Thanh toán đặt cọc</h1>
       <p style={{ color: 'var(--text-muted)', marginBottom: '3rem', textAlign: 'center' }}>
          Vui lòng quét mã QR dưới đây bằng ứng dụng Ngân hàng, Momo hoặc ZaloPay để thanh toán.
       </p>

       <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '3rem', maxWidth: '1000px', margin: '0 auto' }}>
          
          {/* QR CODE SIDE */}
          <div style={{ background: 'white', padding: '40px', borderRadius: '24px', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
             <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '20px', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <QrCode size={24} color="var(--primary)" /> Quét mã để thanh toán
             </h3>
             
             <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '20px', marginBottom: '20px', border: '1px solid #e2e8f0' }}>
                 <img src={qrUrl} alt="VietQR" style={{ width: '100%', maxWidth: '300px', display: 'block', borderRadius: '12px' }} />
             </div>

             <div style={{ width: '100%', background: '#f1f5f9', padding: '20px', borderRadius: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                   <span style={{ color: '#64748b', fontWeight: 600 }}>Ngân hàng:</span>
                   <span style={{ fontWeight: 800 }}>MB Bank</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                   <span style={{ color: '#64748b', fontWeight: 600 }}>Chủ tài khoản:</span>
                   <span style={{ fontWeight: 800 }}>{accountName}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px', alignItems: 'center' }}>
                   <span style={{ color: '#64748b', fontWeight: 600 }}>Số tài khoản:</span>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1.1rem' }}>{accountNo}</span>
                      <button onClick={() => handleCopy(accountNo)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><Copy size={16} /></button>
                   </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px', alignItems: 'center' }}>
                   <span style={{ color: '#64748b', fontWeight: 600 }}>Số tiền:</span>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontWeight: 900, fontSize: '1.2rem' }}>{new Intl.NumberFormat('vi-VN').format(amount)} đ</span>
                      <button onClick={() => handleCopy(String(amount))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><Copy size={16} /></button>
                   </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                   <span style={{ color: '#64748b', fontWeight: 600 }}>Nội dung:</span>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontWeight: 800, background: '#e2e8f0', padding: '4px 10px', borderRadius: '6px' }}>{description}</span>
                      <button onClick={() => handleCopy(description)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><Copy size={16} /></button>
                   </div>
                </div>
             </div>
          </div>

          {/* BOOKING DETAILS SIDE */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
             <div style={{ background: 'white', padding: '30px', borderRadius: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', border: '1px solid var(--border)' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '20px', borderBottom: '1px solid var(--border)', paddingBottom: '15px' }}>
                   Chi tiết đơn hàng #{booking.id}
                </h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                   <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Cơ sở:</span>
                      <span style={{ fontWeight: 700 }}>{booking.facilityName}</span>
                   </div>
                   <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Sân:</span>
                      <span style={{ fontWeight: 700, color: 'var(--secondary)' }}>{booking.sportFieldName}</span>
                   </div>
                   <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Ngày chơi:</span>
                      <span style={{ fontWeight: 700 }}>{format(new Date(booking.bookingDate), 'dd/MM/yyyy')}</span>
                   </div>
                   <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Khung giờ:</span>
                      <span style={{ fontWeight: 700 }}>
                         {booking.startTime.substring(0, 5)} - {booking.endTime.substring(0, 5)}
                      </span>
                   </div>
                </div>
                
                <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px dashed var(--border)' }}>
                   <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                      <span style={{ fontWeight: 700, color: '#64748b' }}>Tổng tiền sân:</span>
                      <span style={{ fontWeight: 800 }}>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(booking.totalPrice)}</span>
                   </div>
                   <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 800, color: '#1e293b' }}>Tiền đặt cọc (30%):</span>
                      <span style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--primary)' }}>
                        {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(booking.deposit)}
                      </span>
                   </div>
                </div>
             </div>

             <div style={{ background: '#fffbeb', border: '1px solid #fcd34d', padding: '20px', borderRadius: '16px', display: 'flex', gap: '15px' }}>
                <AlertCircle color="#d97706" style={{ flexShrink: 0 }} />
                <p style={{ color: '#b45309', margin: 0, fontSize: '0.9rem', lineHeight: 1.5 }}>
                   Vui lòng chuyển khoản đúng số tiền và nội dung. Đơn đặt sân của bạn sẽ tự động bị hủy sau 15 phút nếu chúng tôi chưa nhận được thanh toán.
                </p>
             </div>

             <button 
                onClick={handlePaymentSuccess}
                disabled={paying}
                className="btn btn-primary" 
                style={{ width: '100%', height: '3.5rem', fontSize: '1.1rem', borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', marginTop: 'auto' }}
             >
                {paying ? <Loader2 className="animate-spin" /> : <CheckCircle2 />}
                TÔI ĐÃ CHUYỂN KHOẢN THÀNH CÔNG
             </button>
          </div>

       </div>
    </div>
  );
};

export default Payment;
