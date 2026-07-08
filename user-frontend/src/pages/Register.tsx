import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Trophy, Loader2, Mail, Lock, User, Phone } from 'lucide-react';
import api from '../utils/api';

const Register: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/register', { username, password, fullName, email, phone });
      alert('Đăng ký tài khoản thành công! Vui lòng đăng nhập.');
      navigate('/login');
    } catch (err: any) {
      alert(err.response?.data || 'Có lỗi xảy ra khi đăng ký!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '90vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', padding: '40px 0' }}>
       <div style={{ background: 'white', padding: '50px', borderRadius: '40px', boxShadow: '0 20px 50px rgba(0,0,0,0.05)', width: '100%', maxWidth: '500px' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
             <div style={{ width: '60px', height: '60px', borderRadius: '20px', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                <Trophy size={32} />
             </div>
             <h1 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '0.5rem' }}>Đăng Ký Tài Khoản</h1>
             <p style={{ color: 'var(--text-muted)' }}>Tham gia cùng chúng tôi để đặt sân dễ dàng hơn.</p>
          </div>

          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
             
             <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>TÊN ĐĂNG NHẬP (*)</label>
                <div style={{ position: 'relative' }}>
                   <User style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                   <input 
                      className="form-input" 
                      style={{ padding: '15px 15px 15px 45px', background: '#f1f5f9', border: 'none', borderRadius: '15px', width: '100%' }}
                      placeholder="VD: user123"
                      value={username}
                      onChange={e => setUsername(e.target.value)}
                      required
                   />
                </div>
             </div>

             <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>HỌ VÀ TÊN (*)</label>
                <div style={{ position: 'relative' }}>
                   <User style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                   <input 
                      className="form-input" 
                      style={{ padding: '15px 15px 15px 45px', background: '#f1f5f9', border: 'none', borderRadius: '15px', width: '100%' }}
                      placeholder="VD: Nguyễn Văn A"
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      required
                   />
                </div>
             </div>

             <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>EMAIL (*)</label>
                <div style={{ position: 'relative' }}>
                   <Mail style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                   <input 
                      type="email"
                      className="form-input" 
                      style={{ padding: '15px 15px 15px 45px', background: '#f1f5f9', border: 'none', borderRadius: '15px', width: '100%' }}
                      placeholder="VD: email@gmail.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      required
                   />
                </div>
             </div>

             <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>SỐ ĐIỆN THOẠI (*)</label>
                <div style={{ position: 'relative' }}>
                   <Phone style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                   <input 
                      className="form-input" 
                      style={{ padding: '15px 15px 15px 45px', background: '#f1f5f9', border: 'none', borderRadius: '15px', width: '100%' }}
                      placeholder="VD: 0987654321"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      required
                   />
                </div>
             </div>

             <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>MẬT KHẨU (*)</label>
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
                {loading ? <Loader2 className="animate-spin" /> : 'ĐĂNG KÝ'}
             </button>

             <p style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                Đã có tài khoản? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 800 }}>Đăng nhập ngay</Link>
             </p>
          </form>
       </div>
    </div>
  );
};

export default Register;
