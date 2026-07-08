import React from 'react';
import { Calendar, User, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const newsItems = [
  {
    id: 1,
    title: 'Giải Bóng Đá Mini "MetaBall Cup" Sinh Viên Các Trường Đại Học Lần Thứ X',
    summary: 'Giải đấu thường niên dành cho sinh viên với tổng giải thưởng lên đến 50 triệu đồng đã chính thức mở cổng đăng ký. Các đội bóng nhanh tay đăng ký để giữ chỗ.',
    image: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    date: '10/06/2026',
    author: 'Admin',
    category: 'Giải Đấu'
  },
  {
    id: 2,
    title: 'Ra Mắt 2 Sân Cầu Lông Tiêu Chuẩn Quốc Tế Tại Cơ Sở Quận 9',
    summary: 'Tin vui cho các tín đồ cầu lông! MetaBall vừa nâng cấp và ra mắt 2 mặt sân mới tinh với thảm Yonex xịn xò, giảm giá 20% trong tuần lễ khai trương.',
    image: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    date: '08/06/2026',
    author: 'MetaBall Team',
    category: 'Thông Báo'
  },
  {
    id: 3,
    title: 'Bí Quyết Chọn Giày Đá Bóng Cỏ Nhân Tạo Tránh Chấn Thương',
    summary: 'Chọn đúng loại đinh giày (TF, AG, FG) không chỉ giúp bạn thi đấu tốt hơn mà còn tránh được những chấn thương đáng tiếc như lật cổ chân.',
    image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    date: '05/06/2026',
    author: 'Chuyên Gia',
    category: 'Kiến Thức'
  }
];

const News: React.FC = () => {
  return (
    <div className="container" style={{ padding: '40px 2rem 80px' }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '10px' }}>Tin Tức & Sự Kiện</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Cập nhật những thông tin mới nhất về giải đấu, khuyến mãi và kiến thức thể thao</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '30px' }}>
        {newsItems.map(item => (
          <div key={item.id} style={{ background: 'white', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ height: '220px', position: 'relative' }}>
              <img src={item.image} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', top: '15px', left: '15px', background: 'var(--primary)', color: 'white', padding: '4px 12px', borderRadius: '100px', fontSize: '0.8rem', fontWeight: 700 }}>
                {item.category}
              </div>
            </div>
            <div style={{ padding: '25px', display: 'flex', flexDirection: 'column', flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '15px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Calendar size={14} /> {item.date}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><User size={14} /> {item.author}</span>
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '15px', lineHeight: 1.4 }}>{item.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '20px', flex: 1 }}>
                {item.summary}
              </p>
              <Link to="#" style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--secondary)', fontWeight: 700, textDecoration: 'none' }}>
                Đọc tiếp <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default News;
