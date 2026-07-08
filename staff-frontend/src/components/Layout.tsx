import React from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { 
  Calendar,
  LogOut,
  CheckCircle,
  LayoutDashboard,
  CalendarDays,
  MessageSquare,
  Activity,
  Users,
  Clock,
  FileText
} from 'lucide-react';

const Layout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const userRole = user.role || 'STAFF';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const navItems = [
    { path: '/bookings', label: 'Sơ đồ sân & POS', icon: <LayoutDashboard size={20} /> },
    { path: '/invoices', label: 'Lịch sử hóa đơn', icon: <FileText size={20} /> },
    { path: '/shift', label: 'Bàn giao ca', icon: <Clock size={20} /> },
    { path: '/customers', label: 'Khách hàng', icon: <Users size={20} /> },
    { path: '/scheduler', label: 'Lịch biểu chi tiết', icon: <CalendarDays size={20} /> },
    { path: '/chat-support', label: 'Hỗ trợ khách hàng', icon: <MessageSquare size={20} /> },
  ];

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden', background: '#0f172a', fontFamily: 'Outfit, sans-serif' }}>
      
      {/* LEFT SIDEBAR */}
      <aside style={{
        width: '280px',
        background: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
        borderRight: '1px solid rgba(255, 255, 255, 0.05)',
        padding: '1.5rem 1.25rem',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        zIndex: 100
      }}>
        
        {/* Top Section */}
        <div>
          {/* Logo Brand */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '2.5rem', paddingLeft: '8px' }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(135deg, #10b981, #3b82f6)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 16px rgba(16, 185, 129, 0.25)' }}>
              <Activity size={22} color="white" />
            </div>
            <div>
              <span style={{ fontWeight: 900, fontSize: '1.3rem', letterSpacing: '1px', color: 'white', display: 'block' }}>
                METABALL
              </span>
              <span style={{ fontSize: '0.65rem', color: '#10b981', fontWeight: 800, letterSpacing: '2px', display: 'block', marginTop: '-2px' }}>
                MANAGEMENT
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {navItems.map((item) => {
              const isActive = location.pathname === item.path || (item.path === '/bookings' && location.pathname === '/');
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '1rem 1.25rem',
                    color: 'white',
                    textDecoration: 'none',
                    fontWeight: 700,
                    borderRadius: '16px',
                    background: isActive ? 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)' : 'transparent',
                    boxShadow: isActive ? '0 8px 16px -4px rgba(59, 130, 246, 0.3)' : 'none',
                    transition: 'all 0.3s ease',
                    opacity: isActive ? 1 : 0.7,
                    position: 'relative'
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                      e.currentTarget.style.opacity = '1';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.opacity = '0.7';
                    }
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center' }}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section (Profile & Actions) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '1.5rem' }}>
          
          {/* Profile Card */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(255, 255, 255, 0.02)', padding: '12px', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.03)' }}>
            <div style={{ width: 44, height: 44, borderRadius: '14px', background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: '1.1rem', boxShadow: '0 4px 10px rgba(59, 130, 246, 0.15)' }}>
              {user.fullName ? user.fullName.substring(0, 1).toUpperCase() : 'S'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.875rem', fontWeight: 800, color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user.fullName || 'Trần Văn Đoàn'}
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.65rem', color: '#10b981', fontWeight: 800, background: 'rgba(16, 185, 129, 0.1)', padding: '2px 8px', borderRadius: '20px', marginTop: '2px' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', display: 'inline-block' }}></span>
                {userRole}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div style={{ display: 'flex', gap: '8px' }}>
            <button style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '0.75rem',
              background: '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              fontSize: '0.8rem',
              boxShadow: '0 4px 12px rgba(16, 185, 129, 0.15)',
              transition: 'all 0.3s ease'
            }}
              onMouseEnter={(e) => e.currentTarget.style.filter = 'brightness(1.1)'}
              onMouseLeave={(e) => e.currentTarget.style.filter = 'none'}
            >
              <CheckCircle size={14} />
              <span>Chốt Ca</span>
            </button>
            
            <button
              onClick={handleLogout}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '42px',
                height: '42px',
                background: 'rgba(239, 68, 68, 0.1)',
                color: '#ef4444',
                border: '1px solid rgba(239, 68, 68, 0.15)',
                borderRadius: '12px',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#ef4444';
                e.currentTarget.style.color = 'white';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
                e.currentTarget.style.color = '#ef4444';
              }}
            >
              <LogOut size={16} />
            </button>
          </div>

        </div>

      </aside>

      {/* RIGHT MAIN CONTENT AREA */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
        
        {/* Top Header */}
        <header style={{
          height: '70px',
          background: 'rgba(30, 41, 59, 0.7)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 2rem',
          zIndex: 90
        }}>
          {/* Page Title */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 900, color: 'white', margin: 0 }}>
              {navItems.find(item => item.path === location.pathname)?.label || 'Sơ đồ sân & POS'}
            </h2>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(59, 130, 246, 0.1)', padding: '4px 10px', borderRadius: '20px', fontSize: '0.7rem', color: '#3b82f6', fontWeight: 700 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#3b82f6', animation: 'ping 1.5s infinite' }}></span>
              HỆ THỐNG REALTIME
            </div>
          </div>

          {/* Quick Date Display */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05)', padding: '8px 16px', borderRadius: '12px' }}>
            <Calendar size={16} color="#94a3b8" />
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f8fafc' }}>
              Thứ {new Date().getDay() === 0 ? 'Chủ Nhật' : new Date().getDay() + 1}, {new Date().toLocaleDateString('vi-VN')}
            </span>
          </div>
        </header>

        {/* Dynamic Page Outlet */}
        <main style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
          <Outlet />
        </main>

      </div>

    </div>
  );
};

export default Layout;
