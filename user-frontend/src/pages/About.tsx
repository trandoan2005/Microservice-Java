import React from 'react';

const About: React.FC = () => {
  return (
    <div className="container" style={{ paddingTop: '100px', minHeight: '60vh' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
        <h1 style={{ fontSize: '3rem', fontWeight: 900, marginBottom: '2rem' }}>Về Chúng Tôi</h1>
        <p style={{ fontSize: '1.2rem', lineHeight: '1.8', color: 'var(--text-light)', marginBottom: '2rem' }}>
          MetaBall Pro là nền tảng quản lý và đặt sân thể thao hàng đầu, kết nối những người đam mê thể thao với các cơ sở vật chất chất lượng cao. Chúng tôi cam kết mang lại trải nghiệm đặt sân dễ dàng, nhanh chóng và minh bạch nhất.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem', marginTop: '4rem' }}>
          <div style={{ background: 'white', padding: '2rem', borderRadius: '16px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1rem' }}>Tầm Nhìn</h3>
            <p style={{ color: 'var(--text-light)' }}>Trở thành hệ sinh thái thể thao số 1, nơi mọi người dễ dàng tìm thấy niềm vui vận động mỗi ngày.</p>
          </div>
          <div style={{ background: 'white', padding: '2rem', borderRadius: '16px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1rem' }}>Sứ Mệnh</h3>
            <p style={{ color: 'var(--text-light)' }}>Đơn giản hóa việc tổ chức các hoạt động thể thao, nâng cao sức khỏe cộng đồng qua công nghệ.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
