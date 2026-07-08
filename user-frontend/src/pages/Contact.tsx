import React from 'react';
import { MapPin, Phone, Mail, Send } from 'lucide-react';

const Contact: React.FC = () => {
  return (
    <div className="container" style={{ padding: '40px 2rem 80px' }}>
      <div style={{ textAlign: 'center', marginBottom: '50px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '10px' }}>Liên Hệ Với Chúng Tôi</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Sẵn sàng giải đáp mọi thắc mắc và hỗ trợ bạn nhanh nhất</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '40px' }}>
        {/* Contact Info */}
        <div style={{ background: 'var(--primary)', color: 'white', padding: '40px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '30px' }}>
          <div>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '20px' }}>Thông Tin Trụ Sở</h3>
            <p style={{ opacity: 0.9, lineHeight: 1.6, marginBottom: '30px' }}>
              Hãy để lại lời nhắn cho chúng tôi nếu bạn có nhu cầu hợp tác, báo giá doanh nghiệp, hoặc hỗ trợ kỹ thuật về hệ thống đặt sân.
            </p>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '15px' }}>
            <MapPin size={24} />
            <div>
              <div style={{ fontWeight: 700, marginBottom: '5px' }}>Địa chỉ</div>
              <div style={{ opacity: 0.9 }}>Tòa nhà Công nghệ, Trường Cao đẳng Công Thương TPHCM, Quận 9, TP. Thủ Đức</div>
            </div>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <Phone size={24} />
            <div>
              <div style={{ fontWeight: 700, marginBottom: '5px' }}>Hotline</div>
              <div style={{ opacity: 0.9 }}>028 3896 6714 (Hỗ trợ 24/7)</div>
            </div>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <Mail size={24} />
            <div>
              <div style={{ fontWeight: 700, marginBottom: '5px' }}>Email</div>
              <div style={{ opacity: 0.9 }}>support@metaball.vn</div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div style={{ background: 'white', padding: '40px', borderRadius: '24px', boxShadow: '0 10px 40px rgba(0,0,0,0.05)', border: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '25px', color: 'var(--text-main)' }}>Gửi Lời Nhắn</h3>
          <form onSubmit={(e) => { e.preventDefault(); alert('Cảm ơn bạn! Lời nhắn đã được gửi.'); }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', color: '#475569' }}>Họ và Tên</label>
                <input type="text" placeholder="Nguyễn Văn A" style={{ width: '100%', padding: '12px 15px', borderRadius: '10px', border: '1px solid var(--border)', background: '#f8fafc', outline: 'none' }} required />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', color: '#475569' }}>Số điện thoại</label>
                <input type="tel" placeholder="0909..." style={{ width: '100%', padding: '12px 15px', borderRadius: '10px', border: '1px solid var(--border)', background: '#f8fafc', outline: 'none' }} required />
              </div>
            </div>
            
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', color: '#475569' }}>Email</label>
              <input type="email" placeholder="example@gmail.com" style={{ width: '100%', padding: '12px 15px', borderRadius: '10px', border: '1px solid var(--border)', background: '#f8fafc', outline: 'none' }} required />
            </div>
            
            <div style={{ marginBottom: '25px' }}>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', color: '#475569' }}>Nội dung tin nhắn</label>
              <textarea placeholder="Bạn cần chúng tôi hỗ trợ gì?" rows={4} style={{ width: '100%', padding: '12px 15px', borderRadius: '10px', border: '1px solid var(--border)', background: '#f8fafc', outline: 'none', fontFamily: 'inherit', resize: 'none' }} required></textarea>
            </div>
            
            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '15px', fontSize: '1.1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', borderRadius: '10px' }}>
              <Send size={18} /> GỬI YÊU CẦU
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Contact;
