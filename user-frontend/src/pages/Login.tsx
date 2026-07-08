import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Trophy, Loader2, Mail, Lock } from 'lucide-react';
import api from '../utils/api';

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { username, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify({
        fullName: res.data.fullName,
        role: res.data.role
      }));
      navigate('/');
    } catch (err) {
      alert('Tên đăng nhập hoặc mật khẩu không chính xác!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '90vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>
       <div style={{ background: 'white', padding: '50px', borderRadius: '40px', boxShadow: '0 20px 50px rgba(0,0,0,0.05)', width: '100%', maxWidth: '450px' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
             <div style={{ width: '60px', height: '60px', borderRadius: '20px', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                <Trophy size={32} />
             </div>
             <h1 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '0.5rem' }}>Chào mừng trở lại!</h1>
             <p style={{ color: 'var(--text-muted)' }}>Đăng nhập để đặt sân và trải nghiệm dịch vụ.</p>
          </div>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
             <div style={{ position: 'relative' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>TÊN ĐĂNG NHẬP / EMAIL</label>
                <div style={{ position: 'relative' }}>
                   <Mail style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                   <input 
                      className="form-input" 
                      style={{ padding: '15px 15px 15px 45px', background: '#f1f5f9', border: 'none', borderRadius: '15px', width: '100%' }}
                      placeholder="VD: tnd@gmail.com"
                      value={username}
                      onChange={e => setUsername(e.target.value)}
                      required
                   />
                </div>
             </div>

             <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>MẬT KHẨU</label>
                <div style={{ position: 'relative' }}>
                   <Lock style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                   <input 
                      type="password"
                      className="form-input" 
                      style={{ padding: '15px 15px 15px 45px', background: '#f1f5f9', border: 'none', borderRadius: '15px', width: '100%' }}
                      placeholder="••••••••"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      required
                   />
                </div>
             </div>

             <button className="btn btn-primary" style={{ width: '100%', height: '3.5rem', marginTop: '1rem', fontSize: '1rem' }} disabled={loading}>
                {loading ? <Loader2 className="animate-spin" /> : 'ĐĂNG NHẬP NGAY'}
             </button>

             <p style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                Chưa có tài khoản? <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 800 }}>Đăng ký miễn phí</Link>
             </p>
          </form>
       </div>
    </div>
  );
};

export default Login;
