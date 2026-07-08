import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trophy, User, LogOut, Calendar, Search, MapPin } from 'lucide-react';

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <nav className="glass" style={{ position: 'sticky', top: 0, zIndex: 100, padding: '1rem 0' }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)' }}>
          <Trophy size={32} /> METABALL
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <Link to="/" style={{ fontWeight: 600 }}>Trang Chủ</Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Link to="/complexes" style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Search size={16} /> Tìm sân
            </Link>
            <Link to="/map" style={{ fontWeight: 600, color: 'var(--secondary)', background: '#ecfdf5', padding: '4px 10px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <MapPin size={16} /> Bản đồ
            </Link>
          </div>
          <Link to="/news" style={{ fontWeight: 600 }}>Tin Tức</Link>
          <Link to="/contact" style={{ fontWeight: 600 }}>Liên Hệ</Link>
          <Link to="/about" style={{ fontWeight: 600 }}>Về Chúng Tôi</Link>
          
          {token ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <Link to="/profile" className="btn btn-outline" style={{ padding: '0.5rem 1rem' }}>
                <User size={18} /> Hồ Sơ
              </Link>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '5px 15px', borderRadius: '100px', background: 'var(--bg-main)' }}>
                 <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'inherit' }}>
                   <span style={{ fontWeight: 700 }}>{user?.fullName || 'User'}</span>
                 </Link>
                 <button onClick={handleLogout} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', marginLeft: '5px' }} title="Đăng xuất">
                    <LogOut size={18} className="text-muted" />
                 </button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '10px' }}>
              <Link to="/login" className="btn btn-outline">Đăng Nhập</Link>
              <Link to="/register" className="btn btn-primary">Tham Gia Ngay</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
