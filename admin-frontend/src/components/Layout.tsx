import React, { useState } from 'react';
import { useTheme } from '../theme';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { 
  LayoutDashboard, Building2, Map, Users, CalendarDays, Calendar,
  Settings, Bell, Search, User, LogOut, Trophy, 
  ChevronRight, Heart, ShieldCheck, Box, Briefcase, Moon, Sun, Star, MessageCircle,
  Activity, DollarSign
} from 'lucide-react';

interface LayoutProps {
  // no props needed as it uses Outlet
}

const Layout: React.FC<LayoutProps> = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const { theme, toggleTheme } = useTheme();

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const userRole = user.role || 'CUSTOMER';

  const menuItems = [
    { path: '/', label: 'TỔNG QUAN', icon: <LayoutDashboard size={22} />, badge: 'LIVE' },
    { path: '/audit-logs', label: 'GIÁM SÁT HỆ THỐNG', icon: <Activity size={22} />, badge: 'NEW' },
    { path: '/facilities', label: 'HỆ THỐNG CƠ SỞ', icon: <Building2 size={22} /> },
    { path: '/sport-fields', label: 'QUẢN LÝ SÂN BÃI', icon: <Trophy size={22} /> },
    { path: '/pricing-config', label: 'BẢNG GIÁ & GIỜ VÀNG', icon: <DollarSign size={22} /> },
    { path: '/field-types', label: 'DANH MỤC MÔN', icon: <Map size={22} /> },
    { path: '/bookings', label: 'ĐƠN ĐẶT LỊCH', icon: <CalendarDays size={22} />, badge: '5+' },
    { path: '/scheduler', label: 'LỊCH BIỂU SÂN BÃI', icon: <Calendar size={22} /> },
    { path: '/amenities', label: 'TIỆN ÍCH DỊCH VỤ', icon: <Heart size={22} /> },
    { path: '/reviews', label: 'ĐÁNH GIÁ KHÁCH HÀNG', icon: <Star size={22} /> },
    { path: '/chat-support', label: 'HỖ TRỢ KHÁCH HÀNG', icon: <MessageCircle size={22} />, badge: 'CHAT' },
    { path: '/staff', label: 'NHÂN SỰ supervisor', icon: <Briefcase size={22} /> },
    { path: '/users', label: 'CỘNG ĐỒNG KHÁCH', icon: <Users size={22} /> },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="layout-container">
      {/* Sidebar - VIP Glass Design */}
      <aside className="sidebar">
        <div className="sidebar-logo" style={{ marginBottom: '3rem' }}>
          <div className="logo-icon"><Box color="white" /></div>
          <span>METABALL <span style={{ color: 'var(--color-primary)' }}>PRO</span></span>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <Link 
              key={item.path} 
              to={item.path} 
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
              {item.badge && <span className="nav-badge animate-pulse">{item.badge}</span>}
              <ChevronRight className="nav-arrow" size={16} />
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
           <div style={{ padding: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: '24px', textAlign: 'center' }}>
              <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--color-text-muted)', marginBottom: '8px' }}>POWERED BY</div>
              <div style={{ fontWeight: 900, color: 'white' }}>ELITE ENGINE 2.0</div>
           </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-area">
        {/* Top Header - Intelligent Search & Profile */}
        <header className="main-header">
          <div className="header-search">
            <Search className="search-icon" size={20} />
            <input 
              type="text" 
              placeholder="Truy xuất dữ liệu hệ thống..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="header-actions">
            {/* Theme Toggle */}
            <button onClick={toggleTheme} className="theme-toggle" title="Toggle Theme" style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
               {theme === 'dark' ? <Moon size={22} /> : <Sun size={22} />}
            </button>


            <div className="header-profile">
               <div className="profile-info">
                  <span className="profile-name">{user.fullName || 'Admin Master'}</span>
                  <span className="profile-role">LEVEL: {user.role || 'ADMIN'}</span>
               </div>
               <div className="profile-avatar">
                  <ShieldCheck color="white" size={24} />
               </div>
               
               <button onClick={handleLogout} className="logout-btn" title="Sign Out">
                 <LogOut size={20} />
               </button>
            </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
